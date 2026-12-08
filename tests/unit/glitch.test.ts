import { describe, expect, it } from 'vitest';
import { createGlitchState, GLITCH_DEFAULTS, stepGlitch } from '@/entities/enemies/glitchState';

describe('stepGlitch', () => {
  it('stays dormant and harmless while the player is farther than 5 tiles', () => {
    const res = stepGlitch(createGlitchState(), {
      deltaMs: 16,
      dx: GLITCH_DEFAULTS.triggerRangePx + 10,
      dy: 0,
    });

    expect(res.state.phase).toBe('dormant');
    expect(res.velocityX).toBe(0);
    expect(res.harmful).toBe(false);
    expect(res.justLunged).toBe(false);
  });

  it('telegraphs for 0.4s when player enters 5 tiles, then lunges toward player and cools down', () => {
    // Trigger from the right (dx > 0)
    const wake = stepGlitch(createGlitchState(), {
      deltaMs: 16,
      dx: 120,
      dy: 0,
    });
    expect(wake.state).toEqual({
      phase: 'telegraph',
      timerMs: GLITCH_DEFAULTS.telegraphMs,
      dir: 1,
    });
    expect(wake.harmful).toBe(false);
    expect(wake.velocityX).toBe(0);

    // Mid-telegraph stays harmless and keeps locked direction even if player crosses over
    const midTelegraph = stepGlitch(wake.state, {
      deltaMs: 200,
      dx: -50,
      dy: 0,
    });
    expect(midTelegraph.state.phase).toBe('telegraph');
    expect(midTelegraph.state.timerMs).toBe(200);
    expect(midTelegraph.state.dir).toBe(1);
    expect(midTelegraph.harmful).toBe(false);

    // Telegraph ends -> lunges in locked dir
    const startLunge = stepGlitch(midTelegraph.state, {
      deltaMs: 200,
      dx: -50,
      dy: 0,
    });
    expect(startLunge.state.phase).toBe('lunge');
    expect(startLunge.justLunged).toBe(true);
    expect(startLunge.harmful).toBe(true);
    expect(startLunge.velocityX).toBe(GLITCH_DEFAULTS.lungeSpeed);

    // Lunge finishes -> enters cooldown
    const toCooldown = stepGlitch(startLunge.state, {
      deltaMs: GLITCH_DEFAULTS.lungeMs,
      dx: 120,
      dy: 0,
    });
    expect(toCooldown.state.phase).toBe('cooldown');
    expect(toCooldown.velocityX).toBe(0);
    expect(toCooldown.harmful).toBe(true);

    // Cooldown finishes -> returns to dormant & harmless
    const reset = stepGlitch(toCooldown.state, {
      deltaMs: GLITCH_DEFAULTS.cooldownMs,
      dx: 300,
      dy: 0,
    });
    expect(reset.state.phase).toBe('dormant');
    expect(reset.harmful).toBe(false);
    expect(reset.velocityX).toBe(0);
  });

  it('aborts a lunge into cooldown if blocked by a wall ahead', () => {
    const lunging = { phase: 'lunge' as const, timerMs: 200, dir: -1 as const };
    const blocked = stepGlitch(lunging, {
      deltaMs: 16,
      dx: -40,
      dy: 0,
      blockedLeft: true,
    });

    expect(blocked.state.phase).toBe('cooldown');
    expect(blocked.velocityX).toBe(0);
  });
});
