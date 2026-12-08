import Phaser from 'phaser';
import { THEMES } from '@/config/theme';
import { seededRandom } from '@/utils/math';
import type { FoundryEnvironment, Theme } from '@/types';

/**
 * All art in the starter is **generated at runtime** with the canvas API.
 *
 * That is a deliberate choice:
 *  - no external asset downloads, no licensing questions
 *  - every pixel is replaceable — see docs/ASSETS.md
 *  - participants can read exactly how a sprite is made
 *
 * To use your own art, drop a PNG in `public/assets/` and either load it in
 * PreloadScene or replace a generator here.
 */

export const TEX = {
  hero: 'hero',
  walker: 'walker',
  npc: 'npc',
  coin: 'coin',
  goal: 'goal',
  spring: 'spring',
  spike: 'spike',
  platform: 'platform',
  particle: 'particle',
  tileGrass: 'tile-grass',
  tileDirt: 'tile-dirt',
  tileOneway: 'tile-oneway',
  tileFoundryTop: 'tile-foundry-top',
  tileFoundryBody: 'tile-foundry-body',
  tileFoundryOneway: 'tile-foundry-oneway',
  relaySwitch: 'relay-switch',
  relayGate: 'relay-gate',
} as const;

/** The hero sheet is 8 frames of 32×32, laid out left to right. */
export const HERO_FRAME_SIZE = 32;
export const HERO_FRAME_COUNT = 8;

type Ctx = CanvasRenderingContext2D;

function makeCanvas(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Ctx) => void,
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  texture.refresh();
}

function rounded(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function circle(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

/* ------------------------------------------------------------------ tiles */

function drawDirt(ctx: Ctx): void {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, 0, 32, 32);

  // subtle banding so large ground masses do not look flat
  ctx.fillStyle = 'rgba(0, 0, 0, 0.10)';
  ctx.fillRect(0, 22, 32, 10);

  const rand = seededRandom(7);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 10 + Math.floor(rand() * 20), 3, 2);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 4 + Math.floor(rand() * 16), 2, 2);
  }

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawGrassTop(ctx: Ctx): void {
  drawDirt(ctx);

  ctx.fillStyle = '#4fae56';
  ctx.fillRect(0, 0, 32, 9);
  ctx.fillStyle = '#6fd272';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.fillRect(0, 9, 32, 2);

  // little blades poking down into the dirt
  ctx.fillStyle = '#4fae56';
  for (let i = 0; i < 4; i++) {
    const x = 3 + i * 8;
    ctx.fillRect(x, 9, 3, 3);
    ctx.fillRect(x + 1, 12, 1, 2);
  }
}

function drawOneway(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(0, 6, 32, 8);
  ctx.fillStyle = '#e8ab63';
  ctx.fillRect(0, 6, 32, 3);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, 12, 32, 2);
  // a hint of support so the platform reads as solid
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(6, 14, 3, 4);
  ctx.fillRect(23, 14, 3, 4);
}

function drawFoundryBody(ctx: Ctx): void {
  ctx.fillStyle = '#243746';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#304a5b';
  ctx.fillRect(2, 2, 28, 27);
  ctx.fillStyle = '#1b2b39';
  ctx.fillRect(2, 23, 28, 7);
  ctx.fillStyle = '#486475';
  ctx.fillRect(3, 4, 26, 2);
  ctx.strokeStyle = 'rgba(8, 18, 28, 0.72)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);

  ctx.fillStyle = '#91aeb8';
  [4, 27].forEach((x) => {
    circle(ctx, x, 11, 1.5);
    ctx.fill();
    circle(ctx, x, 26, 1.5);
    ctx.fill();
  });
  ctx.fillStyle = '#14232f';
  ctx.fillRect(9, 13, 14, 1);
  ctx.fillRect(9, 17, 14, 1);
}

function drawFoundryTop(ctx: Ctx, trim = '#58e6c1', gleam = '#b7ffea'): void {
  drawFoundryBody(ctx);
  ctx.fillStyle = trim;
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = gleam;
  ctx.fillRect(2, 1, 17, 1);
  ctx.fillStyle = '#162936';
  ctx.fillRect(0, 5, 32, 2);
}

function drawFoundryOneway(ctx: Ctx, trim = '#58e6c1', gleam = '#8ff7dd'): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#263d4d';
  rounded(ctx, 0, 5, 32, 13, 3);
  ctx.fill();
  ctx.fillStyle = trim;
  ctx.fillRect(2, 5, 28, 3);
  ctx.fillStyle = gleam;
  ctx.fillRect(4, 6, 12, 1);
  ctx.fillStyle = '#162936';
  ctx.fillRect(2, 15, 28, 3);
  ctx.fillStyle = '#647f8d';
  ctx.fillRect(6, 18, 3, 5);
  ctx.fillRect(23, 18, 3, 5);
}

export function foundrySurfaceTextures(environment?: FoundryEnvironment) {
  const suffix = environment ? `-${environment}` : '';
  return {
    top: TEX.tileFoundryTop + suffix,
    oneway: TEX.tileFoundryOneway + suffix,
  };
}

function createFoundrySurfaces(scene: Phaser.Scene, theme: Theme): void {
  const keys = foundrySurfaceTextures(theme.environment);
  const trim = `#${theme.accent.toString(16).padStart(6, '0')}`;
  makeCanvas(scene, keys.top, 32, 32, (ctx) => {
    drawFoundryTop(ctx, trim, '#f5fbff');
    if (theme.environment === 'snow') {
      ctx.fillStyle = '#e9f7ff';
      ctx.fillRect(0, 0, 32, 3);
      ctx.fillRect(3, 3, 6, 3);
      ctx.fillRect(21, 3, 8, 2);
    }
  });
  makeCanvas(scene, keys.oneway, 32, 32, (ctx) => drawFoundryOneway(ctx, trim, '#f5fbff'));
}

function drawRelaySwitchFrame(ctx: Ctx, x: number, active: boolean): void {
  const edge = active ? '#8effdf' : '#f2bf68';
  ctx.fillStyle = active ? '#17634f' : '#263746';
  rounded(ctx, x + 2, 13, 28, 17, 4);
  ctx.fill();
  ctx.fillStyle = active ? '#58e6c1' : '#526b79';
  rounded(ctx, x + 5, 16, 22, 10, 3);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  rounded(ctx, x + 2, 13, 28, 17, 4);
  ctx.stroke();
  ctx.fillStyle = active ? '#d9fff4' : '#f2bf68';
  ctx.beginPath();
  ctx.moveTo(x + 16, 2);
  ctx.lineTo(x + 26, 10);
  ctx.lineTo(x + 16, 18);
  ctx.lineTo(x + 6, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = active ? '#17634f' : '#263746';
  circle(ctx, x + 16, 10, 4);
  ctx.fill();
  ctx.fillStyle = active ? '#d9fff4' : '#f2bf68';
  circle(ctx, x + 16, 10, active ? 2.5 : 1.5);
  ctx.fill();
}

function drawRelayGateFrame(ctx: Ctx, x: number, open: boolean): void {
  ctx.clearRect(x, 0, 32, 96);
  if (open) {
    ctx.fillStyle = 'rgba(88, 230, 193, 0.18)';
    ctx.fillRect(x + 7, 8, 18, 80);
    ctx.fillStyle = '#58e6c1';
    ctx.fillRect(x + 3, 4, 4, 88);
    ctx.fillRect(x + 25, 4, 4, 88);
    ctx.fillRect(x + 3, 4, 26, 4);
    ctx.fillRect(x + 3, 88, 26, 4);
    ctx.fillStyle = '#d9fff4';
    ctx.fillRect(x + 12, 14, 8, 2);
    ctx.fillRect(x + 12, 80, 8, 2);
    return;
  }

  ctx.fillStyle = '#172735';
  ctx.fillRect(x + 2, 2, 28, 92);
  ctx.fillStyle = '#2c4657';
  ctx.fillRect(x + 5, 7, 22, 82);
  ctx.fillStyle = '#f2bf68';
  ctx.fillRect(x + 2, 2, 28, 4);
  ctx.fillRect(x + 2, 90, 28, 4);
  ctx.fillStyle = '#1a2b38';
  for (let y = 16; y < 84; y += 14) ctx.fillRect(x + 7, y, 18, 5);
  ctx.fillStyle = '#f2bf68';
  ctx.beginPath();
  ctx.moveTo(x + 16, 16);
  ctx.lineTo(x + 23, 23);
  ctx.lineTo(x + 16, 30);
  ctx.lineTo(x + 9, 23);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff2c7';
  circle(ctx, x + 16, 23, 2);
  ctx.fill();
  ctx.strokeStyle = '#6f8793';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 2.5, 2.5, 27, 91);
}

function drawSpike(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#3d4450';
  ctx.fillRect(2, 26, 28, 5);
  ctx.fillStyle = '#c9d1d9';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x + 3.5, 12);
    ctx.lineTo(x + 7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.fillRect(x + 3, 16, 1, 8);
  }
}

function drawSpring(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // base
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(3, 27, 26, 5);
  // coil
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(9, 26);
  ctx.lineTo(23, 23);
  ctx.lineTo(9, 20);
  ctx.lineTo(23, 17);
  ctx.stroke();
  // top plate
  ctx.fillStyle = '#ef476f';
  rounded(ctx, 4, 11, 24, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#ff7a99';
  ctx.fillRect(6, 11, 20, 3);
}

function drawPlatform(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 24);
  ctx.fillStyle = '#b07a3c';
  rounded(ctx, 0, 2, 96, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#d79a55';
  ctx.fillRect(2, 3, 92, 5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(2, 17, 92, 3);
  ctx.fillStyle = '#5d3d1c';
  [10, 48, 86].forEach((x) => {
    circle(ctx, x, 11, 2);
    ctx.fill();
  });
}

/* ------------------------------------------------------------------- items */

function drawCoin(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  circle(ctx, 12, 12, 10);
  ctx.fillStyle = '#c98a12';
  ctx.fill();
  circle(ctx, 12, 12, 8);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  circle(ctx, 12, 12, 5);
  ctx.fillStyle = '#f2b632';
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(9, 8, 3, Math.PI * 0.9, Math.PI * 1.7);
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b8790a';
  ctx.fillRect(11, 7, 2, 10);
}

function drawGoal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 96);
  // pole
  ctx.fillStyle = '#b9c2cc';
  ctx.fillRect(13, 6, 6, 90);
  ctx.fillStyle = '#e8eef4';
  ctx.fillRect(13, 6, 2, 90);
  // ball on top
  circle(ctx, 16, 6, 4);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  // flag
  ctx.fillStyle = '#ef476f';
  ctx.beginPath();
  ctx.moveTo(19, 10);
  ctx.lineTo(31, 18);
  ctx.lineTo(19, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff8ba5';
  ctx.beginPath();
  ctx.moveTo(19, 10);
  ctx.lineTo(26, 14);
  ctx.lineTo(19, 18);
  ctx.closePath();
  ctx.fill();
}

function drawNpc(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // antenna
  ctx.strokeStyle = '#9fb4cc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 7);
  ctx.lineTo(16, 3);
  ctx.stroke();
  circle(ctx, 16, 3, 2);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  // body
  ctx.fillStyle = '#5aa9f2';
  rounded(ctx, 7, 7, 18, 20, 7);
  ctx.fill();
  ctx.fillStyle = '#8ac6ff';
  rounded(ctx, 9, 8, 14, 8, 5);
  ctx.fill();
  // visor
  ctx.fillStyle = '#122030';
  rounded(ctx, 9, 14, 14, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#7ef2d0';
  circle(ctx, 13, 17, 1.6);
  ctx.fill();
  circle(ctx, 19, 17, 1.6);
  ctx.fill();
  // feet
  ctx.fillStyle = '#2f5f8f';
  rounded(ctx, 8, 26, 6, 4, 2);
  ctx.fill();
  rounded(ctx, 18, 26, 6, 4, 2);
  ctx.fill();
}

function drawWalker(ctx: Ctx): void {
  // two 32×32 frames side by side
  ctx.clearRect(0, 0, 64, 32);
  const frame = (ox: number, squash: number, footShift: number) => {
    const h = 18 + squash;
    const top = 30 - h;
    ctx.fillStyle = '#8f5cf7';
    rounded(ctx, ox + 6, top, 20, h, 8);
    ctx.fill();
    ctx.fillStyle = '#b58bff';
    rounded(ctx, ox + 8, top + 2, 16, 7, 5);
    ctx.fill();

    // eyes
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 12, top + 8, 3);
    ctx.fill();
    circle(ctx, ox + 20, top + 8, 3);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    circle(ctx, ox + 12.8, top + 8.4, 1.4);
    ctx.fill();
    circle(ctx, ox + 20.8, top + 8.4, 1.4);
    ctx.fill();

    // feet
    ctx.fillStyle = '#4a2f99';
    rounded(ctx, ox + 7 + footShift, 27, 7, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 18 - footShift, 27, 7, 4, 2);
    ctx.fill();
  };
  frame(0, 0, 1);
  frame(32, 2, -1);
}

function drawHero(ctx: Ctx): void {
  const ink = '#241a12';
  const body = '#f7a83c';
  const bodyDark = '#d9842a';
  const scarf = '#ef476f';
  const shoe = '#2c2f3a';

  const drawFrame = (index: number) => {
    const ox = index * HERO_FRAME_SIZE;
    ctx.save();
    ctx.clearRect(ox, 0, 32, 32);

    const isRun = index >= 1 && index <= 4;
    const phase = isRun ? index - 1 : 0;
    const bob = isRun && phase % 2 === 1 ? 1 : 0;
    const hurt = index === 7;

    let footA = 26;
    let footB = 26;
    let offA = -6;
    let offB = 2;

    if (isRun) {
      const swing = [0, 2, 0, -2][phase] ?? 0;
      const lift = [0, 1, 0, 1][phase] ?? 0;
      offA = -6 + swing;
      offB = 2 - swing;
      footA = 26 - lift;
      footB = 26 - (1 - lift);
    } else if (index === 5) {
      // jump: feet tucked
      footA = 24;
      footB = 24;
      offA = -5;
      offB = 1;
    } else if (index === 6) {
      // fall: feet spread
      offA = -8;
      offB = 4;
    } else if (hurt) {
      footA = 25;
      footB = 25;
      offA = -8;
      offB = 4;
    }

    // shoes
    ctx.fillStyle = shoe;
    rounded(ctx, ox + 16 + offA, footA, 6, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 16 + offB, footB, 6, 4, 2);
    ctx.fill();

    // body
    ctx.fillStyle = body;
    rounded(ctx, ox + 8, 7 + bob, 16, 20, 7);
    ctx.fill();
    ctx.fillStyle = bodyDark;
    rounded(ctx, ox + 8, 21 + bob, 16, 6, 5);
    ctx.fill();

    // scarf
    ctx.fillStyle = scarf;
    rounded(ctx, ox + 8, 16 + bob, 16, 4, 2);
    ctx.fill();
    ctx.fillRect(ox + 21, 18 + bob, 5, 3);

    // eyes
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 13, 12.5 + bob, 2.9);
    ctx.fill();
    circle(ctx, ox + 20, 12.5 + bob, 2.9);
    ctx.fill();

    if (hurt) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      [13, 20].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(ox + x - 1.6, 11 + bob);
        ctx.lineTo(ox + x + 1.6, 14.2 + bob);
        ctx.moveTo(ox + x + 1.6, 11 + bob);
        ctx.lineTo(ox + x - 1.6, 14.2 + bob);
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = ink;
      circle(ctx, ox + 14, 13.2 + bob, 1.3);
      ctx.fill();
      circle(ctx, ox + 21, 13.2 + bob, 1.3);
      ctx.fill();
    }

    // arms
    ctx.fillStyle = body;
    if (index === 5) {
      rounded(ctx, ox + 5, 10 + bob, 4, 8, 2);
      ctx.fill();
    } else {
      rounded(ctx, ox + 5, 15 + bob, 4, 7, 2);
      ctx.fill();
      rounded(ctx, ox + 23, 15 + bob, 4, 7, 2);
      ctx.fill();
    }

    // outline
    ctx.strokeStyle = 'rgba(36, 26, 18, 0.55)';
    ctx.lineWidth = 1;
    rounded(ctx, ox + 8, 7 + bob, 16, 20, 7);
    ctx.stroke();

    ctx.restore();
  };

  for (let i = 0; i < HERO_FRAME_COUNT; i++) drawFrame(i);
}

/* ------------------------------------------------------------------- entry */

export function createGameTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, TEX.tileDirt, 32, 32, drawDirt);
  makeCanvas(scene, TEX.tileGrass, 32, 32, drawGrassTop);
  makeCanvas(scene, TEX.tileOneway, 32, 32, drawOneway);
  makeCanvas(scene, TEX.tileFoundryBody, 32, 32, drawFoundryBody);
  makeCanvas(scene, TEX.tileFoundryTop, 32, 32, (ctx) => drawFoundryTop(ctx));
  makeCanvas(scene, TEX.tileFoundryOneway, 32, 32, (ctx) => drawFoundryOneway(ctx));
  for (const theme of Object.values(THEMES)) {
    if (theme.environment) createFoundrySurfaces(scene, theme);
  }
  makeCanvas(scene, TEX.relaySwitch, 64, 32, (ctx) => {
    drawRelaySwitchFrame(ctx, 0, false);
    drawRelaySwitchFrame(ctx, 32, true);
  });
  makeCanvas(scene, TEX.relayGate, 64, 96, (ctx) => {
    drawRelayGateFrame(ctx, 0, false);
    drawRelayGateFrame(ctx, 32, true);
  });
  makeCanvas(scene, TEX.spike, 32, 32, drawSpike);
  makeCanvas(scene, TEX.spring, 32, 32, drawSpring);
  makeCanvas(scene, TEX.platform, 96, 24, drawPlatform);
  makeCanvas(scene, TEX.coin, 24, 24, drawCoin);
  makeCanvas(scene, TEX.goal, 32, 96, drawGoal);
  makeCanvas(scene, TEX.npc, 32, 32, drawNpc);
  makeCanvas(scene, TEX.walker, 64, 32, drawWalker);
  makeCanvas(scene, TEX.particle, 8, 8, (ctx) => {
    circle(ctx, 4, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  // Hero and walker are strips, so we slice them into frames manually.
  makeCanvas(scene, TEX.hero, HERO_FRAME_SIZE * HERO_FRAME_COUNT, HERO_FRAME_SIZE, (ctx) => {
    drawHero(ctx);
  });
  addStripFrames(scene, TEX.hero, HERO_FRAME_COUNT, HERO_FRAME_SIZE);

  addStripFrames(scene, TEX.walker, 2, 32);
  addStripFrames(scene, TEX.relaySwitch, 2, 32);
  addStripFrames(scene, TEX.relayGate, 2, 32, 96);
}

function addStripFrames(
  scene: Phaser.Scene,
  key: string,
  count: number,
  width: number,
  height = width,
): void {
  const texture = scene.textures.get(key);
  if (texture.frameTotal > 1) return;
  for (let i = 0; i < count; i++) {
    texture.add(i, 0, i * width, 0, width, height);
  }
}
