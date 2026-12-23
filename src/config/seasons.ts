import type { Season, WeatherState } from '@/types';

/**
 * Every seasonal number lives here so the game can be re-tuned in one place.
 * Values are deliberately gentle: the hazard should be felt, never instantly
 * run-ending.
 */
export const SEASON_TUNING = {
  /** Baseline movement multiplier for each season. */
  speedMul: {
    spring: 1,
    summer: 0.92,
    rainy: 0.96,
    autumn: 1,
    winter: 0.88,
  } satisfies Record<Season, number>,

  summer: {
    /** Water lost per second while the season is active (1 = full). */
    drainPerSec: 0.045,
    /** A bottle restores this much water. */
    bottleRestore: 0.5,
    /** Meter value after a heat-out (one life is lost, then play continues). */
    loseReset: 0.5,
    /** Warm camera tint. */
    tint: 0xff9a3c,
    tintAlpha: 0.07,
  },

  winter: {
    /** Freeze gained per second. */
    freezePerSec: 0.05,
    /** Coffee-warmed speed burst. */
    coffeeSpeedMul: 1.35,
    coffeeBurstMs: 6000,
    /** Meter value after freezing out. */
    loseReset: 0.25,
    tint: 0x9fd8ff,
    tintAlpha: 0.09,
  },

  rainy: {
    /** Slippery ground: slower acceleration, much slower braking. */
    groundAccel: 900,
    groundDecel: 250,
    tint: 0x203a6b,
    tintAlpha: 0.12,
  },

  autumn: {
    gustMinMs: 4000,
    gustMaxMs: 6000,
    warningMs: 600,
    gustMs: 1500,
    /** Horizontal velocity push applied during a gust, px/s. */
    gustForce: 220,
    tint: 0xd98c32,
    tintAlpha: 0.06,
  },

  spring: {
    tint: 0x7ef2d0,
    tintAlpha: 0.03,
  },

  /** The Error's finale: every seasonal hazard at once. */
  mixed: {
    /** Product of the summer, rainy and winter movement multipliers. */
    speedMul: 0.92 * 0.96 * 0.88,
    tint: 0x9b7bff,
    tintAlpha: 0.07,
    /** Interval (ms) between particles while cycling all five weather styles. */
    particleMs: 24,
  },
} as const;

export const SEASON_LABEL: Record<WeatherState, string> = {
  spring: 'SPRING',
  summer: 'SUMMER',
  rainy: 'RAINY',
  autumn: 'AUTUMN',
  winter: 'WINTER',
  mixed: 'ALL SEASONS',
};

export const SEASON_ORDER: Season[] = ['spring', 'summer', 'rainy', 'autumn', 'winter'];

export const SEASON_ICON: Record<WeatherState, string> = {
  spring: '✿',
  summer: '☀',
  rainy: '☂',
  autumn: '⌁',
  winter: '❄',
  mixed: '✦',
};
