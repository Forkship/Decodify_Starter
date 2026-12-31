import Phaser from 'phaser';

import { CHASE_GROUND_SPEED } from './runnerCamera';
import { rendererChoice } from '@/config/renderer';
type Point = (lane: number, z: number) => { x: number; y: number; scale: number };
export const chattogramPosters = [
  ['টাইগারপাস মোড়', 0x204f44],
  ['কাজীর দেউড়ি', 0x9a4c32],
  ['বন্দর রোড', 0x274e60],
  ['আন্দরকিল্লা মোড়', 0x6d453c],
  ['লালখান বাজার', 0x466343],
  ['চা হইব নাকি?', 0x755427],
] as const;
/** Moving original street dressing and one projected three-lane ground plane. */
export class RunnerStreet {
  private sprites: Phaser.GameObjects.Image[] = [];
  private softwareGL = false;
  constructor(private scene: Phaser.Scene) {
    if (scene.game.renderer.type === Phaser.WEBGL) {
      const gl = (scene.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl;
      try {
        const info = gl.getExtension('WEBGL_debug_renderer_info'),
          gpu = String(gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
        if (rendererChoice(null, gpu) === 'canvas') {
          this.softwareGL = true;
        }
      } catch {
        /* Unknown/hardware renderers keep the full moving paving. */
      }
    }
    chattogramPosters.forEach(([title, color], i) => {
      const key = 'runner.poster.v3.' + i;
      if (scene.textures.exists(key)) return;
      const canvas = document.createElement('canvas');
      canvas.width = 384;
      canvas.height = 480;
      const c = canvas.getContext('2d')!;
      c.fillStyle = '#4e3827';
      c.fillRect(0, 0, 384, 480);
      c.fillStyle = '#e5d2a8';
      c.fillRect(12, 12, 360, 456);
      c.fillStyle = '#' + color.toString(16).padStart(6, '0');
      c.fillRect(22, 22, 340, 436);
      c.strokeStyle = '#e6ba75';
      c.lineWidth = 5;
      c.strokeRect(34, 34, 316, 412);
      // Painted harbour medallion. Keep only the two headline lines at road speed.
      const light = c.createLinearGradient(0, 24, 0, 455);
      light.addColorStop(0, '#ffe3aa33');
      light.addColorStop(1, '#160f0bcc');
      c.fillStyle = light;
      c.fillRect(22, 22, 340, 436);
      c.fillStyle = '#ffce70';
      c.beginPath();
      c.arc(192, 110, 40, Math.PI, 2 * Math.PI);
      c.fill();
      for (const y of [122, 139]) {
        c.beginPath();
        c.moveTo(80, y);
        for (let x = 80; x < 300; x += 56)
          c.bezierCurveTo(x + 16, y - 17, x + 40, y + 17, x + 56, y);
        c.stroke();
      }
      c.fillStyle = '#fff7df';
      c.textAlign = 'center';
      c.font = '700 86px "Noto Sans Bengali"';
      const words = title.split(' ');
      const mid = Math.ceil(words.length / 2);
      c.fillText(words.slice(0, mid).join(' '), 192, 265, 300);
      c.fillText(words.slice(mid).join(' '), 192, 380, 300);
      scene.textures.addCanvas(key, canvas);
      // Prefilter distant lettering once instead of sampling thin strokes per frame.
      for (const width of [192, 96, 48]) {
        const small = document.createElement('canvas');
        small.width = width;
        small.height = width * 1.25;
        const ctx = small.getContext('2d')!;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(canvas, 0, 0, width, small.height);
        scene.textures.addCanvas(key + '.' + width, small);
      }
    });
  }
  hide() {
    this.sprites.forEach((s) => s.setVisible(false));
  }
  paint(
    _graphics: Phaser.GameObjects.Graphics,
    point: Point,
    w: number,
    h: number,
    time: number,
    section: number,
  ) {
    this.hide();
    const g = _graphics;
    const polygon = (lane: number, z0: number, z1: number, color: number, alpha = 1) => {
      const a = point(lane - 0.5, z0),
        b = point(lane + 0.5, z0),
        c = point(lane + 0.5, z1),
        d = point(lane - 0.5, z1);
      g.fillStyle(color, alpha).fillPoints([a, b, c, d], true);
    };
    // Three broad lanes, an elevated horizon, and continuous transverse ground flow.
    const night = section >= 4,
      base = night ? [0x79634d, 0x826b51, 0x79634d] : [0xb7956a, 0xbfa078, 0xb7956a];
    // A manually forced software GPU retains the native painted paving instead
    // of hundreds of optional animated stone facets. Lane marks still flow.
    if (!this.softwareGL) {
      for (const lane of [-1, 0, 1]) polygon(lane, 0, 1.02, base[lane + 1], 0.76);
      for (let i = 0; i < 25; i++) {
        const distance = 6 + ((((i * 2.1 - time * CHASE_GROUND_SPEED) % 52) + 52) % 52);
        if (distance > 50) continue;
        const z = 1 - (distance - 6) / 44,
          zNext = 1 - (distance + 2 - 6) / 44;
        for (const lane of [-1, 0, 1]) {
          const palette = night
            ? [0x88775d, 0x9a8569, 0x6f604e, 0xb29a77]
            : [0xd2b58a, 0xb99970, 0xe2c69d, 0xa98862];
          for (let brick = 0; brick < 4; brick++) {
            const left = lane - 0.5 + brick / 4,
              right = left + 0.25;
            const a = point(left, zNext),
              b = point(right, zNext),
              c = point(right, z),
              d = point(left, z);
            g.fillStyle(palette[(i * 7 + brick * 3 + lane + 5) % 4], 0.2).fillPoints(
              [a, b, c, d],
              true,
            );
            g.lineStyle(Math.max(0.4, 0.8 * c.scale), 0x4c3c2b, 0.28).strokePoints(
              [a, b, c, d],
              true,
            );
          }
        }
      }
    }
    for (const lane of [-1.5, 1.5]) {
      const a = point(lane, 0),
        b = point(lane, 1.02);
      _graphics.lineStyle(7, 0xe6c78b, 0.9).lineBetween(a.x, a.y, b.x, b.y);
    }
    for (const lane of [-0.5, 0.5])
      for (let i = 0; i < 13; i++) {
        const distance = 6 + ((((i * 4 - time * CHASE_GROUND_SPEED) % 52) + 52) % 52);
        if (distance > 50) continue;
        const a = point(lane, 1 - (distance - 6) / 44),
          b = point(lane, 1 - (distance + 1.9 - 6) / 44);
        _graphics
          .lineStyle(Math.max(1, 4 * a.scale), 0xfff0ce, 0.86)
          .lineBetween(a.x, a.y, b.x, b.y);
      }
    let used = 0;
    for (const side of [-1, 1])
      for (let i = 0; i < 10; i += 2) {
        const distance =
          7 + ((((i * 5.3 - time * CHASE_GROUND_SPEED + (side > 0 ? 2.7 : 0)) % 53) + 53) % 53);
        if (distance > 48) continue;
        const p = point(side * (i % 3 === 0 ? 2.12 : 2.35), 1 - (distance - 6) / 44);
        if (p.x < -w * 0.4 || p.x > w * 1.4) continue;
        const key =
          'runner.poster.v3.' + ((i / 2 + section + (side > 0 ? 2 : 0)) % chattogramPosters.length);
        const width = w * (h > w ? 0.27 : 0.15) * p.scale;
        if (width < Math.max(36, w * 0.043)) continue;
        const footY = p.y + width * 0.28;
        g.fillStyle(0x251409, 0.32)
          .fillEllipse(p.x, footY, width * 0.52, width * 0.1)
          .fillStyle(0x412d1b)
          .fillRect(p.x - width * 0.055, p.y - width * 0.05, width * 0.11, width * 0.33)
          .fillStyle(0xb48750)
          .fillRect(p.x - width * 0.035, p.y, width * 0.025, width * 0.27);
        let sprite = this.sprites[used];
        if (!sprite) {
          sprite = this.scene.add.image(0, 0, key).setOrigin(0.5, 1);
          this.sprites.push(sprite);
        }

        used++;
        const raster = width < 68 ? 48 : width < 136 ? 96 : width < 272 ? 192 : 384;
        sprite
          .setVisible(true)
          .setTexture(raster < 384 ? key + '.' + raster : key)
          .setPosition(p.x, p.y)
          .setDisplaySize(width, width * 1.25)
          .setDepth(6 + p.scale * 12)
          .setAlpha(Math.min(1, (width - Math.max(36, w * 0.043)) / 12));
      }
  }
}
