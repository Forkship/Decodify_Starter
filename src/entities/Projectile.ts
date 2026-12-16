import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A straight, gravity-free shot fired by the Shooter enemy.
 *
 * It hurts the player on contact and is removed when it hits solid ground or
 * leaves the world. Projectiles are never stompable — dodge them.
 */
export class Projectile extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  constructor(scene: GameScene, x: number, y: number, vx: number, vy: number) {
    super(scene, x, y, TEX.particle);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Join the group before configuring the body: groups apply their own
    // defaults to new members.
    scene.groups.projectiles.add(this);

    this.setDepth(DEPTH.hazards + 1);
    this.setTint(0x7fd4ff);
    this.body.setAllowGravity(false);
    this.body.setCircle(4);
    this.setVelocity(vx, vy);

    scene.time.delayedCall(2600, () => {
      if (this.active) this.destroy();
    });
  }
}
