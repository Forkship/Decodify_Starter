import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { audio } from '@/core/audio';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Base class for anything the player can stomp.
 *
 * Subclasses implement `tick(time, delta)` and get physics, death handling and
 * a squashed "defeated" animation for free.
 *
 * Adding a new enemy is three small steps — see docs/CHALLENGES.md, challenge 2.
 */
export abstract class Enemy extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  alive = true;
  points = 100;
  /** Health. The sword does 1+ damage per hit; a stomp does 1. */
  hp = 1;
  /** Souls dropped on defeat. */
  souls = 10;
  /** Health lost by the player on contact. */
  contactDamage = 1;
  /** AI is paused until this time after a hit (flinch). */
  protected stunUntil = 0;
  /** How fast the enemy patrols, px/s. */
  speed = 60;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string, frame = 0) {
    super(scene, x, y, texture, frame);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.enemies);
    this.body.setCollideWorldBounds(false);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.alive && time >= this.stunUntil) this.tick(time, delta);
  }

  /** The player to hunt / shoot at. */
  protected get target(): Phaser.Physics.Arcade.Sprite | undefined {
    return (this.scene as GameScene).player;
  }

  /** Re-apply the enemy's own colour after a hit flash. */
  protected restoreTint(): void {
    this.clearTint();
  }

  /**
   * Take a hit from the sword, a fireball or a stomp. Flashes, flinches,
   * knocks back and defeats the enemy at 0 health. Returns true if it landed.
   */
  takeHit(damage: number, fromX: number, knockback = 170): boolean {
    if (!this.alive) return false;
    this.hp -= damage;
    (this.scene as GameScene).floatText(this.x, this.y - 22, `${damage}`, '#ffffff');
    if (this.hp <= 0) {
      this.kill();
      return true;
    }
    audio.play('hit');
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => {
      if (this.active) this.restoreTint();
    });
    const away = this.x < fromX ? -1 : 1;
    this.body.setVelocityX(away * knockback);
    if (this.body.allowGravity && this.body.blocked.down) this.body.setVelocityY(-140);
    this.stunUntil = this.scene.time.now + 260;
    return true;
  }

  /** Shoved off a raised shield: stagger back for a moment, no damage. */
  repel(side: number): void {
    this.body.setVelocityX(side * 190);
    this.stunUntil = Math.max(this.stunUntil, this.scene.time.now + 420);
  }

  protected abstract tick(time: number, delta: number): void;

  /** Stomped: flatten, fade, then remove. */
  kill(): void {
    if (!this.alive) return;
    this.alive = false;
    (this.scene as GameScene).enemyDefeated(this);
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
}
