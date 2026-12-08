import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

/**
 * Cheap parallax backdrop: three layers of palace-dome silhouettes at
 * different scroll factors. No textures, no assets — the Bengali skyline
 * reads from shape alone, recoloured per theme.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Sun, pinned to the camera.
  const sun = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  sun.fillStyle(0xffffff, 0.18);
  sun.fillCircle(GAME.WIDTH - 150, 110, 80);
  sun.fillStyle(0xffffff, 0.3);
  sun.fillCircle(GAME.WIDTH - 150, 110, 52);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -60; x < farWidth + 220; x += 210) {
    drawDomeSilhouette(far, x, GAME.HEIGHT - 4, 150, 150);
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45)
    .setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 20; x < nearWidth + 260; x += 260) {
    drawDomeSilhouette(near, x, GAME.HEIGHT + 6, 190, 180);
  }

  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.75);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 260) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }
}

/** A palace-dome silhouette: a base block, a dome, and a small finial. */
function drawDomeSilhouette(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  baseY: number,
  width: number,
  height: number,
): void {
  const domeR = width * 0.4;
  const bodyH = height * 0.6;
  g.fillRect(cx - width / 2, baseY - bodyH, width, bodyH);
  g.fillCircle(cx, baseY - bodyH, domeR);
  g.fillRect(cx - domeR * 0.15, baseY - bodyH - domeR - height * 0.14, domeR * 0.3, height * 0.14);
}
