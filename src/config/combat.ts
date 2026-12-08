/** Combat tuning. Kept out of TUNING so the starter's `~` panel stays as-is. */

export const DASH = {
  /** Horizontal speed during the dash, px/s. */
  speed: 560,
  /** How long the burst lasts, ms (about three tiles of travel). */
  durationMs: 170,
  /** Time before the next dash is allowed, ms (counted from the dash start). */
  cooldownMs: 700,
  /** Damage dealt to anything the dash passes through (once per target). */
  damage: 2,
};

export interface MeleeSpec {
  /** Time from press to the hit becoming active, ms. */
  windupMs: number;
  /** How long the hitbox stays live, ms. */
  activeMs: number;
  /** Time from press until the next attack is allowed, ms. */
  cooldownMs: number;
  damage: number;
  knockback: number;
  /** Hitbox in px: forward reach, width of the box and vertical offset from body centre. */
  reach: number;
  width: number;
  height: number;
  dy: number;
}

export const MELEE: Record<'light' | 'heavy' | 'air', MeleeSpec> = {
  light: { windupMs: 50, activeMs: 110, cooldownMs: 300, damage: 1, knockback: 170, reach: 12, width: 40, height: 34, dy: 0 },
  heavy: { windupMs: 240, activeMs: 140, cooldownMs: 780, damage: 3, knockback: 330, reach: 12, width: 62, height: 46, dy: -2 },
  air: { windupMs: 40, activeMs: 170, cooldownMs: 420, damage: 2, knockback: 200, reach: 6, width: 46, height: 46, dy: 12 },
};

export const PHANTOM = {
  speedMultiplier: 1.55,
  /** Contact damage while phantom-running (per target, once per pulse). */
  damage: 1,
  pulseMs: 450,
};
