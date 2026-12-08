import Phaser from 'phaser';
import { PAL, css } from '@/config/palette';
import { seededRandom } from '@/utils/math';

/**
 * All art in Decodify is **generated at runtime** with the canvas API.
 *
 * That is a deliberate choice:
 *  - no external asset downloads, no licensing questions
 *  - every pixel is replaceable — see docs/ASSETS.md
 *  - the whole build re-skins from `src/config/palette.ts`
 *
 * To use your own art, drop a PNG in `public/assets/` and either load it in
 * `PreloadScene` or replace a generator here.
 */

export const TEX = {
  hero: 'hero',
  scrapper: 'scrapper',
  walker: 'scrapper', // starter-compatible alias
  bug: 'bug',
  sentry: 'sentry',
  wraith: 'wraith',
  boss: 'boss',
  npc: 'npc',
  coin: 'coin',
  shard: 'shard',
  goal: 'goal',
  spring: 'spring',
  spike: 'spike',
  platform: 'platform',
  bullet: 'bullet',
  particle: 'particle',
  spark: 'spark',
  glow: 'glow',
  vignette: 'vignette',
  tileSolid: 'tile-solid',
  tileGrass: 'tile-solid', // starter-compatible alias
  tileDirt: 'tile-dirt',
  tileOneway: 'tile-oneway',
  tileLatent: 'tile-latent',
} as const;

/** The hero sheet is 10 frames of 32×32, laid out left to right. */
export const HERO_FRAME_SIZE = 32;
export const HERO_FRAME_COUNT = 10;

/** Frame indices inside the hero sheet. */
export const HERO_FRAME = {
  idle: 0,
  runStart: 1,
  runEnd: 4,
  jump: 5,
  fall: 6,
  hurt: 7,
  dash: 8,
  wall: 9,
} as const;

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

function poly(ctx: Ctx, points: Array<[number, number]>): void {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

function glow(ctx: Ctx, color: number, blur: number, draw: () => void): void {
  ctx.save();
  ctx.shadowColor = css(color, 0.9);
  ctx.shadowBlur = blur;
  draw();
  ctx.restore();
}

function line(
  ctx: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: number,
  width = 2,
  blur = 0,
): void {
  ctx.save();
  ctx.strokeStyle = css(color);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  if (blur > 0) {
    ctx.shadowColor = css(color, 0.9);
    ctx.shadowBlur = blur;
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------------ tiles */

function drawSolid(ctx: Ctx): void {
  const plate = ctx.createLinearGradient(0, 0, 0, 32);
  plate.addColorStop(0, css(PAL.steel));
  plate.addColorStop(0.55, css(PAL.night));
  plate.addColorStop(1, css(PAL.ink));
  ctx.fillStyle = plate;
  ctx.fillRect(0, 0, 32, 32);

  // walking surface: a bright neon lip so platforms read instantly
  ctx.fillStyle = css(PAL.cyanSoft, 1);
  ctx.fillRect(0, 0, 32, 3);
  ctx.fillStyle = css(PAL.cyan, 0.22);
  ctx.fillRect(0, 3, 32, 5);

  // panel seams
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(31, 0, 1, 32);
  ctx.fillRect(0, 31, 32, 1);

  // inner plate
  ctx.strokeStyle = css(PAL.steelLight, 0.42);
  ctx.lineWidth = 1;
  rounded(ctx, 3.5, 6.5, 25, 22, 3);
  ctx.stroke();

  // rivets
  ctx.fillStyle = css(PAL.steelLight, 0.7);
  [
    [6, 9],
    [25, 9],
    [6, 25],
    [25, 25],
  ].forEach(([x, y]) => {
    circle(ctx, x, y, 1.1);
    ctx.fill();
  });

  // circuit trace
  ctx.strokeStyle = css(PAL.cyan, 0.28);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(8, 15);
  ctx.lineTo(14, 15);
  ctx.lineTo(14, 20);
  ctx.lineTo(22, 20);
  ctx.stroke();
  ctx.fillStyle = css(PAL.cyan, 0.5);
  circle(ctx, 23, 20, 1.4);
  ctx.fill();

  // faint scanline
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let y = 6; y < 32; y += 4) ctx.fillRect(0, y, 32, 1);
}

function drawDirt(ctx: Ctx): void {
  const plate = ctx.createLinearGradient(0, 0, 0, 32);
  plate.addColorStop(0, css(PAL.night));
  plate.addColorStop(1, css(PAL.void));
  ctx.fillStyle = plate;
  ctx.fillRect(0, 0, 32, 32);

  ctx.fillStyle = css(PAL.steelLight, 0.18);
  ctx.fillRect(0, 0, 32, 2);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(31, 0, 1, 32);

  // dense circuitry for the level interior
  ctx.strokeStyle = css(PAL.steelLight, 0.55);
  ctx.lineWidth = 1;
  const rand = seededRandom(19);
  for (let i = 0; i < 4; i++) {
    const y = 5 + Math.floor(rand() * 22);
    const x = 4 + Math.floor(rand() * 16);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5, y);
    ctx.lineTo(x + 5, y + 4);
    ctx.stroke();
  }

  ctx.fillStyle = css(PAL.cyan, 0.2);
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(Math.floor(rand() * 28), Math.floor(rand() * 28), 2, 1);
  }
  ctx.fillStyle = css(PAL.magenta, 0.14);
  ctx.fillRect(23, 12, 3, 1);
  ctx.fillRect(8, 26, 2, 1);
}

function drawOneway(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  const bar = ctx.createLinearGradient(0, 8, 0, 20);
  bar.addColorStop(0, css(PAL.cyan));
  bar.addColorStop(1, css(PAL.cyanDeep));
  ctx.fillStyle = bar;
  ctx.fillRect(0, 8, 32, 8);
  ctx.fillStyle = css(PAL.cyanSoft, 1);
  ctx.fillRect(0, 8, 32, 3);

  ctx.fillStyle = css(PAL.night, 0.9);
  ctx.fillRect(0, 15, 32, 4);
  ctx.fillStyle = css(PAL.steel, 0.9);
  ctx.fillRect(4, 19, 3, 3);
  ctx.fillRect(25, 19, 3, 3);

  // data dashes underneath
  ctx.fillStyle = css(PAL.cyan, 0.35);
  ctx.fillRect(8, 23, 5, 1);
  ctx.fillRect(18, 25, 7, 1);
}

function drawLatent(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.save();
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = css(PAL.latent, 0.9);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1.5, 1.5, 29, 29);
  ctx.restore();

  ctx.fillStyle = css(PAL.latent, 0.1);
  ctx.fillRect(3, 3, 26, 26);

  ctx.strokeStyle = css(PAL.latent, 0.5);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(16, 6);
  ctx.lineTo(16, 26);
  ctx.moveTo(6, 16);
  ctx.lineTo(26, 16);
  ctx.stroke();

  ctx.fillStyle = css(PAL.latent, 0.8);
  [
    [6, 6],
    [26, 6],
    [6, 26],
    [26, 26],
  ].forEach(([x, y]) => {
    ctx.fillRect(x - 1, y - 1, 2, 2);
  });
}

function drawSpike(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = css(PAL.ink);
  ctx.fillRect(1, 26, 30, 5);

  glow(ctx, PAL.magenta, 8, () => {
    ctx.fillStyle = css(PAL.magenta);
    for (let i = 0; i < 4; i++) {
      const x = 1 + i * 8;
      poly(ctx, [
        [x, 27],
        [x + 4, 11],
        [x + 7, 27],
      ]);
      ctx.fill();
    }
  });

  ctx.fillStyle = css(0xffd2e1, 0.85);
  for (let i = 0; i < 4; i++) {
    const x = 1 + i * 8;
    poly(ctx, [
      [x + 3.2, 25],
      [x + 4, 13],
      [x + 4.8, 25],
    ]);
    ctx.fill();
  }

  ctx.fillStyle = css(PAL.magentaDeep);
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(1 + i * 8, 28, 7, 3);
  }
}

function drawSpring(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = css(PAL.ink);
  rounded(ctx, 2, 25, 28, 6, 2);
  ctx.fill();

  ctx.strokeStyle = css(PAL.amber);
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, 26);
  ctx.lineTo(24, 22);
  ctx.lineTo(8, 18);
  ctx.stroke();

  glow(ctx, PAL.amber, 10, () => {
    ctx.fillStyle = css(PAL.amber);
    rounded(ctx, 3, 10, 26, 8, 4);
    ctx.fill();
  });
  ctx.fillStyle = css(0xfff0c2);
  ctx.fillRect(5, 11, 22, 2.5);

  ctx.fillStyle = css(PAL.ink, 0.5);
  for (let x = 7; x < 26; x += 6) ctx.fillRect(x, 14, 3, 2);

  // little upward chevrons
  ctx.fillStyle = css(PAL.amber, 0.7);
  poly(ctx, [
    [13, 7],
    [16, 3.5],
    [19, 7],
  ]);
  ctx.fill();
}

function drawPlatform(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 24);
  const body = ctx.createLinearGradient(0, 0, 0, 24);
  body.addColorStop(0, css(PAL.steelLight));
  body.addColorStop(0.5, css(PAL.steel));
  body.addColorStop(1, css(PAL.night));
  ctx.fillStyle = body;
  rounded(ctx, 0, 2, 96, 18, 4);
  ctx.fill();

  ctx.fillStyle = css(PAL.cyan);
  ctx.fillRect(2, 2, 92, 2);
  ctx.fillStyle = css(PAL.cyan, 0.22);
  ctx.fillRect(2, 4, 92, 2);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(2, 17, 92, 3);

  glow(ctx, PAL.magenta, 6, () => {
    ctx.fillStyle = css(PAL.magenta);
    for (let x = 12; x < 92; x += 24) {
      ctx.fillRect(x, 10, 6, 2);
    }
  });

  ctx.fillStyle = css(PAL.mist, 0.55);
  ctx.fillRect(4, 6, 3, 8);
  ctx.fillRect(89, 6, 3, 8);
}

/* ------------------------------------------------------------------- items */

function drawCoin(ctx: Ctx): void {
  ctx.clearRect(0, 0, 18, 18);
  glow(ctx, PAL.gold, 6, () => {
    ctx.fillStyle = css(PAL.gold);
    poly(ctx, [
      [9, 1],
      [16, 5],
      [16, 13],
      [9, 17],
      [2, 13],
      [2, 5],
    ]);
    ctx.fill();
  });

  ctx.fillStyle = css(PAL.amberDeep);
  poly(ctx, [
    [9, 3],
    [14, 6],
    [14, 12],
    [9, 15],
    [4, 12],
    [4, 6],
  ]);
  ctx.fill();

  ctx.fillStyle = css(0xfff3c4);
  poly(ctx, [
    [9, 5],
    [12, 7],
    [12, 11],
    [9, 13],
    [6, 11],
    [6, 7],
  ]);
  ctx.fill();

  ctx.fillStyle = css(PAL.amberDeep, 0.9);
  ctx.fillRect(8, 6, 2, 6);
}

function drawShard(ctx: Ctx): void {
  ctx.clearRect(0, 0, 22, 22);
  glow(ctx, PAL.cyan, 12, () => {
    ctx.fillStyle = css(PAL.cyan);
    poly(ctx, [
      [11, 0],
      [20, 8],
      [11, 22],
      [2, 8],
    ]);
    ctx.fill();
  });

  ctx.fillStyle = css(0xd9fffa);
  poly(ctx, [
    [11, 3],
    [17, 8],
    [11, 18],
    [5, 8],
  ]);
  ctx.fill();

  ctx.fillStyle = css(PAL.cyanDeep, 0.85);
  poly(ctx, [
    [11, 3],
    [17, 8],
    [11, 10],
  ]);
  ctx.fill();

  ctx.fillStyle = css(PAL.white);
  ctx.fillRect(10, 5, 2, 4);
}

function drawGoal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 112);

  // floor plate
  ctx.fillStyle = css(PAL.ink);
  rounded(ctx, 4, 98, 56, 14, 4);
  ctx.fill();
  ctx.fillStyle = css(PAL.cyan, 0.5);
  ctx.fillRect(6, 98, 52, 2);

  // outer ring
  glow(ctx, PAL.cyan, 16, () => {
    ctx.strokeStyle = css(PAL.cyan);
    ctx.lineWidth = 3;
    rounded(ctx, 8, 6, 48, 96, 22);
    ctx.stroke();
  });

  // inner portal
  const inner = ctx.createLinearGradient(0, 10, 0, 100);
  inner.addColorStop(0, css(PAL.cyanSoft, 0.9));
  inner.addColorStop(0.45, css(PAL.cyan, 0.35));
  inner.addColorStop(1, css(PAL.violet, 0.5));
  ctx.fillStyle = inner;
  rounded(ctx, 13, 12, 38, 86, 18);
  ctx.fill();

  // scan bands inside the gate
  ctx.save();
  rounded(ctx, 13, 12, 38, 86, 18);
  ctx.clip();
  ctx.fillStyle = css(PAL.white, 0.18);
  for (let y = 16; y < 98; y += 7) ctx.fillRect(13, y, 38, 1.5);
  ctx.fillStyle = css(PAL.cyanSoft, 0.28);
  ctx.fillRect(13, 58, 38, 2);
  ctx.restore();

  // corner brackets
  ctx.strokeStyle = css(PAL.white, 0.85);
  ctx.lineWidth = 2;
  [
    [10, 14, 1, 1],
    [54, 14, -1, 1],
    [10, 94, 1, -1],
    [54, 94, -1, -1],
  ].forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + 9 * sy);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 9 * sx, y);
    ctx.stroke();
  });

  // floating gate label pixels
  ctx.fillStyle = css(PAL.cyan);
  ctx.fillRect(30, 2, 4, 2);
}

function drawNpc(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 40);

  // hover glow under the oracle
  ctx.fillStyle = css(PAL.cyan, 0.14);
  ctx.beginPath();
  ctx.ellipse(16, 37, 12, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // antenna
  line(ctx, 16, 10, 16, 4, PAL.cyan, 1.5);
  glow(ctx, PAL.cyan, 8, () => {
    circle(ctx, 16, 3.5, 2);
    ctx.fillStyle = css(PAL.cyan);
    ctx.fill();
  });

  // body shell
  const shell = ctx.createLinearGradient(0, 8, 0, 34);
  shell.addColorStop(0, css(PAL.steelLight));
  shell.addColorStop(1, css(PAL.panel));
  ctx.fillStyle = shell;
  rounded(ctx, 5, 11, 22, 23, 8);
  ctx.fill();

  ctx.strokeStyle = css(PAL.cyan, 0.55);
  ctx.lineWidth = 1;
  rounded(ctx, 5.5, 11.5, 21, 22, 8);
  ctx.stroke();

  // face plate
  ctx.fillStyle = css(PAL.ink);
  rounded(ctx, 8, 16, 16, 10, 4);
  ctx.fill();

  glow(ctx, PAL.cyan, 8, () => {
    ctx.fillStyle = css(PAL.cyanSoft);
    rounded(ctx, 11, 19, 10, 3, 1.5);
    ctx.fill();
  });

  // side vents
  ctx.fillStyle = css(PAL.cyan, 0.4);
  ctx.fillRect(7, 28, 6, 1.5);
  ctx.fillRect(19, 28, 6, 1.5);
  ctx.fillStyle = css(PAL.magenta, 0.7);
  ctx.fillRect(14, 30, 4, 1.5);

  // holo ring
  ctx.strokeStyle = css(PAL.cyan, 0.4);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(16, 33, 13, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/* ---------------------------------------------------------------- enemies */

function drawScrapper(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, legPhase: number) => {
    ctx.save();
    ctx.translate(ox, 0);

    // legs
    ctx.strokeStyle = css(PAL.violetDeep);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    const legY = 24 + legPhase * 2;
    [
      [9, 20, 6, legY],
      [13, 22, 12, legY + 2],
      [23, 22, 24, legY + 2],
      [27, 20, 30, legY],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });

    // shell
    const shell = ctx.createLinearGradient(0, 8, 0, 26);
    shell.addColorStop(0, css(0xa87dff));
    shell.addColorStop(1, css(PAL.violetDeep));
    ctx.fillStyle = shell;
    poly(ctx, [
      [8, 16],
      [11, 9],
      [21, 7],
      [29, 12],
      [29, 21],
      [20, 25],
      [10, 23],
    ]);
    ctx.fill();

    ctx.strokeStyle = css(PAL.violet, 0.7);
    ctx.lineWidth = 1;
    poly(ctx, [
      [8, 16],
      [11, 9],
      [21, 7],
      [29, 12],
      [29, 21],
      [20, 25],
      [10, 23],
    ]);
    ctx.stroke();

    // back plating
    ctx.fillStyle = css(0x5b34b8, 0.9);
    poly(ctx, [
      [10, 12],
      [19, 10],
      [22, 14],
      [12, 16],
    ]);
    ctx.fill();

    // eye visor
    ctx.fillStyle = css(PAL.ink);
    rounded(ctx, 15, 13, 13, 6, 3);
    ctx.fill();
    glow(ctx, PAL.danger, 8, () => {
      ctx.fillStyle = css(PAL.danger);
      rounded(ctx, 18, 15, 8, 2.5, 1.5);
      ctx.fill();
    });

    ctx.fillStyle = css(PAL.white, 0.7);
    ctx.fillRect(19, 15, 2, 1);

    // antennae
    line(ctx, 12, 9, 9, 3, PAL.violet, 1);
    line(ctx, 24, 8, 27, 2, PAL.violet, 1);

    ctx.restore();
  };

  frame(0, 0);
  frame(32, 1);
}

function drawBug(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, wing: number) => {
    ctx.save();
    ctx.translate(ox, 0);

    // legs
    ctx.strokeStyle = css(0x5fa832);
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const y = 18 + i * 4;
      const swing = (i + wing) % 2 === 0 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(8 - swing, y + 5);
      ctx.moveTo(22, y);
      ctx.lineTo(26 + swing, y + 5);
      ctx.stroke();
    }

    // wings
    ctx.fillStyle = css(PAL.cyan, 0.35 + wing * 0.15);
    ctx.beginPath();
    ctx.ellipse(12, 11, 6, 9, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(21, 11, 6, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // body
    const shell = ctx.createLinearGradient(0, 6, 0, 24);
    shell.addColorStop(0, css(PAL.lime));
    shell.addColorStop(1, css(0x3f7a1e));
    ctx.fillStyle = shell;
    ctx.beginPath();
    ctx.ellipse(16, 16, 8, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = css(0x254a10, 0.9);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, 8);
    ctx.lineTo(16, 24);
    ctx.stroke();

    // eye
    ctx.fillStyle = css(PAL.ink);
    circle(ctx, 16, 10, 3);
    ctx.fill();
    glow(ctx, PAL.amber, 7, () => {
      ctx.fillStyle = css(PAL.amber);
      circle(ctx, 16, 10, 1.6);
      ctx.fill();
    });

    // mandibles
    line(ctx, 13, 25, 12, 28, 0x5fa832, 1.5);
    line(ctx, 19, 25, 20, 28, 0x5fa832, 1.5);
    ctx.restore();
  };

  frame(0, 0);
  frame(32, 1);
}

function drawSentry(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, charge: number) => {
    ctx.save();
    ctx.translate(ox, 0);

    // base
    ctx.fillStyle = css(PAL.night);
    poly(ctx, [
      [4, 30],
      [28, 30],
      [25, 22],
      [7, 22],
    ]);
    ctx.fill();
    ctx.strokeStyle = css(PAL.steelLight, 0.7);
    ctx.lineWidth = 1;
    poly(ctx, [
      [4, 30],
      [28, 30],
      [25, 22],
      [7, 22],
    ]);
    ctx.stroke();

    // barrel
    ctx.fillStyle = css(PAL.steel);
    rounded(ctx, 16, 13, 14, 6, 2.5);
    ctx.fill();
    ctx.fillStyle = css(PAL.steelLight);
    ctx.fillRect(18, 14, 10, 2);

    // hub
    const hub = ctx.createLinearGradient(0, 6, 0, 22);
    hub.addColorStop(0, css(PAL.steelLight));
    hub.addColorStop(1, css(PAL.panel));
    ctx.fillStyle = hub;
    circle(ctx, 16, 16, 9);
    ctx.fill();
    ctx.strokeStyle = css(PAL.steelLight, 0.9);
    ctx.lineWidth = 1.5;
    circle(ctx, 16, 16, 9);
    ctx.stroke();

    // lens
    ctx.fillStyle = css(PAL.ink);
    circle(ctx, 16, 16, 4.5);
    ctx.fill();
    glow(ctx, charge ? PAL.danger : PAL.amber, charge ? 14 : 6, () => {
      ctx.fillStyle = charge ? css(0xffb3c0) : css(PAL.danger);
      circle(ctx, 16, 16, charge ? 3.6 : 2.6);
      ctx.fill();
    });

    if (charge) {
      ctx.strokeStyle = css(PAL.danger, 0.7);
      ctx.lineWidth = 1;
      circle(ctx, 16, 16, 7.5);
      ctx.stroke();
      ctx.fillStyle = css(PAL.danger, 0.5);
      ctx.fillRect(25, 15, 6, 2);
    }

    // hazard stripes
    ctx.fillStyle = css(PAL.amber, 0.75);
    ctx.fillRect(8, 24, 4, 2);
    ctx.fillRect(20, 24, 4, 2);
    ctx.restore();
  };

  frame(0, 0);
  frame(32, 1);
}

function drawWraith(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, phase: number) => {
    ctx.save();
    ctx.translate(ox, 0);

    const top = 6 + phase;
    glow(ctx, PAL.violet, 10, () => {
      // hood
      ctx.fillStyle = css(PAL.violetDeep, 0.92);
      ctx.beginPath();
      ctx.moveTo(16, top);
      ctx.lineTo(25, top + 8);
      ctx.lineTo(23, 26);
      ctx.lineTo(18, 22 + phase);
      ctx.lineTo(16, 27);
      ctx.lineTo(14, 22 - phase);
      ctx.lineTo(9, 26);
      ctx.lineTo(7, top + 8);
      ctx.closePath();
      ctx.fill();
    });

    // inner void
    ctx.fillStyle = css(PAL.ink, 0.9);
    ctx.beginPath();
    ctx.ellipse(16, top + 8, 6, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // eyes
    glow(ctx, PAL.cyan, 6, () => {
      ctx.fillStyle = css(PAL.cyanSoft);
      ctx.fillRect(12.5, top + 7, 2.4, 1.8);
      ctx.fillRect(17.2, top + 7, 2.4, 1.8);
    });

    // tearing particles
    ctx.fillStyle = css(PAL.violet, 0.5);
    ctx.fillRect(10, 28 - phase, 2, 2);
    ctx.fillRect(21, 27 + phase, 2, 1);
    ctx.fillRect(16, 29, 1, 2);
    ctx.restore();
  };

  frame(0, 0);
  frame(32, 1);
}

function drawBoss(ctx: Ctx): void {
  ctx.clearRect(0, 0, 128, 64);

  const frame = (ox: number, hot: number) => {
    ctx.save();
    ctx.translate(ox, 0);

    // outer rings
    ctx.strokeStyle = css(PAL.magenta, 0.35);
    ctx.lineWidth = 2;
    circle(ctx, 32, 32, 27);
    ctx.stroke();
    ctx.strokeStyle = css(PAL.magenta, 0.5);
    ctx.setLineDash([4, 5]);
    circle(ctx, 32, 32, 30);
    ctx.stroke();
    ctx.setLineDash([]);

    // armour arms
    ctx.fillStyle = css(PAL.panel);
    rounded(ctx, 2, 18, 14, 28, 6);
    ctx.fill();
    rounded(ctx, 48, 18, 14, 28, 6);
    ctx.fill();
    ctx.strokeStyle = css(PAL.steelLight, 0.8);
    ctx.lineWidth = 1;
    rounded(ctx, 2, 18, 14, 28, 6);
    ctx.stroke();
    rounded(ctx, 48, 18, 14, 28, 6);
    ctx.stroke();
    ctx.fillStyle = css(PAL.cyan, 0.6);
    ctx.fillRect(7, 24, 4, 2);
    ctx.fillRect(53, 24, 4, 2);

    // shell
    const shell = ctx.createRadialGradient(32, 28, 4, 32, 32, 24);
    shell.addColorStop(0, css(PAL.steelLight));
    shell.addColorStop(0.6, css(PAL.panelRaised));
    shell.addColorStop(1, css(PAL.ink));
    ctx.fillStyle = shell;
    poly(ctx, [
      [32, 5],
      [48, 11],
      [56, 26],
      [52, 46],
      [32, 58],
      [12, 46],
      [8, 26],
      [16, 11],
    ]);
    ctx.fill();

    ctx.strokeStyle = css(PAL.magenta, hot ? 0.95 : 0.55);
    ctx.lineWidth = 2;
    poly(ctx, [
      [32, 5],
      [48, 11],
      [56, 26],
      [52, 46],
      [32, 58],
      [12, 46],
      [8, 26],
      [16, 11],
    ]);
    ctx.stroke();

    // cracks
    ctx.strokeStyle = css(PAL.magenta, 0.5);
    ctx.lineWidth = 1;
    const cracks: Array<Array<[number, number]>> = [
      [
        [30, 12],
        [26, 22],
        [30, 30],
      ],
      [
        [38, 40],
        [43, 48],
      ],
      [
        [34, 50],
        [30, 55],
      ],
    ];
    cracks.forEach((points) => {
      ctx.beginPath();
      points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });

    // core
    glow(ctx, PAL.magenta, hot ? 24 : 12, () => {
      ctx.fillStyle = css(hot ? 0xffd6e6 : PAL.magenta);
      circle(ctx, 32, 30, hot ? 9 : 7);
      ctx.fill();
    });
    ctx.fillStyle = css(PAL.ink);
    circle(ctx, 32, 30, hot ? 4.5 : 3.5);
    ctx.fill();
    ctx.fillStyle = css(PAL.white, 0.9);
    circle(ctx, 30.5, 28.5, 1.5);
    ctx.fill();

    // top crystal / antenna
    glow(ctx, PAL.cyan, 8, () => {
      ctx.fillStyle = css(PAL.cyan);
      poly(ctx, [
        [32, 0],
        [36, 8],
        [32, 13],
        [28, 8],
      ]);
      ctx.fill();
    });

    // jaw plates
    ctx.fillStyle = css(PAL.steel);
    rounded(ctx, 22, 44, 20, 7, 3);
    ctx.fill();
    ctx.fillStyle = css(PAL.magenta, 0.8);
    for (let x = 24; x < 42; x += 4) ctx.fillRect(x, 46, 2, 3);

    ctx.restore();
  };

  frame(0, 0);
  frame(64, 1);
}

/* -------------------------------------------------------------------- hero */

const HERO = {
  suit: '#1b2d42',
  suitLight: '#2d4a68',
  suitDark: '#0e1927',
  visor: '#63fbf1',
  visorHot: '#ffffff',
  scarf: '#ff2f7d',
  scarfDark: '#a80f4c',
  accent: '#ffc24a',
  boot: '#0a111c',
  edge: 'rgba(99, 251, 241, 0.55)',
};

interface Pose {
  bob: number;
  lean: number;
  legA: number;
  legB: number;
  kneeA: number;
  kneeB: number;
  armA: number;
  armB: number;
  scarf: number;
  hurt?: boolean;
  hot?: boolean;
}

function poseFor(index: number): Pose {
  // 0 idle | 1-4 run | 5 jump | 6 fall | 7 hurt | 8 dash | 9 wall
  const base: Pose = {
    bob: 0,
    lean: 0,
    legA: 0,
    legB: 0,
    kneeA: 0,
    kneeB: 0,
    armA: 0,
    armB: 0,
    scarf: 0,
  };

  switch (index) {
    case 1:
      return { ...base, legA: 4, legB: -3, kneeA: 2, armA: -3, armB: 3, scarf: 2, bob: 0.5 };
    case 2:
      return { ...base, legA: 1, legB: 1, kneeA: 1, armA: 1, armB: 1, scarf: 1, bob: 1 };
    case 3:
      return { ...base, legA: -3, legB: 4, kneeA: 3, armA: 3, armB: -3, scarf: 3, bob: 0.5 };
    case 4:
      return { ...base, legA: 1, legB: -1, kneeA: 1, armA: 1, armB: 1, scarf: 2, bob: 0 };
    case 5:
      return {
        ...base,
        legA: 3,
        legB: 2,
        kneeA: 4,
        kneeB: 3,
        armA: -5,
        armB: 2,
        scarf: 4,
        bob: -1,
      };
    case 6:
      return {
        ...base,
        legA: -3,
        legB: 3,
        kneeA: 1,
        kneeB: 1,
        armA: 5,
        armB: -5,
        scarf: 3,
        bob: 1,
      };
    case 7:
      return {
        ...base,
        legA: -4,
        legB: 4,
        armA: 6,
        armB: -6,
        scarf: 5,
        hurt: true,
        bob: 1,
      };
    case 8:
      return {
        ...base,
        legA: -6,
        legB: -2,
        kneeA: 2,
        armA: 6,
        armB: 5,
        scarf: 8,
        bob: 0,
        lean: 3,
        hot: true,
      };
    case 9:
      return { ...base, legA: 2, legB: 4, kneeA: 4, kneeB: 2, armA: -2, armB: 4, scarf: 2, bob: 0 };
    default:
      return base;
  }
}

function drawHeroFrame(ctx: Ctx, index: number): void {
  const ox = index * HERO_FRAME_SIZE;
  const pose = poseFor(index);
  ctx.save();
  ctx.translate(ox, 0);
  ctx.clearRect(0, 0, 32, 32);

  const bodyX = 9 + pose.lean;
  const bodyY = 7 + pose.bob;

  // scarf behind the body, flowing to the left
  ctx.save();
  ctx.strokeStyle = HERO.scarfDark;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bodyX + 3, bodyY + 10);
  ctx.quadraticCurveTo(
    bodyX - 2 - pose.scarf,
    bodyY + 8,
    bodyX - 5 - pose.scarf,
    bodyY + 14 + pose.scarf * 0.4,
  );
  ctx.stroke();

  ctx.strokeStyle = HERO.scarf;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bodyX + 3, bodyY + 9);
  ctx.quadraticCurveTo(
    bodyX - 2 - pose.scarf,
    bodyY + 7,
    bodyX - 5 - pose.scarf,
    bodyY + 13 + pose.scarf * 0.4,
  );
  ctx.stroke();
  ctx.restore();

  // legs
  const hipY = bodyY + 15;
  const drawLeg = (offset: number, knee: number, footLift: number) => {
    const x = 14 + offset;
    ctx.strokeStyle = HERO.suit;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, hipY);
    ctx.lineTo(x + knee, 23 - Math.abs(offset) * 0.4);
    ctx.lineTo(x + knee + offset * 0.4, 27 - footLift);
    ctx.stroke();

    // boot
    ctx.fillStyle = HERO.boot;
    rounded(ctx, x + knee + offset * 0.4 - 2, 26 - footLift, 6, 4, 2);
    ctx.fill();
    ctx.fillStyle = HERO.accent;
    ctx.fillRect(x + knee + offset * 0.4 - 1, 26 - footLift, 3, 1);
  };

  drawLeg(-4 + pose.legA, pose.kneeA, Math.max(0, pose.legA));
  drawLeg(1 + pose.legB, pose.kneeB, Math.max(0, pose.legB));

  // torso
  const torso = ctx.createLinearGradient(bodyX, bodyY, bodyX + 14, bodyY + 16);
  torso.addColorStop(0, HERO.suitLight);
  torso.addColorStop(0.5, HERO.suit);
  torso.addColorStop(1, HERO.suitDark);
  ctx.fillStyle = torso;
  rounded(ctx, bodyX, bodyY + 1, 14, 16, 5);
  ctx.fill();

  ctx.strokeStyle = HERO.edge;
  ctx.lineWidth = 1;
  rounded(ctx, bodyX + 0.5, bodyY + 1.5, 13, 15, 5);
  ctx.stroke();

  // chest core
  ctx.fillStyle = HERO.accent;
  ctx.fillRect(bodyX + 6, bodyY + 6, 2.5, 4);

  // arms
  const drawArm = (side: number, swing: number) => {
    const x = side < 0 ? bodyX + 1 : bodyX + 12;
    ctx.strokeStyle = side < 0 ? HERO.suitLight : HERO.suit;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, bodyY + 5);
    ctx.lineTo(x + side * 2.5, bodyY + 10 + swing * 0.5);
    ctx.lineTo(x + side * 2 - swing * 0.4, bodyY + 14 + swing);
    ctx.stroke();
    ctx.fillStyle = HERO.visor;
    circle(ctx, x + side * 2 - swing * 0.4, bodyY + 14 + swing, 1);
    ctx.fill();
  };
  drawArm(-1, pose.armA);
  drawArm(1, pose.armB);

  // head
  ctx.fillStyle = HERO.suitLight;
  rounded(ctx, bodyX + 2, bodyY - 6, 11, 10, 4);
  ctx.fill();
  ctx.fillStyle = HERO.suitDark;
  rounded(ctx, bodyX + 2, bodyY - 6, 11, 3, 2);
  ctx.fill();

  // visor
  if (pose.hurt) {
    ctx.strokeStyle = '#ff3344';
    ctx.lineWidth = 1.5;
    [bodyX + 4, bodyX + 9].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, bodyY - 1);
      ctx.lineTo(x + 2.5, bodyY + 1.6);
      ctx.moveTo(x + 2.5, bodyY - 1);
      ctx.lineTo(x, bodyY + 1.6);
      ctx.stroke();
    });
  } else {
    glow(ctx, PAL.cyan, 6, () => {
      ctx.fillStyle = pose.hot ? HERO.visorHot : HERO.visor;
      rounded(ctx, bodyX + 3.5, bodyY - 2, 8.5, 3.2, 1.5);
      ctx.fill();
    });
    ctx.fillStyle = HERO.suitDark;
    ctx.fillRect(bodyX + 7, bodyY - 2, 1.2, 3.2);
  }

  // head fin
  ctx.fillStyle = HERO.scarf;
  poly(ctx, [
    [bodyX + 7, bodyY - 6],
    [bodyX + 10, bodyY - 10],
    [bodyX + 12, bodyY - 6],
  ]);
  ctx.fill();

  // dash streak
  if (index === 8) {
    ctx.fillStyle = 'rgba(99, 251, 241, 0.5)';
    ctx.fillRect(0, bodyY + 5, bodyX - 1, 2);
    ctx.fillRect(2, bodyY + 10, bodyX - 3, 1);
  }

  ctx.restore();
}

/* ---------------------------------------------------------------- entry FX */

function drawVignette(ctx: Ctx): void {
  const g = ctx.createRadialGradient(480, 260, 140, 480, 260, 620);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(0.72, 'rgba(2, 6, 12, 0.25)');
  g.addColorStop(1, 'rgba(2, 6, 12, 0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, 540);
}

/* ------------------------------------------------------------------- entry */

export function createGameTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, TEX.tileSolid, 32, 32, drawSolid);
  makeCanvas(scene, TEX.tileDirt, 32, 32, drawDirt);
  makeCanvas(scene, TEX.tileOneway, 32, 32, drawOneway);
  makeCanvas(scene, TEX.tileLatent, 32, 32, drawLatent);
  makeCanvas(scene, TEX.spike, 32, 32, drawSpike);
  makeCanvas(scene, TEX.spring, 32, 32, drawSpring);
  makeCanvas(scene, TEX.platform, 96, 24, drawPlatform);
  makeCanvas(scene, TEX.coin, 18, 18, drawCoin);
  makeCanvas(scene, TEX.shard, 22, 22, drawShard);
  makeCanvas(scene, TEX.goal, 64, 112, drawGoal);
  makeCanvas(scene, TEX.npc, 32, 40, drawNpc);
  makeCanvas(scene, TEX.bullet, 12, 12, (ctx) => {
    ctx.clearRect(0, 0, 12, 12);
    glow(ctx, PAL.magenta, 8, () => {
      ctx.fillStyle = css(PAL.magenta);
      circle(ctx, 6, 6, 4);
      ctx.fill();
    });
    ctx.fillStyle = css(0xffd9e6);
    circle(ctx, 6, 6, 1.8);
    ctx.fill();
  });
  makeCanvas(scene, TEX.particle, 8, 8, (ctx) => {
    circle(ctx, 4, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });
  makeCanvas(scene, TEX.spark, 4, 4, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 4, 4);
  });
  makeCanvas(scene, TEX.glow, 64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.35, 'rgba(255, 255, 255, 0.45)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
  makeCanvas(scene, TEX.vignette, 960, 540, drawVignette);

  // Frame strips are sliced after drawing so `frameTotal` is predictable.
  makeCanvas(scene, TEX.hero, HERO_FRAME_SIZE * HERO_FRAME_COUNT, HERO_FRAME_SIZE, (ctx) => {
    for (let i = 0; i < HERO_FRAME_COUNT; i++) drawHeroFrame(ctx, i);
  });
  addStripFrames(scene, TEX.hero, HERO_FRAME_COUNT, 32, 32);

  makeCanvas(scene, TEX.scrapper, 64, 32, drawScrapper);
  addStripFrames(scene, TEX.scrapper, 2, 32, 32);

  makeCanvas(scene, TEX.bug, 64, 32, drawBug);
  addStripFrames(scene, TEX.bug, 2, 32, 32);

  makeCanvas(scene, TEX.sentry, 64, 32, drawSentry);
  addStripFrames(scene, TEX.sentry, 2, 32, 32);

  makeCanvas(scene, TEX.wraith, 64, 32, drawWraith);
  addStripFrames(scene, TEX.wraith, 2, 32, 32);

  makeCanvas(scene, TEX.boss, 128, 64, drawBoss);
  addStripFrames(scene, TEX.boss, 2, 64, 64);
}

function addStripFrames(
  scene: Phaser.Scene,
  key: string,
  count: number,
  width: number,
  height: number,
): void {
  const texture = scene.textures.get(key);
  if (texture.frameTotal > 1) return;
  for (let i = 0; i < count; i++) {
    texture.add(i, 0, i * width, 0, width, height);
  }
}
