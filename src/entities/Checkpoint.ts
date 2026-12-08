import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Signal Relay checkpoint beacon. Touching it saves an in-level respawn point
 * so dying restarts at the relay instead of the beginning of the stage.
 */
export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  activated = false;
  readonly respawnX: number;
  readonly respawnY: number;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y - 8, TEX.checkpointOff);
    this.respawnX = x;
    this.respawnY = y - 6;

    scene.add.existing(this);
    scene.groups.checkpoints.add(this);
    this.setDepth(DEPTH.items);
    this.body.setSize(22, 42);
    this.refreshBody();
  }

  activate(silent = false): boolean {
    if (this.activated) return false;
    this.activated = true;
    this.setTexture(TEX.checkpointOn);
    if (!silent) {
      this.scene.tweens.add({
        targets: this,
        scaleY: 1.2,
        scaleX: 0.9,
        duration: 120,
        yoyo: true,
        ease: 'Back.easeOut',
      });
    }
    return true;
  }
}
