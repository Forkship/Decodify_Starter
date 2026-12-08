import { TUNING_KEY } from './game';

/**
 * Every number that decides how the game *feels* lives here.
 *
 * These are deliberately mutable: the in-game tuning panel (`~`) edits this
 * object live, and the values are persisted to localStorage. Physics reads
 * them every frame, so changes are instant — no reload.
 *
 * See docs/TUNING.md for what each knob does and how to tune it.
 */
export const TUNING = {
  /** Downward acceleration, px/s². Arcade physics world gravity. */
  gravity: 1900,
  /** Terminal fall speed, px/s. */
  maxFall: 920,

  /** Horizontal acceleration while a direction is held, px/s². */
  runAccel: 2600,
  /** Deceleration when no direction is held on the ground, px/s². */
  runDecel: 3200,
  /** Acceleration while airborne, px/s². Lower = floatier control. */
  airAccel: 1900,
  /** Top running speed, px/s. */
  maxRun: 280,

  /** Instant upward speed applied on jump, px/s. Height ≈ v² / (2·gravity). */
  jumpVelocity: 660,
  /** Multiply upward velocity by this when jump is released early. */
  jumpCut: 0.44,
  /** Grace period after leaving a ledge where a jump still works, ms. */
  coyoteMs: 115,
  /** How early a jump press is remembered before landing, ms. */
  jumpBufferMs: 135,

  /** Upward speed after stomping an enemy, px/s. */
  stompBounce: 440,
  /** Upward speed from a spring, px/s. */
  springVelocity: 1020,

  /** Horizontal speed of a DECODE dash, px/s. */
  dashSpeed: 820,
  /** How long a dash lasts, ms. */
  dashMs: 160,
  /** Time between dashes, ms. */
  dashCooldownMs: 480,
  /** Max fall speed while sliding down a wall, as a fraction of maxFall. */
  wallSlideFactor: 0.22,
  /** Horizontal push away from a wall jump, px/s. */
  wallJumpVX: 310,
  /** Vertical speed of a wall jump, px/s. */
  wallJumpVY: 650,

  /** Invulnerability window after taking a hit, ms. */
  invulnMs: 1150,
  /** Horizontal knockback away from the thing that hit you, px/s. */
  knockbackX: 220,
  /** Vertical knockback when hit, px/s. */
  knockbackY: 320,
};

export type TuningKey = keyof typeof TUNING;

export interface TuningMeta {
  label: string;
  step: number;
  min: number;
  max: number;
  /** Optional note shown under the label in the panel. */
  note?: string;
}

/** Order here is the order shown in the tuning panel. */
export const TUNING_META: Record<TuningKey, TuningMeta> = {
  gravity: { label: 'gravity', step: 50, min: 400, max: 4000 },
  maxFall: { label: 'max fall speed', step: 50, min: 200, max: 2000 },
  runAccel: { label: 'run accel', step: 100, min: 200, max: 6000 },
  runDecel: { label: 'run decel', step: 100, min: 200, max: 6000 },
  airAccel: { label: 'air accel', step: 100, min: 200, max: 6000 },
  maxRun: { label: 'max run speed', step: 10, min: 60, max: 600 },
  jumpVelocity: {
    label: 'jump velocity',
    step: 10,
    min: 200,
    max: 1100,
    note: 'higher = taller jump',
  },
  jumpCut: { label: 'jump cut', step: 0.05, min: 0.1, max: 1 },
  coyoteMs: { label: 'coyote time (ms)', step: 10, min: 0, max: 300 },
  jumpBufferMs: { label: 'jump buffer (ms)', step: 10, min: 0, max: 300 },
  stompBounce: { label: 'stomp bounce', step: 10, min: 0, max: 900 },
  springVelocity: { label: 'spring power', step: 20, min: 0, max: 1800 },
  dashSpeed: { label: 'dash speed', step: 20, min: 300, max: 1400 },
  dashMs: { label: 'dash time (ms)', step: 10, min: 60, max: 360 },
  dashCooldownMs: { label: 'dash cooldown', step: 20, min: 100, max: 1400 },
  wallSlideFactor: { label: 'wall slide', step: 0.02, min: 0.05, max: 1 },
  wallJumpVX: { label: 'wall jump x', step: 10, min: 0, max: 700 },
  wallJumpVY: { label: 'wall jump y', step: 10, min: 200, max: 1100 },
  invulnMs: { label: 'invuln time (ms)', step: 100, min: 0, max: 4000 },
  knockbackX: { label: 'knockback x', step: 10, min: 0, max: 800 },
  knockbackY: { label: 'knockback y', step: 10, min: 0, max: 800 },
};

export const TUNING_KEYS = Object.keys(TUNING_META) as TuningKey[];

const DEFAULTS: Record<TuningKey, number> = { ...TUNING };

/** Load saved tuning overrides from localStorage. Safe to call in Node. */
export function loadTuningOverrides(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(TUNING_KEY);
    if (!raw) return;
    const stored = JSON.parse(raw) as Partial<Record<TuningKey, number>>;
    for (const key of TUNING_KEYS) {
      const value = stored[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        TUNING[key] = value;
      }
    }
  } catch {
    // Corrupt tuning data should never stop the game from booting.
  }
}

export function saveTuningOverrides(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const out: Record<string, number> = {};
    for (const key of TUNING_KEYS) {
      if (TUNING[key] !== DEFAULTS[key]) out[key] = TUNING[key];
    }
    localStorage.setItem(TUNING_KEY, JSON.stringify(out));
  } catch {
    // Ignore quota/private-mode errors.
  }
}

export function resetTuning(): void {
  for (const key of TUNING_KEYS) TUNING[key] = DEFAULTS[key];
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(TUNING_KEY);
  } catch {
    // ignore
  }
}
