/** Pure air-dash timing and charge state transitions. */

export interface DashState {
  /** Remaining dash duration in ms (> 0 while dashing). */
  remainingMs: number;
  /** Horizontal dash direction (-1 = left, 1 = right). */
  dir: number;
  /** Remaining dash charges until landing or stomping. */
  charges: number;
}

export interface DashStepInput {
  deltaMs: number;
  dashPressed: boolean;
  onGround: boolean;
  facing: number;
  dashMs: number;
}

export interface DashStepResult {
  state: DashState;
  started: boolean;
  active: boolean;
  ended: boolean;
}

export function createDashState(): DashState {
  return { remainingMs: 0, dir: 1, charges: 1 };
}

export function refillDash(state: DashState): DashState {
  return { ...state, charges: 1 };
}

export function cancelDash(state: DashState): DashState {
  return { ...state, remainingMs: 0 };
}

/** Advance dash timer and handle start, expiry, and landing refills. */
export function stepDash(state: DashState, params: DashStepInput): DashStepResult {
  if (state.remainingMs > 0) {
    const nextRemaining = Math.max(0, state.remainingMs - Math.max(0, params.deltaMs));
    if (nextRemaining > 0) {
      return {
        state: { remainingMs: nextRemaining, dir: state.dir, charges: state.charges },
        started: false,
        active: true,
        ended: false,
      };
    }

    return {
      state: { remainingMs: 0, dir: state.dir, charges: params.onGround ? 1 : state.charges },
      started: false,
      active: false,
      ended: true,
    };
  }

  const charges = params.onGround ? 1 : state.charges;
  if (params.dashPressed && charges > 0 && params.dashMs > 0) {
    const dir = params.facing < 0 ? -1 : 1;
    return {
      state: { remainingMs: params.dashMs, dir, charges: charges - 1 },
      started: true,
      active: true,
      ended: false,
    };
  }

  return {
    state: { remainingMs: 0, dir: state.dir, charges },
    started: false,
    active: false,
    ended: false,
  };
}
