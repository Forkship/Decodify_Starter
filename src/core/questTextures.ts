import Phaser from 'phaser';
import { addStripFrames, circle, makeCanvas, rounded, type Ctx } from '@/core/textures';
import { seededRandom } from '@/utils/math';

/**
 * Art for the Decodify Quest content: new enemies, hazards, pickups and the
 * extra ground themes. Like the starter art it is drawn with the canvas API at
 * boot, so there are no files to ship or credit.
 */
export const QTEX = {
  slime: 'slime',
  bat: 'bat',
  saw: 'saw',
  vent: 'vent',
  flame: 'flame',
  heart: 'heart',
  gem: 'gem',
  flagOff: 'checkpoint-off',
  flagOn: 'checkpoint-on',
  spark: 'spark',
  glow: 'glow',
  flake: 'flake',
  floor2: 'floor-2',
  floor3: 'floor-3',
  floor4: 'floor-4',
  tileSnow: 'tile-snow',
  tileIce: 'tile-ice',
  tileEmberTop: 'tile-ember-top',
  tileEmberRock: 'tile-ember-rock',
  tileDuskTop: 'tile-dusk-top',
  tileDuskDirt: 'tile-dusk-dirt',
} as const;

/** Key for a falling-floor texture of the given width in tiles (2..4). */
export function floorTexture(widthTiles: number): string {
  if (widthTiles <= 2) return QTEX.floor2;
  if (widthTiles === 3) return QTEX.floor3;
  return QTEX.floor4;
}

/* ------------------------------------------------------------------ tiles */

interface TilePalette {
  dirt: string;
  dark: string;
  seed: number;
  top?: { base: string; light: string };
  /** Glowing cracks (lava rock). */
  glow?: string;
  /** Frost sparkles. */
  sparkle?: boolean;
}

function drawTile(ctx: Ctx, p: TilePalette): void {
  ctx.fillStyle = p.dirt;
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.fillRect(0, 22, 32, 10);

  const rand = seededRandom(p.seed);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 10 + Math.floor(rand() * 20), 3, 2);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 4 + Math.floor(rand() * 16), 2, 2);
  }

  if (p.glow) {
    ctx.strokeStyle = p.glow;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, 14);
    ctx.lineTo(11, 18);
    ctx.lineTo(15, 14);
    ctx.lineTo(22, 21);
    ctx.moveTo(18, 27);
    ctx.lineTo(24, 24);
    ctx.lineTo(29, 28);
    ctx.stroke();
  }
  if (p.sparkle) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(3 + Math.floor(rand() * 26), 12 + Math.floor(rand() * 18), 2, 2);
    }
  }

  ctx.strokeStyle = p.dark;
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);

  if (p.top) {
    ctx.fillStyle = p.top.base;
    ctx.fillRect(0, 0, 32, 9);
    ctx.fillStyle = p.top.light;
    ctx.fillRect(0, 0, 32, 4);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(0, 9, 32, 2);
    ctx.fillStyle = p.top.base;
    for (let i = 0; i < 4; i++) {
      const x = 3 + i * 8;
      ctx.fillRect(x, 9, 4, 3 + (i % 2));
    }
  }
}

/* --------------------------------------------------------------- creatures */

function drawSlimeSheet(ctx: Ctx): void {
  for (let f = 0; f < 2; f++) {
    const ox = f * 32;
    const sq = f === 1 ? 3 : 0; // second frame is squashed wide
    ctx.fillStyle = '#e8590c';
    ctx.beginPath();
    ctx.ellipse(ox + 16, 21, 13 + sq / 2, 12 - sq, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(ox + 3 - sq / 2, 21, 26 + sq, 9);

    // belly shine
    ctx.fillStyle = '#ff8a3d';
    ctx.beginPath();
    ctx.ellipse(ox + 11, 15 + sq, 4, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // outline
    ctx.strokeStyle = '#7a2a05';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(ox + 16, 21, 13 + sq / 2, 12 - sq, 0, Math.PI, 0);
    ctx.lineTo(ox + 29 + sq / 2, 30);
    ctx.lineTo(ox + 3 - sq / 2, 30);
    ctx.closePath();
    ctx.stroke();

    // eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ox + 8, 16 + sq, 6, 6);
    ctx.fillRect(ox + 18, 16 + sq, 6, 6);
    ctx.fillStyle = '#1b1020';
    ctx.fillRect(ox + 10, 18 + sq, 3, 4);
    ctx.fillRect(ox + 20, 18 + sq, 3, 4);
  }
}

function drawBatSheet(ctx: Ctx): void {
  for (let f = 0; f < 2; f++) {
    const ox = f * 32;
    const wingY = f === 0 ? 6 : 22; // wing tips up / down
    ctx.fillStyle = '#6b3fd4';
    // wings
    ctx.beginPath();
    ctx.moveTo(ox + 11, 15);
    ctx.lineTo(ox + 1, wingY);
    ctx.lineTo(ox + 5, 19);
    ctx.lineTo(ox + 9, 17);
    ctx.lineTo(ox + 13, 22);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ox + 21, 15);
    ctx.lineTo(ox + 31, wingY);
    ctx.lineTo(ox + 27, 19);
    ctx.lineTo(ox + 23, 17);
    ctx.lineTo(ox + 19, 22);
    ctx.fill();
    // body
    ctx.fillStyle = '#8a5cf5';
    ctx.beginPath();
    ctx.ellipse(ox + 16, 18, 8, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // ears
    ctx.fillStyle = '#8a5cf5';
    ctx.beginPath();
    ctx.moveTo(ox + 10, 13);
    ctx.lineTo(ox + 11, 7);
    ctx.lineTo(ox + 15, 11);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ox + 22, 13);
    ctx.lineTo(ox + 21, 7);
    ctx.lineTo(ox + 17, 11);
    ctx.fill();
    // eyes + fangs
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ox + 11, 15, 4, 4);
    ctx.fillRect(ox + 17, 15, 4, 4);
    ctx.fillStyle = '#d4194a';
    ctx.fillRect(ox + 12, 16, 2, 2);
    ctx.fillRect(ox + 18, 16, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ox + 13, 23, 2, 3);
    ctx.fillRect(ox + 17, 23, 2, 3);
  }
}

/* ----------------------------------------------------------------- hazards */

function drawSaw(ctx: Ctx): void {
  ctx.translate(16, 16);
  ctx.fillStyle = '#9aa6bd';
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const r = i % 2 ? 10 : 15.5;
    const a = (i * Math.PI) / 10;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#dfe6f2';
  circle(ctx, 0, 0, 9);
  ctx.fill();
  ctx.strokeStyle = '#6a768d';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
    ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8590c';
  circle(ctx, 0, 0, 3.5);
  ctx.fill();
}

function drawVent(ctx: Ctx): void {
  ctx.fillStyle = '#2a1822';
  rounded(ctx, 2, 4, 28, 12, 3);
  ctx.fill();
  ctx.fillStyle = '#4a2a36';
  ctx.fillRect(2, 4, 28, 3);
  ctx.fillStyle = '#ff7a2e';
  for (let i = 0; i < 4; i++) ctx.fillRect(6 + i * 6, 9, 3, 5);
}

function drawFlame(ctx: Ctx): void {
  const grad = ctx.createLinearGradient(0, 0, 0, 96);
  grad.addColorStop(0, 'rgba(255, 61, 0, 0)');
  grad.addColorStop(0.35, 'rgba(255, 61, 0, 0.75)');
  grad.addColorStop(0.75, 'rgba(255, 150, 40, 0.95)');
  grad.addColorStop(1, 'rgba(255, 230, 120, 1)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(2, 96);
  ctx.quadraticCurveTo(0, 40, 14, 0);
  ctx.quadraticCurveTo(28, 40, 26, 96);
  ctx.closePath();
  ctx.fill();

  const core = ctx.createLinearGradient(0, 30, 0, 96);
  core.addColorStop(0, 'rgba(255, 255, 220, 0)');
  core.addColorStop(1, 'rgba(255, 255, 220, 0.9)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.moveTo(8, 96);
  ctx.quadraticCurveTo(8, 56, 14, 30);
  ctx.quadraticCurveTo(20, 56, 20, 96);
  ctx.closePath();
  ctx.fill();
}

function drawFloor(width: number): (ctx: Ctx) => void {
  return (ctx) => {
    ctx.fillStyle = '#c98a3d';
    rounded(ctx, 0, 3, width, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#e0a35a';
    ctx.fillRect(2, 3, width - 4, 5);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(0, 17, width, 4);
    // plank seams + nails
    ctx.strokeStyle = 'rgba(70, 38, 10, 0.55)';
    ctx.lineWidth = 1;
    for (let x = 32; x < width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 4);
      ctx.lineTo(x + 0.5, 20);
      ctx.stroke();
    }
    ctx.fillStyle = '#6b4116';
    for (let x = 6; x < width; x += 32) {
      ctx.fillRect(x, 11, 2, 2);
      ctx.fillRect(x + 20, 11, 2, 2);
    }
    // cracks hint that it will not last
    ctx.strokeStyle = 'rgba(60, 30, 5, 0.7)';
    ctx.beginPath();
    ctx.moveTo(width / 2 - 6, 4);
    ctx.lineTo(width / 2 - 2, 10);
    ctx.lineTo(width / 2 - 7, 15);
    ctx.stroke();
  };
}

/* ----------------------------------------------------------------- pickups */

function drawHeart(ctx: Ctx): void {
  ctx.fillStyle = '#ff3d5a';
  ctx.beginPath();
  ctx.moveTo(12, 21);
  ctx.bezierCurveTo(-4, 10, 3, -1, 12, 6);
  ctx.bezierCurveTo(21, -1, 28, 10, 12, 21);
  ctx.fill();
  ctx.strokeStyle = '#8a1230';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillRect(5, 6, 4, 3);
}

function drawGem(ctx: Ctx): void {
  ctx.fillStyle = '#9be7ff';
  ctx.beginPath();
  ctx.moveTo(12, 1);
  ctx.lineTo(22, 12);
  ctx.lineTo(12, 23);
  ctx.lineTo(2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9f6ff';
  ctx.beginPath();
  ctx.moveTo(12, 1);
  ctx.lineTo(2, 12);
  ctx.lineTo(12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4ab8e8';
  ctx.beginPath();
  ctx.moveTo(12, 12);
  ctx.lineTo(22, 12);
  ctx.lineTo(12, 23);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1d6e96';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(12, 1);
  ctx.lineTo(22, 12);
  ctx.lineTo(12, 23);
  ctx.lineTo(2, 12);
  ctx.closePath();
  ctx.stroke();
}

function drawFlag(active: boolean): (ctx: Ctx) => void {
  return (ctx) => {
    ctx.fillStyle = '#e6e6ee';
    ctx.fillRect(14, 4, 4, 58);
    ctx.fillStyle = '#9aa3b8';
    ctx.fillRect(14, 4, 1, 58);
    ctx.fillStyle = active ? '#5be3b0' : '#ff5d73';
    ctx.beginPath();
    ctx.moveTo(18, 4);
    ctx.lineTo(31, 11);
    ctx.lineTo(18, 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd24a';
    circle(ctx, 16, 4, 3);
    ctx.fill();
    ctx.fillStyle = '#4a4f63';
    ctx.fillRect(9, 60, 14, 4);
  };
}

/* ---------------------------------------------------------------- particles */

function drawSpark(ctx: Ctx): void {
  const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.7)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 16);
}

function drawGlow(ctx: Ctx): void {
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
}

function drawFlake(ctx: Ctx): void {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1, 0, 2, 4);
  ctx.fillRect(0, 1, 4, 2);
}

export function createQuestTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, QTEX.slime, 64, 32, drawSlimeSheet);
  makeCanvas(scene, QTEX.bat, 64, 32, drawBatSheet);
  addStripFrames(scene, QTEX.slime, 2, 32);
  addStripFrames(scene, QTEX.bat, 2, 32);

  makeCanvas(scene, QTEX.saw, 32, 32, drawSaw);
  makeCanvas(scene, QTEX.vent, 32, 16, drawVent);
  makeCanvas(scene, QTEX.flame, 28, 96, drawFlame);
  makeCanvas(scene, QTEX.heart, 24, 24, drawHeart);
  makeCanvas(scene, QTEX.gem, 24, 24, drawGem);
  makeCanvas(scene, QTEX.flagOff, 32, 64, drawFlag(false));
  makeCanvas(scene, QTEX.flagOn, 32, 64, drawFlag(true));
  makeCanvas(scene, QTEX.spark, 16, 16, drawSpark);
  makeCanvas(scene, QTEX.glow, 64, 64, drawGlow);
  makeCanvas(scene, QTEX.flake, 4, 4, drawFlake);

  makeCanvas(scene, QTEX.floor2, 64, 24, drawFloor(64));
  makeCanvas(scene, QTEX.floor3, 96, 24, drawFloor(96));
  makeCanvas(scene, QTEX.floor4, 128, 24, drawFloor(128));

  makeCanvas(scene, QTEX.tileSnow, 32, 32, (ctx) =>
    drawTile(ctx, {
      dirt: '#5d7fa3',
      dark: 'rgba(30, 55, 90, 0.45)',
      seed: 21,
      sparkle: true,
      top: { base: '#e3f1fb', light: '#ffffff' },
    }),
  );
  makeCanvas(scene, QTEX.tileIce, 32, 32, (ctx) =>
    drawTile(ctx, { dirt: '#5d7fa3', dark: 'rgba(30, 55, 90, 0.45)', seed: 22, sparkle: true }),
  );
  makeCanvas(scene, QTEX.tileEmberTop, 32, 32, (ctx) =>
    drawTile(ctx, {
      dirt: '#3b2530',
      dark: 'rgba(0, 0, 0, 0.5)',
      seed: 31,
      glow: '#ff7a2e',
      top: { base: '#9a3a2a', light: '#d65a34' },
    }),
  );
  makeCanvas(scene, QTEX.tileEmberRock, 32, 32, (ctx) =>
    drawTile(ctx, { dirt: '#3b2530', dark: 'rgba(0, 0, 0, 0.5)', seed: 32, glow: '#ff7a2e' }),
  );
  makeCanvas(scene, QTEX.tileDuskTop, 32, 32, (ctx) =>
    drawTile(ctx, {
      dirt: '#5a3f4a',
      dark: 'rgba(30, 10, 40, 0.5)',
      seed: 41,
      top: { base: '#4aa35a', light: '#6fd272' },
    }),
  );
  makeCanvas(scene, QTEX.tileDuskDirt, 32, 32, (ctx) =>
    drawTile(ctx, { dirt: '#5a3f4a', dark: 'rgba(30, 10, 40, 0.5)', seed: 42 }),
  );

  const anim = (key: string, texture: string, rate: number) => {
    if (scene.anims.exists(key)) return;
    scene.anims.create({
      key,
      frames: [
        { key: texture, frame: 0 },
        { key: texture, frame: 1 },
      ],
      frameRate: rate,
      repeat: -1,
    });
  };
  anim('slime-bounce', QTEX.slime, 4);
  anim('bat-flap', QTEX.bat, 9);
}
