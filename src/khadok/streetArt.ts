import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { marketMaterials } from './marketMaterials';
import type { SurfaceTextures } from '@/systems/LevelManager';

const key = (part: string) => 'khadok.street.' + part;

function paint(
  scene: Phaser.Scene, name: string, width: number, height: number,
  draw: (ctx: CanvasRenderingContext2D, texture: Phaser.Textures.CanvasTexture) => void,
): string | undefined {
  const id = key(name);
  if (scene.textures.exists(id)) return id;
  const texture = scene.textures.createCanvas(id, width, height);
  if (!texture) return;
  draw(texture.context, texture);
  texture.refresh();
  return id;
}

type Brush = CanvasRenderingContext2D;
function box(ctx: Brush, color: string, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function oval(ctx: Brush, color: string, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}
function shape(ctx: Brush, color: string, points: readonly number[]): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function grain(ctx: Brush, color: string, alpha: number, height: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let fleck = 0; fleck < 29; fleck++) {
    box(ctx, color, (fleck * 31) % 32, (fleck * 17 + 3) % height, 1 + (fleck % 3), 1);
  }
  ctx.restore();
}

function applyMaterial(scene: Phaser.Scene, ctx: Brush, texture: string,
  height: number, strength: number, composite: GlobalCompositeOperation): void {
  if (!scene.textures.exists(texture)) return;
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.globalCompositeOperation = composite;
  ctx.drawImage(scene.textures.get(texture).getSourceImage() as CanvasImageSource, 0, 0, 32, height);
  ctx.restore();
}

export function makeStreetSurfaces(scene: Phaser.Scene): SurfaceTextures | undefined {
  const top = paint(scene, 'terrace', 32, 32, ctx => {
    box(ctx, '#665344', 0, 0, 32, 32);
    box(ctx, '#d8ac80', 0, 0, 32, 7);
    box(ctx, '#ffdeb1', 0, 0, 32, 2);
    box(ctx, '#a27f66', 0, 9, 32, 15);
    box(ctx, '#b59273', 2, 11, 27, 11);
    box(ctx, '#8f7059', 0, 25, 32, 2);
    applyMaterial(scene, ctx, marketMaterials.concrete.key, 32, 0.76, 'multiply');
    box(ctx, '#e7c8a1', 0, 0, 32, 1);
    grain(ctx, '#3d3930', 0.24, 28);
  });
  const fill = paint(scene, 'fill', 32, 32, ctx => {
    box(ctx, '#755a47', 0, 0, 32, 32);
    box(ctx, '#80644e', 0, 4, 32, 10);
    box(ctx, '#695141', 0, 17, 32, 1);
    box(ctx, '#695141', 18, 18, 1, 14);
    applyMaterial(scene, ctx, marketMaterials.concrete.key, 32, 0.68, 'multiply');
    grain(ctx, '#ddbc88', 0.16, 32);
  });
  const oneWay = paint(scene, 'crate', 32, 32, ctx => {
    box(ctx, '#534134', 0, 1, 32, 14);
    box(ctx, '#997156', 0, 3, 32, 8);
    applyMaterial(scene, ctx, marketMaterials.timber.key, 13, 0.66, 'overlay');
    box(ctx, '#d9bc92', 0, 0, 32, 2);
    box(ctx, '#392e27', 0, 13, 32, 2);
    oval(ctx, '#584134', 6, 7, 1, 1);
    oval(ctx, '#584134', 26, 7, 1, 1);
    grain(ctx, '#493024', 0.28, 13);
  });
  if (top && fill && oneWay) return { top, fill, oneWay };
}

export function drawMimo(scene: Phaser.Scene): string | undefined {
  const frameWidth = 80;
  const frameHeight = 60;
  return paint(scene, 'mimo-painted', frameWidth * 8, frameHeight, (ctx, texture) => {
    const gait = [0, -1, 0.7, 1, -0.7, -0.8, 0.35, 0];
    for (let frame = 0; frame < 8; frame++) {
      ctx.save();
      ctx.translate(frame * frameWidth, 0);
      const stride = gait[frame];
      const lift = frame === 5 ? -5 : frame === 6 ? 2 : 0;
      const fur = ctx.createLinearGradient(0, 20, 0, 54);
      fur.addColorStop(0, '#f0ae64');
      fur.addColorStop(0.62, '#c87537');
      fur.addColorStop(1, '#8f472c');
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      function stroke(color: string | CanvasGradient, width: number, points: number[]): void {
        ctx.beginPath();
        ctx.moveTo(points[0], points[1]);
        for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      }
      const tailY = 25 + stride * 4;
      ctx.beginPath();
      ctx.moveTo(29, 39 + lift);
      ctx.bezierCurveTo(18, 45, 4, 42, 7, tailY);
      ctx.strokeStyle = '#a75b33';
      ctx.lineWidth = 6;
      ctx.stroke();
      stroke('#e09a55', 2, [7, tailY, 7, tailY + 5]);
      stroke('#73422f', 3, [9, tailY + 10, 11, tailY + 11]);
      for (const [x, offset] of [[26, 1], [34, -1], [49, 1], [56, -1]]) {
        const foot = x + stride * offset * 8;
        const paw = 54 + (frame === 5 ? -5 : 0) - Math.max(0, stride * offset) * 4;
        stroke(offset > 0 ? '#a45b36' : '#d88b4f', 6, [x, 41 + lift, (x + foot) / 2, paw - 7, foot, paw - 2]);
        oval(ctx, offset > 0 ? '#cb995e' : '#f4d2a2', foot + 1, paw - 1, 4.4, 2.4);
      }
      ctx.save();
      ctx.translate(0, lift);
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.ellipse(38, 37, 22, 11, -0.07, 0, Math.PI * 2);
      ctx.fill();
      for (const x of [24, 31, 39]) stroke('#9c4e2c', 2.5, [x, 28, x + 2, 33, x + 1, 38]);
      oval(ctx, '#edc591', 53, 42, 8.4, 6.2);
      shape(ctx, '#b46b3b', [47,26, 45,11, 54,16, 58,24]);
      shape(ctx, '#c77d43', [58,24, 64,10, 69,15, 70,27]);
      shape(ctx, '#d58478', [48,15, 53,20, 49,22]);
      shape(ctx, '#e39b89', [64,14, 66,17, 67,22, 62,21]);
      oval(ctx, '#ecab62', 59, 28, 12, 10);
      oval(ctx, '#ffe4b8', 65, 33, 7.5, 4.9);
      stroke('#a65431', 1.7, [53, 19, 56, 24, 58, 20, 61, 23, 64, 19]);
      stroke('#a65431', 1.6, [53, 26, 56, 28, 53, 29]);
      oval(ctx, '#26352b', 64, 26.6, 3, frame === 7 ? 0.85 : 2.35);
      oval(ctx, '#caca73', 64.7, 26.25, 1.6, frame === 7 ? 0.5 : 1.55);
      oval(ctx, '#2b201e', 65.25, 26.2, 0.55, 1.4);
      oval(ctx, '#b76662', 71, 31.7, 1.9, 1.2);
      stroke('#3d7451', 3.8, [49, 31, 52, 38, 56, 40]);
      oval(ctx, '#d8a948', 57, 41.8, 2.3, 2.4);
      stroke('#f8dbac', 0.7, [66, 34, 77, 34]);
      stroke('#f8dbac', 0.7, [66, 35, 76, 38]);
      ctx.restore();
      ctx.restore();
      texture.add(frame, 0, frame * frameWidth, 0, frameWidth, frameHeight);
    }
  });
}

export function drawFish(scene: Phaser.Scene): string | undefined {
  return paint(scene, 'fish', 34, 30, ctx => {
    oval(ctx, '#f9d588', 17, 15, 12, 9);
    shape(ctx, '#7c482e', [5,14, 0,9, 0,21, 7,16]);
    oval(ctx, '#844c31', 18, 15, 11, 6);
    oval(ctx, '#ffd27e', 18, 14, 9, 4);
    box(ctx, '#513121', 23, 13, 2, 2);
  });
}

export function drawCast(scene: Phaser.Scene): { local?: string; saiful?: string } {
  const local = paint(scene, 'local-cat', 44, 36, ctx => {
    oval(ctx, '#595d62', 20, 25, 15, 8);
    oval(ctx, '#e5ded0', 26, 25, 10, 7);
    shape(ctx, '#696a68', [22,18, 19,6, 28,12, 36,8, 40,22]);
    oval(ctx, '#aaa59a', 31, 19, 9, 8);
    oval(ctx, '#f9eee1', 34, 23, 6, 3);
    box(ctx, '#bca65c', 33, 17, 2, 2);
    box(ctx, '#534c40', 36, 20, 3, 2);
    box(ctx, '#595d62', 12, 22, 2, 7);
    box(ctx, '#595d62', 16, 21, 2, 6);
  });
  const saiful = paint(scene, 'saiful-stand-in', 67, 91, ctx => {
    oval(ctx, '#9b7961', 33, 85, 29, 5);
    box(ctx, '#433a38', 21, 61, 26, 24);
    box(ctx, '#1e2424', 19, 82, 13, 5);
    box(ctx, '#1e2424', 37, 82, 14, 5);
    shape(ctx, '#276762', [13,67, 14,44, 22,33, 46,33, 54,44, 55,67]);
    shape(ctx, '#d19b73', [25,35, 27,28, 41,28, 44,35, 37,40, 31,40]);
    oval(ctx, '#cf966e', 34, 23, 14, 15);
    shape(ctx, '#493332', [20,21, 19,11, 24,4, 39,4, 48,10, 48,18, 39,15, 32,15, 25,19]);
    box(ctx, '#443432', 28, 21, 2, 3);
    box(ctx, '#443432', 39, 21, 2, 3);
    box(ctx, '#773f3a', 33, 30, 6, 1);
    box(ctx, '#448782', 21, 48, 26, 2);
    box(ctx, '#448782', 21, 59, 26, 2);
    oval(ctx, '#d59c76', 15, 59, 4, 6);
    oval(ctx, '#d59c76', 52, 58, 4, 6);
  });
  return { local, saiful };
}

export function streetBackdrop(scene: Phaser.Scene): Phaser.GameObjects.TileSprite[] {
  const width = 960;
  const layers: Phaser.GameObjects.TileSprite[] = [];
  const skyline = paint(scene, 'skyline', width, 540, ctx => {
    const sky = ctx.createLinearGradient(0, 0, 0, 440);
    for (const [point, color] of [[0, '#80a5a6'], [.55, '#d8c6a2'], [1, '#f1d2a4']] as const) sky.addColorStop(point, color);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, 540);
    oval(ctx, '#fff0bf', 758, 100, 34, 34);
    for (let i = 0; i < 16; i++) {
      const x = i * 60, y = 247 - ((i * 29) % 106), w = 37 + (i * 7) % 26;
      box(ctx, i % 3 === 1 ? '#b5af98' : '#a5a89a', x, y, w, 310 - y);
      for (let row = y + 13; row < 299; row += 20) {
        box(ctx, '#c6c0a7', x + 8, row, 6, 10);
        box(ctx, '#c6c0a7', x + 22, row, 6, 10);
      }
    }
    box(ctx, '#b1aa92', 0, 310, width, 230);
  });
  const market = paint(scene, 'market', width, 540, ctx => {
    const walls = ['#a88468', '#c2a58a', '#9d8e74', '#b6a48c', '#b88770', '#a4a28c'];
    const awnings = ['#b37751', '#896956', '#5b8274', '#ad725f', '#776d60', '#bd8961'];
    for (let i = 0; i < 6; i++) {
      const x = i * 160;
      const y = 230 - ((i * 23) % 68);
      box(ctx, '#80786b', x, y + 12, 158, 448 - y);
      box(ctx, walls[i], x + 4, y, 147, 448 - y);
      box(ctx, '#d1b49a', x, y - 1, 157, 7);
      box(ctx, '#937d69', x + 5, y + 120, 147, 3);
      for (let tx = x + 16; tx < x + 131; tx += 35) {
        box(ctx, '#775c4b', tx, y + 36, 24, 43);
        box(ctx, '#70827e', tx + 3, y + 40, 18, 32);
        box(ctx, '#cbad8b', tx + 12, y + 39, 1, 36);
        box(ctx, '#c8b7a0', tx - 3, y + 78, 30, 4);
      }
      box(ctx, '#68564b', x + 17, 361, 130, 83);
      box(ctx, '#bda285', x + 18, 379, 84, 55);
      for (let yStrip = 381; yStrip < 431; yStrip += 7) box(ctx, '#9d836b', x + 19, yStrip, 82, 1);
      box(ctx, '#5c5550', x + 107, 378, 34, 66);
      shape(ctx, awnings[i], [x + 13,349, x + 140,349, x + 153,369, x + 1,369]);
      box(ctx, '#e2baa0', x + 1, 369, 152, 4);
      if (i % 2 === 0) {
        box(ctx, '#836557', x + 135, 385, 4, 58);
        oval(ctx, '#627c62', x + 138, 385, 16, 24);
        oval(ctx, '#7f8f67', x + 144, 373, 14, 16);
        box(ctx, '#a0674f', x + 128, 428, 22, 16);
      }
    }
    box(ctx, '#d0ae8f', 0, 444, width, 9);
  });
  if (skyline) layers.push(scene.add.tileSprite(0, 0, GAME.WIDTH, GAME.HEIGHT, skyline)
    .setOrigin(0).setScrollFactor(0).setDepth(DEPTH.background));
  else scene.cameras.main.setBackgroundColor(0xd7bd9a);
  if (market) layers.push(scene.add.tileSprite(0, 0, GAME.WIDTH, GAME.HEIGHT, market)
    .setOrigin(0).setScrollFactor(0).setDepth(DEPTH.hills));
  return layers;
}
