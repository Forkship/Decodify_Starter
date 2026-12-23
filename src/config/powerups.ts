import type { PowerUpKind } from '@/types';

export const POWERUP_TUNING = {
  pepper: {
    durationMs: 8000,
    speedMul: 2,
  },
  doublejump: {
    durationMs: 15000,
    airJumps: 1,
  },
  shield: {
    /** Shield lasts until it absorbs one hit. */
    charges: 1,
  },
  magnet: {
    durationMs: 10000,
    radius: 140,
    pullSpeed: 420,
  },
  health: {
    lives: 1,
  },
  /** Every N coins grants one extra life outside hardcore. */
  extraLifeCoins: 25,
} as const;

export const POWERUP_LABEL: Record<PowerUpKind, string> = {
  pepper: 'HOTFIX',
  doublejump: 'DOUBLE JUMP',
  shield: 'SHIELD',
  magnet: 'MAGNET',
  health: 'HEALTH',
};

export const POWERUP_ICON: Record<PowerUpKind, string> = {
  pepper: 'P',
  doublejump: '2',
  shield: 'S',
  magnet: 'M',
  health: '+',
};

export const POWERUP_COLOR: Record<PowerUpKind, number> = {
  pepper: 0xff5a4e,
  doublejump: 0x7ef2d0,
  shield: 0x5aa9f2,
  magnet: 0xffd166,
  health: 0xff8ba5,
};
