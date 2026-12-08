import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { seededRandom } from '@/utils/math';
import type { Theme } from '@/types';

/**
 * Cheap parallax backdrop: three layers of shapes at different scroll factors.
 * No textures, no assets. Swap in tile sprites if you want a richer look.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Sun / moon, pinned to the camera.
  const sun = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  const sunColor = theme.kind === 'sky' ? 0xfff0b0 : theme.kind === 'cave' ? 0x6ff2ff : 0xffffff;
  sun.fillStyle(sunColor, theme.kind === 'cave' ? 0.08 : 0.18);
  sun.fillCircle(GAME.WIDTH - 150, 110, 80);
  sun.fillStyle(sunColor, theme.kind === 'cave' ? 0.14 : 0.3);
  sun.fillCircle(GAME.WIDTH - 150, 110, 52);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25, 0).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -80; x < farWidth + 200; x += 180) {
    far.fillEllipse(x, GAME.HEIGHT - 6, 340, 220);
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45, 0)
    .setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 40; x < nearWidth + 200; x += 240) {
    near.fillEllipse(x, GAME.HEIGHT + 18, 420, 210);
  }

  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1, 0).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.75);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 260) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }

  if (theme.kind) decorate(scene, theme, widthPx);
}

/** Snap to a 4px grid so every decoration keeps the chunky pixel look. */
const px = (v: number): number => Math.round(v / 4) * 4;

function decorate(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  const rand = seededRandom(17);

  if (theme.kind === 'forest') {
    // Layer of tree trunks with blocky canopies.
    const trees = scene.add
      .graphics()
      .setScrollFactor(0.6, 0)
      .setDepth(DEPTH.hills + 2);
    for (let x = -40; x < widthPx * 0.6 + GAME.WIDTH + 100; x += 90 + Math.floor(rand() * 70)) {
      const h = 220 + Math.floor(rand() * 220);
      trees.fillStyle(0x16331f, 1);
      trees.fillRect(px(x), GAME.HEIGHT - h, 28, h);
      trees.fillStyle(0x1d4a2a, 1);
      trees.fillRect(px(x) - 36, px(GAME.HEIGHT - h) - 28, 100, 44);
      trees.fillRect(px(x) - 16, px(GAME.HEIGHT - h) - 60, 60, 40);
      trees.fillStyle(0x286b38, 1);
      trees.fillRect(px(x) - 24, px(GAME.HEIGHT - h) - 28, 40, 8);
    }
    scene.add
      .particles(0, 0, TEX.particle, {
        x: { min: 0, max: GAME.WIDTH },
        y: { min: 60, max: GAME.HEIGHT - 40 },
        speedX: { min: -10, max: 10 },
        speedY: { min: -14, max: 4 },
        lifespan: 4200,
        scale: { start: 0.35, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xe9ff7a, 0xb6f06a, 0xfff3a0],
        frequency: 260,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.effects - 5);
  }

  if (theme.kind === 'cave') {
    const shards = scene.add
      .graphics()
      .setScrollFactor(0.35, 0)
      .setDepth(DEPTH.hills + 2);
    const span = widthPx * 0.35 + GAME.WIDTH + 200;
    for (let x = -40; x < span; x += 70 + Math.floor(rand() * 60)) {
      const h = 60 + Math.floor(rand() * 120);
      shards.fillStyle(0x251c55, 1);
      shards.fillTriangle(x, 0, x + 56, 0, x + 28, h);
      shards.fillStyle(0x3a2d86, 1);
      shards.fillTriangle(x + 28, 0, x + 56, 0, x + 28, h);
    }
    const gems = scene.add
      .graphics()
      .setScrollFactor(0.5, 0)
      .setDepth(DEPTH.hills + 2);
    const gemSpan = widthPx * 0.5 + GAME.WIDTH + 200;
    for (let x = 30; x < gemSpan; x += 150 + Math.floor(rand() * 120)) {
      const h = 50 + Math.floor(rand() * 90);
      const color = rand() > 0.5 ? 0x5be7ff : 0xc46bff;
      gems.fillStyle(color, 0.55);
      gems.fillTriangle(x, GAME.HEIGHT, x + 18, GAME.HEIGHT - h, x + 36, GAME.HEIGHT);
      gems.fillStyle(0xffffff, 0.35);
      gems.fillTriangle(
        x + 18,
        GAME.HEIGHT - h,
        x + 26,
        GAME.HEIGHT - h * 0.4,
        x + 18,
        GAME.HEIGHT,
      );
    }
    scene.add
      .particles(0, 0, KEY_SPARK, {
        x: { min: 0, max: GAME.WIDTH },
        y: GAME.HEIGHT + 10,
        speedY: { min: -30, max: -12 },
        speedX: { min: -8, max: 8 },
        lifespan: 6000,
        scale: { start: 0.7, end: 0 },
        alpha: { start: 0.8, end: 0 },
        tint: [0x5be7ff, 0xc46bff, 0xffffff],
        frequency: 220,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.effects - 5);
  }

  if (theme.kind === 'sky') {
    // Distant castle silhouette.
    const castle = scene.add.graphics().setScrollFactor(0.12, 0).setDepth(DEPTH.hills);
    const cx = GAME.WIDTH * 0.62;
    castle.fillStyle(0xa9d3f5, 1);
    castle.fillRect(cx - 120, 300, 240, 240);
    [-120, -60, 0, 60, 100].forEach((o, i) => {
      const h = 80 + (i % 3) * 36;
      castle.fillRect(cx + o, 300 - h, 40, h + 8);
      castle.fillTriangle(cx + o - 6, 300 - h, cx + o + 46, 300 - h, cx + o + 20, 300 - h - 44);
    });
    castle.fillStyle(0xffe27a, 1);
    [-110, -50, 10, 70, 110].forEach((o, i) => castle.fillRect(cx + o, 250 - (i % 3) * 36, 8, 12));
    // Floating islands.
    const islands = scene.add
      .graphics()
      .setScrollFactor(0.3, 0)
      .setDepth(DEPTH.hills + 1);
    const span = widthPx * 0.3 + GAME.WIDTH + 200;
    for (let x = 60; x < span; x += 200 + Math.floor(rand() * 160)) {
      const y = px(150 + rand() * 260);
      const w = 80 + Math.floor(rand() * 90);
      islands.fillStyle(0xf6fbff, 1);
      islands.fillRect(px(x), y, w, 12);
      islands.fillStyle(0xcfe3fa, 1);
      islands.fillTriangle(px(x), y + 12, px(x) + w, y + 12, px(x) + w / 2, y + 12 + w * 0.5);
      islands.fillStyle(0xffd166, 1);
      islands.fillRect(px(x), y, w, 4);
    }
    scene.add
      .particles(0, 0, KEY_SPARK, {
        x: { min: 0, max: GAME.WIDTH },
        y: { min: 0, max: GAME.HEIGHT },
        speedX: { min: -24, max: -8 },
        speedY: { min: -4, max: 6 },
        lifespan: 5000,
        scale: { start: 0.8, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xffe27a, 0xffffff],
        frequency: 240,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.effects - 5);
  }

  if (theme.kind === 'garden') {
    // Giant background flowers on tall stems, and drifting petals.
    const flowers = scene.add
      .graphics()
      .setScrollFactor(0.5, 0)
      .setDepth(DEPTH.hills + 2);
    const span = widthPx * 0.5 + GAME.WIDTH + 200;
    const petals = [0xff8ec8, 0xffb3dc, 0xd9a1ff, 0xffe27a];
    for (let x = 20; x < span; x += 110 + Math.floor(rand() * 80)) {
      const h = 120 + Math.floor(rand() * 180);
      const top = px(GAME.HEIGHT - h);
      flowers.fillStyle(0x6fbf86, 1);
      flowers.fillRect(px(x), top, 8, h);
      flowers.fillStyle(0x56a870, 1);
      flowers.fillRect(px(x) - 16, top + h * 0.5, 16, 8);
      const color = petals[Math.floor(rand() * petals.length)];
      flowers.fillStyle(color, 1);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        flowers.fillCircle(px(x) + 4 + Math.cos(a) * 20, top + Math.sin(a) * 20, 12);
      }
      flowers.fillStyle(0xffe27a, 1);
      flowers.fillCircle(px(x) + 4, top, 11);
      flowers.fillStyle(0xfff3c9, 1);
      flowers.fillCircle(px(x) + 1, top - 3, 4);
    }
    scene.add
      .particles(0, 0, TEX.particle, {
        x: { min: 0, max: GAME.WIDTH },
        y: -10,
        speedX: { min: -40, max: -10 },
        speedY: { min: 24, max: 56 },
        lifespan: 7000,
        scale: { start: 0.6, end: 0.2 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xff8ec8, 0xffd0e6, 0xffffff],
        frequency: 240,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.effects - 5);
  }

  if (theme.kind === 'mushroom') {
    // Towering glowing mushrooms in the distance and drifting spores.
    const caps = scene.add
      .graphics()
      .setScrollFactor(0.4, 0)
      .setDepth(DEPTH.hills + 2);
    const span = widthPx * 0.4 + GAME.WIDTH + 200;
    const tints = [0x2f5fc0, 0x6f43c9, 0x1f9a9a];
    for (let x = -20; x < span; x += 130 + Math.floor(rand() * 90)) {
      const h = 140 + Math.floor(rand() * 200);
      const top = px(GAME.HEIGHT - h);
      const color = tints[Math.floor(rand() * tints.length)];
      caps.fillStyle(0x203a70, 1);
      caps.fillRect(px(x), top, 26, h);
      caps.fillStyle(color, 1);
      caps.fillEllipse(px(x) + 13, top, 120, 70);
      caps.fillStyle(0xffffff, 0.22);
      caps.fillCircle(px(x) - 12, top - 8, 7);
      caps.fillCircle(px(x) + 26, top - 14, 5);
      caps.fillStyle(0x5be7ff, 0.5);
      caps.fillCircle(px(x) + 44, top - 2, 6);
    }
    scene.add
      .particles(0, 0, KEY_SPARK, {
        x: { min: 0, max: GAME.WIDTH },
        y: GAME.HEIGHT + 10,
        speedY: { min: -34, max: -12 },
        speedX: { min: -10, max: 10 },
        lifespan: 6000,
        scale: { start: 0.8, end: 0 },
        alpha: { start: 0.85, end: 0 },
        tint: [0x5be7ff, 0xff9a4d, 0xb6fff0],
        frequency: 200,
        quantity: 1,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.effects - 5);
  }
}

const KEY_SPARK = 'spark';
