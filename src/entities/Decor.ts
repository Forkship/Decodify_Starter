import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';
import type { SpawnSpec } from '@/types';

type DecorKind = 'neon' | 'sign' | 'cable' | 'beacon' | 'holo' | 'vent';

interface DecorOptions {
  kind: DecorKind;
  text?: string;
  color?: number;
  width?: number;
  height?: number;
  angle?: number;
  depth?: number;
}

/**
 * Atmospheric props. They have no physics: they exist to make the city feel
 * inhabited. Every prop is a few vector shapes plus a tween, so a level can
 * place dozens without loading anything.
 */
export class Decor extends Phaser.GameObjects.Container {
  constructor(scene: GameScene, x: number, y: number, options: DecorOptions) {
    super(scene, x, y);

    const color = options.color ?? PAL.cyan;
    const width = options.width ?? 6;
    const height = options.height ?? 46;
    this.setDepth(options.depth ?? DEPTH.decorBack);
    if (options.angle) this.setAngle(options.angle);

    switch (options.kind) {
      case 'neon':
        this.buildNeon(scene, width, height, color);
        break;
      case 'sign':
        this.buildSign(scene, options.text ?? 'NEXUS', color, width);
        break;
      case 'cable':
        this.buildCable(scene, width, height, color);
        break;
      case 'beacon':
        this.buildBeacon(scene, color);
        break;
      case 'holo':
        this.buildHolo(scene, color);
        break;
      case 'vent':
        this.buildVent(scene);
        break;
    }

    scene.add.existing(this);
  }

  private buildNeon(scene: GameScene, width: number, height: number, color: number): void {
    const glow = scene.add.rectangle(0, 0, width + 8, height + 8, color, 0.09);
    const tube = scene.add.rectangle(0, 0, width, height, color, 0.85);
    const core = scene.add.rectangle(0, 0, Math.max(1, width * 0.35), height, 0xffffff, 0.7);
    this.add([glow, tube, core]);

    scene.tweens.add({
      targets: [tube, core, glow],
      alpha: { from: 1, to: 0.35 },
      duration: 90 + Math.random() * 120,
      yoyo: true,
      repeat: -1,
      repeatDelay: 900 + Math.random() * 3200,
      ease: 'Steps.easeInOut',
    });
  }

  private buildSign(scene: GameScene, text: string, color: number, width: number): void {
    const fontSize = Math.max(
      11,
      Math.min(20, Math.round((width / Math.max(6, text.length)) * 1.6)),
    );
    const label = scene.add
      .text(0, 0, text, {
        fontFamily: GAME.MONO,
        fontSize: `${fontSize}px`,
        color: css(color),
      })
      .setOrigin(0.5);

    const padding = 8;
    const w = label.width + padding * 2;
    const h = label.height + padding;

    const glow = scene.add.rectangle(0, 0, w + 10, h + 10, color, 0.08);
    const panel = scene.add.rectangle(0, 0, w, h, PAL.ink, 0.82).setStrokeStyle(1, color, 0.7);
    const bracketL = scene.add.rectangle(-w / 2 - 2, 0, 3, h, color, 0.9);
    const bracketR = scene.add.rectangle(w / 2 + 2, 0, 3, h, color, 0.9);
    this.add([glow, panel, label, bracketL, bracketR]);

    scene.tweens.add({
      targets: [label, glow],
      alpha: { from: 1, to: 0.55 },
      duration: 120,
      yoyo: true,
      repeat: -1,
      repeatDelay: 2600 + Math.random() * 2400,
    });
  }

  private buildCable(scene: GameScene, width: number, height: number, color: number): void {
    const graphics = scene.add.graphics();
    graphics.lineStyle(2, PAL.steelLight, 0.9);
    graphics.beginPath();
    graphics.moveTo(-width / 2, 0);
    graphics.lineTo(0, height * 0.5);
    graphics.lineTo(width / 2, 0);
    graphics.strokePath();

    graphics.fillStyle(color, 0.8);
    graphics.fillCircle(0, height * 0.5, 2.5);
    graphics.fillStyle(color, 0.25);
    graphics.fillCircle(0, height * 0.5, 7);
    this.add(graphics);

    scene.tweens.add({
      targets: graphics,
      alpha: { from: 1, to: 0.6 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
    });
  }

  private buildBeacon(scene: GameScene, color: number): void {
    const pole = scene.add.rectangle(0, 18, 3, 44, PAL.steel, 1);
    const glow = scene.add.image(0, -8, TEX.glow).setTint(color).setAlpha(0.55).setScale(0.9);
    const orb = scene.add.circle(0, -8, 4, color, 1);
    this.add([pole, glow, orb]);

    scene.tweens.add({
      targets: [glow, orb],
      alpha: { from: 0.9, to: 0.35 },
      scale: { from: 1, to: 0.82 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private buildHolo(scene: GameScene, color: number): void {
    const ring = scene.add.graphics();
    ring.lineStyle(1, color, 0.8);
    ring.strokeCircle(0, 0, 18);
    ring.lineStyle(1, color, 0.35);
    ring.strokeCircle(0, 0, 24);
    ring.lineBetween(-24, 0, 24, 0);
    ring.lineBetween(0, -24, 0, 24);
    const core = scene.add.image(0, 0, TEX.glow).setTint(color).setAlpha(0.4).setScale(0.7);
    this.add([core, ring]);

    scene.tweens.add({ targets: ring, angle: 360, duration: 9000, repeat: -1 });
    scene.tweens.add({
      targets: core,
      alpha: { from: 0.2, to: 0.5 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
    });
  }

  private buildVent(scene: GameScene): void {
    const grill = scene.add
      .rectangle(0, 0, 26, 10, PAL.steel, 0.9)
      .setStrokeStyle(1, PAL.steelLight, 0.6);
    this.add(grill);

    if (scene.textures.exists(TEX.particle)) {
      const steam = scene.add.particles(0, -6, TEX.particle, {
        speedY: { min: -40, max: -14 },
        speedX: { min: -12, max: 12 },
        lifespan: { min: 900, max: 1500 },
        scale: { start: 0.28, end: 0.9 },
        alpha: { start: 0.18, end: 0 },
        frequency: 220,
        quantity: 1,
        tint: 0xb9cde4,
      });
      steam.setDepth(this.depth - 1);
      this.add(steam);
    }
  }
}

/** Build a decor prop from a level spawn spec. */
export function createDecor(scene: GameScene, spec: SpawnSpec): Decor {
  const kinds: DecorKind[] = ['neon', 'sign', 'cable', 'beacon', 'holo', 'vent'];
  const raw = String(spec.kind ?? spec.type.split('.')[1] ?? 'neon') as DecorKind;
  const kind = kinds.includes(raw) ? raw : 'neon';

  return new Decor(scene, spec.x, spec.y, {
    kind,
    text: typeof spec.text === 'string' ? spec.text : undefined,
    color: typeof spec.color === 'number' ? spec.color : undefined,
    width: typeof spec.w === 'number' ? spec.w : undefined,
    height: typeof spec.h === 'number' ? spec.h : undefined,
    angle: typeof spec.angle === 'number' ? spec.angle : undefined,
    depth: typeof spec.depth === 'number' ? spec.depth : undefined,
  });
}
