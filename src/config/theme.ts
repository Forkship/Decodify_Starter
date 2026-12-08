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
  // Region 1: the Forgotten Forest (level 1-3).
  forest: {
    sky: 0x16301f,
    hillFar: 0x1f4a2c,
    hillNear: 0x2b6137,
    cloud: 0x4f8f5a,
    accent: 0xb6f06a,
    tileTop: 'tile-forest-top',
    tileFill: 'tile-forest',
    kind: 'forest',
  },
  // Region 2: the Crystal Caverns (level 1-4).
  crystal: {
    sky: 0x0d0a1f,
    hillFar: 0x1a1440,
    hillNear: 0x2a1f5e,
    cloud: 0x3d3a8c,
    accent: 0x6ff2ff,
    tileTop: 'tile-cave-top',
    tileFill: 'tile-cave',
    kind: 'cave',
  },
  // Region 3: the Final Ascension (level 1-5).
  sky: {
    sky: 0x7fc8ff,
    hillFar: 0xbfe3ff,
    hillNear: 0xe6f4ff,
    cloud: 0xffffff,
    accent: 0xffd166,
    tileTop: 'tile-sky-top',
    tileFill: 'tile-sky',
    kind: 'sky',
  },
  // Level 1-3: the Enchanted Garden (pastel pink / lavender / green / gold).
  garden: {
    sky: 0xf6c9e6,
    hillFar: 0xd9b4f0,
    hillNear: 0xb99be0,
    cloud: 0xfff3c9,
    accent: 0xffd166,
    tileTop: 'tile-garden-top',
    tileFill: 'tile-garden',
    kind: 'garden',
  },
  // Level 1-4: the Mushroom Kingdom (cyan / blue / violet / teal / orange).
  mushroom: {
    sky: 0x0e1b3d,
    hillFar: 0x17306a,
    hillNear: 0x1f4a8a,
    cloud: 0x2d6fb0,
    accent: 0xff9a4d,
    tileTop: 'tile-mush-top',
    tileFill: 'tile-mush',
    kind: 'mushroom',
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
