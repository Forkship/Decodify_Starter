import { describe, expect, it } from 'vitest';
import { cancelDash, createDashState, refillDash, stepDash } from '@/utils/dash';

describe('stepDash', () => {
  it('starts a dash in the facing direction and consumes the charge', () => {
    const res = stepDash(createDashState(), {
      deltaMs: 16,
      dashPressed: true,
      onGround: false,
      facing: -1,
      dashMs: 160,
    });

    expect(res.started).toBe(true);
    expect(res.active).toBe(true);
    expect(res.ended).toBe(false);
    expect(res.state).toEqual({ remainingMs: 160, dir: -1, charges: 0 });
  });

  it('ticks down the timer, locks direction, and ends cleanly when expired', () => {
    const s0 = stepDash(createDashState(), {
      deltaMs: 16,
      dashPressed: true,
      onGround: false,
      facing: 1,
      dashMs: 100,
    }).state;

    const mid = stepDash(s0, {
      deltaMs: 60,
      dashPressed: true,
      onGround: false,
      facing: -1,
      dashMs: 100,
    });
    expect(mid.started).toBe(false);
    expect(mid.active).toBe(true);
    expect(mid.ended).toBe(false);
    expect(mid.state).toEqual({ remainingMs: 40, dir: 1, charges: 0 });

    const end = stepDash(mid.state, {
      deltaMs: 50,
      dashPressed: false,
      onGround: false,
      facing: -1,
      dashMs: 100,
    });
    expect(end.started).toBe(false);
    expect(end.active).toBe(false);
    expect(end.ended).toBe(true);
    expect(end.state).toEqual({ remainingMs: 0, dir: 1, charges: 0 });
  });

  it('prevents a second air dash until landing or stomp refill', () => {
    const spent = { remainingMs: 0, dir: 1, charges: 0 };

    const denied = stepDash(spent, {
      deltaMs: 16,
      dashPressed: true,
      onGround: false,
      facing: 1,
      dashMs: 160,
    });
    expect(denied.started).toBe(false);
    expect(denied.active).toBe(false);

    const stomped = refillDash(spent);
    const afterStomp = stepDash(stomped, {
      deltaMs: 16,
      dashPressed: true,
      onGround: false,
      facing: -1,
      dashMs: 160,
    });
    expect(afterStomp.started).toBe(true);
    expect(afterStomp.state.dir).toBe(-1);

    const landed = stepDash(spent, {
      deltaMs: 16,
      dashPressed: false,
      onGround: true,
      facing: 1,
      dashMs: 160,
    });
    expect(landed.state.charges).toBe(1);
  });

  it('refills on dash end only when grounded and supports early cancellation', () => {
    const endedOnGround = stepDash(
      { remainingMs: 10, dir: 1, charges: 0 },
      { deltaMs: 20, dashPressed: false, onGround: true, facing: 1, dashMs: 160 },
    );
    expect(endedOnGround.ended).toBe(true);
    expect(endedOnGround.state.charges).toBe(1);

    const cancelled = cancelDash({ remainingMs: 120, dir: 1, charges: 0 });
    expect(cancelled).toEqual({ remainingMs: 0, dir: 1, charges: 0 });
  });
});
