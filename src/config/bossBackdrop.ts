import type { Season } from '@/types';

/** A weather phase the boss can apply during the fight. */
export type BossWeatherPhase = Season | 'mixed';

/** Boss arena phases: the five seasons, the all-seasons finale, and victory. */
export type BossPhase = BossWeatherPhase | 'victory';

/** Every backdrop phase key, in the order the fight first reaches them. */
export const BOSS_PHASES: readonly BossPhase[] = [
  'summer',
  'autumn',
  'winter',
  'spring',
  'rainy',
  'mixed',
  'victory',
];

export interface BossArtLayer {
  /** Phaser texture key, registered in `PreloadScene`. */
  texture: string;
  /** File under `public/`, served from the site root. */
  path: string;
}

export interface BossPhaseArt {
  /** Weather overlay for the phase (veil, shimmer, gusts, rain, frost...). */
  weather: BossArtLayer;
  /** Encounter focal point (corruption backlight or the revealed exit). */
  focal: BossArtLayer;
}

export interface BossBackdropArt {
  /** Source frame size in Figma pixels; gameplay layers scale to cover the view. */
  width: number;
  height: number;
  sky: BossArtLayer;
  ridgelines: BossArtLayer;
  chamber: BossArtLayer;
  phases: Record<BossPhase, BossPhaseArt>;
}

/** Stops of the twilight sky gradient drawn behind the sky detail art. */
export const BOSS_SKY_STOPS: readonly { offset: number; color: string }[] = [
  { offset: 0, color: '#281d46' },
  { offset: 0.32, color: '#49325f' },
  { offset: 0.6, color: '#95647f' },
  { offset: 0.84, color: '#d39383' },
  { offset: 1, color: '#e7ad85' },
];

/**
 * "The Error" boss arena backdrop, derived from the DECODIFY Figma file's Boss
 * section (`40:768`). Every layer is a local 1645x922 PNG under
 * `public/backgrounds/world2/`:
 *
 *  - `twilight-sky.png` (`41:684`): sun, glow and clouds on the twilight gradient;
 *  - `twilight-ridgelines.png` (`41:692`): parallax ridgeline silhouettes;
 *  - `chamber.png` (`41:714`): stone ceiling and floor band, with the side
 *    walls removed (the level's own boundary walls mark the arena) and the
 *    three baked jump platforms erased so the real one-way platforms show;
 *  - `weather-<phase>.png` / `focal-<phase>.png`: one weather overlay and one
 *    encounter focal layer per phase. Spring adds a mint-and-rose veil with
 *    petals; Summer is amber heat/dust plus the corruption backlight; Autumn
 *    adds copper gusts and leaves; Winter adds cold haze, snow and frost; Rainy
 *    adds the storm veil, slanted rain and reflections; Mixed layers all five
 *    seasons at once for the boss's final overload; Victory clears the air and
 *    reveals the carved exit portal in the lower-right.
 */
export const BOSS_BACKDROP: BossBackdropArt = {
  width: 1645,
  height: 922,
  sky: { texture: 'bg-boss-sky', path: 'backgrounds/world2/twilight-sky.png' },
  ridgelines: {
    texture: 'bg-boss-ridgelines',
    path: 'backgrounds/world2/twilight-ridgelines.png',
  },
  chamber: { texture: 'bg-boss-chamber', path: 'backgrounds/world2/chamber.png' },
  phases: {
    spring: {
      weather: {
        texture: 'bg-boss-weather-spring',
        path: 'backgrounds/world2/weather-spring.png',
      },
      focal: { texture: 'bg-boss-focal-spring', path: 'backgrounds/world2/focal-spring.png' },
    },
    summer: {
      weather: {
        texture: 'bg-boss-weather-summer',
        path: 'backgrounds/world2/weather-summer.png',
      },
      focal: { texture: 'bg-boss-focal-summer', path: 'backgrounds/world2/focal-summer.png' },
    },
    autumn: {
      weather: {
        texture: 'bg-boss-weather-autumn',
        path: 'backgrounds/world2/weather-autumn.png',
      },
      focal: { texture: 'bg-boss-focal-autumn', path: 'backgrounds/world2/focal-autumn.png' },
    },
    winter: {
      weather: {
        texture: 'bg-boss-weather-winter',
        path: 'backgrounds/world2/weather-winter.png',
      },
      focal: { texture: 'bg-boss-focal-winter', path: 'backgrounds/world2/focal-winter.png' },
    },
    rainy: {
      weather: {
        texture: 'bg-boss-weather-rainy',
        path: 'backgrounds/world2/weather-rainy.png',
      },
      focal: { texture: 'bg-boss-focal-rainy', path: 'backgrounds/world2/focal-rainy.png' },
    },
    mixed: {
      weather: {
        texture: 'bg-boss-weather-mixed',
        path: 'backgrounds/world2/weather-mixed.png',
      },
      focal: { texture: 'bg-boss-focal-mixed', path: 'backgrounds/world2/focal-mixed.png' },
    },
    victory: {
      weather: {
        texture: 'bg-boss-weather-victory',
        path: 'backgrounds/world2/weather-victory.png',
      },
      focal: {
        texture: 'bg-boss-focal-victory',
        path: 'backgrounds/world2/focal-victory.png',
      },
    },
  },
};

/** Every boss backdrop layer that must be preloaded (and filtered LINEAR). */
export function bossBackdropAssets(): BossArtLayer[] {
  const { sky, ridgelines, chamber, phases } = BOSS_BACKDROP;
  return [
    sky,
    ridgelines,
    chamber,
    ...BOSS_PHASES.flatMap((phase) => [phases[phase].weather, phases[phase].focal]),
  ];
}

/**
 * Map a level's starting season onto the boss backdrop phase. Each season has
 * its own painted weather/focal pair; `mixed` and `victory` are set separately
 * by the fight and its finale.
 */
export function bossPhaseForSeason(season?: Season): BossWeatherPhase {
  return season ?? 'summer';
}
