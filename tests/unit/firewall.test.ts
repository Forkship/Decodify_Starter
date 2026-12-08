import { describe, expect, it } from 'vitest';
import {
  createFirewallState,
  FIREWALL_DEFAULTS,
  stepFirewall,
} from '@/utils/firewall';

describe('stepFirewall', () => {
  it('starts closed and solid', () => {
    const initial = createFirewallState();
    expect(initial).toEqual({ phase: 'closed', timerMs: 0, timed: false });

    const idle = stepFirewall(initial, { deltaMs: 16 });
    expect(idle.state).toEqual(initial);
    expect(idle.solid).toBe(true);
    expect(idle.enteredOpen).toBe(false);
  });

  it('opens permanently when no positive timeMs is provided', () => {
    const opened = stepFirewall(createFirewallState(), {
      deltaMs: 16,
      activate: true,
    });
    expect(opened.enteredOpen).toBe(true);
    expect(opened.solid).toBe(false);
    expect(opened.state).toEqual({ phase: 'open', timerMs: 0, timed: false });

    const later = stepFirewall(opened.state, { deltaMs: 60000 });
    expect(later.state.phase).toBe('open');
    expect(later.solid).toBe(false);
    expect(later.enteredClosing).toBe(false);
  });

  it('cycles closed -> open -> closing -> closed when timed', () => {
    const opened = stepFirewall(createFirewallState(), {
      deltaMs: 16,
      activate: true,
      timeMs: 1200,
    });
    expect(opened.enteredOpen).toBe(true);
    expect(opened.solid).toBe(false);
    expect(opened.state).toEqual({ phase: 'open', timerMs: 1200, timed: true });

    const midOpen = stepFirewall(opened.state, { deltaMs: 700 });
    expect(midOpen.state.phase).toBe('open');
    expect(midOpen.state.timerMs).toBe(500);
    expect(midOpen.solid).toBe(false);

    const toClosing = stepFirewall(midOpen.state, { deltaMs: 500 });
    expect(toClosing.enteredClosing).toBe(true);
    expect(toClosing.state.phase).toBe('closing');
    expect(toClosing.state.timerMs).toBe(FIREWALL_DEFAULTS.closeFadeMs);
    expect(toClosing.solid).toBe(false);

    const closed = stepFirewall(toClosing.state, {
      deltaMs: FIREWALL_DEFAULTS.closeFadeMs,
      playerOverlapping: false,
    });
    expect(closed.enteredClosed).toBe(true);
    expect(closed.state).toEqual({ phase: 'closed', timerMs: 0, timed: false });
    expect(closed.solid).toBe(true);
  });

  it('delays closing while the player overlaps the gate until the player clears', () => {
    const closing = { phase: 'closing' as const, timerMs: 100, timed: true };

    const blocked = stepFirewall(closing, {
      deltaMs: 300,
      playerOverlapping: true,
    });
    expect(blocked.state).toEqual({ phase: 'closing', timerMs: 0, timed: true });
    expect(blocked.solid).toBe(false);
    expect(blocked.enteredClosed).toBe(false);

    const stillBlocked = stepFirewall(blocked.state, {
      deltaMs: 50,
      playerOverlapping: true,
    });
    expect(stillBlocked.state.phase).toBe('closing');
    expect(stillBlocked.solid).toBe(false);

    const cleared = stepFirewall(stillBlocked.state, {
      deltaMs: 16,
      playerOverlapping: false,
    });
    expect(cleared.enteredClosed).toBe(true);
    expect(cleared.state.phase).toBe('closed');
    expect(cleared.solid).toBe(true);
  });

  it('supports reopening while already closing and ignores non-positive delta', () => {
    const closing = { phase: 'closing' as const, timerMs: 120, timed: true };

    const negStep = stepFirewall(closing, { deltaMs: -50 });
    expect(negStep.state).toEqual(closing);
    expect(negStep.solid).toBe(false);

    const reopened = stepFirewall(closing, {
      deltaMs: 16,
      activate: true,
      timeMs: 1500,
    });
    expect(reopened.enteredOpen).toBe(true);
    expect(reopened.state).toEqual({ phase: 'open', timerMs: 1500, timed: true });
    expect(reopened.solid).toBe(false);
  });
});
