import { TUNING } from '@/config/physics';
import { playSfx } from '@/core/sfx';
import { PLAYER_ANIM, Player } from '@/entities/Player';
import { input } from '@/systems/InputManager';
import { cancelDash, createDashState, refillDash as grantDashCharge, stepDash } from '@/utils/dash';
import type { GameScene } from '@/scenes/GameScene';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR CHARACTER LIVES HERE                                       │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * The hero sheet is 8 frames of 32×32 in this order:
 *
 *   0 idle | 1 2 3 4 run | 5 jump | 6 fall | 7 hurt
 *
 * To use your own art:
 *   1. draw/save a PNG with that exact layout (256×32)
 *   2. load it in PreloadScene:  this.load.spritesheet('my-hero', 'assets/hero.png', { frameWidth: 32, frameHeight: 32 })
 *   3. set `texture: 'my-hero'` below
 *
 * To change abilities, subclass Player and return it from `createPlayer`.
 * docs/EXTENDING.md walks through both.
 */
export interface PlayerSpec {
  texture: string;
  body: { width: number; height: number; offsetX: number; offsetY: number };
  anims: {
    idle: number[];
    run: number[];
    jump: number[];
    fall: number[];
    hurt: number[];
  };
  runFrameRate: number;
}

export const PLAYER_SPEC: PlayerSpec = {
  // TODO(workshop): change this to your own spritesheet key (challenge 4).
  texture: 'hero',
  body: { width: 16, height: 24, offsetX: 8, offsetY: 5 },
  anims: {
    idle: [0],
    run: [1, 2, 3, 4],
    jump: [5],
    fall: [6],
    hurt: [7],
  },
  runFrameRate: 12,
};

class AirDashPlayer extends Player {
  private dash = createDashState();
  private trailCooldownMs = 0;

  override update(time: number, delta: number): void {
    if (this.dead) {
      this.dash = cancelDash(this.dash);
      this.clearStreamPushX();
      return;
    }

    const heldDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const facing = heldDir !== 0 ? heldDir : this.direction;

    const result = stepDash(this.dash, {
      deltaMs: delta,
      dashPressed: input.consumeDash(),
      onGround: this.body.blocked.down,
      facing,
      dashMs: TUNING.dashMs,
    });
    this.dash = result.state;

    if (result.started) {
      playSfx('dash');
      this.setFlipX(this.dash.dir < 0);
      this.trailCooldownMs = 0;
    }

    if (result.active) {
      this.body.setAllowGravity(false);
      this.body.setMaxVelocity(Math.max(TUNING.maxRun * 2.2, TUNING.dashSpeed), TUNING.maxFall);
      this.body.setVelocity(this.dash.dir * TUNING.dashSpeed, 0);
      this.play(PLAYER_ANIM.jump, true);
      this.setAlpha(this.isInvulnerable(time) ? 0.45 + 0.25 * Math.sin(time / 55) : 1);

      this.trailCooldownMs -= delta;
      if (this.trailCooldownMs <= 0) {
        this.trailCooldownMs = 28;
        this.spawnAfterimage();
      }
      this.clearStreamPushX();
      return;
    }

    if (result.ended) {
      this.body.setAllowGravity(true);
    }

    super.update(time, delta);
  }

  override bounce(strength?: number): void {
    if (this.dash.remainingMs > 0) {
      this.dash = cancelDash(this.dash);
      this.body.setAllowGravity(true);
    }
    super.bounce(strength);
    this.dash = grantDashCharge(this.dash);
  }

  override refillDash(): boolean {
    if (this.dash.charges >= 1) return false;
    this.dash = grantDashCharge(this.dash);
    return true;
  }

  override springBounce(): void {
    if (this.dash.remainingMs > 0) {
      this.dash = cancelDash(this.dash);
      this.body.setAllowGravity(true);
    }
    super.springBounce();
  }

  override hurt(fromX: number, time: number): boolean {
    const hit = super.hurt(fromX, time);
    if (hit && this.dash.remainingMs > 0) {
      this.dash = cancelDash(this.dash);
      this.body.setAllowGravity(true);
    }
    return hit;
  }

  override teleportTo(x: number, y: number): void {
    if (this.dash.remainingMs > 0) {
      this.dash = cancelDash(this.dash);
    }
    this.trailCooldownMs = 0;
    super.teleportTo(x, y);
  }

  private spawnAfterimage(): void {
    const ghost = this.scene.add
      .sprite(this.x, this.y, this.texture.key, this.frame.name)
      .setFlipX(this.flipX)
      .setDepth(this.depth - 1)
      .setTint(0x7ef2d0)
      .setAlpha(0.55);

    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      scale: 0.85,
      duration: 140,
      onComplete: () => ghost.destroy(),
    });
  }
}

/** Swap this for your own subclass to change how the hero moves. */
export function createPlayer(scene: GameScene, x: number, y: number): Player {
  return new AirDashPlayer(scene, x, y, PLAYER_SPEC);
}
