import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { NTEX } from '@/core/knightTextures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * The exit: a black portal. Its origin is at the bottom so it always stands on the floor of
 * the tile it was placed in.
 */
export class Goal extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private sparks: Phaser.GameObjects.Particles.ParticleEmitter;

  /** A locked exit is greyed out and refuses to finish the level. */
  setLocked(locked: boolean): void {
    if (locked) {
      this.setTint(0x55586e).setAlpha(0.55);
      this.sparks.stop();
      return;
    }
    this.clearTint().setAlpha(1);
    this.sparks.start();
    this.scene.tweens.add({
      targets: this,
      scaleY: { from: 1.15, to: 1 },
      duration: 320,
      ease: 'Back.easeOut',
    });
  }

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, NTEX.portal);
    this.setOrigin(0.5, 1);
    this.y = y + GAME.TILE_SIZE / 2;
    this.setDepth(DEPTH.items);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    // Step *into* the portal, not just near its glow.
    this.body.setSize(24, 80);

    // Motes drawn into the dark.
    this.sparks = scene.add
      .particles(this.x, this.y - 48, 'particle', {
        x: { min: -44, max: 44 },
        y: { min: -56, max: 56 },
        moveToX: 0,
        moveToY: 0,
        lifespan: 900,
        scale: { start: 0.6, end: 0 },
        tint: [0xb46eff, 0xe0c2ff],
        frequency: 70,
      })
      .setDepth(DEPTH.items + 1);

    scene.tweens.add({
      targets: this,
      scaleX: 1.04,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
