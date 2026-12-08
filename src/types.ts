/**
 * Shared, framework-free types.
 *
 * Everything here is data only. Nothing in this file imports Phaser, which is
 * why the level validator and the unit tests can use it in plain Node.
 */

/**
 * The kinds of tile the level loader understands.
 *
 * `latent` is the signature tile of this build: it exists in the map but has no
 * collision and is barely visible until the player fires a DECODE pulse. See
 * docs/DESIGN.md.
 */
export type TileKind = 'solid' | 'oneway' | 'spike' | 'spring' | 'latent';

/** A point in **tile** units (fractional values are allowed). */
export interface TilePoint {
  x: number;
  y: number;
}

/**
 * One thing to place in a level. `type` is looked up in the entity registry,
 * so new object types never touch the loader.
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
  'meadow' | 'cave' | 'dusk' | 'uplink' | 'void' | 'firewall' | 'kernel' | 'menu';

/** Theme colours + which backdrop layers to draw. */
export interface Theme {
  /** Top of the sky gradient. */
  sky: number;
  /** Bottom of the sky gradient, behind the city. */
  skyBottom: number;
  /** Far skyline blocks. */
  hillFar: number;
  /** Near skyline blocks. */
  hillNear: number;
  /** Haze / fog colour. */
  cloud: number;
  /** Primary neon accent for this sector. */
  accent: number;
  /** Secondary neon, used for signs and highlights. */
  neon: number;
  /** Grid line colour. */
  grid: number;
  /** Fog/haze tint at ground level. */
  fog: number;
}

/** Payloads for the global event bus. Add your own events here. */
export interface GameEvents {
  'coins:changed': { coins: number };
  'lives:changed': { lives: number };
  'score:changed': { score: number };
  'shards:changed': { shards: number; total: number };
  'combo:changed': { combo: number; multiplier: number };
  'ability:changed': { dash: number; pulse: number };
  'boss:changed': { active: boolean; name: string; hp: number; maxHp: number };
  'ai:status': { status: 'idle' | 'pending' | 'online' | 'offline' };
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
}

/** Result handed to the ResultScene. */
export interface RunResult {
  outcome: 'complete' | 'gameover';
  levelId: string;
  coins: number;
  score: number;
  lives: number;
  /** Milliseconds spent in the level on the successful attempt. */
  timeMs?: number;
  /** Data shards recovered this attempt. */
  shards?: number;
  /** How many shards the level contains. */
  shardsTotal?: number;
  /** S/A/B/C/F — see ResultScene. */
  rank?: 'S' | 'A' | 'B' | 'C' | 'F';
}
