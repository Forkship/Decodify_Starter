import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A hostile data packet. Sentries and the Kernel fire these.
 *
 * Projectiles are destroyed by terrain, by the player's dash, by a DECODE
 * pulse, or when they expire. All of that wiring lives in GameScene.
 */
export class Projectile extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  readonly hostile = true;

  constructor(scene: GameScene, x: number, y: number, vx: number, vy: number, tint = 0xff2f7d) {
    super(scene, x, y, TEX.bullet);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.items + 2);
    this.setTint(tint);
    this.setBlendMode(Phaser.BlendModes.ADD);
    this.body.setAllowGravity(false);
    this.body.setSize(10, 10);
    this.body.setOffset(1, 1);
    this.body.setCircle(5, 1, 1);
    this.setVelocity(vx, vy);

    scene.tweens.add({ targets: this, angle: 360, duration: 620, repeat: -1 });
    scene.groups.projectiles.add(this);

    scene.time.delayedCall(4200, () => {
      if (this.active) this.destroy();
    });
  }
}
