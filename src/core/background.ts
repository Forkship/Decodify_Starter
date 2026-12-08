import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { TEX } from '@/core/textures';
import { seededRandom } from '@/utils/math';
import type { Theme } from '@/types';

/**
 * The NEXUS skyline: a gradient sky, an eclipse, two parallax city layers, a
 * perspective grid, drifting motes, vignette and scanlines.
 *
 * Everything is GPU-cheap vector art drawn once per scene, generated from the
 * theme so a new sector automatically gets a new skyline.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  const width = GAME.WIDTH;
  const height = GAME.HEIGHT;

  // --- sky ---------------------------------------------------------------
  const sky = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.sky);
  sky.fillGradientStyle(theme.sky, theme.sky, theme.skyBottom, theme.skyBottom, 1);
  sky.fillRect(0, 0, width, height);

  // subtle vertical beam behind the action
  sky.fillStyle(theme.accent, 0.045);
  sky.fillRect(width * 0.32, 0, width * 0.36, height);

  // --- eclipse -----------------------------------------------------------
  const eclipseX = width - 168;
  const eclipseY = 108;
  const halo = scene.add.graphics().setScrollFactor(0.02).setDepth(DEPTH.stars);
  halo.fillStyle(theme.accent, 0.08);
  halo.fillCircle(eclipseX, eclipseY, 96);
  halo.fillStyle(theme.accent, 0.12);
  halo.fillCircle(eclipseX, eclipseY, 68);
  halo.fillStyle(PAL.void, 1);
  halo.fillCircle(eclipseX, eclipseY, 54);
  halo.lineStyle(2, theme.accent, 0.65);
  halo.strokeCircle(eclipseX, eclipseY, 54);
  halo.lineStyle(1, theme.neon, 0.35);
  halo.strokeCircle(eclipseX + 14, eclipseY - 8, 54);

  // --- stars / distant dust ---------------------------------------------
  const stars = scene.add.graphics().setScrollFactor(0.06).setDepth(DEPTH.stars);
  const starRand = seededRandom(1337);
  for (let i = 0; i < 70; i++) {
    const x = starRand() * width;
    const y = starRand() * (height * 0.65);
    const alpha = 0.15 + starRand() * 0.5;
    stars.fillStyle(i % 9 === 0 ? theme.neon : PAL.white, alpha);
    stars.fillRect(x, y, starRand() > 0.85 ? 2 : 1, 1);
  }

  // --- data rain ---------------------------------------------------------
  const rain = scene.add
    .graphics()
    .setScrollFactor(0.16)
    .setDepth(DEPTH.stars + 1);
  const rainRand = seededRandom(4242);
  for (let i = 0; i < 26; i++) {
    const x = rainRand() * (widthPx * 0.2 + width);
    const y = rainRand() * (height * 0.7);
    const len = 12 + rainRand() * 46;
    rain.lineStyle(1, theme.accent, 0.06 + rainRand() * 0.12);
    rain.lineBetween(x, y, x, y + len);
  }

  // --- far skyline -------------------------------------------------------
  const farWidth = widthPx * 0.18 + width + 220;
  const far = scene.add.graphics().setScrollFactor(0.2).setDepth(DEPTH.hills);
  const farRand = seededRandom(902);
  let cursor = -120;
  while (cursor < farWidth) {
    const w = 34 + farRand() * 84;
    const h = 70 + farRand() * 190;
    const base = height - 54;
    far.fillStyle(theme.hillFar, 1);
    far.fillRect(cursor, base - h, w, h);

    // antenna
    if (farRand() > 0.55) {
      far.fillStyle(theme.hillFar, 1);
      far.fillRect(cursor + w / 2, base - h - 18 - farRand() * 26, 2, 26);
      far.fillStyle(theme.accent, 0.5);
      far.fillCircle(cursor + w / 2 + 1, base - h - 22, 1.5);
    }

    // lit windows
    far.fillStyle(theme.accent, 0.22);
    for (let wy = base - h + 10; wy < base - 12; wy += 13) {
      for (let wx = cursor + 6; wx < cursor + w - 8; wx += 12) {
        if (farRand() > 0.62) far.fillRect(wx, wy, 3, 5);
      }
    }
    cursor += w + 12 + farRand() * 26;
  }

  // haze in front of the far city
  far.fillStyle(theme.fog, 0.45);
  far.fillRect(-200, height - 110, farWidth + 400, 110);

  // --- near skyline ------------------------------------------------------
  const nearWidth = widthPx * 0.34 + width + 260;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.38)
    .setDepth(DEPTH.hills + 1);
  const nearRand = seededRandom(77);
  cursor = -180;
  while (cursor < nearWidth) {
    const w = 60 + nearRand() * 120;
    const h = 40 + nearRand() * 120;
    const base = height - 18;
    near.fillStyle(theme.hillNear, 1);
    near.fillRect(cursor, base - h, w, h);
    near.fillStyle(theme.accent, 0.16);
    near.fillRect(cursor, base - h, w, 2);

    // neon sign strips
    if (nearRand() > 0.45) {
      const signColor = nearRand() > 0.5 ? theme.neon : theme.accent;
      near.fillStyle(signColor, 0.5);
      near.fillRect(cursor + 8, base - h + 12 + nearRand() * (h - 30), 3, 12 + nearRand() * 18);
    }
    cursor += w + 18 + nearRand() * 34;
  }
  near.fillStyle(theme.fog, 0.55);
  near.fillRect(-200, height - 44, nearWidth + 400, 44);

  // --- perspective grid --------------------------------------------------
  const grid = scene.add.graphics().setScrollFactor(0.5).setDepth(DEPTH.clouds);
  const horizon = height - 46;
  grid.lineStyle(1, theme.grid, 0.55);
  for (let i = 0; i <= 24; i++) {
    const x = (i / 24) * (width + 400) - 200;
    grid.lineBetween(width / 2 + (x - width / 2) * 0.18, horizon, x, height + 30);
  }
  for (let i = 1; i <= 7; i++) {
    const y = horizon + Math.pow(i / 7, 1.8) * (height - horizon + 30);
    grid.lineBetween(-200, y, width + 200, y);
  }

  // --- ambient haze + motes ---------------------------------------------
  const haze = scene.add
    .graphics()
    .setScrollFactor(0.1)
    .setDepth(DEPTH.clouds + 1);
  haze.fillStyle(theme.accent, 0.05);
  haze.fillEllipse(width * 0.28, height * 0.72, 620, 220);
  haze.fillStyle(theme.neon, 0.035);
  haze.fillEllipse(width * 0.76, height * 0.82, 520, 190);

  if (scene.textures.exists(TEX.particle)) {
    const motes = scene.add.particles(0, 0, TEX.particle, {
      x: { min: 0, max: width },
      y: { min: height + 10, max: height + 60 },
      lifespan: { min: 5200, max: 9000 },
      speedY: { min: -26, max: -8 },
      speedX: { min: -10, max: 10 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 0.35, end: 0 },
      quantity: 1,
      frequency: 320,
      tint: [theme.accent, theme.neon],
      blendMode: 'ADD',
    });
    motes.setScrollFactor(0).setDepth(DEPTH.clouds + 1);
  }

  // --- vignette + scanlines ---------------------------------------------
  if (scene.textures.exists(TEX.vignette)) {
    scene.add
      .image(width / 2, height / 2, TEX.vignette)
      .setScrollFactor(0)
      .setDepth(DEPTH.vignette);
  }

  const scanlines = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.scanlines);
  for (let y = 0; y < height; y += 3) {
    scanlines.fillStyle(PAL.void, 0.16);
    scanlines.fillRect(0, y, width, 1);
  }

  scene.cameras.main.setBackgroundColor(theme.sky);
}

/** A short, deterministic description used by the title screen. */
export function themeCss(theme: Theme): { accent: string; neon: string } {
  return { accent: css(theme.accent), neon: css(theme.neon) };
}
