import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

/**
 * Cheap parallax backdrop: three layers of shapes at different scroll factors.
 * No textures, no assets. Swap in tile sprites if you want a richer look.
 *
 * The sun, cloud opacity and cloud density all come from the theme, so each
 * season reads differently (fierce summer sun, hidden storm sun, pale winter).
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Sun / moon, pinned to the camera.
  if (theme.sun.visible) {
    const cx = GAME.WIDTH - 150;
    const cy = 110;
    const radius = theme.sun.radius;
    const sun = scene.add
      .graphics()
      .setScrollFactor(0)
      .setDepth(DEPTH.hills - 1);
    sun.fillStyle(theme.sun.color, theme.sun.glow * 0.6);
    sun.fillCircle(cx, cy, radius);
    sun.fillStyle(theme.sun.color, theme.sun.glow);
    sun.fillCircle(cx, cy, radius * 0.65);
    sun.fillStyle(theme.sun.color, 0.95);
    sun.fillCircle(cx, cy, radius * 0.5);
  }

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -80; x < farWidth + 200; x += 180) {
    far.fillEllipse(x, GAME.HEIGHT - 6, 340, 220);
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45)
    .setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 40; x < nearWidth + 200; x += 240) {
    near.fillEllipse(x, GAME.HEIGHT + 18, 420, 210);
  }

  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, theme.cloudAlpha);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += theme.cloudSpacing) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }
}
