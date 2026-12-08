/** Pure state machine for the Glitch ambush enemy. */

export type GlitchPhase = 'dormant' | 'telegraph' | 'lunge' | 'cooldown';

export interface GlitchState {
  phase: GlitchPhase;
  timerMs: number;
  dir: -1 | 1;
}

export interface GlitchConfig {
  triggerRangePx: number;
  telegraphMs: number;
  lungeMs: number;
  cooldownMs: number;
  lungeSpeed: number;
}

export const GLITCH_DEFAULTS: GlitchConfig = {
  triggerRangePx: 5 * 32,
  telegraphMs: 400,
  lungeMs: 280,
  cooldownMs: 850,
  lungeSpeed: 260,
};

export interface GlitchStepInput {
  deltaMs: number;
  /** Player X minus Glitch X (positive = player is to the right). */
  dx: number;
  /** Player Y minus Glitch Y. */
  dy: number;
  blockedLeft?: boolean;
  blockedRight?: boolean;
  config?: GlitchConfig;
}

export interface GlitchStepResult {
  state: GlitchState;
  velocityX: number;
  harmful: boolean;
  justLunged: boolean;
}

export function createGlitchState(dir: -1 | 1 = -1): GlitchState {
  return { phase: 'dormant', timerMs: 0, dir };
}

/** Advance Glitch through dormant -> telegraph -> lunge -> cooldown -> dormant. */
export function stepGlitch(state: GlitchState, input: GlitchStepInput): GlitchStepResult {
  const cfg = input.config ?? GLITCH_DEFAULTS;
  const delta = Math.max(0, input.deltaMs);

  switch (state.phase) {
    case 'dormant': {
      const dist = Math.hypot(input.dx, input.dy);
      if (dist <= cfg.triggerRangePx) {
        const dir: -1 | 1 = input.dx < 0 ? -1 : 1;
        return {
          state: { phase: 'telegraph', timerMs: cfg.telegraphMs, dir },
          velocityX: 0,
          harmful: false,
          justLunged: false,
        };
      }
      return { state, velocityX: 0, harmful: false, justLunged: false };
    }

    case 'telegraph': {
      const remaining = state.timerMs - delta;
      if (remaining <= 0) {
        return {
          state: { phase: 'lunge', timerMs: cfg.lungeMs, dir: state.dir },
          velocityX: state.dir * cfg.lungeSpeed,
          harmful: true,
          justLunged: true,
        };
      }
      return {
        state: { phase: 'telegraph', timerMs: remaining, dir: state.dir },
        velocityX: 0,
        harmful: false,
        justLunged: false,
      };
    }

    case 'lunge': {
      const remaining = state.timerMs - delta;
      const blockedAhead =
        (state.dir < 0 && Boolean(input.blockedLeft)) ||
        (state.dir > 0 && Boolean(input.blockedRight));
      if (blockedAhead || remaining <= 0) {
        return {
          state: { phase: 'cooldown', timerMs: cfg.cooldownMs, dir: state.dir },
          velocityX: 0,
          harmful: true,
          justLunged: false,
        };
      }
      return {
        state: { phase: 'lunge', timerMs: remaining, dir: state.dir },
        velocityX: state.dir * cfg.lungeSpeed,
        harmful: true,
        justLunged: false,
      };
    }

    case 'cooldown': {
      const remaining = state.timerMs - delta;
      if (remaining <= 0) {
        return {
          state: { phase: 'dormant', timerMs: 0, dir: state.dir },
          velocityX: 0,
          harmful: false,
          justLunged: false,
        };
      }
      return {
        state: { phase: 'cooldown', timerMs: remaining, dir: state.dir },
        velocityX: 0,
        harmful: true,
        justLunged: false,
      };
    }
  }
}
