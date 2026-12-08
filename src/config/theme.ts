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
    style: 'landscape',
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  cave: {
    style: 'landscape',
    sky: 0x191a2b,
    hillFar: 0x2b2d46,
    hillNear: 0x3a3d5c,
    cloud: 0x4b4e73,
    accent: 0x8f7bd8,
  },
  dusk: {
    style: 'landscape',
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
  },
  foundry: {
    style: 'foundry',
    sky: 0x101927,
    hillFar: 0x1b2b3c,
    hillNear: 0x243c4f,
    cloud: 0x607d8b,
    accent: 0x58e6c1,
  },
  snow: {
    style: 'foundry',
    environment: 'snow',
    sky: 0x344f70,
    hillFar: 0x6486a7,
    hillNear: 0x294466,
    cloud: 0xdcefff,
    accent: 0xbfeaff,
  },
  storm: {
    style: 'foundry',
    environment: 'storm',
    sky: 0x142437,
    hillFar: 0x2e445e,
    hillNear: 0x1d3349,
    cloud: 0x91b6da,
    accent: 0x81c7ff,
  },
  embers: {
    style: 'foundry',
    environment: 'embers',
    sky: 0x351c26,
    hillFar: 0x573034,
    hillNear: 0x38212b,
    cloud: 0xff9f58,
    accent: 0xffbd73,
  },
  reactor: {
    style: 'foundry',
    environment: 'reactor',
    sky: 0x19152b,
    hillFar: 0x352749,
    hillNear: 0x221a34,
    cloud: 0xc29af7,
    accent: 0xe2bdff,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && Object.hasOwn(THEMES, name)) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
