/**
 * Ability timings that are *rules*, not feel. The numbers that change how the
 * game feels live in `physics.ts`; these decide what an ability can do.
 */

/** Time between DECODE pulses, ms. */
export const PULSE_COOLDOWN_MS = 3200;

/** How long latent geometry stays solid after a pulse, ms. */
export const LATENT_REVEAL_MS = 6200;

/** Radius of a DECODE pulse in world pixels. */
export const PULSE_RADIUS = 340;

/** How close the player must be for a pulse to reveal a hidden shard, px. */
export const PULSE_SHARD_RADIUS = 420;

/** Combo window: chain kills inside this window to multiply score. */
export const COMBO_WINDOW_MS = 2600;

/** Highest score multiplier a chain can reach. */
export const COMBO_MAX = 5;

/** Points for collecting a data shard (on top of the coin's own 10). */
export const SHARD_BONUS = 60;
