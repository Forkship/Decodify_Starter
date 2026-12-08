import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { createFoundryEnvironment } from '@/core/foundryEnvironment';
import type { Theme } from '@/types';

/**
 * Cheap parallax backdrop: three layers of shapes at different scroll factors.
 * No textures, no assets. Swap in tile sprites if you want a richer look.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  if (theme.style === 'foundry') {
    createFoundryBackground(scene, theme, widthPx);
    if (theme.environment) createFoundryEnvironment(scene, theme, theme.environment);
    return;
  }

  // Sun / moon, pinned to the camera.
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
  clouds.fillStyle(theme.cloud, 0.75);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 260) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }
}

function createFoundryBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  const signalGlow = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  signalGlow.fillStyle(theme.cloud, 0.1);
  signalGlow.fillCircle(GAME.WIDTH - 170, 140, 135);
  signalGlow.lineStyle(2, theme.accent, 0.2);
  signalGlow.strokeCircle(GAME.WIDTH - 170, 140, 88);
  signalGlow.strokeCircle(GAME.WIDTH - 170, 140, 112);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -50, index = 0; x < farWidth + 180; x += 230, index++) {
    const height = 96 + ((index * 47) % 92);
    const baseY = GAME.HEIGHT - 8;
    far.fillRect(x, baseY - height, 74, height);
    far.fillRect(x + 16, baseY - height - 24, 42, 24);
    far.fillRect(x - 10, baseY - height + 42, 94, 8);

    far.fillStyle(theme.cloud, 0.28);
    far.fillRect(x + 22, baseY - height + 18, 8, 12);
    far.fillRect(x + 46, baseY - height + 18, 8, 12);
    far.fillStyle(theme.hillFar, 1);
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45)
    .setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 25, index = 0; x < nearWidth + 220; x += 270, index++) {
    const height = 135 + ((index * 61) % 85);
    const baseY = GAME.HEIGHT + 18;
    near.fillRect(x, baseY - height, 112, height);
    near.fillRect(x + 27, baseY - height - 34, 58, 34);
    near.fillRect(x - 22, baseY - height + 58, 156, 10);
    near.lineStyle(2, theme.accent, 0.22);
    near.lineBetween(x + 55, baseY - height - 34, x + 55, baseY - height - 58);
    near.strokeCircle(x + 55, baseY - height - 60, 4);
  }

  if (theme.environment) return;

  const starWidth = widthPx * 0.08 + GAME.WIDTH;
  const stars = scene.add.graphics().setScrollFactor(0.08).setDepth(DEPTH.clouds);
  stars.fillStyle(theme.cloud, 0.68);
  for (let x = 37, index = 0; x < starWidth; x += 117, index++) {
    const y = 34 + ((index * 71) % 210);
    stars.fillCircle(x, y, index % 7 === 0 ? 2 : 1);
  }
}
