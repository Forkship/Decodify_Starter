import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { QTEX } from '@/core/questTextures';
import type { Theme } from '@/types';

/**
 * Cheap parallax backdrop: three layers of shapes at different scroll factors,
 * plus twinkling stars for night themes. No textures, no assets.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Sky gradient, pinned to the camera: a darker band at the top.
  const sky = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.background + 1);
  const bands = 70;
  const bandHeight = (GAME.HEIGHT * 0.7) / bands;
  for (let i = 0; i < bands; i++) {
    sky.fillStyle(0x000000, 0.2 * (1 - i / bands) ** 1.5);
    sky.fillRect(0, bandHeight * i, GAME.WIDTH, bandHeight + 1);
  }

  // Twinkling stars (night themes).
  if (theme.stars) {
    for (let i = 0; i < 46; i++) {
      const star = scene.add
        .rectangle(
          (i * 137) % GAME.WIDTH,
          (i * 53) % 260,
          i % 5 === 0 ? 3 : 2,
          i % 5 === 0 ? 3 : 2,
          0xffffff,
        )
        .setScrollFactor(0.04)
        .setDepth(DEPTH.background + 2)
        .setAlpha(0.5);
      scene.tweens.add({
        targets: star,
        alpha: { from: 0.2, to: 0.95 },
        duration: 900 + (i % 7) * 260,
        delay: (i % 9) * 140,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  // Sun / moon, pinned to the camera.
  const sun = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  const orb = theme.stars ? 0xe6defa : 0xffffff;
  sun.fillStyle(orb, 0.18);
  sun.fillCircle(GAME.WIDTH - 150, 110, 80);
  sun.fillStyle(orb, 0.3);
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
  clouds.fillStyle(theme.cloud, theme.stars ? 0.35 : 0.75);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 260) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }
}

/**
 * The liquid (or void) that fills pits: water, dark void, or glowing lava.
 * It is purely visual — falling past the bottom of the level is what hurts.
 *
 * @param topY world y of the surface; the fill runs to the bottom of the level
 */
export function createPitLiquid(
  scene: Phaser.Scene,
  theme: Theme,
  widthPx: number,
  topY: number,
  bottomY: number,
): void {
  const color = theme.pit ?? 0x3a8fd0;
  const height = Math.max(40, bottomY - topY + 160);
  scene.add
    .rectangle(0, topY, widthPx, height, color, 1)
    .setOrigin(0, 0)
    .setDepth(DEPTH.tiles - 5);

  // A bright, bobbing surface line made of small blocks.
  const lava = !!theme.pitGlow;
  const blockW = 24;
  const count = Math.ceil(widthPx / blockW);
  const blocks: Phaser.GameObjects.Rectangle[] = [];
  for (let i = 0; i < count; i++) {
    const block = scene.add
      .rectangle(i * blockW, topY, blockW - 4, 6, lava ? 0xffd25e : 0xdff3ff, lava ? 0.95 : 0.55)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.tiles - 4);
    blocks.push(block);
  }

  const bob = { t: 0 };
  scene.tweens.add({
    targets: bob,
    t: Math.PI * 2,
    duration: 2400,
    repeat: -1,
    onUpdate: () => {
      const cam = scene.cameras.main;
      const from = Math.max(0, Math.floor(cam.scrollX / blockW) - 1);
      const to = Math.min(count, Math.ceil((cam.scrollX + cam.width) / blockW) + 1);
      for (let i = from; i < to; i++) {
        blocks[i]?.setY(topY + Math.sin(bob.t + i * 0.6) * 3);
      }
    },
  });

  if (lava) {
    const glow = scene.add
      .rectangle(0, topY - 60, widthPx, 90, 0xff7a2e, 0.18)
      .setOrigin(0, 0)
      .setDepth(DEPTH.tiles - 3)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: glow, alpha: 0.32, duration: 900, yoyo: true, repeat: -1 });

    const bubbles = scene.add.particles(0, topY, QTEX.spark, {
      x: { min: 0, max: widthPx },
      speedY: { min: -90, max: -30 },
      lifespan: 900,
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xffd25e, 0xff7a2e],
      blendMode: 'ADD',
      frequency: 45,
    });
    bubbles.setDepth(DEPTH.tiles - 2);
  }
}
