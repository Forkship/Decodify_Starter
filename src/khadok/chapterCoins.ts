import type Phaser from 'phaser';
import { khadokProgress } from './progress';
import { t } from './localization';
export const coinPoints = {
  street: [180, 760, 1260, 1830, 2320, 2990, 3460, 3890, 4800, 5190].map((x) => ({ x, y: 415 })),
  lobby: [180, 480, 730, 900, 1190, 1420, 1800, 2140, 2410, 2670, 2910, 3200].map((x) => ({
    x,
    y: 416,
  })),
  stairs: [
    { x: 300, y: 2370 },
    { x: 730, y: 2230 },
    { x: 1300, y: 2040 },
    { x: 1740, y: 1970 },
    { x: 1200, y: 1840 },
    { x: 560, y: 1650 },
    { x: 220, y: 1580 },
    { x: 730, y: 1460 },
    { x: 1320, y: 1270 },
    { x: 1740, y: 1200 },
    { x: 1100, y: 1010 },
    { x: 700, y: 885 },
    { x: 220, y: 820 },
    { x: 730, y: 690 },
    { x: 1320, y: 500 },
    { x: 1660, y: 440 },
  ],
};
export class ChapterCoins {
  private items: { id: string; x: number; y: number; art: Phaser.GameObjects.Container }[] = [];
  constructor(scene: Phaser.Scene, chapter: keyof typeof coinPoints) {
    for (const [i, p] of coinPoints[chapter].entries()) {
      const disk = scene.add.circle(0, 0, 9, 0xe6b977).setStrokeStyle(2, 0xffedb6);
      const mark = scene.add
        .text(0, 0, '\u09f3', {
          fontFamily: 'Noto Sans Bengali, sans-serif',
          fontSize: '12px',
          color: '#443a20',
        })
        .setOrigin(0.5);
      const id = chapter + ':' + i;
      const art = scene.add
        .container(p.x, p.y, [disk, mark])
        .setDepth(31)
        .setVisible(!khadokProgress.hasMoney(id));
      this.items.push({ id, ...p, art });
    }
  }
  update(x: number, y: number, onCollect: () => void) {
    for (const coin of this.items) {
      if (!coin.art.visible || Math.hypot(coin.x - x, coin.y - y) > 35) continue;
      coin.art.setVisible(false);
      if (khadokProgress.collectMoney(coin.id)) onCollect();
    }
  }
}
