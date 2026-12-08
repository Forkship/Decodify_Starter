import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Base class for collectibles that do something when touched.
 *
 * A pickup lives in `scene.groups.pickups`; GameScene overlaps the group with
 * the player and calls `tryCollect()`. Subclasses decide what happens in
 * `apply()` and whether they can be collected right now in `canCollect()`
 * (a heart is ignored while the player is at full health, for example).
 *
 * To add your own: extend this, register it in src/content/index.ts.
 */
export abstract class Pickup extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  collected = false;
  protected readonly gameScene: GameScene;

  constructor(scene: GameScene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
    this.gameScene = scene;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    scene.groups.pickups.add(this);
    // The group resets gravity flags when a body joins, so set them again.
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);

    scene.tweens.add({
      targets: this,
      y: y - 5,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /** Override to refuse collection (return false). */
  canCollect(): boolean {
    return true;
  }

  /** What the pickup does. Called once. */
  protected abstract apply(): void;

  tryCollect(): boolean {
    if (this.collected || !this.canCollect()) return false;
    this.collected = true;
    this.body.enable = false;
    this.scene.tweens.killTweensOf(this);
    this.apply();
    this.scene.tweens.add({
      targets: this,
      y: this.y - 26,
      alpha: 0,
      scale: 1.8,
      duration: 260,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
