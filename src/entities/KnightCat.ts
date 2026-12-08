import Phaser from 'phaser';
import { DASH, MELEE, NOVA, type MeleeSpec } from '@/config/combat';
import { ABILITIES, type AbilityId } from '@/config/upgrades';
import { TUNING } from '@/config/physics';
import { audio } from '@/core/audio';
import { bus } from '@/core/EventBus';
import { KNIGHT_FRAMES, NTEX } from '@/core/knightTextures';
import { Player } from '@/entities/Player';
import { Shot } from '@/entities/Shot';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { save } from '@/systems/SaveManager';
import type { GameScene } from '@/scenes/GameScene';

type AttackKind = 'light' | 'heavy' | 'air';

interface Attack {
  kind: AttackKind;
  spec: MeleeSpec;
  start: number;
  spawned: boolean;
  hits: Set<object>;
  bounced: boolean;
}

/**
 * The hero: a tiny cat knight.
 *
 * Moves: double jump, dash (Shift), light attack (J), heavy attack (K),
 * jump attack (J in the air), dash attack (touch things while dashing).
 * Abilities: F Moon Nova, Q Flame Soul, X Unstoppable Form (unlocked in play).
 *
 * Every attack has a wind-up, an active window with a per-attack hit list (so
 * one swing hits a target once) and a cooldown, so spamming never multi-hits.
 */
export class KnightCat extends Player {
  private airJumpsLeft = 1;
  private lastAirJumpAt = -9999;

  private attack: Attack | null = null;
  private attackReadyAt = 0;
  private queued: { kind: AttackKind; until: number } | null = null;
  private hurtUntil = 0;

  private dashing = false;
  private dashUntil = 0;
  private dashReadyAt = 0;
  private airDashSpent = false;
  private dashDir = 1;
  private dashHits = new Set<object>();
  private nextTrailAt = 0;

  private readyAt: Record<AbilityId, number> = { nova: 0, flame: 0, unstoppable: 0 };
  private unstoppableUntil = 0;
  private aura?: Phaser.GameObjects.Image;
  private celebrating = false;

  /** Guard meter, 0-100. Blocking hits drains it; it refills when you lower your shield. */
  guard = 100;
  private blocking = false;
  private blockSince = 0;
  private guardBrokenUntil = 0;
  private shield?: Phaser.GameObjects.Ellipse;

  private get game(): GameScene {
    return this.scene as GameScene;
  }

  /** True while Unstoppable Form is active (also blocks hazards such as spikes). */
  isUnstoppable(time: number): boolean {
    return time < this.unstoppableUntil;
  }

  isDashing(): boolean {
    return this.dashing;
  }

  celebrate(): void {
    this.celebrating = true;
    this.anims.stop();
    this.setFrame(KNIGHT_FRAMES.victory);
    this.setAngle(0);
  }

  override update(time: number, delta: number): void {
    if (this.dead) {
      super.update(time, delta);
      this.dropAura();
      this.shield?.destroy();
      this.shield = undefined;
      return;
    }
    if (this.celebrating) return;

    const onGround = this.body.blocked.down;
    if (onGround) {
      this.airJumpsLeft = 1;
      if (!this.dashing) this.airDashSpent = false;
    }

    this.updateBlock(time);
    this.readCombatInput(time);
    this.readAbilityInput(time);
    if (input.consumeDash() && this.canDash(time)) this.startDash(time);

    super.update(time, delta);

    // Heavy swings root you a little: committing is part of the risk.
    if (this.attack?.kind === 'heavy') this.body.setVelocityX(this.body.velocity.x * 0.35);
    if (this.blocking) this.body.setVelocityX(this.body.velocity.x * 0.1);

    this.updateAttack(time);
    this.updateDash(time);
    this.updateUnstoppable(time);
    this.pickFrame(time);
  }

  /* ------------------------------------------------------------ jumping */

  protected override tryAirJump(): boolean {
    if (this.airJumpsLeft <= 0) return false;
    this.airJumpsLeft -= 1;
    this.lastAirJumpAt = this.scene.time.now;
    this.body.setVelocityY(-TUNING.jumpVelocity * 0.9);
    audio.play('jump');
    const ring = this.scene.add.circle(this.x, this.y + 14, 5, 0xffffff, 0).setDepth(this.depth - 1);
    ring.setStrokeStyle(2, 0xffe9a8, 0.9);
    this.scene.tweens.add({
      targets: ring,
      scale: 3.4,
      alpha: 0,
      duration: 280,
      onComplete: () => ring.destroy(),
    });
    return true;
  }

  override bounce(strength = TUNING.stompBounce): void {
    super.bounce(strength);
    this.airJumpsLeft = 1;
  }

  override springBounce(): void {
    super.springBounce();
    this.airJumpsLeft = 1;
  }

  /* ------------------------------------------------------------ attacks */

  private readCombatInput(time: number): void {
    const light = input.consumeAction('light');
    const heavy = input.consumeAction('heavy');
    if (light) this.queued = { kind: this.body.blocked.down ? 'light' : 'air', until: time + 160 };
    if (heavy) this.queued = { kind: 'heavy', until: time + 160 };

    if (!this.queued) return;
    if (time > this.queued.until) {
      this.queued = null;
      return;
    }
    if (this.attack || time < this.attackReadyAt || this.dashing || this.blocking) return;
    this.beginAttack(this.queued.kind, time);
    this.queued = null;
  }

  private beginAttack(kind: AttackKind, time: number): void {
    const spec = MELEE[kind];
    this.attack = { kind, spec, start: time, spawned: false, hits: new Set(), bounced: false };
    this.attackReadyAt = time + spec.cooldownMs;
    if (kind === 'heavy') {
      // A telegraphed wind-up flash so heavy swings read clearly.
      this.setTint(0xfff1b0);
      this.scene.time.delayedCall(spec.windupMs, () => this.clearTint());
    }
  }

  private updateAttack(time: number): void {
    const a = this.attack;
    if (!a) return;
    const t = time - a.start;
    const { spec } = a;

    if (t >= spec.windupMs && !a.spawned) {
      a.spawned = true;
      audio.play(a.kind === 'heavy' ? 'heavy' : 'slash');
      this.spawnSlash(a.kind);
      if (a.kind === 'heavy') this.game.cameras.main.shake(90, 0.004);
    }

    if (t >= spec.windupMs && t <= spec.windupMs + spec.activeMs) {
      const bonus = gameState.meleeBonus;
      const dir = this.direction;
      const cx = this.body.center.x + dir * (this.body.halfWidth + spec.reach + spec.width / 2 - 8);
      const cy = this.body.center.y + spec.dy;
      const rect = new Phaser.Geom.Rectangle(cx - spec.width / 2, cy - spec.height / 2, spec.width, spec.height);
      const hit = this.game.meleeHit(rect, spec.damage + bonus, a.hits, spec.knockback, this.x);
      if (hit > 0 && a.kind === 'air' && !a.bounced && this.body.velocity.y > -100) {
        a.bounced = true;
        this.bounce(380); // pogo off whatever you hit
      }
    }

    if (t >= spec.windupMs + spec.activeMs + 60) this.attack = null;
  }

  private spawnSlash(kind: AttackKind): void {
    const dir = this.direction;
    const heavy = kind === 'heavy';
    const slash = this.scene.add
      .image(this.x + dir * 6, this.y + (kind === 'air' ? 10 : 2), heavy ? NTEX.slashHeavy : NTEX.slashLight)
      .setOrigin(0.2, 0.5)
      .setFlipX(dir < 0)
      .setDepth(this.depth + 1)
      .setAlpha(0.95);
    if (kind === 'air') slash.setAngle(dir * 55);
    this.scene.tweens.add({
      targets: slash,
      alpha: 0,
      scaleX: 1.25,
      scaleY: 1.1,
      duration: heavy ? 220 : 150,
      onComplete: () => slash.destroy(),
    });
  }

  /* --------------------------------------------------------------- dash */

  private dashCooldown(): number {
    return Math.max(260, DASH.cooldownMs - gameState.dashCooldownCut);
  }

  private canDash(time: number): boolean {
    if (this.dashing || time < this.dashReadyAt) return false;
    if (!this.body.blocked.down && this.airDashSpent) return false;
    return true;
  }

  private startDash(time: number): void {
    this.dashing = true;
    this.attack = null;
    this.dashDir = this.direction;
    this.dashUntil = time + DASH.durationMs;
    const cooldown = this.dashCooldown();
    this.dashReadyAt = time + cooldown;
    if (!this.body.blocked.down) this.airDashSpent = true;
    bus.emit('dash:used', { cooldownMs: cooldown });
    this.dashHits.clear();
    this.body.setAllowGravity(false);
    this.nextTrailAt = 0;
    // Dashing through danger is the dodge: short invulnerability.
    this.protect(time, DASH.durationMs + 60);
    audio.play('dash');

    const emitter = this.scene.add.particles(this.x - this.dashDir * 10, this.y + 8, 'particle', {
      speed: { min: 20, max: 80 },
      angle: this.dashDir > 0 ? { min: 160, max: 200 } : { min: -20, max: 20 },
      lifespan: 280,
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: 0xffc2df,
      emitting: false,
    });
    emitter.setDepth(this.depth - 1);
    emitter.explode(7);
    this.scene.time.delayedCall(400, () => emitter.destroy());
  }

  private updateDash(time: number): void {
    if (!this.dashing) return;
    const hitWall = this.body.blocked.left || this.body.blocked.right;
    if (time >= this.dashUntil || hitWall) {
      this.endDash();
      return;
    }
    this.body.setVelocityX(this.dashDir * DASH.speed);
    this.body.setVelocityY(0);

    // Dash attack: whatever you pass through gets hit once per dash.
    const rect = new Phaser.Geom.Rectangle(
      this.body.center.x + (this.dashDir > 0 ? 0 : -42),
      this.body.center.y - 18,
      42 + this.body.halfWidth,
      36,
    );
    this.game.meleeHit(rect, DASH.damage + Math.floor(gameState.meleeBonus / 2), this.dashHits, 260, this.x - this.dashDir * 20);

    if (time >= this.nextTrailAt) {
      this.nextTrailAt = time + 22;
      this.afterimage(0xff9ccb);
    }
  }

  private endDash(): void {
    if (!this.dashing) return;
    this.dashing = false;
    this.body.setAllowGravity(true);
    if (!this.dead) this.body.setVelocityX(this.dashDir * Math.min(TUNING.maxRun, DASH.speed));
  }

  private afterimage(tint: number, alpha = 0.6): void {
    const ghost = this.scene.add
      .image(this.x, this.y, this.texture.key, this.frame.name)
      .setFlipX(this.flipX)
      .setTint(tint)
      .setAlpha(alpha)
      .setDepth(this.depth - 1);
    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      scaleX: 0.85,
      scaleY: 0.92,
      duration: 260,
      onComplete: () => ghost.destroy(),
    });
  }

  /* ----------------------------------------------------------- abilities */

  private readAbilityInput(time: number): void {
    for (const def of ABILITIES) {
      const name = (['ability1', 'ability2', 'ability3'] as const)[def.slot - 1];
      if (!input.consumeAction(name)) continue;
      if (!save.hasAbility(def.id)) {
        bus.emit('toast', { text: `${def.name} is still locked. Find it in the world.` });
        audio.play('deny');
        continue;
      }
      if (time < this.readyAt[def.id]) {
        audio.play('deny');
        continue;
      }
      this.useAbility(def.id, time);
    }
  }

  private useAbility(id: AbilityId, time: number): void {
    const def = ABILITIES.find((a) => a.id === id);
    if (!def) return;
    this.readyAt[id] = time + def.cooldownMs;
    bus.emit('ability:used', { slot: def.slot, cooldownMs: def.cooldownMs, durationMs: def.durationMs });

    if (id === 'flame') {
      audio.play('fire');
      // Fire where the player is pointing (8 directions), else straight ahead.
      const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      const aim = new Phaser.Math.Vector2(ax, ay);
      if (aim.lengthSq() === 0) aim.set(this.direction, 0);
      aim.normalize();
      new Shot(this.game, this.x + aim.x * 16, this.y + 4 + aim.y * 10, 'fire', {
        vx: aim.x * 430,
        vy: aim.y * 430,
        damage: 2 + gameState.flameBonus,
        friendly: true,
        ttl: 1100,
      });
      this.game.burst(this.x + aim.x * 14, this.y + 4 + aim.y * 14, 0xff8a3d, 6);
    } else if (id === 'unstoppable') {
      audio.play('shield');
      this.unstoppableUntil = time + def.durationMs;
      this.protect(time, def.durationMs);
      this.game.cameras.main.flash(160, 255, 230, 140);
    } else {
      this.moonNova(time, def.color);
    }
  }

  private moonNova(time: number, color: number): void {
    audio.play('shield');
    this.protect(time, 400);
    const r = NOVA.radius;
    const rect = new Phaser.Geom.Rectangle(this.x - r, this.y - r, r * 2, r * 2);
    this.game.meleeHit(rect, NOVA.damage + gameState.meleeBonus, new Set(), NOVA.knockback, this.x);
    this.game.cameras.main.shake(160, 0.007);
    this.game.burst(this.x, this.y, color, 20);
    const ring = this.scene.add
      .circle(this.x, this.y, r, color, 0.3)
      .setStrokeStyle(4, 0xfff2c8, 1)
      .setDepth(this.depth - 1);
    this.scene.tweens.add({
      targets: ring,
      scale: { from: 0.15, to: 1 },
      alpha: { from: 1, to: 0 },
      duration: 380,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private updateUnstoppable(time: number): void {
    if (!this.isUnstoppable(time)) {
      this.dropAura();
      return;
    }
    if (!this.aura) {
      this.aura = this.scene.add
        .image(this.x, this.y, 'particle')
        .setTint(0xffd166)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(this.depth - 1);
    }
    const left = this.unstoppableUntil - time;
    const flicker = left < 1000 ? 0.25 + 0.25 * Math.sin(time / 40) : 0.45 + 0.1 * Math.sin(time / 90);
    this.aura.setPosition(this.x, this.y + 2).setScale(5.2 + 0.4 * Math.sin(time / 120)).setAlpha(flicker);
    this.setAlpha(1);
    this.setTint(Math.floor(time / 90) % 2 ? 0xfff0a8 : 0xffd166);
    if (left < 40) this.clearTint();
  }

  private dropAura(): void {
    if (!this.aura) return;
    this.aura.destroy();
    this.aura = undefined;
    this.clearTint();
  }

  /* ------------------------------------------------------------- blocking */

  isBlocking(): boolean {
    return this.blocking;
  }

  private updateBlock(time: number): void {
    const want =
      input.blockHeld &&
      this.body.blocked.down &&
      !this.attack &&
      !this.dashing &&
      time >= this.guardBrokenUntil &&
      time >= this.hurtUntil;
    if (want && !this.blocking) this.blockSince = time;
    this.blocking = want;
    if (!want && this.guard < 100) this.guard = Math.min(100, this.guard + 0.07 * 16.7);

    if (want) {
      if (!this.shield) {
        this.shield = this.scene.add
          .ellipse(this.x, this.y, 10, 30, 0xcfe3ff, 0.8)
          .setStrokeStyle(2, 0xffffff, 1)
          .setDepth(this.depth + 1);
      }
      const parryWindow = time - this.blockSince < 160;
      this.shield
        .setPosition(this.x + this.direction * 15, this.y + 4)
        .setFillStyle(parryWindow ? 0xfff2a8 : 0xcfe3ff, 0.8)
        .setVisible(true);
    } else if (this.shield) {
      this.shield.setVisible(false);
    }
  }

  /**
   * Called before damage lands. Returns 'parry' (perfect timing: free, and the
   * attacker is punished), 'block' (damage negated, costs guard) or null.
   * Only attacks coming from in front can be blocked.
   */
  tryBlock(fromX: number, time: number, damage: number): 'parry' | 'block' | null {
    if (!this.blocking) return null;
    const facingIt = Math.sign(fromX - this.x) === this.direction || Math.abs(fromX - this.x) < 6;
    if (!facingIt) return null;

    if (time - this.blockSince < 160) {
      audio.play('shield');
      this.game.floatText(this.x, this.y - 30, 'PARRY!', '#fff2a8');
      this.game.burst(this.x + this.direction * 16, this.y, 0xfff2a8, 12);
      this.protect(time, 350);
      return 'parry';
    }

    this.guard -= 22 * damage;
    audio.play('hit');
    this.game.burst(this.x + this.direction * 16, this.y, 0xcfe3ff, 6);
    this.body.setVelocityX(-this.direction * 140);
    this.protect(time, 250);
    if (this.guard <= 0) {
      this.guard = 0;
      this.guardBrokenUntil = time + 1400;
      this.game.floatText(this.x, this.y - 30, 'GUARD BROKEN', '#ff9aa8');
      this.blocking = false;
      this.shield?.setVisible(false);
    }
    return 'block';
  }

  /* --------------------------------------------------------------- frames */

  override hurt(fromX: number, time: number): boolean {
    const hit = super.hurt(fromX, time);
    if (hit) {
      this.attack = null;
      this.endDash();
      this.hurtUntil = time + 260;
    }
    return hit;
  }

  private pickFrame(time: number): void {
    if (this.dead) return;
    let frame: number | null = null;

    if (time < this.hurtUntil) frame = KNIGHT_FRAMES.hurt;
    else if (this.dashing) frame = KNIGHT_FRAMES.dash;
    else if (this.blocking) frame = KNIGHT_FRAMES.windup;
    else if (this.attack) {
      const t = time - this.attack.start;
      if (this.attack.kind === 'heavy') {
        frame = t < this.attack.spec.windupMs ? KNIGHT_FRAMES.windup : KNIGHT_FRAMES.slam;
      } else {
        frame = KNIGHT_FRAMES.light;
      }
    }

    // A spin during the first part of a double jump.
    const spin = (time - this.lastAirJumpAt) / 330;
    if (frame === null && !this.body.blocked.down && spin >= 0 && spin < 1) {
      frame = KNIGHT_FRAMES.flip;
      this.setAngle(this.direction * spin * 360);
    } else {
      this.setAngle(0);
    }

    if (frame !== null) {
      this.anims.stop();
      this.setFrame(frame);
    }
  }
}
