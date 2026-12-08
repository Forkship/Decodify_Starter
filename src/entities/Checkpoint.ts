import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { KTEX } from '@/core/kingdomTextures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A banner that remembers where you were. Touch it once and dying respawns you
 * here (with the coins and crystals you had at that moment).
 */
export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  lit = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, KTEX.flag, 0);
    this.setOrigin(0.5, 1);
    this.y = y + GAME.TILE_SIZE / 2;
    this.setDepth(DEPTH.items);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(22, 56);
    scene.groups.checkpoints.add(this);
  }

  light(): void {
    if (this.lit) return;
    this.lit = true;
    this.setFrame(1);
    this.scene.tweens.add({
      targets: this,
      scaleX: { from: 1.25, to: 1 },
      scaleY: { from: 1.25, to: 1 },
      duration: 260,
      ease: 'Back.easeOut',
    });
  }

  dim(): void {
    this.lit = false;
    this.setFrame(0);
  }
}
