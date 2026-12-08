/** Pure state machine for the crumbling platform (`platform.crumble`). */

export type CrumblePhase = 'stable' | 'warning' | 'falling' | 'missing' | 'respawning';

export interface CrumbleState {
  phase: CrumblePhase;
  /** Accumulated continuous time the player has stood on the platform in `stable`. */
  standMs: number;
  /** Remaining duration for the current timed phase (`warning` / `falling` / `missing` / `respawning`). */
  timerMs: number;
}

export interface CrumbleConfig {
  /** Continuous standing time required to start crumbling, ms. */
  triggerMs: number;
  /** Shaking/warning telegraph duration before dropping, ms. */
  warningMs: number;
  /** Drop-away animation duration before disappearing, ms. */
  fallMs: number;
  /** Invisible cooldown duration before respawning, ms. */
  respawnMs: number;
  /** Non-solid emerge duration before locking solid again, ms. */
  emergeMs: number;
}

export const CRUMBLE_DEFAULTS: CrumbleConfig = {
  triggerMs: 500,
  warningMs: 300,
  fallMs: 260,
  respawnMs: 3000,
  emergeMs: 220,
};

export interface CrumbleStepInput {
  deltaMs: number;
  standing: boolean;
  playerOverlapping?: boolean;
  config?: CrumbleConfig;
}

export interface CrumbleStepResult {
  state: CrumbleState;
  solid: boolean;
  visible: boolean;
  enteredWarning: boolean;
  enteredFalling: boolean;
  enteredMissing: boolean;
  enteredRespawning: boolean;
  enteredStable: boolean;
  /** Normalized progress within the current phase [0, 1]. */
  progress: number;
}

export function createCrumbleState(): CrumbleState {
  return { phase: 'stable', standMs: 0, timerMs: 0 };
}

export function resetCrumbleState(): CrumbleState {
  return createCrumbleState();
}

function ratio(elapsed: number, total: number): number {
  if (total <= 0) return 1;
  return Math.max(0, Math.min(1, elapsed / total));
}

function makeResult(
  state: CrumbleState,
  solid: boolean,
  visible: boolean,
  progress: number,
  events: Partial<
    Pick<
      CrumbleStepResult,
      'enteredWarning' | 'enteredFalling' | 'enteredMissing' | 'enteredRespawning' | 'enteredStable'
    >
  > = {},
): CrumbleStepResult {
  return {
    state,
    solid,
    visible,
    enteredWarning: false,
    enteredFalling: false,
    enteredMissing: false,
    enteredRespawning: false,
    enteredStable: false,
    progress,
    ...events,
  };
}

/**
 * Advance a crumbling platform through:
 * `stable -> warning -> falling -> missing -> respawning -> stable`.
 */
export function stepCrumble(state: CrumbleState, input: CrumbleStepInput): CrumbleStepResult {
  const cfg = input.config ?? CRUMBLE_DEFAULTS;
  const delta = Number.isFinite(input.deltaMs) ? Math.max(0, input.deltaMs) : 0;

  switch (state.phase) {
    case 'stable': {
      if (!input.standing) {
        const nextState =
          state.standMs === 0 ? state : { phase: 'stable' as const, standMs: 0, timerMs: 0 };
        return makeResult(nextState, true, true, 0);
      }

      const nextStand = state.standMs + delta;
      if (nextStand >= cfg.triggerMs) {
        return makeResult(
          { phase: 'warning', standMs: 0, timerMs: cfg.warningMs },
          true,
          true,
          0,
          { enteredWarning: true },
        );
      }

      return makeResult(
        { phase: 'stable', standMs: nextStand, timerMs: 0 },
        true,
        true,
        ratio(nextStand, cfg.triggerMs),
      );
    }

    case 'warning': {
      const remaining = state.timerMs - delta;
      if (remaining <= 0) {
        return makeResult(
          { phase: 'falling', standMs: 0, timerMs: cfg.fallMs },
          false,
          true,
          0,
          { enteredFalling: true },
        );
      }

      return makeResult(
        { phase: 'warning', standMs: 0, timerMs: remaining },
        true,
        true,
        ratio(cfg.warningMs - remaining, cfg.warningMs),
      );
    }

    case 'falling': {
      const remaining = state.timerMs - delta;
      if (remaining <= 0) {
        return makeResult(
          { phase: 'missing', standMs: 0, timerMs: cfg.respawnMs },
          false,
          false,
          0,
          { enteredMissing: true },
        );
      }

      return makeResult(
        { phase: 'falling', standMs: 0, timerMs: remaining },
        false,
        true,
        ratio(cfg.fallMs - remaining, cfg.fallMs),
      );
    }

    case 'missing': {
      const remaining = state.timerMs - delta;
      if (remaining <= 0) {
        return makeResult(
          { phase: 'respawning', standMs: 0, timerMs: cfg.emergeMs },
          false,
          true,
          0,
          { enteredRespawning: true },
        );
      }

      return makeResult(
        { phase: 'missing', standMs: 0, timerMs: remaining },
        false,
        false,
        ratio(cfg.respawnMs - remaining, cfg.respawnMs),
      );
    }

    case 'respawning': {
      const remaining = Math.max(0, state.timerMs - delta);
      if (remaining <= 0 && !input.playerOverlapping) {
        return makeResult(
          { phase: 'stable', standMs: 0, timerMs: 0 },
          true,
          true,
          0,
          { enteredStable: true },
        );
      }

      return makeResult(
        { phase: 'respawning', standMs: 0, timerMs: remaining },
        false,
        true,
        ratio(cfg.emergeMs - remaining, cfg.emergeMs),
      );
    }
  }
}
