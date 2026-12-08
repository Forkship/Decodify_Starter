import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import type { GameScene } from '@/scenes/GameScene';

export type ShotKind = 'petal' | 'poison' | 'thorn' | 'shock' | 'fire';

const TEXTURE: Record<ShotKind, string> = {
  petal: 'shot-petal',
  poison: 'shot-poison',
  thorn: 'shot-thorn',
  shock: 'shot-shock',
  fire: 'shot-fire',
};

export interface ShotOptions {
  vx: number;
  vy?: number;
  damage: number;
  /** Player shots hurt enemies; everything else hurts the player. */
  friendly?: boolean;
  /** Affected by gravity (lobbed poison). */
  gravity?: boolean;
  ttl?: number;
}

/** One projectile: petals, thorns, poison, shockwaves and the player's fireballs. */
export class Shot extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  readonly kind: ShotKind;
  readonly damage: number;
  readonly friendly: boolean;
  /** Piercing shots (shockwaves) keep going after hitting the player. */
  readonly piercing: boolean;

  constructor(scene: GameScene, x: number, y: number, kind: ShotKind, options: ShotOptions) {
    super(scene, x, y, TEXTURE[kind]);
    this.kind = kind;
    this.damage = options.damage;
    this.friendly = options.friendly ?? false;
    this.piercing = kind === 'shock';

    scene.add.existing(this);
    scene.physics.add.existing(this);
    (this.friendly ? scene.groups.playerShots : scene.groups.enemyShots).add(this);

    this.setDepth(DEPTH.effects - 2);
    this.body.setAllowGravity(options.gravity ?? false);
    this.body.setVelocity(options.vx, options.vy ?? 0);
    if (kind === 'shock') {
      this.body.setSize(26, 22);
    } else {
      this.body.setSize(10, 10);
    }
    this.setFlipX(options.vx < 0);
    if (kind === 'thorn' || kind === 'petal') {
      this.setRotation(Math.atan2(options.vy ?? 0, options.vx));
    }
    if (kind === 'fire') {
      scene.tweens.add({ targets: this, scale: { from: 0.9, to: 1.2 }, duration: 120, yoyo: true, repeat: -1 });
    }

    scene.time.delayedCall(options.ttl ?? 2600, () => this.pop(false));
  }

  /** Remove the shot, optionally with a little burst. */
  pop(burst = true): void {
    if (!this.active) return;
    if (burst) {
      const tint = this.kind === 'fire' ? 0xff8a3d : this.kind === 'poison' ? 0x8bd450 : 0xff9ccf;
      (this.scene as GameScene).burst(this.x, this.y, tint, 5);
    }
    this.destroy();
  }
}

/**
 * Launch velocity for a lobbed shot that lands about `dx` px away (same height).
 * Used by poison spores and the Mycelium King.
 */
export function lob(dx: number, vy = -520, maxVx = 300): { vx: number; vy: number } {
  const g = 1900;
  const t = (2 * Math.abs(vy)) / g;
  return { vx: Math.max(-maxVx, Math.min(maxVx, dx / t)), vy };
}
