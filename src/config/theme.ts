import type { Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "cipher"`.
 *
 * Colours are plain numbers so you can pass them straight to Phaser.
 * Add a theme here and it is instantly usable in any level JSON.
 */
export const THEMES: Record<ThemeName, Theme> = {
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
  cipher: {
    sky: 0x0b1324,
    hillFar: 0x13223b,
    hillNear: 0x1b3254,
    cloud: 0x274770,
    accent: 0x38bdf8,
  },
  crystal: {
    sky: 0x111c3a,
    hillFar: 0x26385f,
    hillNear: 0x36597a,
    cloud: 0x9be8ff,
    accent: 0x67e8d1,
    sparkle: 0xc5f7ff,
  },
  eclipse: {
    sky: 0x191a31,
    hillFar: 0x352746,
    hillNear: 0x58405c,
    cloud: 0xb89b78,
    accent: 0xffc86b,
    sparkle: 0xffe6a8,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
