/** Pure cooldown and overlap-suppression state machine for linked portals. */

export const PORTAL_COOLDOWN_MS = 700;

export interface PortalState {
  /** Remaining shared cooldown in ms (> 0 blocks teleporting). */
  cooldownMs: number;
  /** True after arrival/use until the player leaves the portal's bounds. */
  requireExit: boolean;
}

export interface PortalStepInput {
  deltaMs: number;
  /** Whether the player currently overlaps this portal. */
  overlapping: boolean;
}

export interface PortalStepResult {
  state: PortalState;
  ready: boolean;
  justExpired: boolean;
}

export interface PortalTeleportOptions {
  cooldownMs?: number;
  samePortal?: boolean;
}

export interface PortalTeleportResult {
  teleported: boolean;
  source: PortalState;
  dest?: PortalState;
}

export function createPortalState(): PortalState {
  return { cooldownMs: 0, requireExit: false };
}

export function isPortalReady(state: PortalState): boolean {
  return state.cooldownMs <= 0 && !state.requireExit;
}

/**
 * Advance portal cooldown and clear `requireExit` once the player steps clear
 * of the portal hitbox.
 */
export function stepPortal(state: PortalState, input: PortalStepInput): PortalStepResult {
  const delta = Number.isFinite(input.deltaMs) ? Math.max(0, input.deltaMs) : 0;
  const nextCooldown = Math.max(0, state.cooldownMs - delta);
  const justExpired = state.cooldownMs > 0 && nextCooldown === 0;
  const nextRequireExit = input.overlapping ? state.requireExit : false;

  const nextState: PortalState =
    nextCooldown === state.cooldownMs && nextRequireExit === state.requireExit
      ? state
      : { cooldownMs: nextCooldown, requireExit: nextRequireExit };

  return {
    state: nextState,
    ready: isPortalReady(nextState),
    justExpired,
  };
}

/**
 * Attempt to teleport between `source` and `dest`.
 * If `dest` is missing, self-referenced, or either portal is unavailable,
 * nothing happens. Otherwise both portals enter `PORTAL_COOLDOWN_MS` (700 ms)
 * and `requireExit` suppression prevents instant return-bouncing.
 */
export function attemptPortalTeleport(
  source: PortalState,
  dest: PortalState | undefined,
  options: PortalTeleportOptions = {},
): PortalTeleportResult {
  if (!dest || options.samePortal) {
    return { teleported: false, source, dest };
  }

  if (!isPortalReady(source) || !isPortalReady(dest)) {
    return { teleported: false, source, dest };
  }

  const duration =
    typeof options.cooldownMs === 'number' &&
    Number.isFinite(options.cooldownMs) &&
    options.cooldownMs > 0
      ? options.cooldownMs
      : PORTAL_COOLDOWN_MS;

  return {
    teleported: true,
    source: { cooldownMs: duration, requireExit: true },
    dest: { cooldownMs: duration, requireExit: true },
  };
}
