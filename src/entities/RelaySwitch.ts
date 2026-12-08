import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { GameScene } from '@/scenes/GameScene';

/** A floor relay that contributes power once per attempt. */
export class RelaySwitch extends Phaser.GameObjects.Rectangle {
  private readonly label: Phaser.GameObjects.Text;

  activated = false;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    readonly channel: string,
  ) {
    const tile = scene.level.tileSize;
    super(scene, x, y + tile / 8, tile * 0.8, tile * 0.65, 0x273447);
    scene.add.existing(this);
    scene.groups.relaySwitches.add(this);
    this.setDepth(DEPTH.items).setStrokeStyle(2, 0xf2bf68);

    this.label = scene.add
      .text(this.x, this.y, `${channel || '?'} ○`, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.items + 1);
  }

  activate(): boolean {
    if (this.activated || !this.channel) return false;

    this.activated = true;
    this.setFillStyle(0x17634f).setStrokeStyle(2, 0x96f7d6);
    this.label.setText(`${this.channel} ●`);
    return true;
  }
}
