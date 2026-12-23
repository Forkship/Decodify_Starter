import type { Season } from '@/types';

export interface BackdropLayerArt {
  /** Phaser texture key, registered in `PreloadScene`. */
  texture: string;
  /** File under `public/`, served from the site root. */
  path: string;
}

export interface BackdropArt {
  /** Clean panorama: sky gradient and landscape, without clouds or sun. */
  texture: string;
  path: string;
  /** Seamless cloud strip tiled across the sky and drifted left-to-right. */
  clouds: BackdropLayerArt;
  /**
   * Painted sun pinned to the screen. `x` / `y` are the sun's centre in the
   * source panorama as fractions of its width / height, so it keeps the
   * artwork's original placement and scale while the panorama scrolls away.
   */
  sun?: BackdropLayerArt & { x: number; y: number };
}

/**
 * World 1 gameplay backdrops, one per season. Derived from the DECODIFY Figma
 * file's "level bg" section (one 6580x922 frame per season, exported as SVG and
 * rasterised at 4096x574):
 *
 *  - `<season>.png` is the panorama with the cloud and sun vectors removed;
 *  - `<season>-clouds.png` is one seamless cloud period (1024x574), cut between
 *    fully transparent cloud columns so it tiles without a visible seam;
 *  - `sun-summer.png` / `sun-autumn.png` are the transparent sun art cropped
 *    from Summer (`38:683`) and Autumn (`39:701`).
 *
 * The sun textures and metadata fractions come from the rendered layers:
 * Summer sun bbox (3195, 7)-(3368, 180) in 4096x574, Autumn (3303, 84)-(3407, 187).
 */
export const WORLD1_BACKDROPS: Record<Season, BackdropArt> = {
  spring: {
    texture: 'bg-world1-spring',
    path: 'backgrounds/world1/spring.png',
    clouds: { texture: 'bg-world1-spring-clouds', path: 'backgrounds/world1/spring-clouds.png' },
  },
  summer: {
    texture: 'bg-world1-summer',
    path: 'backgrounds/world1/summer.png',
    clouds: { texture: 'bg-world1-summer-clouds', path: 'backgrounds/world1/summer-clouds.png' },
    sun: {
      texture: 'bg-world1-summer-sun',
      path: 'backgrounds/world1/sun-summer.png',
      x: 0.801,
      y: 0.163,
    },
  },
  rainy: {
    texture: 'bg-world1-rainy',
    path: 'backgrounds/world1/rainy.png',
    clouds: { texture: 'bg-world1-rainy-clouds', path: 'backgrounds/world1/rainy-clouds.png' },
  },
  autumn: {
    texture: 'bg-world1-autumn',
    path: 'backgrounds/world1/autumn.png',
    clouds: { texture: 'bg-world1-autumn-clouds', path: 'backgrounds/world1/autumn-clouds.png' },
    sun: {
      texture: 'bg-world1-autumn-sun',
      path: 'backgrounds/world1/sun-autumn.png',
      x: 0.819,
      y: 0.236,
    },
  },
  winter: {
    texture: 'bg-world1-winter',
    path: 'backgrounds/world1/winter.png',
    clouds: { texture: 'bg-world1-winter-clouds', path: 'backgrounds/world1/winter-clouds.png' },
  },
};

/**
 * World 2 (`The Error`) cover art for the level-select carousel: the twilight
 * boss arena with the boss silhouette, exported from the Figma cover component
 * (`41:2019`) at 550x280 like the seasonal cards.
 */
export const BOSS_COVER_CARD = {
  texture: 'card-error',
  path: 'cards/the-error.png',
} as const;

/**
 * World 2 (`The Error`) level-select backdrop: the twilight menu art from the
 * Figma "The Error · Twilight backdrop" frame (`56:795`), with the drifting
 * cloud layer tinted to tones sampled from that artwork so it belongs to the
 * twilight palette instead of the spring menu's white clouds.
 */
export const WORLD2_MENU_BACKDROP = {
  texture: 'bg-world2-menu',
  path: 'backgrounds/world2/menu.png',
  cloud: 0xc1848f,
  cloudShade: 0x94637e,
} as const;
