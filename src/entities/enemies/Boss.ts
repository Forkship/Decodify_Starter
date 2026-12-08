import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import { bus } from '@/core/EventBus';
import { audio } from '@/core/audio';
import { burst, flash, hitStop, shake } from '@/core/juice';
import { Enemy } from '@/entities/Enemy';
import { Bug } from '@/entities/enemies/Bug';
import type { GameScene } from '@/scenes/GameScene';

type BossState = 'intro' | 'roam' | 'windup' | 'slam' | 'stun' | 'dead';
type Attack = 'shoot' | 'slam' | 'summon';

/**
 * THE KERNEL — the sector 05 boss.
 *
 * A small, readable state machine:
 *   intro -> roam -> windup -> (shoot | slam | summon) -> roam
 * The slam leaves it stunned on the floor: that is the damage window. Stomping
 * its core or dashing through it during any window hurts it, with a short
 * invulnerability between hits so the fight has rhythm instead of cheese.
 *
 * It never relies on randomness the player can't read: every attack has a
 * telegraph (white tint + hot core frame) before it lands.
 */
export class Boss extends Enemy {
  readonly bossName: string;
  readonly maxHp = 8;
  hp = 8;

  private mode: BossState = 'intro';
  private stateUntil = 0;
  private nextAttackAt = 0;
  private hitCooldownUntil = 0;
  private pending: Attack = 'shoot';
  private lastAttack: Attack | null = null;
  private phase = 1;
  private phaseTint = 0xff2f7d;

  constructor(scene: GameScene, x: number, y: number, name = 'THE KERNEL') {
    super(scene, x, y, TEX.boss, 0);
    this.bossName = name;

    this.body.setSize(46, 52);
    this.body.setOffset(9, 9);
    this.body.setMaxVelocity(260, 980);
    this.body.pushable = false;
    this.body.setDragX(900);

    this.points = 2500;
    this.stompable = false;
    this.pulseKillable = false;
    this.dashKillable = false;
    this.setDepth(DEPTH.enemies + 1);

    scene.groups.enemies.add(this);
    scene.boss = this;

    this.stateUntil = scene.time.now + 1000;
    this.nextAttackAt = scene.time.now + 1500;

    scene.events.once('shutdown', () => {
      if (scene.boss === this) scene.boss = undefined;
    });
  }

  /** Can the boss be damaged right now? */
  canBeHit(time: number): boolean {
    return this.mode !== 'dead' && time >= this.hitCooldownUntil;
  }

  /**
   * Take one point of damage. Returns false during the i-frame window (the
   * player still gets the bounce/juice from the scene, just no damage).
   */
  takeHit(time: number): boolean {
    if (!this.canBeHit(time)) return false;

    this.hitCooldownUntil = time + 780;
    this.hp = Math.max(0, this.hp - 1);
    audio.sfx('bossHit');
    bus.emit('boss:changed', {
      active: true,
      name: this.bossName,
      hp: this.hp,
      maxHp: this.maxHp,
    });

    this.setTint(0xffffff);
    burst(this.scene, this.x, this.y, {
      tint: [0xffffff, 0xff2f7d, 0xffc24a],
      quantity: 14,
      speedMin: 90,
      speedMax: 300,
      gravityY: 220,
      lifespan: 520,
      scale: 0.6,
      blendMode: 'ADD',
    });
    this.scene.time.delayedCall(110, () => {
      if (this.mode === 'dead') return;
      this.setTint(this.phaseTint);
    });

    if (this.hp === 0) {
      this.defeat();
    } else if (this.phase === 1 && this.hp <= Math.floor(this.maxHp / 2)) {
      this.enterPhaseTwo();
    }
    return true;
  }

  protected tick(time: number): void {
    if (this.mode === 'dead') return;

    const scene = this.scene as GameScene;
    const player = scene.player;
    if (player) this.setFlipX(player.x < this.x);

    switch (this.mode) {
      case 'intro': {
        this.setVelocityX(0);
        if (time > this.stateUntil) this.enter('roam', time, 700);
        break;
      }
      case 'roam': {
        if (!player) break;
        const dx = player.x - this.x;
        if (Math.abs(dx) > 110) {
          this.setVelocityX(Math.sign(dx) * (this.phase === 2 ? 88 : 62));
        } else {
          this.setVelocityX(0);
        }
        if (time > this.nextAttackAt) this.beginAttack(time);
        break;
      }
      case 'windup': {
        this.setVelocityX(0);
        if (time > this.stateUntil) this.executeAttack(time);
        break;
      }
      case 'slam': {
        if (time > this.stateUntil && this.body.blocked.down && this.body.velocity.y >= 0) {
          this.landSlam(time);
        }
        break;
      }
      case 'stun': {
        this.setVelocityX(0);
        if (time > this.stateUntil) this.enter('roam', time, this.phase === 2 ? 700 : 1000);
        break;
      }
    }
  }

  private enter(state: BossState, time: number, duration: number): void {
    this.mode = state;
    this.stateUntil = time + duration;
  }

  private beginAttack(time: number): void {
    const roll = Math.random();
    let attack: Attack;
    if (this.phase === 2) {
      attack = roll < 0.45 ? 'shoot' : roll < 0.8 ? 'slam' : 'summon';
    } else {
      attack = roll < 0.5 ? 'shoot' : roll < 0.85 ? 'slam' : 'summon';
    }
    if (attack === this.lastAttack && attack === 'summon') attack = 'shoot';
    this.lastAttack = attack;
    this.pending = attack;

    this.setTint(0xffe6ef);
    this.setFrame(1);
    this.enter('windup', time, attack === 'slam' ? 380 : 440);
  }

  private executeAttack(time: number): void {
    const scene = this.scene as GameScene;
    const player = scene.player;
    this.clearTint();

    if (this.pending === 'shoot' && player) {
      this.volley(player);
      this.nextAttackAt = time + (this.phase === 2 ? 1250 : 1650);
      this.enter('roam', time, 0);
    } else if (this.pending === 'slam') {
      this.mode = 'slam';
      this.stateUntil = time + 260;
      const direction = player ? Math.sign(player.x - this.x) || 1 : 1;
      this.body.setVelocity(direction * 130, -640);
      this.nextAttackAt = time + (this.phase === 2 ? 1500 : 1900);
    } else {
      this.summon();
      this.nextAttackAt = time + 2100;
      this.enter('roam', time, 0);
    }

    scene.time.delayedCall(200, () => {
      if (this.mode !== 'dead') this.setFrame(0);
    });
  }

  private volley(player: Phaser.GameObjects.Sprite): void {
    const scene = this.scene as GameScene;
    const angle = Math.atan2(player.y - 18 - this.y, player.x - this.x);
    const speed = 270;
    const spread = this.phase === 2 ? [-0.26, 0, 0.26] : [-0.18, 0.18];
    spread.forEach((offset) => {
      scene.spawnBullet(
        this.x,
        this.y - 6,
        Math.cos(angle + offset) * speed,
        Math.sin(angle + offset) * speed,
        0xff2f7d,
      );
    });
    shake(scene, 90, 0.004);
  }

  private summon(): void {
    const scene = this.scene as GameScene;
    [-74, 74].forEach((offset, index) => {
      const bug = new Bug(scene, this.x + offset, this.y - 26 + index * 4);
      burst(scene, bug.x, bug.y, {
        tint: 0xa8ff4a,
        quantity: 8,
        speedMin: 60,
        speedMax: 200,
        gravityY: 200,
        lifespan: 380,
        scale: 0.5,
      });
    });
    flash(scene, 0x9a6cff, 120);
  }

  private landSlam(time: number): void {
    const scene = this.scene as GameScene;
    this.setFrame(1);
    shake(scene, 240, 0.014);
    hitStop(scene, 60);
    burst(scene, this.x, this.y + 30, {
      tint: [0xffc24a, 0xff2f7d],
      quantity: 22,
      speedMin: 100,
      speedMax: 340,
      gravityY: 620,
      lifespan: 520,
      scale: 0.7,
    });

    // Two ground shockwaves: jump over them, then punish the stunned Kernel.
    scene.spawnBullet(this.x - 24, this.y + 22, -340, 0, 0xffc24a);
    scene.spawnBullet(this.x + 24, this.y + 22, 340, 0, 0xffc24a);

    this.enter('stun', time, this.phase === 2 ? 780 : 1050);
    this.nextAttackAt = time + (this.phase === 2 ? 800 : 1200);

    scene.time.delayedCall(260, () => {
      if (this.mode !== 'dead') this.setFrame(0);
    });
  }

  private enterPhaseTwo(): void {
    this.phase = 2;
    this.phaseTint = 0xff8a3d;
    this.setTint(this.phaseTint);
    this.maxHpValuePulse();
    flash(this.scene, 0xff8a3d, 200);
    shake(this.scene, 300, 0.012);
    audio.sfx('explode');
    (this.scene as GameScene).showToast('THE KERNEL IS OVERCLOCKING');
    this.nextAttackAt = Math.min(this.nextAttackAt, this.scene.time.now + 700);
  }

  private maxHpValuePulse(): void {
    // A quick scale punch so the phase change reads even without a bar.
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.12,
      scaleY: 0.94,
      duration: 120,
      yoyo: true,
      ease: 'Sine.easeInOut',
    });
  }

  private defeat(): void {
    this.mode = 'dead';
    this.alive = false;
    this.body.enable = false;
    this.setVelocity(0, 0);
    this.setTint(0xffffff);

    bus.emit('boss:changed', {
      active: false,
      name: this.bossName,
      hp: 0,
      maxHp: this.maxHp,
    });

    const scene = this.scene as GameScene;
    flash(scene, 0xffffff, 320);
    shake(scene, 520, 0.02);
    audio.sfx('explode');

    for (let i = 0; i < 5; i++) {
      scene.time.delayedCall(i * 120, () => {
        burst(scene, this.x + Phaser.Math.Between(-42, 42), this.y + Phaser.Math.Between(-30, 30), {
          tint: [0xffffff, 0xff2f7d, 0xffc24a, 0x3df5d8],
          quantity: 16,
          speedMin: 90,
          speedMax: 360,
          gravityY: 380,
          lifespan: 620,
          scale: 0.75,
          blendMode: 'ADD',
        });
      });
    }

    scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      angle: 12,
      duration: 900,
      ease: 'Cubic.easeIn',
      onComplete: () => this.destroy(),
    });

    scene.notifyBossDefeated();
  }
}
