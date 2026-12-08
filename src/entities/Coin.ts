import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import { audio } from '@/core/audio';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A data bit. Bobs gently, pops when collected.
 *
 * Coins live in `scene.groups.coins`, which the game scene overlaps against
 * the player. Add new collectibles the same way (see Datashard).
 */
export class Coin extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  collected = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.coin);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(14, 14);
    this.body.setOffset(2, 2);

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

  collect(silent = false): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.body.enable = false;
    if (!silent) audio.sfx('coin');
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      y: this.y - 16,
      alpha: 0,
      scale: 1.8,
      duration: 220,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
