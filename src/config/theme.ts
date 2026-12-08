import type { Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "cave"`.
 *
 * Colours are plain numbers so you can pass them straight to Phaser.
 * Add a theme here and it is instantly usable in any level JSON.
 */
export const THEMES: Record<ThemeName, Theme> = {
  // TODO(workshop): add your own theme here (challenge 7).
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  cave: {
    sky: 0x191a2b,
    hillFar: 0x2b2d46,
    hillNear: 0x3a3d5c,
    cloud: 0x4b4e73,
    accent: 0x8f7bd8,
  },
  dusk: {
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
  },
  spring: {
    sky: 0x8fd6e8,
    hillFar: 0xa8e0a0,
    hillNear: 0x74c477,
    cloud: 0xf7fff5,
    accent: 0x4fae56,
  },
  summer: {
    sky: 0xf2b35c,
    hillFar: 0xd99a4e,
    hillNear: 0xb3762f,
    cloud: 0xfff2c9,
    accent: 0xffd166,
  },
  rainy: {
    sky: 0x27364f,
    hillFar: 0x334a63,
    hillNear: 0x45627c,
    cloud: 0x8aa4bd,
    accent: 0x7fb2e5,
  },
  autumn: {
    sky: 0xc06a3b,
    hillFar: 0xa8542f,
    hillNear: 0x7d3b22,
    cloud: 0xffd9a0,
    accent: 0xffb347,
  },
  winter: {
    sky: 0xaed4e8,
    hillFar: 0xd7ecf7,
    hillNear: 0xb3d7ea,
    cloud: 0xffffff,
    accent: 0x9fd8ff,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
