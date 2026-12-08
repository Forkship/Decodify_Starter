import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { burst } from '@/core/juice';
import type { GameScene } from '@/scenes/GameScene';

export interface GoalOptions {
  /**
   * Locked exits exist in a sealed state: touching them gives feedback but does
   * not finish the level. The boss arena unlocks its exit when the Kernel dies.
   */
  locked?: boolean;
}

/**
 * The exit node. Its origin is at the bottom so it always stands on the floor
 * of the tile it was placed in.
 */
export class Goal extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  locked: boolean;
  private pulse?: Phaser.Tweens.Tween;

  constructor(scene: GameScene, x: number, y: number, options: GoalOptions = {}) {
    super(scene, x, y, TEX.goal);
    this.locked = options.locked ?? false;

    this.setOrigin(0.5, 1);
    this.y = y + GAME.TILE_SIZE / 2;
    this.setDepth(DEPTH.items);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    // A generous body: this is a door, not a precision target.
    this.body.setSize(40, 92);
    this.body.updateFromGameObject();

    this.pulse = scene.tweens.add({
      targets: this,
      scaleX: 1.035,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    if (this.locked) this.showLockedState();
  }

  private showLockedState(): void {
    this.setTint(0xff2f7d);
    this.setAlpha(0.55);
    this.scene.tweens.add({
      targets: this,
      alpha: { from: 0.4, to: 0.7 },
      duration: 720,
      yoyo: true,
      repeat: -1,
    });
  }

  /** Called by the game scene when the boss dies. */
  unlock(): void {
    if (!this.locked) return;
    this.locked = false;
    this.clearTint();
    this.scene.tweens.killTweensOf(this);
    this.pulse = this.scene.tweens.add({
      targets: this,
      scaleX: 1.035,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 300,
    });

    burst(this.scene, this.x, this.y - 40, {
      tint: [0x3df5d8, 0x9dffef, 0xffffff],
      quantity: 24,
      speedMin: 80,
      speedMax: 300,
      gravityY: -60,
      lifespan: 900,
      scale: 0.7,
      blendMode: 'ADD',
    });
  }

  override destroy(fromScene?: boolean): void {
    this.pulse?.remove();
    this.pulse = undefined;
    super.destroy(fromScene);
  }
}
