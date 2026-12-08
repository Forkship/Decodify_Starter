import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import { screenView, type ScreenView } from '@/core/viewport';
import type { Theme } from '@/types';

/**
 * Ambient weather and wind: rain, snow, summer dust and autumn leaves.
 *
 * Everything here is **visual only** — no bodies, no forces, nothing that can
 * change how the player moves or collides. Effects are pinned to the camera
 * (`scrollFactor(0)`) and sit above the world but below the HUD scene.
 *
 * Build one in `GameScene.create()` and call `destroy()` on scene shutdown.
 */
export class Ambience {
  private readonly scene: Phaser.Scene;
  private readonly view: ScreenView;
  private readonly emitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private overlay?: Phaser.GameObjects.Rectangle;
  private lightning?: Phaser.Time.TimerEvent;
  private active = true;

  constructor(scene: Phaser.Scene, theme: Theme) {
    this.scene = scene;
    this.view = screenView(scene);

    switch (theme.weather.kind) {
      case 'rain':
        this.buildRain(theme.weather.color);
        break;
      case 'snow':
        this.buildSnow(theme.weather.color);
        break;
      case 'dust':
        this.buildDust(theme.weather.color);
        break;
      case 'leaves':
        this.buildLeaves(theme.weather.color);
        break;
      case 'none':
        break;
    }
  }

  destroy(): void {
    if (!this.active) return;
    this.active = false;

    this.lightning?.remove(false);
    this.lightning = undefined;

    for (const emitter of this.emitters) emitter.destroy();
    this.emitters.length = 0;

    this.overlay?.destroy();
    this.overlay = undefined;
  }

  /* ------------------------------------------------------------- weather */

  private buildRain(color: number): void {
    // Stormy darkening wash over the whole screen.
    this.overlay = this.scene.add
      .rectangle(this.view.x, this.view.y, this.view.width, this.view.height, 0x0a1826, 0.14)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.effects + 4);

    const emitter = this.scene.add.particles(0, 0, TEX.rain, {
      lifespan: 700,
      speedY: { min: 900, max: 1200 },
      speedX: { min: -190, max: -120 },
      scale: { min: 0.8, max: 1.4 },
      alpha: { start: 0.7, end: 0.25 },
      quantity: 2,
      frequency: 14,
      tint: color,
      emitZone: this.randomZone(this.view.x, this.view.y - 30, this.view.width + 200, 60),
    });
    this.addEmitter(emitter);

    this.scheduleLightning();
  }

  private buildSnow(color: number): void {
    const emitter = this.scene.add.particles(0, 0, TEX.snow, {
      lifespan: 7000,
      speedY: { min: 60, max: 150 },
      speedX: { min: -70, max: -20 },
      scale: { min: 0.5, max: 1.3 },
      alpha: { start: 0.95, end: 0.6 },
      quantity: 1,
      frequency: 22,
      tint: color,
      emitZone: this.randomZone(this.view.x - 100, this.view.y - 20, this.view.width + 200, 80),
    });
    this.addEmitter(emitter);
  }

  private buildDust(color: number): void {
    // A warm haze wash plus fast horizontal dust.
    this.overlay = this.scene.add
      .rectangle(this.view.x, this.view.y, this.view.width, this.view.height, 0xffb066, 0.07)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.effects + 4);

    const emitter = this.scene.add.particles(0, 0, TEX.dust, {
      lifespan: 2400,
      speedX: { min: -460, max: -220 },
      speedY: { min: -40, max: 40 },
      scale: { min: 0.35, max: 0.9 },
      alpha: { start: 0.55, end: 0 },
      quantity: 1,
      frequency: 18,
      tint: color,
      emitZone: this.randomZone(this.view.x, this.view.y, this.view.width + 200, this.view.height),
    });
    this.addEmitter(emitter);
  }

  private buildLeaves(color: number): void {
    this.addLeafEmitter(color, 26);
    this.addLeafEmitter(0xd35400, 34);
  }

  private addLeafEmitter(color: number, frequency: number): void {
    const emitter = this.scene.add.particles(0, 0, TEX.leaf, {
      lifespan: 3200,
      speedX: { min: -520, max: -300 },
      speedY: { min: -90, max: 50 },
      gravityY: 80,
      rotate: { min: 0, max: 360 },
      scale: { min: 0.7, max: 1.3 },
      alpha: { start: 0.95, end: 0 },
      quantity: 1,
      frequency,
      tint: color,
      emitZone: this.randomZone(this.view.x, this.view.y, this.view.width + 200, this.view.height),
    });
    this.addEmitter(emitter);
  }

  /* -------------------------------------------------------------- helpers */

  private addEmitter(emitter: Phaser.GameObjects.Particles.ParticleEmitter): void {
    emitter.setScrollFactor(0).setDepth(DEPTH.effects + 6);
    this.emitters.push(emitter);
  }

  /**
   * A camera-space random spawn zone. Rectangle works at runtime; the cast is
   * only because Phaser's `RandomZoneSource` type is narrower than its shape.
   */
  private randomZone(
    x: number,
    y: number,
    width: number,
    height: number,
  ): Phaser.Types.GameObjects.Particles.ParticleEmitterRandomZoneConfig {
    return {
      type: 'random',
      source: new Phaser.Geom.Rectangle(
        x,
        y,
        width,
        height,
      ) as unknown as Phaser.Types.GameObjects.Particles.RandomZoneSource,
    };
  }

  private scheduleLightning(): void {
    this.lightning = this.scene.time.delayedCall(Phaser.Math.Between(3500, 7000), () => {
      if (!this.active) return;
      this.scene.cameras.main.flash(110, 170, 200, 255);
      this.scheduleLightning();
    });
  }
}
