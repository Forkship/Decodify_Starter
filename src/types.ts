/**
 * Shared, framework-free types.
 *
 * Everything here is data only. Nothing in this file imports Phaser, which is
 * why the level validator and the unit tests can use it in plain Node.
 */

/** The kinds of tile the level loader understands. */
export type TileKind = 'solid' | 'oneway' | 'spike' | 'spring';

/** The five broken seasons the hero repairs, one world at a time. */
export type Season = 'spring' | 'summer' | 'rainy' | 'autumn' | 'winter';

export type PowerUpKind = 'pepper' | 'doublejump' | 'shield' | 'magnet' | 'health';

export interface ActivePowerUp {
  kind: PowerUpKind;
  remainingMs: number;
}

/** A point in **tile** units (fractional values are allowed). */
export interface TilePoint {
  x: number;
  y: number;
}

/**
 * One thing to place in a level. `type` is looked up in the entity registry,
 * so participants add new object types without touching the loader.
 */
export interface SpawnSpec {
  type: string;
  x: number;
  y: number;
  [key: string]: unknown;
}

/**
 * A level is plain JSON: a rectangular ASCII map plus a list of objects.
 * See docs/LEVEL_FORMAT.md for a guided tour.
 */
export interface LevelDef {
  id: string;
  world: number;
  name: string;
  /** Visual theme. Defaults to `meadow`. */
  theme?: ThemeName;
  /** Seasonal hazard. Defaults to `spring` (no hazard). */
  season?: Season;
  /** Hidden hint (still shown in normal mode, hidden in hardcore). */
  loreHint?: string;
  /** Optional override; defaults to GAME.TILE_SIZE (32). */
  tileSize?: number;
  /** Where the player appears, in tile units. */
  playerStart: TilePoint;
  /** Maps single characters in `map` to a tile kind. Unlisted chars are empty. */
  legend: Record<string, TileKind>;
  /** Equal-length rows of characters. */
  map: string[];
  /** Enemies, coins, NPCs, the goal, platforms… */
  objects?: SpawnSpec[];
  /** Short line shown when the level starts. */
  hint?: string;
}

export type ThemeName =
  | 'meadow'
  | 'cave'
  | 'dusk'
  | 'spring'
  | 'summer'
  | 'rainy'
  | 'autumn'
  | 'winter';

/** Ambient weather. Purely visual — never touches gameplay physics. */
export type WeatherKind = 'none' | 'rain' | 'snow' | 'dust' | 'leaves';

export interface WeatherSpec {
  kind: WeatherKind;
  /** Particle tint. */
  color: number;
}

export interface SunSpec {
  visible: boolean;
  color: number;
  radius: number;
  /** 0..1 glow strength. */
  glow: number;
}

/** Theme colours + which tile textures to draw. */
export interface Theme {
  sky: number;
  hillFar: number;
  hillNear: number;
  cloud: number;
  accent: number;
  sun: SunSpec;
  /** Opacity of the cloud layer. */
  cloudAlpha: number;
  /** Horizontal spacing between cloud clusters; lower = denser sky. */
  cloudSpacing: number;
  weather: WeatherSpec;
}

/** Payloads for the global event bus. Add your own events here. */
export interface GameEvents {
  'coins:changed': { coins: number };
  'lives:changed': { lives: number };
  'score:changed': { score: number };
  'level:started': {
    levelId: string;
    name: string;
    hint?: string;
    lives: number;
    coins: number;
    score: number;
  };
  'level:complete': { levelId: string; coins: number; score: number; lives: number };
  'game:over': { levelId: string; coins: number; score: number };
  toast: { text: string };
  'tuning:changed': { key: string; value: number };
  'season:changed': { season: Season; label: string };
  'season:meter': {
    season: Season;
    kind: 'none' | 'water' | 'freeze';
    label: string;
    value: number;
    speedMul: number;
  };
  'powerup:changed': { active: ActivePowerUp[] };
  'boss:hp': { hp: number; max: number; name: string };
  'hardcore:changed': { active: boolean };
}

/** Result handed to the ResultScene. */
export interface RunResult {
  outcome: 'complete' | 'gameover';
  levelId: string;
  coins: number;
  score: number;
  lives: number;
}
