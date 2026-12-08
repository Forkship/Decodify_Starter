import Phaser from 'phaser';
import { circle, makeCanvas, rounded } from '@/core/textures';
import { seededRandom } from '@/utils/math';

/**
 * Art for the cute-Soulslike layer: the Knight Cat, the five enemies, the two
 * bosses, shrines, the merchant, projectiles, effects and the two new regions.
 * All drawn with the canvas API (no files, no licences).
 */

export const NTEX = {
  knight: 'knight',
  slashLight: 'slash-light',
  slashHeavy: 'slash-heavy',
  mushroom: 'enemy-mushroom',
  crawler: 'enemy-crawler',
  wisp: 'enemy-wisp',
  spore: 'enemy-spore',
  plush: 'enemy-plush',
  bossBloom: 'boss-bloom',
  bossKing: 'boss-king',
  bossMoth: 'boss-moth',
  portal: 'portal',
  merchant: 'merchant',
  sign: 'sign',
  orb: 'orb',
  poison: 'poison-pool',
  vine: 'vine-wall',
  gardenTop: 'tile-garden-top',
  gardenFill: 'tile-garden',
  mushTop: 'tile-mush-top',
  mushFill: 'tile-mush',
  shotPetal: 'shot-petal',
  shotPoison: 'shot-poison',
  shotThorn: 'shot-thorn',
  shotShock: 'shot-shock',
  shotFire: 'shot-fire',
  heart: 'hud-heart',
  soul: 'hud-soul',
} as const;

export const KNIGHT_W = 48;
export const KNIGHT_H = 44;
export const KNIGHT_FRAMES = {
  idle: [0, 1],
  run: [2, 3, 4, 5],
  jump: 6,
  fall: 7,
  hurt: 8,
  light: 9,
  windup: 10,
  slam: 11,
  dash: 12,
  flip: 13,
  victory: 14,
} as const;
const KNIGHT_COUNT = 15;

type Ctx = CanvasRenderingContext2D;

/* ------------------------------------------------------------- Knight Cat */

interface Pose {
  bob?: number;
  legA?: number;
  legB?: number;
  /** blade angle in degrees (0 = pointing right, -90 = up) and hand position */
  blade?: { a: number; hx: number; hy: number; len?: number } | null;
  cape?: number;
  eyes?: 'open' | 'closed' | 'hurt' | 'happy';
  lean?: number;
  tuck?: boolean;
}

function drawKnightFrame(ctx: Ctx, ox: number, pose: Pose): void {
  const cx = ox + 24;
  const bob = pose.bob ?? 0;
  const lean = pose.lean ?? 0;
  const capeFlow = pose.cape ?? 1;

  ctx.save();
  ctx.translate(cx, 4);
  if (lean) {
    ctx.translate(0, 37);
    ctx.rotate((lean * Math.PI) / 180);
    ctx.translate(0, -37);
  }

  // tail
  ctx.fillStyle = '#b98650';
  ctx.fillRect(-11, 27 + bob, 5, 3);
  ctx.fillRect(-13, 24 + bob, 3, 5);
  ctx.fillStyle = '#e9c593';
  ctx.fillRect(-13, 24 + bob, 3, 2);

  // cape (cream) flowing behind
  ctx.fillStyle = '#f3e3c3';
  ctx.beginPath();
  ctx.moveTo(-5, 20 + bob);
  ctx.lineTo(-7 - capeFlow * 4, 29 + bob - capeFlow * 2);
  ctx.lineTo(-6 - capeFlow * 3, 34 + bob - capeFlow * 3);
  ctx.lineTo(1, 32 + bob);
  ctx.lineTo(3, 20 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9c39b';
  ctx.fillRect(-4 - capeFlow * 2, 31 + bob - capeFlow * 2, 6, 2);

  // legs (silver boots)
  const legs = (dx: number, lift: number, shade: string): void => {
    ctx.fillStyle = shade;
    ctx.fillRect(dx - 2, 30 + bob + (pose.tuck ? -3 : 0), 5, 7 - lift - (pose.tuck ? 2 : 0));
    ctx.fillStyle = '#7d8aa0';
    ctx.fillRect(dx - 2, 35 - lift - (pose.tuck ? 4 : 0), 6, 3);
  };
  legs(-4 + (pose.legA ?? 0) * 3, Math.max(0, -(pose.legA ?? 0)) * 2, '#c8d2e0');
  legs(5 + (pose.legB ?? 0) * 3, Math.max(0, -(pose.legB ?? 0)) * 2, '#aab6c8');

  // torso: silver armour with a pink belt
  ctx.fillStyle = '#c8d2e0';
  rounded(ctx, -7, 19 + bob, 15, 13, 3);
  ctx.fill();
  ctx.fillStyle = '#eef3fb';
  ctx.fillRect(-5, 20 + bob, 6, 3);
  ctx.fillStyle = '#8e9bb2';
  ctx.fillRect(-7, 29 + bob, 15, 3);
  ctx.fillStyle = '#ff7eb6';
  ctx.fillRect(-7, 27 + bob, 15, 2);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, 27 + bob, 3, 2);

  // head
  ctx.fillStyle = '#d9a56b';
  circle(ctx, 1, 13 + bob, 9);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(-8, 9 + bob);
  ctx.lineTo(-7, 0 + bob);
  ctx.lineTo(-1, 6 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, 9 + bob);
  ctx.lineTo(9, 0 + bob);
  ctx.lineTo(3, 6 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb4c6';
  ctx.fillRect(-6, 3 + bob, 2, 4);
  ctx.fillRect(7, 3 + bob, 2, 4);
  // cream muzzle + cheeks
  ctx.fillStyle = '#f6e4c4';
  ctx.fillRect(1, 15 + bob, 8, 5);
  // pink bow on the left ear
  ctx.fillStyle = '#ff5fa2';
  ctx.beginPath();
  ctx.moveTo(-6, 4 + bob);
  ctx.lineTo(-12, 0 + bob);
  ctx.lineTo(-12, 8 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, 4 + bob);
  ctx.lineTo(0, 0 + bob);
  ctx.lineTo(0, 8 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff9ccb';
  ctx.fillRect(-8, 3 + bob, 3, 3);

  // face
  const eyes = pose.eyes ?? 'open';
  ctx.fillStyle = '#2b1d2e';
  if (eyes === 'open') {
    ctx.fillRect(1, 11 + bob, 3, 5);
    ctx.fillRect(7, 11 + bob, 3, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, 11 + bob, 1, 2);
    ctx.fillRect(8, 11 + bob, 1, 2);
  } else if (eyes === 'closed') {
    ctx.fillRect(1, 14 + bob, 3, 1);
    ctx.fillRect(7, 14 + bob, 3, 1);
  } else if (eyes === 'happy') {
    ctx.fillRect(1, 13 + bob, 3, 1);
    ctx.fillRect(2, 12 + bob, 1, 1);
    ctx.fillRect(7, 13 + bob, 3, 1);
    ctx.fillRect(8, 12 + bob, 1, 1);
  } else {
    ctx.fillRect(1, 11 + bob, 3, 1);
    ctx.fillRect(2, 12 + bob, 1, 2);
    ctx.fillRect(1, 14 + bob, 3, 1);
    ctx.fillRect(7, 11 + bob, 3, 1);
    ctx.fillRect(8, 12 + bob, 1, 2);
    ctx.fillRect(7, 14 + bob, 3, 1);
  }
  ctx.fillStyle = '#ff7e9c';
  ctx.fillRect(8, 16 + bob, 2, 2);

  // sword + paw
  if (pose.blade) {
    const { a, hx, hy, len = 15 } = pose.blade;
    ctx.save();
    ctx.translate(hx, hy + bob);
    ctx.rotate((a * Math.PI) / 180);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(-3, -1, 5, 3);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(2, -3, 2, 7);
    ctx.fillStyle = '#e8eef8';
    ctx.fillRect(4, -1, len, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, -1, len, 1);
    ctx.fillStyle = '#9aa8c0';
    ctx.fillRect(4 + len, 0, 2, 1);
    ctx.restore();
    ctx.fillStyle = '#d9a56b';
    circle(ctx, hx, hy + bob, 2.4);
    ctx.fill();
  } else {
    ctx.fillStyle = '#d9a56b';
    circle(ctx, 7, 27 + bob, 2.4);
    ctx.fill();
  }
  ctx.restore();
}

function drawKnightSheet(ctx: Ctx): void {
  const P: Pose[] = [
    { blade: { a: -70, hx: 9, hy: 26 } }, // 0 idle
    { bob: 1, blade: { a: -70, hx: 9, hy: 27 }, cape: 1.2 }, // 1 idle
    { legA: 1, legB: -1, bob: 0, blade: { a: -55, hx: 9, hy: 25 }, cape: 1.6 }, // run
    { legA: 0, legB: 0, bob: -1, blade: { a: -55, hx: 9, hy: 24 }, cape: 1.8 },
    { legA: -1, legB: 1, bob: 0, blade: { a: -55, hx: 9, hy: 25 }, cape: 1.6 },
    { legA: 0, legB: 0, bob: -1, blade: { a: -55, hx: 9, hy: 24 }, cape: 1.8 },
    { tuck: true, blade: { a: -80, hx: 9, hy: 24 }, cape: 2.4, bob: -1 }, // jump
    { legA: -1, legB: 1, blade: { a: -30, hx: 9, hy: 25 }, cape: 2.8, eyes: 'open' }, // fall
    { eyes: 'hurt', lean: -12, cape: 0.6, blade: { a: 20, hx: 8, hy: 28 } }, // hurt
    { blade: { a: -5, hx: 12, hy: 23, len: 17 }, cape: 2, legA: 1, legB: -1 }, // light
    { blade: { a: -125, hx: 6, hy: 20, len: 17 }, cape: 0.5, lean: -6 }, // heavy windup
    { blade: { a: 25, hx: 13, hy: 27, len: 18 }, cape: 2.4, lean: 8, legA: 1, legB: 0 }, // heavy slam
    { blade: { a: 175, hx: 4, hy: 24, len: 14 }, cape: 3.2, lean: 16, legA: 1, legB: -1 }, // dash
    { tuck: true, blade: { a: -90, hx: 9, hy: 24 }, cape: 2.2 }, // flip
    { eyes: 'happy', blade: { a: -90, hx: 9, hy: 20, len: 18 }, cape: 1.4 }, // victory
  ];
  P.forEach((pose, i) => drawKnightFrame(ctx, i * KNIGHT_W, pose));
}

/** A crescent swoosh. */
function crescent(
  ctx: Ctx,
  cx: number,
  cy: number,
  r: number,
  thick: number,
  a0: number,
  a1: number,
  color: string,
): void {
  ctx.beginPath();
  ctx.arc(cx, cy, r, a0, a1, false);
  ctx.arc(cx - thick * 0.45, cy, r - thick, a1, a0, true);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawSlash(ctx: Ctx, w: number, h: number, big: boolean): void {
  ctx.clearRect(0, 0, w, h);
  const r = h * 0.62;
  crescent(ctx, w * 0.2, h / 2, r, h * 0.34, -1.0, 1.0, 'rgba(255,160,205,0.55)');
  crescent(ctx, w * 0.2, h / 2, r - 2, h * 0.24, -0.9, 0.9, 'rgba(255,255,255,0.95)');
  if (big) crescent(ctx, w * 0.2, h / 2, r + 6, h * 0.12, -0.6, 0.6, 'rgba(255,230,140,0.9)');
}

/* ---------------------------------------------------------------- enemies */

function eyesAngry(ctx: Ctx, x: number, y: number, gap: number, color = '#1d1428'): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 3, 4);
  ctx.fillRect(x + gap, y, 3, 4);
  ctx.fillRect(x - 1, y - 2, 5, 2);
  ctx.fillRect(x + gap, y - 2, 5, 2);
}

function drawMushroom(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // stalk
  ctx.fillStyle = '#f3e1c0';
  rounded(ctx, 8, 14, 16, 15, 5);
  ctx.fill();
  ctx.fillStyle = '#d6bd96';
  ctx.fillRect(8, 24, 16, 5);
  // cap
  ctx.fillStyle = '#e8743b';
  ctx.beginPath();
  ctx.ellipse(16, 14, 15, 11, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ff9a5c';
  ctx.fillRect(5, 6, 8, 3);
  ctx.fillStyle = '#fff3d6';
  circle(ctx, 9, 11, 3);
  ctx.fill();
  circle(ctx, 20, 8, 3);
  ctx.fill();
  circle(ctx, 25, 12, 2);
  ctx.fill();
  eyesAngry(ctx, 11, 17, 6);
  // feet
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(9, 28, 5, 3);
  ctx.fillRect(18, 28, 5, 3);
}

function drawCrawler(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#2f9a57';
  rounded(ctx, 2, 12, 28, 18, 8);
  ctx.fill();
  ctx.fillStyle = '#58c97f';
  ctx.fillRect(6, 14, 14, 3);
  // thorns
  ctx.fillStyle = '#ff7eb6';
  [4, 10, 16, 22, 27].forEach((x, i) => {
    ctx.beginPath();
    ctx.moveTo(x, 14);
    ctx.lineTo(x + 3, 14);
    ctx.lineTo(x + 1.5, 6 - (i % 2) * 2);
    ctx.closePath();
    ctx.fill();
  });
  eyesAngry(ctx, 17, 19, 6, '#ff3a5e');
  ctx.fillStyle = '#1f6a3c';
  ctx.fillRect(5, 28, 6, 3);
  ctx.fillRect(21, 28, 6, 3);
}

function drawWisp(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = 'rgba(255,160,220,0.25)';
  circle(ctx, 16, 16, 15);
  ctx.fill();
  const petals = ['#ff8ec8', '#ffa8d6'];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.fillStyle = petals[i % 2];
    circle(ctx, 16 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe27a';
  circle(ctx, 16, 16, 7);
  ctx.fill();
  ctx.fillStyle = '#2b1d2e';
  ctx.fillRect(12, 14, 2, 4);
  ctx.fillRect(18, 14, 2, 4);
  ctx.fillRect(14, 20, 4, 1);
}

function drawSpore(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#5a3a7e';
  rounded(ctx, 10, 17, 12, 13, 4);
  ctx.fill();
  ctx.fillStyle = '#7a4fa8';
  circle(ctx, 16, 13, 12);
  ctx.fill();
  ctx.fillStyle = '#9be85a';
  [[10, 9, 3], [20, 8, 2], [16, 15, 2.5], [23, 14, 2], [9, 16, 2]].forEach(([x, y, r]) => {
    circle(ctx, x, y, r);
    ctx.fill();
  });
  ctx.fillStyle = '#d6ff9a';
  ctx.fillRect(10, 8, 1, 1);
  ctx.fillRect(19, 7, 1, 1);
  eyesAngry(ctx, 11, 21, 6, '#b8ff5a');
}

function drawPlush(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#5a3a6e';
  rounded(ctx, 7, 14, 18, 15, 6);
  ctx.fill();
  circle(ctx, 16, 13, 10);
  ctx.fill();
  // ears (one torn)
  ctx.beginPath();
  ctx.moveTo(7, 9);
  ctx.lineTo(6, 1);
  ctx.lineTo(13, 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(25, 9);
  ctx.lineTo(27, 3);
  ctx.lineTo(20, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5290';
  ctx.fillRect(12, 17, 8, 5);
  // glowing corrupted eyes + stitches
  ctx.fillStyle = '#ff2d6a';
  ctx.fillRect(10, 11, 4, 3);
  ctx.fillRect(18, 11, 4, 3);
  ctx.fillStyle = '#e8d2ff';
  ctx.fillRect(13, 19, 1, 3);
  ctx.fillRect(15, 19, 1, 3);
  ctx.fillRect(17, 19, 1, 3);
  ctx.fillStyle = '#c9a2ff';
  ctx.fillRect(21, 18, 5, 1);
  ctx.fillRect(22, 17, 1, 3);
  ctx.fillStyle = '#3b2450';
  ctx.fillRect(8, 28, 6, 3);
  ctx.fillRect(18, 28, 6, 3);
}

/* ---------------------------------------------------------------- bosses */

/** Two 96x96 frames: 0 = idle, 1 = attacking (mouth open, glowing). */
function drawBloom(ctx: Ctx): void {
  ctx.clearRect(0, 0, 192, 96);
  [false, true].forEach((open, i) => {
    const ox = i * 96;
    // vine roots
    ctx.fillStyle = '#2f7a4a';
    for (let k = 0; k < 6; k++) {
      ctx.save();
      ctx.translate(ox + 48, 92);
      ctx.rotate(((k - 2.5) * 0.32 * Math.PI) / 2);
      ctx.fillRect(-4, -46, 8, 46);
      ctx.restore();
    }
    ctx.fillStyle = '#3f9a5c';
    rounded(ctx, ox + 36, 50, 24, 44, 6);
    ctx.fill();
    // thorns
    ctx.fillStyle = '#ff7eb6';
    [44, 56, 66, 78].forEach((y, k) => {
      ctx.beginPath();
      ctx.moveTo(ox + 36, y);
      ctx.lineTo(ox + 28 - (k % 2) * 3, y + 3);
      ctx.lineTo(ox + 36, y + 7);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ox + 60, y);
      ctx.lineTo(ox + 68 + (k % 2) * 3, y + 3);
      ctx.lineTo(ox + 60, y + 7);
      ctx.fill();
    });
    // petals
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      ctx.fillStyle = k % 2 ? '#ff7eb6' : '#ff9ccb';
      ctx.beginPath();
      ctx.ellipse(ox + 48 + Math.cos(a) * 26, 38 + Math.sin(a) * 24, 13, 8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    // face
    ctx.fillStyle = open ? '#ffd166' : '#d9a1ff';
    circle(ctx, ox + 48, 38, 20);
    ctx.fill();
    ctx.fillStyle = '#3a1048';
    eyesAngry(ctx, ox + 38, 28, 12, '#3a1048');
    ctx.fillStyle = open ? '#ff2d6a' : '#5a1a66';
    ctx.beginPath();
    ctx.ellipse(ox + 48, 46, open ? 11 : 8, open ? 9 : 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let t = 0; t < 4; t++) ctx.fillRect(ox + 41 + t * 5, open ? 38 : 43, 3, 4);
  });
}

function drawKing(ctx: Ctx): void {
  ctx.clearRect(0, 0, 192, 96);
  [false, true].forEach((angry, i) => {
    const ox = i * 96;
    // stalk
    ctx.fillStyle = '#e8d8ff';
    rounded(ctx, ox + 30, 44, 36, 50, 10);
    ctx.fill();
    ctx.fillStyle = '#c4aef0';
    ctx.fillRect(ox + 30, 80, 36, 14);
    // cap
    ctx.fillStyle = angry ? '#9a3fd8' : '#6f43c9';
    ctx.beginPath();
    ctx.ellipse(ox + 48, 46, 46, 34, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#8e66e6';
    ctx.fillRect(ox + 12, 22, 26, 5);
    ctx.fillStyle = '#5be7ff';
    [[22, 34, 6], [48, 18, 7], [72, 30, 6], [36, 42, 4], [62, 42, 4]].forEach(([x, y, r]) => {
      circle(ctx, ox + x, y, r);
      ctx.fill();
    });
    ctx.fillStyle = '#c9f8ff';
    ctx.fillRect(ox + 20, 31, 2, 2);
    ctx.fillRect(ox + 46, 15, 2, 2);
    // crown
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(ox + 28, 14);
    ctx.lineTo(ox + 32, 2);
    ctx.lineTo(ox + 40, 10);
    ctx.lineTo(ox + 48, -2 + 2);
    ctx.lineTo(ox + 56, 10);
    ctx.lineTo(ox + 64, 2);
    ctx.lineTo(ox + 68, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff5fa2';
    circle(ctx, ox + 48, 8, 3);
    ctx.fill();
    // face
    ctx.fillStyle = angry ? '#ff3a5e' : '#3a1048';
    eyesAngry(ctx, ox + 37, 54, 14, angry ? '#ff3a5e' : '#3a1048');
    ctx.fillStyle = '#3a1048';
    ctx.fillRect(ox + 40, 68, 16, angry ? 8 : 3);
    ctx.fillStyle = '#ffffff';
    if (angry) for (let t = 0; t < 4; t++) ctx.fillRect(ox + 41 + t * 4, 68, 2, 3);
  });
}

/** THE MOONLESS MOTH: frame 0 gliding, frame 1 wings raised and angry. */
function drawMoth(ctx: Ctx): void {
  ctx.clearRect(0, 0, 192, 96);
  [false, true].forEach((angry, i) => {
    const ox = i * 96 + 48;
    const lift = angry ? -10 : 0;
    for (const side of [-1, 1]) {
      const blob = (x: number, y: number, rx: number, ry: number, tilt: number, color: string): void => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(ox + side * x, y, rx, ry, side * tilt, 0, Math.PI * 2);
        ctx.fill();
      };
      blob(26, 40 + lift, 20, 25, 0.5, '#6f5bc9');
      blob(26, 40 + lift, 14, 19, 0.5, angry ? '#d96bb0' : '#9c8cf0');
      blob(20, 68 + lift / 2, 13, 18, -0.4, '#57479f');
      // hollow moon markings
      blob(28, 37 + lift, 8, 8, 0, '#fff2c8');
      blob(31, 35 + lift, 7, 7, 0, '#2c2258');
      ctx.strokeStyle = '#e8dcff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + side * 4, 26);
      ctx.quadraticCurveTo(ox + side * 8, 12, ox + side * 18, 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8dcff';
    rounded(ctx, ox - 10, 48, 20, 44, 9);
    ctx.fill();
    ctx.fillStyle = '#bda9ee';
    for (let y = 62; y < 88; y += 8) ctx.fillRect(ox - 9, y, 18, 3);
    ctx.fillStyle = '#f7f0ff';
    circle(ctx, ox, 38, 16);
    ctx.fill();
    eyesAngry(ctx, ox - 9, 33, 12, angry ? '#ff3a5e' : '#2c2258');
  });
}

/** The exit: a black hole with a glowing violet rim, so it reads on any theme. */
function drawPortal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 96);
  const ring = (rx: number, ry: number, color: string): void => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(32, 48, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  ring(31, 47, 'rgba(180,110,255,0.25)');
  ring(28, 44, '#b46eff');
  ring(25, 41, '#4a1d80');
  ring(22, 38, '#000000');
  ctx.strokeStyle = 'rgba(150,90,230,0.6)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(32, 48, 16 - k * 4, 29 - k * 8, 0, a, a + 2);
    ctx.stroke();
  }
}

/* ------------------------------------------------------- props and items */

/** Two 32x64 frames: 0 = dormant shrine, 1 = awakened. Replaces the plain flag. */
export function drawShrine(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 64);
  [false, true].forEach((lit, i) => {
    const ox = i * 32;
    // glow
    if (lit) {
      ctx.fillStyle = 'rgba(255,170,220,0.22)';
      circle(ctx, ox + 16, 26, 16);
      ctx.fill();
    }
    // stone base + pillar
    ctx.fillStyle = '#7d7a96';
    rounded(ctx, ox + 3, 54, 26, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#a9a6c4';
    ctx.fillRect(ox + 5, 54, 22, 3);
    ctx.fillStyle = '#8e8bab';
    rounded(ctx, ox + 9, 36, 14, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#b8b5d4';
    ctx.fillRect(ox + 10, 36, 4, 18);
    ctx.fillStyle = '#6a6784';
    ctx.fillRect(ox + 8, 34, 16, 4);
    // heart crystal
    ctx.fillStyle = lit ? '#ff7eb6' : '#5b5873';
    ctx.beginPath();
    ctx.moveTo(ox + 16, 12);
    ctx.lineTo(ox + 24, 22);
    ctx.lineTo(ox + 16, 34);
    ctx.lineTo(ox + 8, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lit ? '#ffd0e6' : '#7a7792';
    ctx.beginPath();
    ctx.moveTo(ox + 16, 14);
    ctx.lineTo(ox + 11, 22);
    ctx.lineTo(ox + 16, 28);
    ctx.closePath();
    ctx.fill();
    if (lit) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 13, 17, 2, 3);
    }
  });
}

function drawMerchant(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // big backpack
  ctx.fillStyle = '#8a5a34';
  rounded(ctx, 2, 8, 12, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#b7824f';
  ctx.fillRect(3, 9, 4, 5);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(4, 3, 3, 6);
  circle(ctx, 5, 4, 2.5);
  ctx.fill();
  // body: hooded plum cloak
  ctx.fillStyle = '#6a4aa8';
  rounded(ctx, 9, 10, 18, 19, 7);
  ctx.fill();
  ctx.fillStyle = '#8a6cd0';
  ctx.fillRect(11, 11, 6, 3);
  // face
  ctx.fillStyle = '#f3d2a6';
  circle(ctx, 19, 15, 6);
  ctx.fill();
  ctx.fillStyle = '#2b1d2e';
  ctx.fillRect(18, 14, 2, 3);
  ctx.fillRect(22, 14, 2, 3);
  ctx.fillStyle = '#ff9ccb';
  ctx.fillRect(21, 18, 3, 1);
  // lantern
  ctx.fillStyle = '#ffe27a';
  circle(ctx, 27, 23, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,230,140,0.35)';
  circle(ctx, 27, 23, 8);
  ctx.fill();
  ctx.fillStyle = '#3a3a52';
  ctx.fillRect(10, 29, 6, 3);
  ctx.fillRect(19, 29, 6, 3);
}

function drawSign(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(14, 12, 4, 20);
  ctx.fillStyle = '#b98650';
  rounded(ctx, 3, 3, 26, 15, 3);
  ctx.fill();
  ctx.fillStyle = '#d6a76c';
  ctx.fillRect(5, 5, 22, 3);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(7, 10, 14, 1);
  ctx.fillRect(7, 13, 10, 1);
  ctx.fillStyle = '#ff7eb6';
  circle(ctx, 24, 12, 2);
  ctx.fill();
}

function drawOrb(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  circle(ctx, 16, 16, 15);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  circle(ctx, 16, 16, 11);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  circle(ctx, 16, 16, 7);
  ctx.fill();
  ctx.fillStyle = '#e6e6ff';
  circle(ctx, 18, 18, 3);
  ctx.fill();
}

function drawPoison(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 24);
  ctx.fillStyle = '#4e8a1e';
  ctx.fillRect(0, 6, 32, 18);
  ctx.fillStyle = '#7fd130';
  ctx.fillRect(0, 4, 32, 8);
  ctx.fillStyle = '#b6f05a';
  [3, 14, 24].forEach((x) => ctx.fillRect(x, 4, 5, 2));
  ctx.fillStyle = '#d6ff9a';
  circle(ctx, 8, 9, 2);
  ctx.fill();
  circle(ctx, 22, 13, 2.5);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(0, 20, 32, 4);
}

function drawVine(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 64);
  ctx.fillStyle = '#2f7a4a';
  ctx.fillRect(10, 0, 12, 64);
  ctx.fillStyle = '#3f9a5c';
  ctx.fillRect(12, 0, 4, 64);
  ctx.fillStyle = '#ff7eb6';
  [8, 24, 40, 56].forEach((y, k) => {
    ctx.beginPath();
    ctx.moveTo(k % 2 ? 22 : 10, y);
    ctx.lineTo(k % 2 ? 31 : 1, y + 3);
    ctx.lineTo(k % 2 ? 22 : 10, y + 8);
    ctx.fill();
  });
}

/* ------------------------------------------------------------------ shots */

function drawPetal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 14, 10);
  ctx.fillStyle = '#ff7eb6';
  ctx.beginPath();
  ctx.ellipse(7, 5, 6.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd0e6';
  ctx.fillRect(3, 3, 5, 2);
}

function drawPoisonShot(ctx: Ctx): void {
  ctx.clearRect(0, 0, 14, 14);
  ctx.fillStyle = '#6ac11f';
  circle(ctx, 7, 7, 6);
  ctx.fill();
  ctx.fillStyle = '#b6f05a';
  circle(ctx, 5, 5, 2.4);
  ctx.fill();
}

function drawThorn(ctx: Ctx): void {
  ctx.clearRect(0, 0, 18, 8);
  ctx.fillStyle = '#3f9a5c';
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(14, 0);
  ctx.lineTo(18, 4);
  ctx.lineTo(14, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff7eb6';
  ctx.fillRect(12, 2, 4, 4);
}

function drawShock(ctx: Ctx): void {
  ctx.clearRect(0, 0, 28, 24);
  ctx.fillStyle = 'rgba(255, 230, 140, 0.9)';
  ctx.beginPath();
  ctx.moveTo(0, 24);
  ctx.quadraticCurveTo(6, 2, 28, 12);
  ctx.quadraticCurveTo(10, 14, 12, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff8a3d';
  ctx.fillRect(4, 18, 8, 6);
}

function drawFire(ctx: Ctx): void {
  ctx.clearRect(0, 0, 20, 20);
  ctx.fillStyle = 'rgba(255,120,40,0.35)';
  circle(ctx, 10, 10, 10);
  ctx.fill();
  ctx.fillStyle = '#ff7a2f';
  circle(ctx, 10, 10, 7);
  ctx.fill();
  ctx.fillStyle = '#ffc13d';
  circle(ctx, 11, 10, 4.5);
  ctx.fill();
  ctx.fillStyle = '#fff6c9';
  circle(ctx, 12, 9, 2);
  ctx.fill();
}

function drawHeart(ctx: Ctx): void {
  ctx.clearRect(0, 0, 20, 20);
  ctx.fillStyle = '#ff5f8a';
  circle(ctx, 6, 7, 4.5);
  ctx.fill();
  circle(ctx, 14, 7, 4.5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1.5, 9);
  ctx.lineTo(18.5, 9);
  ctx.lineTo(10, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffc1d3';
  ctx.fillRect(4, 4, 3, 2);
}

function drawSoul(ctx: Ctx): void {
  ctx.clearRect(0, 0, 20, 20);
  ctx.fillStyle = 'rgba(160,230,255,0.3)';
  circle(ctx, 10, 11, 9);
  ctx.fill();
  ctx.fillStyle = '#9fe8ff';
  ctx.beginPath();
  ctx.moveTo(10, 2);
  ctx.quadraticCurveTo(18, 10, 14, 17);
  ctx.lineTo(6, 17);
  ctx.quadraticCurveTo(2, 10, 10, 2);
  ctx.fill();
  ctx.fillStyle = '#e8fbff';
  ctx.fillRect(7, 8, 2, 3);
}

/* ------------------------------------------------------------------ tiles */

function speckle(ctx: Ctx, seed: number, colors: string[], count: number, y0 = 0): void {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(Math.floor(rand() * 29), y0 + Math.floor(rand() * (30 - y0)), 3, 2);
  }
}

function edge(ctx: Ctx): void {
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawGardenFill(ctx: Ctx): void {
  ctx.fillStyle = '#6c4f7a';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  ctx.fillRect(0, 22, 32, 10);
  speckle(ctx, 41, ['rgba(255,200,230,0.18)', 'rgba(0,0,0,0.2)'], 12, 6);
  ctx.fillStyle = 'rgba(255, 210, 235, 0.15)';
  ctx.fillRect(0, 15, 32, 1);
  ctx.fillRect(15, 0, 1, 15);
  ctx.fillRect(8, 16, 1, 16);
  ctx.fillRect(24, 16, 1, 16);
  edge(ctx);
}

function drawGardenTop(ctx: Ctx): void {
  drawGardenFill(ctx);
  ctx.fillStyle = '#7ccf8a';
  ctx.fillRect(0, 0, 32, 9);
  ctx.fillStyle = '#a6efae';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = '#7ccf8a';
  for (let i = 0; i < 4; i++) ctx.fillRect(2 + i * 8, 9, 3, 4);
  // tiny flowers
  [[5, 1, '#ff8ec8'], [17, 0, '#ffe27a'], [26, 1, '#ffffff']].forEach(([x, y, c]) => {
    ctx.fillStyle = c as string;
    ctx.fillRect(x as number, y as number, 3, 3);
  });
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, 9, 32, 2);
}

function drawMushFill(ctx: Ctx): void {
  ctx.fillStyle = '#1d2f4f';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(0, 21, 32, 11);
  speckle(ctx, 53, ['rgba(91,231,255,0.2)', 'rgba(0,0,0,0.25)'], 12, 5);
  const rand = seededRandom(9);
  for (let i = 0; i < 3; i++) {
    const x = 3 + Math.floor(rand() * 22);
    const y = 6 + Math.floor(rand() * 18);
    ctx.fillStyle = i % 2 ? '#ff9a4d' : '#5be7ff';
    ctx.fillRect(x, y, 3, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(x, y, 1, 1);
  }
  edge(ctx);
}

function drawMushTop(ctx: Ctx): void {
  drawMushFill(ctx);
  ctx.fillStyle = '#2fb8a8';
  ctx.fillRect(0, 0, 32, 8);
  ctx.fillStyle = '#5be7d0';
  ctx.fillRect(0, 0, 32, 3);
  ctx.fillStyle = '#b6fff0';
  [4, 14, 25].forEach((x) => ctx.fillRect(x, 0, 3, 1));
  ctx.fillStyle = '#ff9a4d';
  [8, 21].forEach((x) => {
    ctx.fillRect(x, 8, 4, 3);
    ctx.fillRect(x + 1, 11, 2, 2);
  });
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(0, 8, 32, 2);
}

/* ------------------------------------------------------------------ entry */

function addFrames(
  scene: Phaser.Scene,
  key: string,
  count: number,
  w: number,
  h: number,
): void {
  const texture = scene.textures.get(key);
  if (texture.frameTotal > 2) return;
  for (let i = 0; i < count; i++) texture.add(i, 0, i * w, 0, w, h);
}

export function createKnightTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, NTEX.knight, KNIGHT_W * KNIGHT_COUNT, KNIGHT_H, drawKnightSheet);
  addFrames(scene, NTEX.knight, KNIGHT_COUNT, KNIGHT_W, KNIGHT_H);
  makeCanvas(scene, NTEX.slashLight, 56, 44, (c) => drawSlash(c, 56, 44, false));
  makeCanvas(scene, NTEX.slashHeavy, 84, 64, (c) => drawSlash(c, 84, 64, true));

  makeCanvas(scene, NTEX.mushroom, 32, 32, drawMushroom);
  makeCanvas(scene, NTEX.crawler, 32, 32, drawCrawler);
  makeCanvas(scene, NTEX.wisp, 32, 32, drawWisp);
  makeCanvas(scene, NTEX.spore, 32, 32, drawSpore);
  makeCanvas(scene, NTEX.plush, 32, 32, drawPlush);

  makeCanvas(scene, NTEX.bossBloom, 192, 96, drawBloom);
  addFrames(scene, NTEX.bossBloom, 2, 96, 96);
  makeCanvas(scene, NTEX.bossKing, 192, 96, drawKing);
  addFrames(scene, NTEX.bossKing, 2, 96, 96);
  makeCanvas(scene, NTEX.bossMoth, 192, 96, drawMoth);
  addFrames(scene, NTEX.bossMoth, 2, 96, 96);
  makeCanvas(scene, NTEX.portal, 64, 96, drawPortal);

  makeCanvas(scene, NTEX.merchant, 32, 32, drawMerchant);
  makeCanvas(scene, NTEX.sign, 32, 32, drawSign);
  makeCanvas(scene, NTEX.orb, 32, 32, drawOrb);
  makeCanvas(scene, NTEX.poison, 32, 24, drawPoison);
  makeCanvas(scene, NTEX.vine, 32, 64, drawVine);

  makeCanvas(scene, NTEX.shotPetal, 14, 10, drawPetal);
  makeCanvas(scene, NTEX.shotPoison, 14, 14, drawPoisonShot);
  makeCanvas(scene, NTEX.shotThorn, 18, 8, drawThorn);
  makeCanvas(scene, NTEX.shotShock, 28, 24, drawShock);
  makeCanvas(scene, NTEX.shotFire, 20, 20, drawFire);
  makeCanvas(scene, NTEX.heart, 20, 20, drawHeart);
  makeCanvas(scene, NTEX.soul, 20, 20, drawSoul);

  makeCanvas(scene, NTEX.gardenFill, 32, 32, drawGardenFill);
  makeCanvas(scene, NTEX.gardenTop, 32, 32, drawGardenTop);
  makeCanvas(scene, NTEX.mushFill, 32, 32, drawMushFill);
  makeCanvas(scene, NTEX.mushTop, 32, 32, drawMushTop);
}
