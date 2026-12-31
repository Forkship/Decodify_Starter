import Phaser from 'phaser';
import market from './art/market-chapter-one-hd.webp';
import lobby from './art/lobby-panorama.webp';
import stairs from './art/stairs-wall-v1.webp';
import lift from './art/lift-foyer-v1.webp';
import kitchen from './art/kitchen-v1.webp';
import roof from './art/rooftop-v1.webp';
import saiful from './art/saiful-chapter-one-hd.webp';
import shaon from './art/shaon-arena-v2.webp';
import keeper from './art/keeper-homely-v2.webp';
import ifti from './art/ifti-homely-v2.webp';
import { chapterOneCast } from './castAssets';
import { cinemaShot } from './runnerCamera';
import { t } from './localization';

const places = { market, lobby, stairs, lift, kitchen, roof };
/** Authored animated shots: independent scenery, actors, props and effects.
 * No flattened screenshots, gameplay capture textures, HUD or timed tweens. */
export class RunnerCinema {
  static preload(scene: Phaser.Scene) {
    for (const [name, url] of Object.entries(places))
      if (!scene.textures.exists('cinema.' + name)) scene.load.image('cinema.' + name, url);
    if (!scene.textures.exists('cinema.saiful'))
      scene.load.spritesheet('cinema.saiful', saiful, { frameWidth: 320, frameHeight: 640 });
    if (!scene.textures.exists('cinema.shaon'))
      scene.load.spritesheet('cinema.shaon', shaon, { frameWidth: 640, frameHeight: 640 });
    for (const [name, url] of [
      ['keeper', keeper],
      ['ifti', ifti],
    ] as const)
      if (!scene.textures.exists('cinema.' + name))
        scene.load.spritesheet('cinema.' + name, url, { frameWidth: 320, frameHeight: 640 });
  }
  readonly root: Phaser.GameObjects.Container;
  readonly background: Phaser.GameObjects.Image;
  readonly actors: Phaser.GameObjects.Sprite[] = [];
  readonly effects: Phaser.GameObjects.Graphics;
  readonly title: Phaser.GameObjects.Text;
  shot = '';
  constructor(private scene: Phaser.Scene) {
    if (!scene.textures.exists('cinema.metal')) {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 512;
      const c = canvas.getContext('2d')!,
        gradient = c.createLinearGradient(0, 0, 128, 0);
      for (const [stop, color] of [
        [0, '#514023'],
        [0.12, '#957548'],
        [0.35, '#ac905c'],
        [0.52, '#d5bb81'],
        [0.75, '#aa8b56'],
        [1, '#604b2a'],
      ] as const)
        gradient.addColorStop(stop, color);
      c.fillStyle = gradient;
      c.fillRect(0, 0, 128, 512);
      c.strokeStyle = '#f9e7b51a';
      for (let x = 1; x < 128; x += 2) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 512);
        c.stroke();
      }
      scene.textures.addCanvas('cinema.metal', canvas);
    }
    this.background = scene.add.image(0, 0, 'cinema.market');
    this.effects = scene.add.graphics();
    for (let i = 0; i < 8; i++)
      this.actors.push(scene.add.sprite(0, 0, chapterOneCast.mimo.key, 0).setOrigin(0.5, 1));
    this.title = scene.add
      .text(0, 0, '', {
        fontFamily: 'Noto Sans Bengali',
        fontSize: '44px',
        color: '#fff0cd',
        align: 'center',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.root = scene.add
      .container(0, 0, [this.background, ...this.actors, this.effects, this.title])
      .setDepth(100)
      .setVisible(false);
  }
  setVisible(visible: boolean) {
    this.root.setVisible(visible);
  }
  paint(clock: number, w: number, h: number, reduced: boolean) {
    const shot = cinemaShot(clock),
      p = Math.max(0, Math.min(1, (clock - shot.at) / (shot.end - shot.at))),
      ease = p * p * (3 - 2 * p);
    this.shot = shot.id;
    this.root.setVisible(true);
    this.actors.forEach((a) => a.setVisible(false).setAlpha(1).setAngle(0).setFlipX(false));
    this.effects.clear();
    this.title.setVisible(false);
    this.background.setTexture('cinema.' + shot.place, '__BASE');
    const ratio =
      Math.max(w / this.background.frame.width, h / this.background.frame.height) *
      (shot.id === 'paw' ? 1.6 : 1.12 + (reduced ? 0 : ease * 0.08));
    this.background
      .setDisplaySize(this.background.frame.width * ratio, this.background.frame.height * ratio)
      .setPosition(w / 2 + (reduced ? 0 : (p - 0.5) * w * 0.055), h / 2)
      .setAlpha(1);
    if (w < h && shot.id === 'fridge')
      // The roast chicken is at 67.5% of the approved kitchen plate's width.
      this.background.setX(
        w * 0.64 - this.background.displayWidth * 0.175 + (reduced ? 0 : ease * w * 0.025),
      );
    const actor = (
      i: number,
      key: string,
      frame: number | string,
      x: number,
      y: number,
      width: number,
      aspect: number,
    ) =>
      this.actors[i]
        .setVisible(true)
        .setTexture(key, frame)
        .setPosition(w * x, h * y)
        .setDisplaySize(w * width * (w < h ? 1.6 : 1), w * width * aspect * (w < h ? 1.6 : 1));
    const step = Math.floor(clock / 100) % 4;
    const cat = (i: number, x: number, y: number, size = 0.18, friend = false) =>
      actor(i, friend ? 'runner.tuki-side' : chapterOneCast.mimo.key, step, x, y, size, 0.625);
    const spark = (x: number, y: number, r: number, color = 0xffd38b) =>
      this.effects.lineStyle(3, color, 0.9).strokeCircle(w * x, h * y, r);
    const stone = (x: number, y: number, size: number) => {
      const cx = w * x,
        cy = h * y,
        r = w * size;
      const points = Array.from({ length: 6 }, (_, i) => ({
        x: cx + Math.cos((i * Math.PI) / 3 + p * 4) * r * (i % 2 ? 0.85 : 1),
        y: cy + Math.sin((i * Math.PI) / 3 + p * 4) * r * 0.75,
      }));
      this.effects
        .fillStyle(0x786754)
        .fillPoints(points, true)
        .lineStyle(2, 0xc2b297, 0.8)
        .strokePoints(points, true);
      this.effects
        .fillStyle(0xa0927b)
        .fillTriangle(points[0].x, points[0].y, points[1].x, points[1].y, cx, cy);
    };
    switch (shot.id) {
      case 'paw':
        cat(0, 0.2 + ease * 0.65, 0.88, 0.65);
        this.background.setX(w * 0.35);
        break;
      case 'saiful':
        actor(1, 'cinema.saiful', Math.floor(p * 3) % 3, 0.68, 0.92, 0.23, 2);
        cat(0, 0.15 + ease * 0.33, 0.91, 0.22);
        break;
      case 'echo':
        actor(1, 'runner.props', 2, 0.62, 0.85, 0.37, 1);
        cat(0, 0.22, 0.92, 0.32);
        for (let i = 0; i < 3; i++) spark(0.4, 0.64, ((p + i / 3) % 1) * w * 0.36, 0xb9e4c9);
        break;
      case 'lobby':
        actor(1, 'cinema.keeper', Math.floor(p * 3) % 3, 0.7, 0.94, 0.22, 2);
        cat(0, 0.08 + ease * 0.45, 0.92, 0.22);
        break;
      case 'parcel':
        actor(3, 'cinema.ifti', Math.floor(p * 3) % 3, 0.72, 0.94, 0.21, 2);
        cat(4, 0.1 + ease * 0.23, 0.94, 0.18);
        for (let i = 0; i < 3; i++)
          actor(
            i,
            'runner.props',
            i === 1 ? 7 : 0,
            0.24 + i * 0.25,
            0.78 - Math.sin((p + i * 0.2) * Math.PI) * 0.16,
            0.2,
            1,
          ).setAngle(reduced ? 0 : (p - 0.5) * 35);
        break;
      case 'pounce':
        cat(0, 0.1 + ease * 0.8, 0.89 - Math.sin(p * Math.PI) * 0.35, 0.25);
        for (let i = 0; i < 5; i++)
          this.effects
            .lineStyle(2, 0xffe3aa, 0.6)
            .lineBetween(
              w * (0.05 + i * 0.03),
              h * (0.8 + i * 0.015),
              w * (0.3 + i * 0.03),
              h * (0.8 + i * 0.015),
            );
        break;
      case 'shaon':
        actor(1, 'cinema.shaon', Math.floor(p * 3) % 3, 0.76, 0.93, 0.35, 1);
        cat(0, 0.22, 0.92 - Math.sin(p * Math.PI) * 0.23, 0.22);
        stone(0.8 - ease * 0.65, 0.55 + ease * 0.35, 0.035);
        break;
      case 'dodge':
        cat(0, 0.26 + ease * 0.48, 0.88 - Math.sin(p * Math.PI) * 0.3, 0.4);
        stone(0.8 - p * 0.95, 0.55 + p * 0.24, 0.065);
        break;
      case 'lift': {
        actor(1, 'runner.tanisha', p < 0.4 ? 1 : 0, 0.68, 0.94, 0.19, 2);
        cat(0, 0.34, 0.93, 0.18);
        const open = Math.abs(2 * p - 1);
        for (const [i, side] of [
          [6, -1],
          [7, 1],
        ] as const)
          actor(
            i,
            'cinema.metal',
            '__BASE',
            0.5 + side * (0.25 + open * 0.5),
            1,
            0.5,
            h / (w * 0.5),
          ).setDisplaySize(w * 0.5, h);
        break;
      }
      case 'fridge':
        cat(0, 0.12 + ease * 0.47, 0.92, 0.26);
        this.effects
          .fillStyle(0xffe8ac, 0.15 + 0.15 * p)
          .fillTriangle(w * 0.72, h * 0.3, w * 0.3, h * 0.92, w * 0.95, h * 0.92);
        break;
      case 'mother':
        actor(1, 'boli.lady.v2', 1, 0.67, 0.98, 0.38, 1);
        cat(0, 0.2, 0.93, 0.19);
        this.effects.fillStyle(0x141815, 0.16).fillRect(0, 0, w, h);
        break;
      case 'rescue':
        cat(0, 0.28 + ease * 0.5, 0.9 - Math.sin(p * Math.PI) * 0.12, 0.22);
        cat(1, ease * 0.48, 0.92 - Math.sin(p * Math.PI) * 0.15, 0.21, true);
        for (let i = 0; i < 7; i++)
          this.effects
            .fillStyle(0xbce5cd, (1 - p) * 0.25)
            .fillCircle(
              w * (0.15 + i * 0.09),
              h * (0.55 + Math.sin(i) * 0.09),
              h * (0.08 + p * 0.1),
            );
        break;
      case 'together':
        cat(0, 0.7, 0.91, 0.25);
        cat(1, 0.26 + ease * 0.03, 0.91, 0.22, true);
        break;
      case 'pursuit':
        actor(
          1,
          'runner.lady-run',
          Math.floor(clock / 90) % 4,
          0.65 - ease * 0.1,
          0.98,
          0.35,
          1.3333,
        );
        cat(0, 0.15 + ease * 0.15, 0.91, 0.17);
        cat(2, 0.03 + ease * 0.16, 0.9, 0.16, true);
        break;
      case 'title':
        cat(0, 0.61, 0.9, 0.2);
        cat(1, 0.35, 0.9, 0.18, true);
        this.effects.fillStyle(0x102923, 0.65).fillRect(0, 0, w, h);
        this.title
          .setVisible(true)
          .setText(t('partOneComplete'))
          .setPosition(w / 2, h * 0.45)
          .setFontSize(Math.min(w * 0.052, h * 0.09))
          .setWordWrapWidth(w * 0.84);
        break;
    }
    // Restrained editorial framing; a shutter cut replaces any flashing white frame.
    const bar = h * (w < h ? 0.055 : 0.075);
    this.effects
      .fillStyle(0x07130f, 1)
      .fillRect(0, 0, w, bar)
      .fillRect(0, h - bar, w, bar);
    if (!reduced && p < 0.055) this.effects.fillStyle(0x06130f, 1 - p / 0.055).fillRect(0, 0, w, h);
  }
}
