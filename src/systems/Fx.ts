import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { QTEX } from '@/core/questTextures';
import { TEX } from '@/core/textures';
import type { Theme } from '@/types';

/**
 * Juice helpers for one scene: particles, rings, floating score text, camera
 * punches, hit-stop and ambient weather. GameScene owns one as `scene.fx`.
 *
 * Everything is fire-and-forget and cleans up after itself.
 */
export class Fx {
  private hitStopping = false;
  private vignette?: Phaser.GameObjects.Graphics;

  constructor(private scene: Phaser.Scene) {}

  /** A burst of tinted particles that fall under gravity. */
  burst(x: number, y: number, tint: number, quantity = 8, speed = 190): void {
    const emitter = this.scene.add.particles(x, y, TEX.particle, {
      speed: { min: speed * 0.3, max: speed },
      angle: { min: 200, max: 340 },
      lifespan: 450,
      gravityY: 520,
      scale: { start: 0.95, end: 0 },
      alpha: { start: 1, end: 0 },
      tint,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(quantity);
    this.scene.time.delayedCall(800, () => emitter.destroy());
  }

  /** Glowing radial sparks in every direction (pickups, checkpoints). */
  sparkle(x: number, y: number, tint: number, quantity = 12): void {
    const emitter = this.scene.add.particles(x, y, QTEX.spark, {
      speed: { min: 40, max: 170 },
      angle: { min: 0, max: 360 },
      lifespan: 600,
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      tint,
      blendMode: 'ADD',
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(quantity);
    this.scene.time.delayedCall(900, () => emitter.destroy());
  }

  /** Small grey puffs kicked up by feet and landings. */
  dust(x: number, y: number, tint = 0xe8e2d0, quantity = 4): void {
    const emitter = this.scene.add.particles(x, y, TEX.particle, {
      speedX: { min: -70, max: 70 },
      speedY: { min: -60, max: -10 },
      lifespan: 320,
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.7, end: 0 },
      tint,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(quantity);
    this.scene.time.delayedCall(500, () => emitter.destroy());
  }

  /** An expanding ring: double jump, checkpoint, goal. */
  ring(x: number, y: number, color: number, radius = 34): void {
    const ring = this.scene.add.circle(x, y, 6, color, 0).setStrokeStyle(3, color, 0.9);
    ring.setDepth(DEPTH.effects);
    this.scene.tweens.add({
      targets: ring,
      radius,
      alpha: 0,
      duration: 380,
      ease: 'Cubic.easeOut',
      onUpdate: () => ring.setStrokeStyle(3, color, ring.alpha),
      onComplete: () => ring.destroy(),
    });
  }

  /** Floating text, e.g. "+50". */
  popText(x: number, y: number, text: string, color = '#ffffff'): void {
    const label = this.scene.add
      .text(x, y, text, {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        fontStyle: 'bold',
        color,
        stroke: '#0b1220',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.effects + 1);
    this.scene.tweens.add({
      targets: label,
      y: y - 34,
      alpha: 0,
      duration: 700,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  /** Freeze physics for a few ms to give impacts weight. */
  hitStop(ms = 55): void {
    if (this.hitStopping) return;
    const scene = this.scene;
    if (!('physics' in scene)) return;
    this.hitStopping = true;
    scene.physics.world.pause();
    scene.time.delayedCall(ms, () => {
      scene.physics.world.resume();
      this.hitStopping = false;
    });
  }

  /** Red screen-edge flash when hurt. */
  hurtFlash(): void {
    const cam = this.scene.cameras.main;
    cam.flash(160, 255, 60, 80, false);
    cam.shake(150, 0.007);
  }

  /** A short zoom "punch" that settles back. */
  zoomPunch(amount = 0.04, ms = 140): void {
    const cam = this.scene.cameras.main;
    this.scene.tweens.add({
      targets: cam,
      zoom: 1 + amount,
      duration: ms,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }

  /** Weather/ambience for a theme: snow, drifting embers or fireflies. */
  ambient(theme: Theme): void {
    if (!theme.ambient) return;
    const common = { scrollFactor: 0 } as const;
    if (theme.ambient === 'snow') {
      const e = this.scene.add.particles(0, 0, QTEX.flake, {
        x: { min: 0, max: GAME.WIDTH },
        y: -10,
        lifespan: 6500,
        speedY: { min: 40, max: 90 },
        speedX: { min: -35, max: 5 },
        scale: { min: 0.8, max: 1.8 },
        alpha: { min: 0.5, max: 0.95 },
        frequency: 55,
      });
      e.setScrollFactor(common.scrollFactor).setDepth(DEPTH.effects - 5);
    } else if (theme.ambient === 'embers') {
      const e = this.scene.add.particles(0, 0, QTEX.spark, {
        x: { min: 0, max: GAME.WIDTH },
        y: GAME.HEIGHT + 10,
        lifespan: 4200,
        speedY: { min: -110, max: -40 },
        speedX: { min: -25, max: 25 },
        scale: { start: 0.45, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xffd25e, 0xff7a2e, 0xff3d00],
        blendMode: 'ADD',
        frequency: 90,
      });
      e.setScrollFactor(common.scrollFactor).setDepth(DEPTH.effects - 5);
    } else {
      const e = this.scene.add.particles(0, 0, QTEX.spark, {
        x: { min: 0, max: GAME.WIDTH },
        y: { min: 120, max: GAME.HEIGHT - 120 },
        lifespan: 3500,
        speed: { min: 6, max: 22 },
        angle: { min: 0, max: 360 },
        scale: { start: 0, end: 0.5, ease: 'Sine.easeInOut' },
        alpha: { start: 0.9, end: 0 },
        tint: 0xfff2a8,
        blendMode: 'ADD',
        frequency: 220,
      });
      e.setScrollFactor(common.scrollFactor).setDepth(DEPTH.effects - 5);
    }
  }

  /** Dim the screen edges slightly; keeps focus on the hero. */
  addVignette(): void {
    if (this.vignette) return;
    const g = this.scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.hud - 5);
    // Four soft gradient strips along the screen edges.
    const edge = 130;
    const alpha = 0.32;
    g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, alpha, 0, alpha, 0);
    g.fillRect(0, 0, edge, GAME.HEIGHT);
    g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, alpha, 0, alpha);
    g.fillRect(GAME.WIDTH - edge, 0, edge, GAME.HEIGHT);
    g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0, alpha, alpha);
    g.fillRect(0, GAME.HEIGHT - 90, GAME.WIDTH, 90);
    this.vignette = g;
  }
}
