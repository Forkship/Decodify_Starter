import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { NTEX } from '@/core/knightTextures';
import type { GameScene } from '@/scenes/GameScene';

/** A pool of poison, `width` tiles wide. Standing in it hurts (1 heart); it never kills outright. */
export class PoisonPool extends Phaser.GameObjects.TileSprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  constructor(scene: GameScene, x: number, y: number, widthTiles: number) {
    const w = widthTiles * GAME.TILE_SIZE;
    // `x`/`y` are the first tile's centre: anchor the pool to the floor line.
    const left = x - GAME.TILE_SIZE / 2;
    const top = y - GAME.TILE_SIZE / 2 + 8;
    super(scene, left + w / 2, top + 12, w, 24, NTEX.poison);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.hazards);
    this.body.setSize(w, 18);
    this.body.setOffset(0, 6);
    this.setData('damage', 1);
    scene.groups.zones.add(this);

    scene.tweens.add({ targets: this, tilePositionX: 32, duration: 2400, repeat: -1 });
    scene.tweens.add({ targets: this, alpha: { from: 0.85, to: 1 }, duration: 700, yoyo: true, repeat: -1 });
  }
}
