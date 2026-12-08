import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A thrown "null" / "NaN". Flies in an arc and disappears when its timer runs
 * out or it leaves the world. Touching it hurts.
 */
export class BossProjectile extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    targetX: number,
    targetY: number,
    speed: number,
    lift: number,
    label: 'null' | 'NaN',
  ) {
    const asset = label === 'null' ? 'asset-boss-null' : 'asset-boss-nan';
    const key = scene.textures.exists(asset) ? asset : (label === 'null' ? TEX.projectileNull : TEX.projectileNaN);
    super(scene, x, y, key);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.enemies + 1);
    if (this.width > 40 || this.height > 40) this.setDisplaySize(34, 24);
    this.body.setAllowGravity(true);
    this.body.setSize(28, 18);
    this.body.setOffset(Math.max(0, (this.displayWidth - 28) / 2), Math.max(0, (this.displayHeight - 18) / 2));
    scene.groups.projectiles.add(this);

    const dx = targetX - x;
    const dy = targetY - y;
    const len = Math.max(1, Math.hypot(dx, dy));
    this.body.setVelocity((dx / len) * speed, (dy / len) * speed - lift);

    scene.tweens.add({
      targets: this,
      angle: 360,
      duration: 700,
      repeat: -1,
    });

    scene.time.delayedCall(5200, () => {
      if (this.active) this.poof();
    });
  }

  poof(): void {
    if (!this.active) return;
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      scale: 1.6,
      alpha: 0,
      duration: 140,
      onComplete: () => this.destroy(),
    });
  }
}
