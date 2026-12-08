import Phaser from 'phaser';
import { QTEX } from '@/core/questTextures';
import { Pickup } from '@/entities/pickups/Pickup';
import type { GameScene } from '@/scenes/GameScene';

/** Grants a mid-air double jump for the rest of the level. */
export class SkyGem extends Pickup {
  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, QTEX.gem);
    this.body.setSize(20, 20);
    this.body.setOffset(2, 2);
    // A soft halo makes the gem easy to spot.
    const halo = scene.add
      .image(x, y, QTEX.glow)
      .setTint(0x9be7ff)
      .setAlpha(0.55)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(this.depth - 1);
    scene.tweens.add({
      targets: halo,
      scale: { from: 0.7, to: 1.1 },
      alpha: { from: 0.35, to: 0.65 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });
    this.once('destroy', () => halo.destroy());
  }

  protected apply(): void {
    this.gameScene.grantDoubleJump(this.x, this.y);
  }
}
