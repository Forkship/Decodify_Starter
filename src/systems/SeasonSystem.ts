import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { SEASON_ICON, SEASON_LABEL, SEASON_TUNING } from '@/config/seasons';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { screenView } from '@/core/viewport';
import type { ActivePowerUp, Season } from '@/types';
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
  speedMul = 1;
  slippery = false;
  windForce = 0;
  water = 1;
  freeze = 0;

  private coffeeUntil = 0;
  private immuneUntil = 0;
  private failed = false;
  private gust: GustState = 'idle';
  private gustDir = 1;
  private gustAt = 0;
  private gustEndsAt = 0;
  private nextMeterAt = 0;
  private nextParticleAt = 0;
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
    if (this.season === season) return;
    this.season = season;
    this.applySeason(season);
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
    if (this.season === 'summer') return 'water';
    if (this.season === 'winter') return 'freeze';
    return 'none';
  }

  get meterValue(): number {
    if (this.season === 'summer') return this.water;
    if (this.season === 'winter') return this.freeze;
    return 0;
  }

  get meterLabel(): string {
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

    this.drawOverlay(season);
  }

  /** Rebuild the camera-space tint after a viewport resize. */
  relayout(): void {
    this.drawOverlay(this.season);
  }

  private drawOverlay(season: Season): void {
    this.overlay?.destroy();
    const view = screenView(this.scene);
    const tuning =
      season === 'summer'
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
    const base = SEASON_TUNING.speedMul[this.season];
    let speed = base;
    if (time < this.coffeeUntil) speed *= SEASON_TUNING.winter.coffeeSpeedMul;
    // Pepper is a clean 2x cap, even if coffee is also active.
    if (this.immune) speed = base * 2;
    this.speedMul = speed;
  }

  private updateMeters(time: number, delta: number): void {
    if (this.immune) return;
    const dt = Math.min(delta, 50) / 1000;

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
    if (this.season !== 'autumn' || this.immune) {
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
    if (time < this.nextParticleAt) return;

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

  private emitSeason(): void {
    bus.emit('season:changed', {
      season: this.season,
      label: `${SEASON_ICON[this.season]} ${SEASON_LABEL[this.season]}`,
    });
    this.pushMeter();
  }

  private pushMeter(): void {
    bus.emit('season:meter', {
      season: this.season,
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
