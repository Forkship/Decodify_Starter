import type { Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "void"`.
 *
 * Every colour is a plain number so you can pass it straight to Phaser or to
 * the canvas art pipeline. Add a theme here and it is instantly usable in any
 * level JSON.
 *
 * NEXUS sectors:
 *   menu      title + level select
 *   meadow    sector 01 — COLD BOOT      (cyan docks)
 *   uplink    sector 02 — TRACE ROUTE    (green relay)
 *   void      sector 03 — LATENT SPACE   (violet latent geometry)
 *   firewall  sector 04 — FIREWALL       (ember security)
 *   kernel    sector 05 — THE KERNEL     (magenta core)
 */
export const THEMES: Record<ThemeName, Theme> = {
  menu: {
    sky: 0x04060d,
    skyBottom: 0x0b1a2c,
    hillFar: 0x0d2033,
    hillNear: 0x071321,
    cloud: 0x13314a,
    accent: 0x3df5d8,
    neon: 0xff2f7d,
    grid: 0x123a4c,
    fog: 0x07131f,
  },
  meadow: {
    sky: 0x071322,
    skyBottom: 0x0d2b40,
    hillFar: 0x12324a,
    hillNear: 0x0a1d2f,
    cloud: 0x1b4b63,
    accent: 0x3df5d8,
    neon: 0xff2f7d,
    grid: 0x154a60,
    fog: 0x0a2333,
  },
  uplink: {
    sky: 0x051411,
    skyBottom: 0x0b2b25,
    hillFar: 0x0f3b33,
    hillNear: 0x08211d,
    cloud: 0x1b5c50,
    accent: 0x6ef7c0,
    neon: 0xffc24a,
    grid: 0x14554a,
    fog: 0x082622,
  },
  void: {
    sky: 0x060510,
    skyBottom: 0x1a1030,
    hillFar: 0x241548,
    hillNear: 0x120b26,
    cloud: 0x35205e,
    accent: 0x9a6cff,
    neon: 0x3df5d8,
    grid: 0x2a1a52,
    fog: 0x0d0820,
  },
  firewall: {
    sky: 0x140708,
    skyBottom: 0x30100d,
    hillFar: 0x3c1712,
    hillNear: 0x220c0a,
    cloud: 0x5a1f16,
    accent: 0xff8a3d,
    neon: 0xff2f7d,
    grid: 0x4a1a14,
    fog: 0x1c0a08,
  },
  kernel: {
    sky: 0x0b0309,
    skyBottom: 0x240a1c,
    hillFar: 0x360d28,
    hillNear: 0x1c0716,
    cloud: 0x54103a,
    accent: 0xff2f7d,
    neon: 0x3df5d8,
    grid: 0x3a0f2a,
    fog: 0x140510,
  },
  dusk: {
    sky: 0x1a1226,
    skyBottom: 0x3a2038,
    hillFar: 0x4a2a44,
    hillNear: 0x2a1830,
    cloud: 0x6a3a52,
    accent: 0xffc24a,
    neon: 0xff2f7d,
    grid: 0x3a2440,
    fog: 0x1e1226,
  },
  cave: {
    sky: 0x061014,
    skyBottom: 0x0d2028,
    hillFar: 0x133039,
    hillNear: 0x091c23,
    cloud: 0x1a4650,
    accent: 0x7ef2d0,
    neon: 0x9a6cff,
    grid: 0x14404a,
    fog: 0x07161c,
  },
};

/** Look a theme up, falling back to the sector-01 look for unknown names. */
export function resolveTheme(name: ThemeName | string | undefined): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
