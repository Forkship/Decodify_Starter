/** Pure respawn timing and collection state machine for `pickup.dashcrystal`. */

export const DASH_CRYSTAL_RESPAWN_MS = 2000;

export interface DashCrystalState {
  /** True when the crystal can be touched to attempt a dash refill. */
  available: boolean;
  /** Remaining cooldown in ms until respawning (`0` while available). */
  cooldownMs: number;
}

export interface DashCrystalCollectResult {
  collected: boolean;
  state: DashCrystalState;
}

export interface DashCrystalStepResult {
  state: DashCrystalState;
  available: boolean;
  justRespawned: boolean;
}

export function createDashCrystalState(): DashCrystalState {
  return { available: true, cooldownMs: 0 };
}

/**
 * Consume the crystal only when it is currently available AND `canRefill`
 * indicates a spent dash charge was restored.
 */
export function attemptCollectDashCrystal(
  state: DashCrystalState,
  canRefill: boolean,
  respawnMs = DASH_CRYSTAL_RESPAWN_MS,
): DashCrystalCollectResult {
  if (!state.available || !canRefill) {
    return { collected: false, state };
  }

  const duration =
    typeof respawnMs === 'number' && Number.isFinite(respawnMs) && respawnMs > 0
      ? respawnMs
      : DASH_CRYSTAL_RESPAWN_MS;

  return {
    collected: true,
    state: { available: false, cooldownMs: duration },
  };
}

/** Advance a hidden crystal's respawn timer and restore availability after 2000 ms. */
export function stepDashCrystal(
  state: DashCrystalState,
  deltaMs: number,
): DashCrystalStepResult {
  if (state.available) {
    return { state, available: true, justRespawned: false };
  }

  const delta = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
  const nextCooldown = Math.max(0, state.cooldownMs - delta);

  if (nextCooldown === 0) {
    return {
      state: { available: true, cooldownMs: 0 },
      available: true,
      justRespawned: true,
    };
  }

  const nextState =
    nextCooldown === state.cooldownMs
      ? state
      : { available: false, cooldownMs: nextCooldown };

  return {
    state: nextState,
    available: false,
    justRespawned: false,
  };
}
