import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TUNING } from '@/config/physics';
import { audio } from '@/core/audio';
import { burst, ghost } from '@/core/juice';
import { TEX } from '@/core/textures';
import { input } from '@/systems/InputManager';
import { approach, clamp } from '@/utils/math';
import type { PlayerSpec } from '@/content/player';

const CYAN = 0x3df5d8;

export const PLAYER_ANIM = {
  idle: 'player-idle',
  run: 'player-run',
  jump: 'player-jump',
  fall: 'player-fall',
  hurt: 'player-hurt',
  dash: 'player-dash',
  wall: 'player-wall',
} as const;

/**
 * CIPHER — the reference character controller, now with a full movement kit.
 *
 * The feel comes from six things working together:
 *   1. acceleration toward a target speed (not instant velocity)
 *   2. a variable-height jump (release early to cut the jump)
 *   3. coyote time (jump shortly after leaving a ledge)
 *   4. a jump buffer (press slightly before landing)
 *   5. a DECODE dash: a short, invulnerable burst that shreds enemies
 *   6. wall slide + wall jump, which refills the air dash
 *
 * All numbers live in src/config/physics.ts and are live-editable with `~`.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  readonly spec: PlayerSpec;
  dead = false;
  dashing = false;
  wallSliding = false;

  private coyote = 0;
  private buffer = 0;
  private jumpCutDone = true;
  private invulnUntil = 0;
  private facing = 1;

  private dashUntil = 0;
  private dashDir = 1;
  private dashReadyAt = 0;
  private airDashes = 1;
  private dashGhostAt = 0;
  private controlLockUntil = 0;
  private wallDir = 0;
  private dustAt = 0;
  private wasGrounded = true;
  private lastFallSpeed = 0;
  private halo: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number, spec: PlayerSpec) {
    super(scene, x, y, spec.texture, spec.anims.idle[0] ?? 0);
    this.spec = spec;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.player);
    this.body.setSize(spec.body.width, spec.body.height);
    this.body.setOffset(spec.body.offsetX, spec.body.offsetY);
    this.body.setCollideWorldBounds(false);
    this.play(PLAYER_ANIM.idle);

    // Soft additive halo so CIPHER stays readable against the neon city.
    this.halo = scene.add
      .image(x, y, TEX.glow)
      .setTint(CYAN)
      .setAlpha(0.22)
      .setScale(0.85)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.player - 1);
  }

  /** Facing direction: 1 = right, -1 = left. */
  get direction(): number {
    return this.facing;
  }

  /** 0..1 readiness of the dash, for the HUD. */
  get dashCharge(): number {
    const now = this.scene.time.now;
    if (now >= this.dashReadyAt) return 1;
    const total = TUNING.dashCooldownMs + TUNING.dashMs;
    return clamp(1 - (this.dashReadyAt - now) / total, 0, 1);
  }

  /** Whether an air dash is still available. */
  get hasAirDash(): boolean {
    return this.airDashes > 0;
  }

  isInvulnerable(time: number): boolean {
    return time < this.invulnUntil;
  }

  override update(time: number, delta: number): void {
    if (this.dead) return;

    this.halo.setPosition(this.x, this.y).setAlpha(this.dashing ? 0.4 : 0.22);

    const dt = Math.min(delta, 40) / 1000;
    const onGround = this.body.blocked.down;

    this.body.setMaxVelocity(TUNING.maxRun * 2.4, TUNING.maxFall);

    if (onGround) this.airDashes = 1;

    // --- coyote time + jump buffer -------------------------------------
    this.coyote = onGround ? TUNING.coyoteMs : Math.max(0, this.coyote - delta);
    if (input.consumeJump()) this.buffer = TUNING.jumpBufferMs;
    else this.buffer = Math.max(0, this.buffer - delta);
    if (input.jumpHeld && onGround && !this.wasGrounded) this.buffer = TUNING.jumpBufferMs;

    // --- dash -----------------------------------------------------------
    if (input.consumeDash()) this.tryDash(time, onGround);

    if (this.dashing) {
      if (time >= this.dashUntil) {
        this.endDash();
      } else {
        this.body.setVelocity(this.dashDir * TUNING.dashSpeed, 0);
        this.setFlipX(this.dashDir < 0);
        if (time > this.dashGhostAt) {
          this.dashGhostAt = time + 34;
          ghost(this.scene, this, CYAN);
        }
        this.play(PLAYER_ANIM.dash, true);
      }
    }

    // --- wall slide -----------------------------------------------------
    this.wallSliding = false;
    if (!onGround && !this.dashing && this.body.velocity.y > 30) {
      const pressingLeft = input.left && (this.body.blocked.left || this.body.touching.left);
      const pressingRight = input.right && (this.body.blocked.right || this.body.touching.right);
      if (pressingLeft || pressingRight) {
        this.wallDir = pressingLeft ? -1 : 1;
        this.wallSliding = true;
        this.airDashes = 1;
        this.body.setVelocityY(
          Math.min(this.body.velocity.y, TUNING.maxFall * TUNING.wallSlideFactor),
        );
        if (time > this.dustAt) {
          this.dustAt = time + 110;
          burst(this.scene, this.x + this.wallDir * 8, this.y + 8, {
            tint: 0x9dffef,
            quantity: 2,
            speedMin: 8,
            speedMax: 42,
            gravityY: 90,
            lifespan: 280,
            scale: 0.36,
          });
        }
      }
    }

    // --- horizontal movement -------------------------------------------
    if (!this.dashing) {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (time >= this.controlLockUntil) {
        const target = dir * TUNING.maxRun;
        const accel = onGround ? (dir !== 0 ? TUNING.runAccel : TUNING.runDecel) : TUNING.airAccel;
        this.body.setVelocityX(approach(this.body.velocity.x, target, accel * dt));
      }
      if (dir !== 0) {
        this.facing = dir;
        this.setFlipX(dir < 0);
      }
    }

    // --- jump ------------------------------------------------------------
    if (this.buffer > 0 && !this.dashing) {
      if (this.coyote > 0) {
        this.jump();
      } else if (this.wallSliding || this.body.blocked.left || this.body.blocked.right) {
        this.wallJump(time);
      } else if (this.tryAirJump()) {
        this.buffer = 0;
        this.jumpCutDone = false;
      }
    }

    // Release early => shorter hop. Only cut once per jump.
    if (!input.jumpHeld && !this.jumpCutDone && this.body.velocity.y < 0) {
      this.body.setVelocityY(this.body.velocity.y * TUNING.jumpCut);
      this.jumpCutDone = true;
    }

    // --- landing feedback -----------------------------------------------
    if (onGround && !this.wasGrounded && this.lastFallSpeed > 360) {
      audio.sfx('land');
      burst(this.scene, this.x, this.y + 12, {
        tint: 0xb9cde4,
        quantity: 4,
        speedMin: 20,
        speedMax: 90,
        gravityY: 260,
        lifespan: 260,
        scale: 0.4,
        angleMin: 200,
        angleMax: 340,
      });
    }
    if (!onGround) this.lastFallSpeed = Math.max(this.lastFallSpeed, this.body.velocity.y);
    if (onGround) this.lastFallSpeed = 0;
    this.wasGrounded = onGround;

    // --- animation --------------------------------------------------------
    if (!this.dashing) {
      const vx = Math.abs(this.body.velocity.x);
      if (this.wallSliding) {
        this.play(PLAYER_ANIM.wall, true);
      } else if (!onGround) {
        this.play(this.body.velocity.y < 0 ? PLAYER_ANIM.jump : PLAYER_ANIM.fall, true);
      } else if (vx > 18) {
        this.play(PLAYER_ANIM.run, true);
      } else {
        this.play(PLAYER_ANIM.idle, true);
      }
    }

    // --- invulnerability blink -------------------------------------------
    if (this.dashing) {
      this.setAlpha(0.92);
    } else {
      this.setAlpha(this.isInvulnerable(time) ? 0.45 + 0.25 * Math.sin(time / 55) : 1);
    }
  }

  private jump(): void {
    this.body.setVelocityY(-TUNING.jumpVelocity);
    this.buffer = 0;
    this.coyote = 0;
    this.jumpCutDone = false;
    audio.sfx('jump');
    burst(this.scene, this.x, this.y + 12, {
      tint: CYAN,
      quantity: 5,
      speedMin: 30,
      speedMax: 120,
      gravityY: 300,
      lifespan: 300,
      scale: 0.45,
      angleMin: 200,
      angleMax: 340,
    });
  }

  private wallJump(time: number): void {
    const away = this.wallDir !== 0 ? -this.wallDir : this.body.blocked.left ? 1 : -1;
    this.body.setVelocity(away * TUNING.wallJumpVX, -TUNING.wallJumpVY);
    this.controlLockUntil = time + 130;
    this.facing = away;
    this.setFlipX(away < 0);
    this.buffer = 0;
    this.jumpCutDone = false;
    this.wallSliding = false;
    this.airDashes = 1;
    audio.sfx('jump');
    burst(this.scene, this.x - away * 6, this.y + 6, {
      tint: 0x9dffef,
      quantity: 6,
      speedMin: 40,
      speedMax: 150,
      gravityY: 200,
      lifespan: 300,
      scale: 0.45,
      angleMin: away > 0 ? 20 : 160,
      angleMax: away > 0 ? 60 : 200,
    });
  }

  private tryDash(time: number, onGround: boolean): void {
    if (this.dead || this.dashing) return;
    if (time < this.dashReadyAt) return;
    if (!onGround && this.airDashes <= 0) return;

    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0) || this.facing;
    this.dashing = true;
    this.dashDir = dir;
    this.facing = dir;
    this.dashUntil = time + TUNING.dashMs;
    this.dashReadyAt = time + TUNING.dashCooldownMs + TUNING.dashMs;
    this.dashGhostAt = time;
    if (!onGround) this.airDashes -= 1;

    this.body.setAllowGravity(false);
    this.body.setVelocity(dir * TUNING.dashSpeed, 0);
    this.jumpCutDone = true;
    this.play(PLAYER_ANIM.dash, true);
    audio.sfx('dash');
    burst(this.scene, this.x - dir * 10, this.y, {
      tint: [CYAN, 0x7ff8e6],
      quantity: 7,
      speedMin: 40,
      speedMax: 170,
      gravityY: 0,
      lifespan: 280,
      scale: 0.5,
      angleMin: dir > 0 ? 160 : 20,
      angleMax: dir > 0 ? 200 : 60,
    });
  }

  private endDash(): void {
    this.dashing = false;
    this.body.setAllowGravity(true);
    this.body.setVelocityX(this.dashDir * TUNING.maxRun * 0.85);
  }

  /** A stomp bounce. Refills the air dash so chaining feels good. */
  bounce(strength = TUNING.stompBounce): void {
    if (this.dashing) this.endDash();
    this.body.setVelocityY(-strength);
    this.jumpCutDone = true;
    this.airDashes = 1;
  }

  springBounce(): void {
    if (this.dashing) this.endDash();
    this.body.setVelocityY(-TUNING.springVelocity);
    this.jumpCutDone = false;
    this.airDashes = 1;
  }

  /**
   * Extension hook for extra air jumps.
   *
   * The default does nothing. Override it in a `Player` subclass, apply your
   * own upward velocity, and return `true` when you have handled the press.
   */
  protected tryAirJump(): boolean {
    return false;
  }

  /**
   * Take a hit. Returns false when still invulnerable (nothing happened) or
   * while dashing — the dash is a phase-through ability.
   */
  hurt(fromX: number, time: number): boolean {
    if (this.dead || this.isInvulnerable(time) || this.dashing) return false;

    this.invulnUntil = time + TUNING.invulnMs;
    const away = this.x < fromX ? -1 : 1;
    this.body.setVelocity(away * TUNING.knockbackX, -TUNING.knockbackY);
    this.play(PLAYER_ANIM.hurt, true);

    this.setTint(0xff8a8a);
    this.scene.time.delayedCall(150, () => this.clearTint());
    audio.sfx('hurt');
    return true;
  }

  /** Death animation. The scene decides when to restart. */
  kill(): void {
    if (this.dead) return;
    this.dead = true;
    this.dashing = false;
    this.body.setAllowGravity(true);
    this.body.checkCollision.none = true;
    this.body.setVelocity(0, -280);
    this.play(PLAYER_ANIM.hurt, true);
    this.setTint(0xff6b6b);
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      angle: 26,
      y: this.y - 44,
      duration: 620,
      delay: 90,
    });
  }
}
