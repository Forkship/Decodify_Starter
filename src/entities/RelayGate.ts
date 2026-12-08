import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { GameScene } from '@/scenes/GameScene';

/** Blocks one column of three tiles, starting at the authored floor row. */
export class RelayGate extends Phaser.GameObjects.Rectangle {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private readonly label: Phaser.GameObjects.Text;
  private readonly tile: number;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    readonly channel: string,
    readonly requiredCount: number,
  ) {
    const tile = scene.level.tileSize;
    super(scene, x, y - tile, tile, tile * 3, 0x283749);
    this.tile = tile;
    scene.add.existing(this);
    scene.groups.relayGates.add(this);
    this.setDepth(DEPTH.tiles + 1).setStrokeStyle(2, 0xf2bf68);

    this.label = scene.add
      .text(this.x, this.y, `${channel || '?'}\n0/${requiredCount}`, {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        align: 'center',
        color: '#ffffff',
        backgroundColor: '#101824',
        padding: { x: 3, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.items);
  }

  applyPower(count: number): void {
    if (!this.body.enable) return;

    this.label.setText(
      `${this.channel}\n${Math.min(count, this.requiredCount)}/${this.requiredCount}`,
    );
    if (count < this.requiredCount) return;

    this.body.enable = false;
    this.label
      .setText(`${this.channel}\n${this.requiredCount}/${this.requiredCount}\nOPEN`)
      .setColor('#96f7d6');
    this.scene.tweens.add({
      targets: this,
      y: this.y - this.tile,
      alpha: 0,
      duration: 220,
      ease: 'Cubic.easeOut',
    });
  }
}
