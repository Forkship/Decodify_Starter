import Phaser from 'phaser';
import { DEPTH } from '@/config/game';

/**
 * Base class for anything the player can stomp.
 *
 * Subclasses implement `tick(time, delta)` and get physics, death handling and
 * a squashed "defeated" animation for free.
 *
 * Combat vocabulary:
 *  - `stompable`   — landing on its head kills it
 *  - `dashKillable`— a DECODE dash through it kills it
 *  - `pulseKillable`— a DECODE pulse disintegrates it
 *
 * See docs/DESIGN.md for the roster.
 */
export abstract class Enemy extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  alive = true;
  points = 100;
  /** How fast the enemy patrols, px/s. */
  speed = 60;
  stompable = true;
  dashKillable = true;
  pulseKillable = false;
  /** Phasing enemies ignore terrain collision but can still overlap the player. */
  phasing = false;
  /** Set by a pulse; while in the future, scripted attacks hold fire. */
  stunnedUntil = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string, frame = 0) {
    super(scene, x, y, texture, frame);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.enemies);
    this.body.setCollideWorldBounds(false);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.alive) this.tick(time, delta);
  }

  protected abstract tick(time: number, delta: number): void;

  /** Stomped: flatten, fade, then remove. */
  kill(): void {
    if (!this.alive) return;
    this.alive = false;
    this.body.checkCollision.none = true;
    this.body.setVelocity(0, 0);
    this.body.setAllowGravity(false);
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.15,
      alpha: 0,
      y: this.y + 10,
      duration: 160,
      onComplete: () => this.destroy(),
    });
  }

  /** Dashed or pulsed: glitch out instead of squashing. */
  disintegrate(tint = 0x3df5d8): void {
    if (!this.alive) return;
    this.alive = false;
    this.body.checkCollision.none = true;
    this.body.enable = false;
    this.setTint(tint);
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.6,
      scaleY: 0.2,
      duration: 200,
      ease: 'Cubic.easeOut',
      onComplete: () => this.destroy(),
    });
  }

  stun(ms: number): void {
    this.stunnedUntil = Math.max(this.stunnedUntil, this.scene.time.now + ms);
  }

  isStunned(time: number): boolean {
    return time < this.stunnedUntil;
  }
}
