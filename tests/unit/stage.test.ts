import { describe, expect, it } from 'vitest';
import { computeStageRect, inputMode } from '@/khadok/stage';

describe('computeStageRect', () => {
  it('portrait phone: full-width 16:9 strip in the upper-middle, deck below', () => {
    const r = computeStageRect(390, 844);
    expect(r.orientation).toBe('portrait');
    expect(r).toMatchObject({ x: 0, w: 390, h: 219 });
    // HUD space above, larger control deck below.
    expect(r.y).toBeGreaterThan(100);
    expect(844 - (r.y + r.h)).toBeGreaterThan(r.y);
  });

  it('small portrait phone still fits with a usable deck', () => {
    const r = computeStageRect(320, 568);
    expect(r).toMatchObject({ x: 0, w: 320, h: 180, orientation: 'portrait' });
    expect(r.y + r.h).toBeLessThan(568 - 180);
  });

  it('landscape phone: stage fills height, pillarboxed and centred', () => {
    const r = computeStageRect(844, 390);
    expect(r.orientation).toBe('landscape');
    expect(r.h).toBe(390);
    expect(r.w).toBe(693);
    expect(r.x).toBe(Math.round((844 - 693) / 2));
    expect(r.y).toBe(0);
  });

  it('desktop 16:10: stage fills width, centred vertically', () => {
    const r = computeStageRect(1440, 900);
    expect(r).toMatchObject({ x: 0, w: 1440, h: 810, y: 45, orientation: 'landscape' });
  });

  it('exact 16:9 fills the viewport', () => {
    expect(computeStageRect(1920, 1080)).toMatchObject({ x: 0, y: 0, w: 1920, h: 1080 });
  });

  it('degenerate sizes never produce a zero/negative stage', () => {
    const r = computeStageRect(0, 0);
    expect(r.w).toBeGreaterThan(0);
    expect(r.h).toBeGreaterThan(0);
  });
});

describe('inputMode', () => {
  it('coarse when any pointer is coarse, fine otherwise', () => {
    expect(inputMode(true)).toBe('coarse');
    expect(inputMode(false)).toBe('fine');
  });
});
