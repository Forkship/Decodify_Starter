import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A collectible coin. Bobs gently, pops when collected.
 *
 * Coins live in `scene.groups.coins`, which the game scene overlaps against
 * the player. Add new collectibles the same way.
 *
 * Each coin gets a stable `id` (levelId:coin:index) so it can be tracked
 * across death restarts — collected coins do not reappear.
 */
export class Coin extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  /** Stable collectible ID, set by the level loader from the object index. */
  id = '';
  collected = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.coin);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(18, 18);
    this.body.setOffset(3, 3);

    scene.groups.coins.add(this);

    // A tiny per-coin offset keeps a row of coins from bobbing in lockstep.
    scene.tweens.add({
      targets: this,
      y: y - 4,
      duration: 700,
      delay: Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /** Removes the coin without the pop effect (used for pre-collected coins). */
  removeSilently(): void {
    this.collected = true;
    this.body.enable = false;
    this.scene.tweens.killTweensOf(this);
    this.destroy();
  }

  collect(): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.body.enable = false;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      y: this.y - 18,
      alpha: 0,
      scale: 1.7,
      duration: 220,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
