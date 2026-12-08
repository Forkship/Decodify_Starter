import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';

/** CRT scanlines, roll bar, and soft static flicker for the title attract screen. */
export function addCrtOverlay(scene: Phaser.Scene): void {
  const depth = DEPTH.overlay + 10;

  const scanlines = scene.add.graphics().setDepth(depth).setScrollFactor(0);
  scanlines.fillStyle(0x000000, 0.1);
  for (let y = 0; y < GAME.HEIGHT; y += 3) {
    scanlines.fillRect(0, y, GAME.WIDTH, 1);
  }
  scanlines.disableInteractive();

  const rollBar = scene.add
    .rectangle(0, -60, GAME.WIDTH, 60, 0xffffff, 0.04)
    .setOrigin(0, 0)
    .setDepth(depth)
    .setScrollFactor(0);
  scene.tweens.add({
    targets: rollBar,
    y: 600,
    duration: 4000,
    repeat: -1,
  });

  const flicker = scene.add
    .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0xffffff, 0)
    .setOrigin(0, 0)
    .setDepth(depth)
    .setScrollFactor(0);

  const flickerLoop = scene.time.addEvent({
    delay: Phaser.Math.Between(120, 220),
    loop: true,
    callback: () => {
      flicker.setAlpha(Phaser.Math.FloatBetween(0.02, 0.05));
      scene.time.delayedCall(0, () => {
        flicker.setAlpha(0);
      });
      // Phaser applies the next interval from this field; typings mark it readonly.
      (flickerLoop as Phaser.Time.TimerEvent & { delay: number }).delay =
        Phaser.Math.Between(120, 220);
    },
  });

  scene.events.once('shutdown', () => {
    flickerLoop.remove(false);
  });
}
