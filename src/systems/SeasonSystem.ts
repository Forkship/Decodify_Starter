import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { SEASON_ICON, SEASON_LABEL, SEASON_TUNING } from '@/config/seasons';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { screenView } from '@/core/viewport';
import type { ActivePowerUp, Season, WeatherState } from '@/types';
import type { GameScene } from '@/scenes/GameScene';

type MeterKind = 'none' | 'water' | 'freeze';
type GustState = 'idle' | 'warning' | 'gust';

/**
 * Owns the broken weather.
 *
 * GameScene creates one per level from `level.season` and calls `update()` every
 * frame. The boss can call `set()` to flip the weather live. All numbers are in
 * `config/seasons.ts`.
 */
export class SeasonSystem {
  season: Season;
  /** True while the boss's all-seasons finale is running. */
  mixed = false;
  speedMul = 1;
  slippery = false;
  windForce = 0;
  water = 1;
  freeze = 0;

  private mixedParticleIndex = 0;
  private coffeeUntil = 0;
  private immuneUntil = 0;
  private failed = false;
  private gust: GustState = 'idle';
  private gustDir = 1;
  private gustAt = 0;
  private gustEndsAt = 0;
  private nextMeterAt = 0;
  private nextParticleAt = 0;
  private calm = false;
  private overlay?: Phaser.GameObjects.Rectangle;

  constructor(
    private scene: GameScene,
    season: Season = 'spring',
  ) {
    this.season = season;
    this.applySeason(season);
    this.emitSeason();
  }

  /** Live weather flip (used by the boss). */
  set(season: Season): void {
    if (!this.mixed && this.season === season) return;
    this.mixed = false;
    this.season = season;
    this.applySeason(season);
    this.emitSeason();
  }

  /** Boss finale: all five seasons' weather and hazards at once. */
  setMixed(): void {
    if (this.mixed) return;
    this.mixed = true;
    this.applyMixed();
    this.emitSeason();
  }

  reset(): void {
    this.water = 1;
    this.freeze = 0;
    this.failed = false;
    this.gust = 'idle';
    this.gustAt = 0;
    this.gustEndsAt = 0;
    this.gustDir = 1;
  }

  drinkBottle(): void {
    this.water = Math.min(1, this.water + SEASON_TUNING.summer.bottleRestore);
    this.pushMeter();
  }

  drinkCoffee(time: number): void {
    this.freeze = 0;
    this.coffeeUntil = time + SEASON_TUNING.winter.coffeeBurstMs;
    this.pushMeter();
  }

  /** Pepper immunity also makes the hero twice as fast. */
  setImmune(until: number): void {
    this.immuneUntil = until;
  }

  get immune(): boolean {
    return this.scene.time.now < this.immuneUntil;
  }

  /** True once per meter failure. GameScene turns this into a lost life. */
  consumeFailure(): boolean {
    if (!this.failed) return false;
    this.failed = false;
    return true;
  }

  get meterKind(): MeterKind {
    if (this.mixed) return 'none';
    if (this.season === 'summer') return 'water';
    if (this.season === 'winter') return 'freeze';
    return 'none';
  }

  get meterValue(): number {
    if (this.mixed) return 0;
    if (this.season === 'summer') return this.water;
    if (this.season === 'winter') return this.freeze;
    return 0;
  }

  get meterLabel(): string {
    if (this.mixed) return '';
    if (this.season === 'summer') return 'WATER';
    if (this.season === 'winter') return this.immune ? 'WARM' : 'FREEZE';
    return '';
  }

  update(time: number, delta: number): void {
    this.updateSpeed(time);
    this.updateGusts(time);
    this.updateMeters(time, delta);
    this.updateParticles(time);

    if (time >= this.nextMeterAt) {
      this.nextMeterAt = time + 100;
      this.pushMeter();
    }
  }

  /* ------------------------------------------------------------ internals */

  private applySeason(season: Season): void {
    this.speedMul = SEASON_TUNING.speedMul[season];
    this.slippery = season === 'rainy';
    this.windForce = 0;
    this.gust = 'idle';
    this.coffeeUntil = 0;

    if (season === 'summer') {
      this.water = Math.max(this.water, 0.6);
    } else if (season === 'winter') {
      this.freeze = Math.min(this.freeze, 0.4);
    } else if (season === 'autumn') {
      this.gustAt = this.scene.time.now + 1500;
    }

    this.drawOverlay();
  }

  private applyMixed(): void {
    this.speedMul = SEASON_TUNING.mixed.speedMul;
    this.slippery = true;
    this.windForce = 0;
    this.gust = 'idle';
    this.gustAt = this.scene.time.now + 500;
    this.coffeeUntil = 0;
    // Keep both meters in a visible range for the finale without risking a fail.
    this.water = Math.max(this.water, 0.6);
    this.freeze = Math.min(this.freeze, 0.4);
    this.mixedParticleIndex = 0;
    this.drawOverlay();
  }

  /**
   * Stop the seasonal tint and particle emission (the boss's defeat clears the
   * corrupted weather). Physics modifiers and meter state are left untouched.
   */
  clearWeather(): void {
    this.calm = true;
    this.failed = false;
    this.gust = 'idle';
    this.windForce = 0;
    this.overlay?.destroy();
    this.overlay = undefined;
  }

  /** Rebuild the camera-space tint after a viewport resize. */
  relayout(): void {
    this.drawOverlay();
  }

  private drawOverlay(): void {
    this.overlay?.destroy();
    this.overlay = undefined;
    if (this.calm) return;
    const view = screenView(this.scene);
    const season = this.season;
    const tuning = this.mixed
      ? SEASON_TUNING.mixed
      : season === 'summer'
        ? SEASON_TUNING.summer
        : season === 'winter'
          ? SEASON_TUNING.winter
          : season === 'rainy'
            ? SEASON_TUNING.rainy
            : season === 'autumn'
              ? SEASON_TUNING.autumn
              : SEASON_TUNING.spring;

    this.overlay = this.scene.add
      .rectangle(view.x, view.y, view.width, view.height, tuning.tint, tuning.tintAlpha)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.effects - 2);
  }

  private updateSpeed(time: number): void {
    const base = this.mixed ? SEASON_TUNING.mixed.speedMul : SEASON_TUNING.speedMul[this.season];
    let speed = base;
    if (time < this.coffeeUntil) speed *= SEASON_TUNING.winter.coffeeSpeedMul;
    // Pepper is a clean 2x cap, even if coffee is also active.
    if (this.immune) speed = base * 2;
    this.speedMul = speed;
  }

  private updateMeters(time: number, delta: number): void {
    if (this.calm || this.immune) return;
    const dt = Math.min(delta, 50) / 1000;

    if (this.mixed) {
      // The boss is already defeated while this plays: drain both meters for
      // the full-weather feel, but never take a life during the death tween.
      this.water = Math.max(0, this.water - SEASON_TUNING.summer.drainPerSec * dt);
      this.freeze = Math.min(1, this.freeze + SEASON_TUNING.winter.freezePerSec * dt);
      return;
    }

    if (this.season === 'summer') {
      this.water = Math.max(0, this.water - SEASON_TUNING.summer.drainPerSec * dt);
      if (this.water <= 0) {
        this.failed = true;
        this.water = SEASON_TUNING.summer.loseReset;
      }
    } else if (this.season === 'winter') {
      if (time < this.coffeeUntil) {
        this.freeze = 0;
        return;
      }
      this.freeze = Math.min(1, this.freeze + SEASON_TUNING.winter.freezePerSec * dt);
      if (this.freeze >= 1) {
        this.failed = true;
        this.freeze = SEASON_TUNING.winter.loseReset;
      }
    }
  }

  private updateGusts(time: number): void {
    if (this.calm || (!this.mixed && this.season !== 'autumn') || this.immune) {
      this.windForce = 0;
      return;
    }

    if (this.gust === 'idle' && time >= this.gustAt) {
      this.gust = 'warning';
      this.gustDir = Math.random() < 0.5 ? -1 : 1;
      this.gustEndsAt = time + SEASON_TUNING.autumn.warningMs;
      this.scene.flashWind(this.gustDir);
    } else if (this.gust === 'warning' && time >= this.gustEndsAt) {
      this.gust = 'gust';
      this.gustEndsAt = time + SEASON_TUNING.autumn.gustMs;
      this.windForce = this.gustDir * SEASON_TUNING.autumn.gustForce;
      bus.emit('toast', { text: this.gustDir > 0 ? 'WIND →' : '← WIND' });
    } else if (this.gust === 'gust' && time >= this.gustEndsAt) {
      this.gust = 'idle';
      this.windForce = 0;
      const span = SEASON_TUNING.autumn.gustMaxMs - SEASON_TUNING.autumn.gustMinMs;
      this.gustAt = time + SEASON_TUNING.autumn.gustMinMs + Math.random() * span;
    }
  }

  private updateParticles(time: number): void {
    if (this.calm || time < this.nextParticleAt) return;

    if (this.mixed) {
      this.nextParticleAt = time + SEASON_TUNING.mixed.particleMs;
      this.emitMixedParticle();
      return;
    }

    const season = this.season;
    if (season === 'rainy') {
      this.nextParticleAt = time + 70;
      this.drop(0x9fd8ff, 0.75, 380, 10, 0x9fd8ff);
    } else if (season === 'winter') {
      this.nextParticleAt = time + 130;
      this.drop(0xffffff, 0.9, 70, 16, 0xffffff);
    } else if (season === 'autumn') {
      this.nextParticleAt = time + 150;
      this.drop(0xffb347, 0.85, 90, 14, 0xffb347);
    } else if (season === 'summer') {
      this.nextParticleAt = time + 190;
      this.drop(0xffd166, 0.35, -40, 10, 0xffd166);
    } else if (season === 'spring') {
      this.nextParticleAt = time + 230;
      this.drop(0xffb7d5, 0.8, 65, 11, 0xffb7d5);
    }
  }

  /** Cycle every season's signature particle: rain, snow, leaves, motes, petals. */
  private emitMixedParticle(): void {
    switch (this.mixedParticleIndex++ % 5) {
      case 0:
        this.drop(0x9fd8ff, 0.75, 380, 10, 0x9fd8ff);
        break;
      case 1:
        this.drop(0xffffff, 0.9, 70, 16, 0xffffff);
        break;
      case 2:
        this.drop(0xffb347, 0.85, 90, 14, 0xffb347);
        break;
      case 3:
        this.drop(0xffd166, 0.35, -40, 10, 0xffd166);
        break;
      default:
        this.drop(0xffb7d5, 0.8, 65, 11, 0xffb7d5);
        break;
    }
  }

  private drop(tint: number, alpha: number, speedY: number, size: number, color: number): void {
    const view = screenView(this.scene);
    const x = Phaser.Math.Between(view.x, view.x + view.width);
    const y = speedY < 0 ? view.y + view.height - 8 : view.y - 10;
    const particle = this.scene.add
      .image(x, y, TEX.particle)
      .setScrollFactor(0)
      .setTint(color)
      .setAlpha(alpha)
      .setScale(size / 8)
      .setDepth(DEPTH.effects - 1);

    this.scene.tweens.add({
      targets: particle,
      y: y + (speedY < 0 ? -90 : speedY * 1.6),
      x: x + (this.windForce !== 0 ? this.gustDir * 42 : Phaser.Math.Between(-12, 12)),
      alpha: 0,
      duration: speedY < 0 ? 900 : 1300,
      onComplete: () => particle.destroy(),
    });
  }

  /** The weather shown in events/HUD; `mixed` overlays the last real season. */
  private get displayWeather(): WeatherState {
    return this.mixed ? 'mixed' : this.season;
  }

  private emitSeason(): void {
    const weather = this.displayWeather;
    bus.emit('season:changed', {
      season: weather,
      label: `${SEASON_ICON[weather]} ${SEASON_LABEL[weather]}`,
    });
    this.pushMeter();
  }

  private pushMeter(): void {
    bus.emit('season:meter', {
      season: this.displayWeather,
      kind: this.meterKind,
      label: this.meterLabel,
      value: this.meterValue,
      speedMul: this.speedMul,
    });
  }

  /** Used by the HUD to show active powerups; kept here so GameScene stays flat. */
  describePowerUps(active: Map<string, number>, now: number): ActivePowerUp[] {
    const out: ActivePowerUp[] = [];
    for (const [kind, until] of active) {
      if (until > now) {
        out.push({ kind: kind as ActivePowerUp['kind'], remainingMs: until - now });
      }
    }
    return out;
  }
}
