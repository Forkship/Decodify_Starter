/** Pure timing/state machine for `gate.firewall` (`closed` / `open` / `closing`). */

export type FirewallPhase = 'closed' | 'open' | 'closing';

export interface FirewallState {
  phase: FirewallPhase;
  /** Remaining time (ms) in `open` (when timed) or `closing` fade-in. */
  timerMs: number;
  /** Whether the gate automatically re-closes after `timerMs`. */
  timed: boolean;
}

export interface FirewallConfig {
  /** Fade-in duration (ms) before re-locking collision in `closing`. */
  closeFadeMs: number;
}

export const FIREWALL_DEFAULTS: FirewallConfig = {
  closeFadeMs: 240,
};

export interface FirewallStepInput {
  deltaMs: number;
  /** Trigger opening (restarts timer when already open/closing). */
  activate?: boolean;
  /** Optional timed duration (ms). Omit or `<= 0` to stay permanently open. */
  timeMs?: number;
  /** True while any part of the player's body overlaps the gate rect. */
  playerOverlapping?: boolean;
  config?: FirewallConfig;
}

export interface FirewallStepResult {
  state: FirewallState;
  solid: boolean;
  enteredOpen: boolean;
  enteredClosing: boolean;
  enteredClosed: boolean;
  progress: number;
}

export function createFirewallState(): FirewallState {
  return { phase: 'closed', timerMs: 0, timed: false };
}

function makeResult(
  state: FirewallState,
  solid: boolean,
  progress: number,
  events: Partial<Pick<FirewallStepResult, 'enteredOpen' | 'enteredClosing' | 'enteredClosed'>> = {},
): FirewallStepResult {
  return {
    state,
    solid,
    enteredOpen: false,
    enteredClosing: false,
    enteredClosed: false,
    progress,
    ...events,
  };
}

function ratio(elapsed: number, total: number): number {
  if (total <= 0) return 1;
  return Math.max(0, Math.min(1, elapsed / total));
}

/**
 * Advance a firewall gate across `closed -> open -> closing -> closed`,
 * delaying the `closing -> closed` lock while the player overlaps the gate.
 */
export function stepFirewall(
  state: FirewallState,
  input: FirewallStepInput,
): FirewallStepResult {
  const cfg = input.config ?? FIREWALL_DEFAULTS;
  const delta = Number.isFinite(input.deltaMs) ? Math.max(0, input.deltaMs) : 0;

  if (input.activate) {
    const duration =
      typeof input.timeMs === 'number' && Number.isFinite(input.timeMs) && input.timeMs > 0
        ? input.timeMs
        : 0;
    return makeResult(
      { phase: 'open', timerMs: duration, timed: duration > 0 },
      false,
      0,
      { enteredOpen: true },
    );
  }

  switch (state.phase) {
    case 'closed':
      return makeResult(state, true, 0);

    case 'open': {
      if (!state.timed) {
        return makeResult(state, false, 1);
      }
      const remaining = state.timerMs - delta;
      if (remaining <= 0) {
        return makeResult(
          { phase: 'closing', timerMs: cfg.closeFadeMs, timed: true },
          false,
          0,
          { enteredClosing: true },
        );
      }
      return makeResult({ phase: 'open', timerMs: remaining, timed: true }, false, 1);
    }

    case 'closing': {
      const remaining = Math.max(0, state.timerMs - delta);
      if (remaining <= 0 && !input.playerOverlapping) {
        return makeResult(
          { phase: 'closed', timerMs: 0, timed: false },
          true,
          1,
          { enteredClosed: true },
        );
      }
      return makeResult(
        { phase: 'closing', timerMs: remaining, timed: true },
        false,
        ratio(cfg.closeFadeMs - remaining, cfg.closeFadeMs),
      );
    }
  }
}
