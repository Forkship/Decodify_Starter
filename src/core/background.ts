import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { screenView, type ScreenView } from '@/core/viewport';
import type { Theme } from '@/types';

/**
 * Cheap parallax backdrop: three layers of shapes at different scroll factors.
 * No textures, no assets. Swap in tile sprites if you want a richer look.
 *
 * The sun, cloud opacity and cloud density all come from the theme, so each
 * season reads differently (fierce summer sun, hidden storm sun, pale winter).
 *
 * Positions are derived from the zoomed camera's visible slice (`ScreenView`),
 * so the backdrop still fills the screen when `GameScene` restores the design
 * pixel scale on a large display.
 */
export function createBackground(
  scene: Phaser.Scene,
  theme: Theme,
  widthPx: number,
  view: ScreenView = screenView(scene),
): Phaser.GameObjects.GameObject[] {
  scene.cameras.main.setBackgroundColor(theme.sky);

  const objects: Phaser.GameObjects.GameObject[] = [];

  // Sun / moon, pinned to the camera.
  if (theme.sun.visible) {
    const cx = view.x + view.width - 150;
    const cy = view.y + 110;
    const radius = theme.sun.radius;
    const sun = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.hills - 1);
    sun.fillStyle(theme.sun.color, theme.sun.glow * 0.6);
    sun.fillCircle(cx, cy, radius);
    sun.fillStyle(theme.sun.color, theme.sun.glow);
    sun.fillCircle(cx, cy, radius * 0.65);
    sun.fillStyle(theme.sun.color, 0.95);
    sun.fillCircle(cx, cy, radius * 0.5);
    objects.push(sun);
  }

  // The parallax layers only move horizontally. Pinning Y to the camera keeps
  // the ground line glued to the viewport no matter how tall the level is.
  const maxScroll = Math.max(0, widthPx - view.width);
  const left = view.x;
  const right = view.x + view.width;
  const groundY = view.y + view.height;

  const farLead = maxScroll * 0.25;
  const far = scene.add.graphics().setScrollFactor(0.25, 0).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = left - farLead - 340; x < right + farLead + 340; x += 180) {
    far.fillEllipse(x, groundY - 6, 340, 220);
  }

  const nearLead = maxScroll * 0.45;
  const near = scene.add.graphics().setScrollFactor(0.45, 0).setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = left - nearLead - 220; x < right + nearLead + 220; x += 240) {
    near.fillEllipse(x, groundY + 18, 420, 210);
  }

  const cloudLead = maxScroll * 0.1;
  const clouds = scene.add.graphics().setScrollFactor(0.1, 0).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, theme.cloudAlpha);
  let seed = 3;
  for (let x = left - cloudLead - 160; x < right + cloudLead + 300; x += theme.cloudSpacing) {
    const y = view.y + 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }

  objects.push(far, near, clouds);
  return objects;
}
