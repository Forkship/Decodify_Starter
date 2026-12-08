import { describe, expect, it } from 'vitest';
import {
  createCrumbleState,
  CRUMBLE_DEFAULTS,
  resetCrumbleState,
  stepCrumble,
} from '@/utils/crumble';

describe('stepCrumble', () => {
  it('starts in an intact, solid, visible stable state', () => {
    const initial = createCrumbleState();
    expect(initial).toEqual({ phase: 'stable', standMs: 0, timerMs: 0 });

    const idle = stepCrumble(initial, { deltaMs: 16, standing: false });
    expect(idle.state).toEqual({ phase: 'stable', standMs: 0, timerMs: 0 });
    expect(idle.solid).toBe(true);
    expect(idle.visible).toBe(true);
    expect(idle.enteredWarning).toBe(false);
  });

  it('requires continuous standing for 500 ms and resets if the player steps off early', () => {
    let state = createCrumbleState();

    const firstTouch = stepCrumble(state, { deltaMs: 300, standing: true });
    state = firstTouch.state;
    expect(state.phase).toBe('stable');
    expect(state.standMs).toBe(300);

    const steppedOff = stepCrumble(state, { deltaMs: 16, standing: false });
    state = steppedOff.state;
    expect(state.phase).toBe('stable');
    expect(state.standMs).toBe(0);

    const partialRestart = stepCrumble(state, { deltaMs: 250, standing: true });
    state = partialRestart.state;
    expect(state.phase).toBe('stable');
    expect(state.standMs).toBe(250);

    const triggered = stepCrumble(state, { deltaMs: 250, standing: true });
    expect(triggered.enteredWarning).toBe(true);
    expect(triggered.state).toEqual({
      phase: 'warning',
      standMs: 0,
      timerMs: CRUMBLE_DEFAULTS.warningMs,
    });
    expect(triggered.solid).toBe(true);
    expect(triggered.visible).toBe(true);
  });

  it('progresses through warning -> falling -> missing -> respawning -> stable', () => {
    const triggered = stepCrumble(createCrumbleState(), {
      deltaMs: CRUMBLE_DEFAULTS.triggerMs,
      standing: true,
    });
    expect(triggered.enteredWarning).toBe(true);

    // Mid-warning stays solid and shakes
    const midWarn = stepCrumble(triggered.state, { deltaMs: 100, standing: false });
    expect(midWarn.state.phase).toBe('warning');
    expect(midWarn.solid).toBe(true);
    expect(midWarn.visible).toBe(true);

    // Warning ends -> falling with collision disabled
    const toFalling = stepCrumble(midWarn.state, {
      deltaMs: CRUMBLE_DEFAULTS.warningMs - 100,
      standing: false,
    });
    expect(toFalling.enteredFalling).toBe(true);
    expect(toFalling.enteredWarning).toBe(false);
    expect(toFalling.state).toEqual({
      phase: 'falling',
      standMs: 0,
      timerMs: CRUMBLE_DEFAULTS.fallMs,
    });
    expect(toFalling.solid).toBe(false);
    expect(toFalling.visible).toBe(true);

    // Falling finishes -> missing (hidden & non-solid for 3000 ms)
    const toMissing = stepCrumble(toFalling.state, {
      deltaMs: CRUMBLE_DEFAULTS.fallMs,
      standing: false,
    });
    expect(toMissing.enteredMissing).toBe(true);
    expect(toMissing.state).toEqual({
      phase: 'missing',
      standMs: 0,
      timerMs: CRUMBLE_DEFAULTS.respawnMs,
    });
    expect(toMissing.solid).toBe(false);
    expect(toMissing.visible).toBe(false);

    // Almost 3s elapsed -> still missing
    const almostReady = stepCrumble(toMissing.state, {
      deltaMs: CRUMBLE_DEFAULTS.respawnMs - 50,
      standing: false,
    });
    expect(almostReady.state.phase).toBe('missing');
    expect(almostReady.solid).toBe(false);
    expect(almostReady.visible).toBe(false);

    // After 3s -> enters respawning (visible outline, still non-solid)
    const toRespawning = stepCrumble(almostReady.state, { deltaMs: 50, standing: false });
    expect(toRespawning.enteredRespawning).toBe(true);
    expect(toRespawning.state.phase).toBe('respawning');
    expect(toRespawning.solid).toBe(false);
    expect(toRespawning.visible).toBe(true);

    // Emerge finishes -> stable & usable again
    const backStable = stepCrumble(toRespawning.state, {
      deltaMs: CRUMBLE_DEFAULTS.emergeMs,
      standing: false,
      playerOverlapping: false,
    });
    expect(backStable.enteredStable).toBe(true);
    expect(backStable.state).toEqual({ phase: 'stable', standMs: 0, timerMs: 0 });
    expect(backStable.solid).toBe(true);
    expect(backStable.visible).toBe(true);
  });

  it('waits while respawning if the player overlaps the spawn area to prevent trapping', () => {
    const respawning = { phase: 'respawning' as const, standMs: 0, timerMs: 50 };

    const blocked = stepCrumble(respawning, {
      deltaMs: 100,
      standing: false,
      playerOverlapping: true,
    });
    expect(blocked.state).toEqual({ phase: 'respawning', standMs: 0, timerMs: 0 });
    expect(blocked.solid).toBe(false);
    expect(blocked.enteredStable).toBe(false);

    const cleared = stepCrumble(blocked.state, {
      deltaMs: 16,
      standing: false,
      playerOverlapping: false,
    });
    expect(cleared.enteredStable).toBe(true);
    expect(cleared.state.phase).toBe('stable');
    expect(cleared.solid).toBe(true);
  });

  it('resets cleanly and ignores invalid or non-advancing steps', () => {
    const midFalling = { phase: 'falling' as const, standMs: 0, timerMs: 120 };

    // Zero / negative delta never triggers premature transitions
    const negStep = stepCrumble(midFalling, { deltaMs: -50, standing: true });
    expect(negStep.state).toEqual(midFalling);
    expect(negStep.enteredMissing).toBe(false);
    expect(negStep.enteredWarning).toBe(false);

    // Standing input cannot re-trigger warning while already missing
    const midMissing = { phase: 'missing' as const, standMs: 0, timerMs: 1500 };
    const standWhileMissing = stepCrumble(midMissing, { deltaMs: 100, standing: true });
    expect(standWhileMissing.state.phase).toBe('missing');
    expect(standWhileMissing.enteredWarning).toBe(false);
    expect(standWhileMissing.solid).toBe(false);

    expect(resetCrumbleState()).toEqual({ phase: 'stable', standMs: 0, timerMs: 0 });
  });
});
