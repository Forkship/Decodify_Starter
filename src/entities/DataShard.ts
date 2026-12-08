import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Optional secret Data Shard collectible placed on high-skill Phase + Dash
 * routes. Tracked per level in the HUD and persisted in SaveManager bests.
 */
export class DataShard extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  readonly shardId: string;
  private collected = false;

  constructor(scene: GameScene, x: number, y: number, shardId: string) {
    super(scene, x, y, TEX.shard);
    this.shardId = shardId;

    scene.add.existing(this);
    scene.groups.shards.add(this);
    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setCircle(11, 3, 3);

    scene.tweens.add({
      targets: this,
      y: y - 5,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  collect(): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      y: this.y - 22,
      scale: 1.4,
      alpha: 0,
      duration: 240,
      ease: 'Quad.easeOut',
      onComplete: () => this.destroy(),
    });
    return true;
  }

  markAlreadyCollected(): void {
    this.collected = true;
    this.body.enable = false;
    this.setVisible(false);
    this.setActive(false);
  }
}
