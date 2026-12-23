import { WORLD1_BACKDROPS } from '@/config/backdrops';
import type { Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "spring"`.
 *
 * Colours are plain numbers so you can pass them straight to Phaser. Each
 * theme also drives the sun, cloud layer and ambient weather (visual only).
 * Add a theme here and it is instantly usable in any level JSON.
 */
export const THEMES: Record<ThemeName, Theme> = {
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
    sun: { visible: true, color: 0xffffff, radius: 80, glow: 0.3 },
    cloudAlpha: 0.75,
    cloudSpacing: 260,
    weather: { kind: 'none', color: 0xffffff },
  },
  cave: {
    sky: 0x191a2b,
    hillFar: 0x2b2d46,
    hillNear: 0x3a3d5c,
    cloud: 0x4b4e73,
    accent: 0x8f7bd8,
    sun: { visible: false, color: 0xdce8ff, radius: 60, glow: 0 },
    cloudAlpha: 0.35,
    cloudSpacing: 300,
    weather: { kind: 'none', color: 0xffffff },
  },
  dusk: {
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
    sun: { visible: true, color: 0xffc98a, radius: 64, glow: 0.25 },
    cloudAlpha: 0.6,
    cloudSpacing: 260,
    weather: { kind: 'none', color: 0xffffff },
  },

  /* ------------------------------------------------------------ seasons */

  // Bright, sunny, lush and vibrant.
  spring: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
    sun: { visible: true, color: 0xfff1b8, radius: 84, glow: 0.4 },
    cloudAlpha: 0.85,
    cloudSpacing: 240,
    weather: { kind: 'none', color: 0xffffff },
    backdrop: WORLD1_BACKDROPS.spring,
  },
  // Hot haze, fierce sun, dusty warm wind.
  summer: {
    sky: 0xf0b45e,
    hillFar: 0xd9a45c,
    hillNear: 0xc0843f,
    cloud: 0xf8e4c0,
    accent: 0xd2782e,
    sun: { visible: true, color: 0xfff0a0, radius: 100, glow: 0.55 },
    cloudAlpha: 0.35,
    cloudSpacing: 330,
    weather: { kind: 'dust', color: 0xd9b38c },
    backdrop: WORLD1_BACKDROPS.summer,
  },
  // Dull, dark storm clouds and heavy rain.
  rainy: {
    sky: 0x3a4654,
    hillFar: 0x4b586a,
    hillNear: 0x394653,
    cloud: 0x6b7888,
    accent: 0x7f93ab,
    sun: { visible: false, color: 0xdce8ff, radius: 60, glow: 0 },
    cloudAlpha: 0.95,
    cloudSpacing: 150,
    weather: { kind: 'rain', color: 0xaacdff },
    backdrop: WORLD1_BACKDROPS.rainy,
  },
  // Dry air, dead red leaves, hard wind.
  autumn: {
    sky: 0xba8350,
    hillFar: 0xa47344,
    hillNear: 0x825631,
    cloud: 0xe6d0ac,
    accent: 0xc06428,
    sun: { visible: true, color: 0xffd9a0, radius: 62, glow: 0.2 },
    cloudAlpha: 0.5,
    cloudSpacing: 210,
    weather: { kind: 'leaves', color: 0xc0392b },
    backdrop: WORLD1_BACKDROPS.autumn,
  },
  // Snowy, cold and pale.
  winter: {
    sky: 0xa9c6dc,
    hillFar: 0xdbe8f2,
    hillNear: 0xbcd2e4,
    cloud: 0xf2f7fc,
    accent: 0x7fa8c9,
    sun: { visible: true, color: 0xeef6ff, radius: 50, glow: 0.16 },
    cloudAlpha: 0.72,
    cloudSpacing: 230,
    weather: { kind: 'snow', color: 0xffffff },
    backdrop: WORLD1_BACKDROPS.winter,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
