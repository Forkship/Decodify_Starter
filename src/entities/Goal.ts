import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * The exit. Its origin is at the bottom so it always stands on the floor of
 * the tile it was placed in.
 *
 * A level can place a `"hidden": true` goal for a boss arena. It stays
 * invisible and non-colliding until `activate()` is called.
 */
export class Goal extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  constructor(scene: GameScene, x: number, y: number, hidden = false) {
    super(scene, x, y, TEX.goal);
    this.setOrigin(0.5, 1);
    this.y = y + GAME.TILE_SIZE / 2;
    this.setDepth(DEPTH.items);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    scene.tweens.add({
      targets: this,
      scaleX: 1.04,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    if (hidden) this.deactivate();
  }

  deactivate(): void {
    this.body.enable = false;
    this.setVisible(false);
    this.setActive(false);
  }

  activate(): void {
    this.setVisible(true);
    this.setActive(true);
    this.body.enable = true;
    this.scene.tweens.add({
      targets: this,
      alpha: { from: 0, to: 1 },
      scale: { from: 0.4, to: 1 },
      duration: 420,
      ease: 'Back.easeOut',
    });
  }

  /**
   * Enable the exit collider without showing the flag sprite. Used by boss
   * arenas whose victory backdrop already reveals a painted exit portal.
   */
  activateSilently(): void {
    this.setVisible(false);
    this.setActive(true);
    this.body.enable = true;
  }
}
