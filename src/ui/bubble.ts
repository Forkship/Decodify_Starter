import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';

/** A short-lived speech bubble over a world position. Returns a function that removes it. */
export function showBubble(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  options: { ms?: number; width?: number; color?: string; bg?: string } = {},
): Phaser.GameObjects.Text {
  const bubble = scene.add
    .text(x, y, text, {
      fontFamily: GAME.FONT,
      fontSize: '13px',
      color: options.color ?? '#0d1117',
      backgroundColor: options.bg ?? '#fff6fb',
      padding: { x: 9, y: 7 },
      align: 'center',
      wordWrap: { width: options.width ?? 230 },
    })
    .setOrigin(0.5, 1)
    .setDepth(DEPTH.npcs + 5)
    .setAlpha(0);

  scene.tweens.add({ targets: bubble, alpha: 1, y: y - 6, duration: 140, ease: 'Back.easeOut' });
  scene.time.delayedCall(options.ms ?? 4200, () => {
    if (!bubble.active) return;
    scene.tweens.add({
      targets: bubble,
      alpha: 0,
      duration: 220,
      onComplete: () => bubble.destroy(),
    });
  });
  return bubble;
}
