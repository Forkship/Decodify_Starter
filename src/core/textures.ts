import Phaser from 'phaser';
import { seededRandom } from '@/utils/math';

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
  bottle: 'bottle',
  coffee: 'coffee',
  powerupPepper: 'powerup-pepper',
  powerupDoubleJump: 'powerup-doublejump',
  powerupShield: 'powerup-shield',
  powerupMagnet: 'powerup-magnet',
  powerupHealth: 'powerup-health',
  boss: 'boss',
  projectileNull: 'projectile-null',
  projectileNaN: 'projectile-nan',
  enemyBody: 'enemy-body',
  rain: 'particle-rain',
  snow: 'particle-snow',
  leaf: 'particle-leaf',
  dust: 'particle-dust',
} as const;

/** Seasons that get their own generated ground textures. */
export const SEASONS = ['spring', 'summer', 'rainy', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];

export const SEASON_TEXTURES: Record<Season, { grass: string; dirt: string }> = {
  spring: { grass: 'tile-grass-spring', dirt: 'tile-dirt-spring' },
  summer: { grass: 'tile-grass-summer', dirt: 'tile-dirt-summer' },
  rainy: { grass: 'tile-grass-rainy', dirt: 'tile-dirt-rainy' },
  autumn: { grass: 'tile-grass-autumn', dirt: 'tile-dirt-autumn' },
  winter: { grass: 'tile-grass-winter', dirt: 'tile-dirt-winter' },
};

/**
 * Boss arena (`dusk` theme) stone ground, matching the Figma chamber palette
 * (rose-lit landing edges over purple-grey masonry). `top` is used for solid
 * tiles exposed to the air, `dirt` for buried fill, `oneway` for jump platforms.
 */
export const DUSK_TEXTURES = {
  top: 'tile-stone-top',
  dirt: 'tile-stone-dirt',
  oneway: 'tile-stone-oneway',
} as const;

/** Pick the ground textures for a level theme, falling back to the classics. */
export function groundTexturesFor(theme?: string): { grass: string; dirt: string } {
  if (theme === 'dusk') return { grass: DUSK_TEXTURES.top, dirt: DUSK_TEXTURES.dirt };
  if (theme && theme in SEASON_TEXTURES) return SEASON_TEXTURES[theme as Season];
  return { grass: TEX.tileGrass, dirt: TEX.tileDirt };
}

/** Pick the one-way platform texture for a level theme. */
export function onewayTextureFor(theme?: string): string {
  return theme === 'dusk' ? DUSK_TEXTURES.oneway : TEX.tileOneway;
}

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

interface GroundPalette {
  dirt: string;
  band: string;
  speckDark: string;
  speckLight: string;
  edge: string;
  /** Optional full-tile wash (wet ground, frost). */
  sheen?: string;
  grass: string;
  grassLight: string;
  grassShade: string;
  blade: string;
}

const DEFAULT_GROUND: GroundPalette = {
  dirt: '#7a5230',
  band: 'rgba(0, 0, 0, 0.10)',
  speckDark: 'rgba(0, 0, 0, 0.16)',
  speckLight: 'rgba(255, 255, 255, 0.08)',
  edge: 'rgba(0, 0, 0, 0.25)',
  grass: '#4fae56',
  grassLight: '#6fd272',
  grassShade: 'rgba(0, 0, 0, 0.12)',
  blade: '#4fae56',
};

const SEASON_GROUND: Record<Season, GroundPalette> = {
  // Vibrant greens, same lush look as the classic tiles.
  spring: DEFAULT_GROUND,
  // Sun-baked, warmer and drier.
  summer: {
    dirt: '#8a5f33',
    band: 'rgba(40, 20, 0, 0.14)',
    speckDark: 'rgba(40, 20, 0, 0.18)',
    speckLight: 'rgba(255, 235, 190, 0.10)',
    edge: 'rgba(50, 25, 0, 0.30)',
    grass: '#86b84a',
    grassLight: '#a8d45c',
    grassShade: 'rgba(60, 40, 0, 0.16)',
    blade: '#6f9e3a',
  },
  // Soaked, dark and cold.
  rainy: {
    dirt: '#45311f',
    band: 'rgba(0, 0, 0, 0.22)',
    speckDark: 'rgba(0, 0, 0, 0.25)',
    speckLight: 'rgba(150, 195, 255, 0.10)',
    edge: 'rgba(0, 0, 0, 0.38)',
    sheen: 'rgba(60, 110, 170, 0.18)',
    grass: '#3a6e46',
    grassLight: '#4b8657',
    grassShade: 'rgba(0, 0, 0, 0.24)',
    blade: '#2f5a39',
  },
  // Dry, dead and reddish-brown.
  autumn: {
    dirt: '#6d4a2c',
    band: 'rgba(40, 15, 0, 0.14)',
    speckDark: 'rgba(40, 15, 0, 0.18)',
    speckLight: 'rgba(255, 205, 150, 0.09)',
    edge: 'rgba(50, 20, 0, 0.30)',
    grass: '#a57128',
    grassLight: '#c98f3b',
    grassShade: 'rgba(60, 30, 0, 0.20)',
    blade: '#8a5c20',
  },
  // Snow-capped ground with frozen earth below.
  winter: {
    dirt: '#5c6672',
    band: 'rgba(20, 30, 45, 0.16)',
    speckDark: 'rgba(20, 30, 45, 0.14)',
    speckLight: 'rgba(230, 240, 255, 0.18)',
    edge: 'rgba(25, 40, 60, 0.28)',
    sheen: 'rgba(210, 230, 250, 0.12)',
    grass: '#e8f1f8',
    grassLight: '#ffffff',
    grassShade: 'rgba(150, 180, 210, 0.35)',
    blade: '#dfeaf4',
  },
};

function drawDirt(ctx: Ctx, palette: GroundPalette = DEFAULT_GROUND): void {
  ctx.fillStyle = palette.dirt;
  ctx.fillRect(0, 0, 32, 32);

  // subtle banding so large ground masses do not look flat
  ctx.fillStyle = palette.band;
  ctx.fillRect(0, 22, 32, 10);

  const rand = seededRandom(7);
  ctx.fillStyle = palette.speckDark;
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 10 + Math.floor(rand() * 20), 3, 2);
  }
  ctx.fillStyle = palette.speckLight;
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 4 + Math.floor(rand() * 16), 2, 2);
  }

  if (palette.sheen) {
    ctx.fillStyle = palette.sheen;
    ctx.fillRect(0, 0, 32, 32);
  }

  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawGrassTop(ctx: Ctx, palette: GroundPalette = DEFAULT_GROUND): void {
  drawDirt(ctx, palette);

  ctx.fillStyle = palette.grass;
  ctx.fillRect(0, 0, 32, 9);
  ctx.fillStyle = palette.grassLight;
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = palette.grassShade;
  ctx.fillRect(0, 9, 32, 2);

  // little blades poking down into the dirt
  ctx.fillStyle = palette.blade;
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

/** Stone colours sampled from the Figma boss chamber (`41:714`). */
const STONE = {
  rose: '#c28e9b',
  roseLight: '#d2a3ae',
  roseSeam: '#a9788a',
  mid: '#805f76',
  face: '#514250',
  faceLight: '#745d69',
  wall: '#473750',
  wallShade: '#43344c',
  base: '#3c3049',
  mortar: '#342a3f',
  seamLight: '#675261',
  dark: '#271e34',
  deep: '#292239',
  glint: '#644d62',
} as const;

/** Buried chamber masonry: two courses of purple-grey bricks in dark mortar. */
function drawStoneDirt(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = STONE.base;
  ctx.fillRect(0, 0, 32, 32);

  const brick = (x: number, y: number, w: number, h: number): void => {
    ctx.fillStyle = STONE.wallShade;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = STONE.wall;
    ctx.fillRect(x + 1, y + 1, w - 2, 2);
  };
  // Top course: two half bricks; bottom course: offset by half a brick so the
  // 32px tile repeats without an obvious grid seam.
  brick(1, 1, 14, 14);
  brick(17, 1, 14, 14);
  brick(-7, 17, 14, 14);
  brick(9, 17, 14, 14);
  brick(25, 17, 14, 14);

  ctx.fillStyle = STONE.glint;
  for (const [x, y] of [
    [4, 5],
    [22, 8],
    [12, 21],
    [28, 24],
  ]) {
    ctx.fillRect(x, y, 2, 1);
  }
  ctx.fillStyle = STONE.deep;
  for (const [x, y] of [
    [10, 11],
    [26, 6],
    [3, 25],
    [18, 27],
  ]) {
    ctx.fillRect(x, y, 2, 2);
  }
}

/** Walkable chamber top: masonry capped by a rose-lit stone lip. */
function drawStoneTop(ctx: Ctx): void {
  drawStoneDirt(ctx);

  // Capstone: rose-lit lip, mid bevel, then the stone face.
  ctx.fillStyle = STONE.rose;
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = STONE.mid;
  ctx.fillRect(0, 4, 32, 3);
  ctx.fillStyle = STONE.face;
  ctx.fillRect(0, 7, 32, 5);
  ctx.fillStyle = STONE.faceLight;
  ctx.fillRect(0, 12, 32, 1);
  ctx.fillStyle = 'rgba(255, 240, 230, 0.28)';
  ctx.fillRect(0, 0, 32, 1);

  // Capstone joint between blocks.
  ctx.fillStyle = STONE.roseSeam;
  ctx.fillRect(15, 1, 2, 3);
  ctx.fillStyle = STONE.face;
  ctx.fillRect(15, 4, 2, 3);
  ctx.fillStyle = STONE.mortar;
  ctx.fillRect(15, 7, 2, 6);
}

/**
 * One-way jump slab. The top face sits at y=6 in the 32px tile, matching the
 * one-way collision strip in `LevelManager` (plank top 6, height 8).
 */
function drawStoneOneway(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // Carved stone face with a rose-lit top edge, like the Figma chamber slabs.
  ctx.fillStyle = STONE.rose;
  ctx.fillRect(0, 6, 32, 4);
  ctx.fillStyle = STONE.roseLight;
  ctx.fillRect(0, 6, 32, 1);
  ctx.fillStyle = STONE.mid;
  ctx.fillRect(0, 10, 32, 2);
  ctx.fillStyle = STONE.face;
  ctx.fillRect(0, 12, 32, 4);
  ctx.fillStyle = STONE.dark;
  ctx.fillRect(0, 16, 32, 2);
  // Dark slab ends and a centre mortar joint per tile.
  ctx.fillStyle = STONE.dark;
  ctx.fillRect(0, 6, 1, 12);
  ctx.fillRect(31, 6, 1, 12);
  ctx.fillStyle = STONE.mortar;
  ctx.fillRect(15, 10, 2, 8);
  ctx.fillStyle = STONE.seamLight;
  ctx.fillRect(17, 12, 1, 4);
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

function drawBottle(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  ctx.fillStyle = '#5aa9f2';
  rounded(ctx, 7, 7, 10, 15, 4);
  ctx.fill();
  ctx.fillStyle = '#9fd8ff';
  rounded(ctx, 8, 8, 8, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#dbe7ff';
  ctx.fillRect(10, 3, 4, 5);
  ctx.fillStyle = '#2f5f8f';
  ctx.fillRect(10, 2, 4, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(9, 11, 2, 6);
}

function drawCoffee(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  ctx.fillStyle = '#f4f8ff';
  rounded(ctx, 4, 8, 16, 13, 3);
  ctx.fill();
  ctx.fillStyle = '#6b3e1e';
  rounded(ctx, 6, 10, 12, 5, 2);
  ctx.fill();
  ctx.strokeStyle = '#f4f8ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(21, 14, 4, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(9, 5);
  ctx.lineTo(11, 2);
  ctx.moveTo(14, 5);
  ctx.lineTo(16, 2);
  ctx.stroke();
}

function drawPowerUp(ctx: Ctx, letter: string, color: string): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.fillStyle = color;
  rounded(ctx, 4, 4, 24, 24, 7);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  rounded(ctx, 6, 6, 20, 8, 5);
  ctx.fill();
  ctx.fillStyle = '#0d1117';
  ctx.font = 'bold 15px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 16, 18);
}

function drawBoss(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 64);
  // Glitch shadow layers.
  ctx.fillStyle = 'rgba(255,60,120,0.55)';
  rounded(ctx, 8, 8, 50, 50, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(80,240,255,0.45)';
  rounded(ctx, 6, 6, 52, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#241a33';
  rounded(ctx, 7, 7, 50, 50, 12);
  ctx.fill();

  // Broken scanlines.
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let y = 10; y < 56; y += 7) ctx.fillRect(9, y, 46, 2);
  ctx.fillStyle = 'rgba(255,90,78,0.75)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(6 + Math.random() * 8, 8 + i * 10, 46 - Math.random() * 12, 2);
  }

  // Eyes.
  ctx.fillStyle = '#ff5a4e';
  rounded(ctx, 16, 22, 10, 7, 3);
  ctx.fill();
  rounded(ctx, 38, 22, 10, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(19, 24, 3, 3);
  ctx.fillRect(41, 24, 3, 3);

  // Mouth text.
  ctx.fillStyle = '#dbe7ff';
  ctx.font = 'bold 10px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ERROR', 32, 42);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('500', 32, 52);
}

function drawProjectile(ctx: Ctx, label: string, color: string): void {
  ctx.clearRect(0, 0, 34, 24);
  ctx.fillStyle = 'rgba(13,17,23,0.85)';
  rounded(ctx, 1, 1, 32, 22, 5);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  rounded(ctx, 1, 1, 32, 22, 5);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = 'bold 10px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 17, 12);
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

interface WalkerPalette {
  body: string;
  highlight: string;
  feet: string;
  eye: string;
  pupil: string;
}

const WALKER_PURPLE: WalkerPalette = {
  body: '#8f5cf7',
  highlight: '#b58bff',
  feet: '#4a2f99',
  eye: '#ffffff',
  pupil: '#241a12',
};

/** Light grey so an emitter/type tint reads cleanly. */
const WALKER_NEUTRAL: WalkerPalette = {
  body: '#d8d8d8',
  highlight: '#f4f4f4',
  feet: '#8f8f8f',
  eye: '#ffffff',
  pupil: '#262626',
};

function drawWalker(ctx: Ctx, palette: WalkerPalette = WALKER_PURPLE): void {
  // two 32×32 frames side by side
  ctx.clearRect(0, 0, 64, 32);
  const frame = (ox: number, squash: number, footShift: number) => {
    const h = 18 + squash;
    const top = 30 - h;
    ctx.fillStyle = palette.body;
    rounded(ctx, ox + 6, top, 20, h, 8);
    ctx.fill();
    ctx.fillStyle = palette.highlight;
    rounded(ctx, ox + 8, top + 2, 16, 7, 5);
    ctx.fill();

    // eyes
    ctx.fillStyle = palette.eye;
    circle(ctx, ox + 12, top + 8, 3);
    ctx.fill();
    circle(ctx, ox + 20, top + 8, 3);
    ctx.fill();
    ctx.fillStyle = palette.pupil;
    circle(ctx, ox + 12.8, top + 8.4, 1.4);
    ctx.fill();
    circle(ctx, ox + 20.8, top + 8.4, 1.4);
    ctx.fill();

    // feet
    ctx.fillStyle = palette.feet;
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
  makeCanvas(scene, TEX.tileDirt, 32, 32, (ctx) => drawDirt(ctx));
  makeCanvas(scene, TEX.tileGrass, 32, 32, (ctx) => drawGrassTop(ctx));

  // One ground pair per season so levels can look wet / dry / snowy.
  for (const season of SEASONS) {
    const palette = SEASON_GROUND[season];
    makeCanvas(scene, SEASON_TEXTURES[season].dirt, 32, 32, (ctx) => drawDirt(ctx, palette));
    makeCanvas(scene, SEASON_TEXTURES[season].grass, 32, 32, (ctx) =>
      drawGrassTop(ctx, palette),
    );
  }

  makeCanvas(scene, TEX.tileOneway, 32, 32, drawOneway);

  // Boss arena stone tiles (`dusk` theme).
  makeCanvas(scene, DUSK_TEXTURES.dirt, 32, 32, drawStoneDirt);
  makeCanvas(scene, DUSK_TEXTURES.top, 32, 32, drawStoneTop);
  makeCanvas(scene, DUSK_TEXTURES.oneway, 32, 32, drawStoneOneway);

  makeCanvas(scene, TEX.spike, 32, 32, drawSpike);
  makeCanvas(scene, TEX.spring, 32, 32, drawSpring);
  makeCanvas(scene, TEX.platform, 96, 24, drawPlatform);
  makeCanvas(scene, TEX.coin, 24, 24, drawCoin);
  makeCanvas(scene, TEX.bottle, 24, 24, drawBottle);
  makeCanvas(scene, TEX.coffee, 24, 24, drawCoffee);
  makeCanvas(scene, TEX.powerupPepper, 32, 32, (ctx) => drawPowerUp(ctx, 'P', '#ff5a4e'));
  makeCanvas(scene, TEX.powerupDoubleJump, 32, 32, (ctx) => drawPowerUp(ctx, '2', '#7ef2d0'));
  makeCanvas(scene, TEX.powerupShield, 32, 32, (ctx) => drawPowerUp(ctx, 'S', '#5aa9f2'));
  makeCanvas(scene, TEX.powerupMagnet, 32, 32, (ctx) => drawPowerUp(ctx, 'M', '#ffd166'));
  makeCanvas(scene, TEX.powerupHealth, 32, 32, (ctx) => drawPowerUp(ctx, '+', '#ff8ba5'));
  makeCanvas(scene, TEX.boss, 64, 64, drawBoss);
  makeCanvas(scene, TEX.projectileNull, 34, 24, (ctx) => drawProjectile(ctx, 'null', '#ff5a4e'));
  makeCanvas(scene, TEX.projectileNaN, 34, 24, (ctx) => drawProjectile(ctx, 'NaN', '#ffd166'));
  makeCanvas(scene, TEX.goal, 32, 96, drawGoal);
  makeCanvas(scene, TEX.npc, 32, 32, drawNpc);
  makeCanvas(scene, TEX.walker, 64, 32, (ctx) => drawWalker(ctx));
  makeCanvas(scene, TEX.enemyBody, 64, 32, (ctx) => drawWalker(ctx, WALKER_NEUTRAL));
  makeCanvas(scene, TEX.particle, 8, 8, (ctx) => {
    circle(ctx, 4, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  // Weather particles. Kept white so the emitter tint decides the colour.
  makeCanvas(scene, TEX.rain, 3, 16, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1, 0, 1, 16);
  });
  makeCanvas(scene, TEX.snow, 6, 6, (ctx) => {
    circle(ctx, 3, 3, 2.6);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });
  makeCanvas(scene, TEX.leaf, 8, 8, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(8, 4);
    ctx.lineTo(4, 8);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
  });
  makeCanvas(scene, TEX.dust, 6, 6, (ctx) => {
    circle(ctx, 3, 3, 2.8);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  // Hero and walker are strips, so we slice them into frames manually.
  makeCanvas(scene, TEX.hero, HERO_FRAME_SIZE * HERO_FRAME_COUNT, HERO_FRAME_SIZE, (ctx) => {
    drawHero(ctx);
  });
  addStripFrames(scene, TEX.hero, HERO_FRAME_COUNT, HERO_FRAME_SIZE);

  addStripFrames(scene, TEX.walker, 2, 32);
  addStripFrames(scene, TEX.enemyBody, 2, 32);
}

function addStripFrames(scene: Phaser.Scene, key: string, count: number, size: number): void {
  const texture = scene.textures.get(key);
  if (texture.frameTotal > 1) return;
  for (let i = 0; i < count; i++) {
    texture.add(i, 0, i * size, 0, size, size);
  }
}
