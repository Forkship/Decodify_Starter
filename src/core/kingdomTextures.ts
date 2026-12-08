import Phaser from 'phaser';
import { circle, makeCanvas, rounded } from '@/core/textures';
import { drawShrine } from '@/core/knightTextures';
import { seededRandom } from '@/utils/math';

/**
 * Art for the Shattered Kingdom regions, generated with the canvas API in the
 * same blocky style as the starter art (no external files, no licences).
 */

export const KTEX = {
  forestTop: 'tile-forest-top',
  forestFill: 'tile-forest',
  caveTop: 'tile-cave-top',
  caveFill: 'tile-cave',
  skyTop: 'tile-sky-top',
  skyFill: 'tile-sky',
  crystal: 'crystal',
  core: 'crystal-core',
  rock: 'rock',
  flag: 'flag',
  switch: 'switch',
  gate: 'gate',
  fade: 'fade-platform',
  emitter: 'laser-emitter',
  spark: 'spark',
} as const;

type Ctx = CanvasRenderingContext2D;

/* ------------------------------------------------------------------- tiles */

function speckle(ctx: Ctx, seed: number, colors: string[], count: number, y0 = 0): void {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(Math.floor(rand() * 29), y0 + Math.floor(rand() * (30 - y0)), 3, 2);
  }
}

function frameEdge(ctx: Ctx): void {
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawForestFill(ctx: Ctx): void {
  ctx.fillStyle = '#4a3b26';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.fillRect(0, 21, 32, 11);
  speckle(ctx, 11, ['rgba(0,0,0,0.2)', 'rgba(120,200,90,0.14)'], 12, 6);
  // old stonework joints
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(0, 15, 32, 1);
  ctx.fillRect(15, 0, 1, 15);
  ctx.fillRect(7, 16, 1, 16);
  ctx.fillRect(24, 16, 1, 16);
  frameEdge(ctx);
}

function drawForestTop(ctx: Ctx): void {
  drawForestFill(ctx);
  ctx.fillStyle = '#2f8a3e';
  ctx.fillRect(0, 0, 32, 10);
  ctx.fillStyle = '#58c25a';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = '#b6f06a';
  [3, 12, 21, 27].forEach((x) => ctx.fillRect(x, 0, 3, 2));
  ctx.fillStyle = '#2f8a3e';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(2 + i * 8, 10, 3, 4);
    ctx.fillRect(3 + i * 8, 14, 1, 3);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.fillRect(0, 10, 32, 2);
}

function drawCaveFill(ctx: Ctx): void {
  ctx.fillStyle = '#272247';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.fillRect(0, 20, 32, 12);
  speckle(ctx, 23, ['rgba(255,255,255,0.07)', 'rgba(0,0,0,0.25)'], 12, 4);
  // glowing crystal veins
  const rand = seededRandom(5);
  for (let i = 0; i < 3; i++) {
    const x = 3 + Math.floor(rand() * 22);
    const y = 6 + Math.floor(rand() * 18);
    ctx.fillStyle = i % 2 ? '#c46bff' : '#5be7ff';
    ctx.fillRect(x, y, 2, 4);
    ctx.fillRect(x + 2, y + 1, 1, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(x, y, 1, 2);
  }
  frameEdge(ctx);
}

function drawCaveTop(ctx: Ctx): void {
  drawCaveFill(ctx);
  ctx.fillStyle = '#4d41a0';
  ctx.fillRect(0, 0, 32, 7);
  ctx.fillStyle = '#7a6af0';
  ctx.fillRect(0, 0, 32, 3);
  ctx.fillStyle = '#b9aeff';
  [4, 17, 26].forEach((x) => ctx.fillRect(x, 0, 3, 1));
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, 7, 32, 2);
}

function drawSkyFill(ctx: Ctx): void {
  ctx.fillStyle = '#d9e8ff';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#b7cdf2';
  ctx.fillRect(0, 22, 32, 10);
  speckle(ctx, 31, ['rgba(255,255,255,0.7)', 'rgba(120,150,210,0.25)'], 10, 4);
  ctx.fillStyle = 'rgba(120, 150, 210, 0.35)';
  ctx.fillRect(0, 15, 32, 1);
  ctx.fillRect(15, 0, 1, 15);
  ctx.fillRect(8, 16, 1, 16);
  ctx.fillRect(24, 16, 1, 16);
  ctx.strokeStyle = 'rgba(80, 110, 180, 0.35)';
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawSkyTop(ctx: Ctx): void {
  drawSkyFill(ctx);
  ctx.fillStyle = '#f2b830';
  ctx.fillRect(0, 0, 32, 6);
  ctx.fillStyle = '#ffe27a';
  ctx.fillRect(0, 0, 32, 3);
  ctx.fillStyle = '#fff6c9';
  [5, 18, 27].forEach((x) => ctx.fillRect(x, 0, 3, 1));
  ctx.fillStyle = 'rgba(120, 90, 0, 0.25)';
  ctx.fillRect(0, 6, 32, 2);
}

/* ------------------------------------------------------------------- items */

function gem(
  ctx: Ctx,
  cx: number,
  cy: number,
  r: number,
  dark: string,
  mid: string,
  light: string,
): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r * 0.8, cy - r * 0.15);
  ctx.lineTo(cx + r * 0.5, cy + r);
  ctx.lineTo(cx - r * 0.5, cy + r);
  ctx.lineTo(cx - r * 0.8, cy - r * 0.15);
  ctx.closePath();
  ctx.fillStyle = mid;
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r + 2);
  ctx.lineTo(cx - r * 0.55, cy - r * 0.1);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.55);
  ctx.lineTo(cx, cy - r * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(Math.round(cx - r * 0.3), Math.round(cy - r * 0.6), 2, 3);
}

function drawCrystal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  gem(ctx, 12, 12, 10, '#1b6c91', '#3fd0f2', '#a8f5ff');
}

function drawCore(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  circle(ctx, 16, 16, 15);
  ctx.fillStyle = 'rgba(255, 220, 120, 0.25)';
  ctx.fill();
  gem(ctx, 16, 16, 12, '#a85a00', '#ffc83a', '#fff2b0');
}

function drawRock(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#4b5a40';
  rounded(ctx, 3, 3, 26, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#6f8261';
  ctx.fillRect(6, 5, 14, 5);
  ctx.fillRect(6, 10, 5, 8);
  ctx.fillStyle = '#2b3524';
  ctx.fillRect(4, 24, 24, 4);
  ctx.fillRect(21, 12, 5, 12);
  // angry glowing cracks so it reads as a hazard
  ctx.fillStyle = '#ff8a3d';
  ctx.fillRect(14, 12, 2, 6);
  ctx.fillRect(16, 17, 3, 2);
  ctx.fillRect(11, 19, 3, 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1;
  rounded(ctx, 3.5, 3.5, 25, 25, 6);
  ctx.stroke();
}

/** Two 32x32 frames: 0 = dormant crystal, 1 = charged. */
function drawSwitch(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);
  [false, true].forEach((on, i) => {
    const ox = i * 32;
    ctx.fillStyle = '#3a3558';
    ctx.fillRect(ox + 6, 24, 20, 8);
    ctx.fillStyle = '#5a5488';
    ctx.fillRect(ox + 6, 24, 20, 3);
    if (on) {
      ctx.fillStyle = 'rgba(111, 242, 255, 0.28)';
      circle(ctx, ox + 16, 14, 14);
      ctx.fill();
    }
    gem(
      ctx,
      ox + 16,
      14,
      9,
      on ? '#0e7a8f' : '#3b3a52',
      on ? '#6ff2ff' : '#6a6a88',
      on ? '#e2fdff' : '#9a9ab4',
    );
  });
}

/** A 32x32 energy-barrier tile that is stacked vertically by the gate. */
function drawGate(ctx: Ctx): void {
  ctx.fillStyle = '#2a1f5e';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#c46bff';
  ctx.fillRect(4, 0, 4, 32);
  ctx.fillRect(24, 0, 4, 32);
  ctx.fillStyle = '#6ff2ff';
  ctx.fillRect(14, 0, 4, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  [4, 14, 24].forEach((x) => ctx.fillRect(x, 4, 1, 8));
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 30, 32, 2);
}

function drawFade(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 24);
  ctx.fillStyle = '#3a2f8f';
  rounded(ctx, 0, 2, 96, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#5be7ff';
  ctx.fillRect(2, 3, 92, 4);
  ctx.fillStyle = '#9b8cff';
  ctx.fillRect(2, 7, 92, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  [12, 40, 70].forEach((x) => ctx.fillRect(x, 4, 8, 1));
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(2, 16, 92, 3);
}

function drawEmitter(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#2b2550';
  rounded(ctx, 4, 4, 24, 24, 5);
  ctx.fill();
  ctx.fillStyle = '#4d4690';
  ctx.fillRect(6, 6, 20, 4);
  ctx.fillStyle = '#ff4d6d';
  circle(ctx, 16, 17, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd0d8';
  circle(ctx, 14, 15, 2);
  ctx.fill();
}

export function createKingdomTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, KTEX.forestFill, 32, 32, drawForestFill);
  makeCanvas(scene, KTEX.forestTop, 32, 32, drawForestTop);
  makeCanvas(scene, KTEX.caveFill, 32, 32, drawCaveFill);
  makeCanvas(scene, KTEX.caveTop, 32, 32, drawCaveTop);
  makeCanvas(scene, KTEX.skyFill, 32, 32, drawSkyFill);
  makeCanvas(scene, KTEX.skyTop, 32, 32, drawSkyTop);
  makeCanvas(scene, KTEX.crystal, 24, 24, drawCrystal);
  makeCanvas(scene, KTEX.core, 32, 32, drawCore);
  makeCanvas(scene, KTEX.rock, 32, 32, drawRock);
  makeCanvas(scene, KTEX.gate, 32, 32, drawGate);
  makeCanvas(scene, KTEX.fade, 96, 24, drawFade);
  makeCanvas(scene, KTEX.emitter, 32, 32, drawEmitter);
  makeCanvas(scene, KTEX.spark, 6, 6, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1, 0, 4, 6);
    ctx.fillRect(0, 1, 6, 4);
  });

  makeCanvas(scene, KTEX.flag, 64, 64, drawShrine);
  const flag = scene.textures.get(KTEX.flag);
  if (flag.frameTotal <= 2) {
    flag.add(0, 0, 0, 0, 32, 64);
    flag.add(1, 0, 32, 0, 32, 64);
  }

  makeCanvas(scene, KTEX.switch, 64, 32, drawSwitch);
  const sw = scene.textures.get(KTEX.switch);
  if (sw.frameTotal <= 2) {
    sw.add(0, 0, 0, 0, 32, 32);
    sw.add(1, 0, 32, 0, 32, 32);
  }
}
