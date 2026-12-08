import type { Theme, ThemeName } from '@/types';
import { QTEX } from '@/core/questTextures';
import { TEX } from '@/core/textures';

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
    tileTop: TEX.tileGrass,
    tileDirt: TEX.tileDirt,
    pit: 0x3a8fd0,
    mood: 'meadow',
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
    tileTop: QTEX.tileDuskTop,
    tileDirt: QTEX.tileDuskDirt,
    stars: true,
    ambient: 'fireflies',
    pit: 0x1b1233,
    mood: 'dusk',
  },
  frost: {
    sky: 0x10213f,
    hillFar: 0xa5cde6,
    hillNear: 0xc9e4f5,
    cloud: 0xdcecff,
    accent: 0xbfe6ff,
    tileTop: QTEX.tileSnow,
    tileDirt: QTEX.tileIce,
    stars: true,
    ambient: 'snow',
    pit: 0x2f6a9c,
    mood: 'frost',
  },
  ember: {
    sky: 0x1a0b14,
    hillFar: 0x3a1620,
    hillNear: 0x52202a,
    cloud: 0x7a2a2a,
    accent: 0xff7a2e,
    tileTop: QTEX.tileEmberTop,
    tileDirt: QTEX.tileEmberRock,
    stars: true,
    ambient: 'embers',
    pit: 0xff7a2e,
    pitGlow: true,
    mood: 'ember',
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
