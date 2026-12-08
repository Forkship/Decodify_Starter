import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STREAM_FORCE,
  isValidStreamDirection,
  parseZoneStreamConfig,
  stepZoneStream,
} from '@/utils/zoneStream';

describe('zoneStream pure logic', () => {
  it('applies no velocity change when outside the zone', () => {
    const res = stepZoneStream({
      vx: 120,
      vy: -80,
      inside: false,
      dx: 1,
      dy: -1,
      force: 900,
      deltaMs: 16.67,
      maxSpeed: 583,
    });

    expect(res.applied).toBe(false);
    expect(res.vx).toBe(120);
    expect(res.vy).toBe(-80);
  });

  it('applies positive horizontal acceleration', () => {
    const res = stepZoneStream({
      vx: 0,
      vy: 20,
      inside: true,
      dx: 1,
      dy: 0,
      force: 900,
      deltaMs: 100,
      maxSpeed: 583,
    });

    expect(res.applied).toBe(true);
    expect(res.vx).toBeCloseTo(90, 5);
    expect(res.vy).toBe(20);
  });

  it('applies negative horizontal acceleration', () => {
    const res = stepZoneStream({
      vx: 30,
      vy: 0,
      inside: true,
      dx: -1,
      dy: 0,
      force: 900,
      deltaMs: 100,
      maxSpeed: 583,
    });

    expect(res.applied).toBe(true);
    expect(res.vx).toBeCloseTo(-60, 5);
    expect(res.vy).toBe(0);
  });

  it('applies positive and negative vertical acceleration', () => {
    const down = stepZoneStream({
      vx: 15,
      vy: 0,
      inside: true,
      dx: 0,
      dy: 1,
      force: 900,
      deltaMs: 100,
      maxSpeed: 583,
    });
    expect(down.applied).toBe(true);
    expect(down.vx).toBe(15);
    expect(down.vy).toBeCloseTo(90, 5);

    const up = stepZoneStream({
      vx: 15,
      vy: 40,
      inside: true,
      dx: 0,
      dy: -1,
      force: 900,
      deltaMs: 100,
      maxSpeed: 583,
    });
    expect(up.applied).toBe(true);
    expect(up.vx).toBe(15);
    expect(up.vy).toBeCloseTo(-50, 5);
  });

  it('supports diagonal directions with normalized directional impulse', () => {
    const res = stepZoneStream({
      vx: 0,
      vy: 0,
      inside: true,
      dx: 1,
      dy: -1,
      force: 900,
      deltaMs: 100,
      maxSpeed: 583,
    });

    const expectedAxis = 90 / Math.SQRT2;
    expect(res.applied).toBe(true);
    expect(res.vx).toBeCloseTo(expectedAxis, 5);
    expect(res.vy).toBeCloseTo(-expectedAxis, 5);
    expect(Math.hypot(res.vx, res.vy)).toBeCloseTo(90, 5);
  });

  it('converts millisecond delta accurately (~15 px/s at force=900 and delta=16.67ms)', () => {
    const res = stepZoneStream({
      vx: 0,
      vy: 0,
      inside: true,
      dx: 1,
      dy: 0,
      force: 900,
      deltaMs: 16.67,
      maxSpeed: 583,
    });

    expect(res.applied).toBe(true);
    expect(res.vx).toBeCloseTo(15.003, 3);
    expect(res.vy).toBe(0);
  });

  it('caps total velocity magnitude (not just per-axis) across sustained force and diagonals', () => {
    const cap = 583;
    let vx = 0;
    let vy = 0;

    for (let i = 0; i < 200; i++) {
      const next = stepZoneStream({
        vx,
        vy,
        inside: true,
        dx: 1,
        dy: -1,
        force: 900,
        deltaMs: 16.67,
        maxSpeed: cap,
      });
      vx = next.vx;
      vy = next.vy;
      expect(Math.hypot(vx, vy)).toBeLessThanOrEqual(cap + 1e-6);
    }

    expect(Math.hypot(vx, vy)).toBeCloseTo(cap, 4);
    expect(vx).toBeLessThan(cap);
    expect(Math.abs(vy)).toBeLessThan(cap);
    expect(vx).toBeCloseTo(-vy, 4);
  });

  it('preserves existing velocity and direction when no force is applied', () => {
    const res = stepZoneStream({
      vx: -180,
      vy: 240,
      inside: true,
      dx: 1,
      dy: 0,
      force: 0,
      deltaMs: 16.67,
      maxSpeed: 583,
    });

    expect(res.applied).toBe(false);
    expect(res.vx).toBe(-180);
    expect(res.vy).toBe(240);
    expect(Math.atan2(res.vy, res.vx)).toBeCloseTo(Math.atan2(240, -180), 6);
  });

  it('ignores zero and negative frame deltas', () => {
    const zero = stepZoneStream({
      vx: 50,
      vy: -30,
      inside: true,
      dx: 0,
      dy: -1,
      force: 900,
      deltaMs: 0,
      maxSpeed: 583,
    });
    expect(zero).toEqual({ vx: 50, vy: -30, applied: false });

    const negative = stepZoneStream({
      vx: 50,
      vy: -30,
      inside: true,
      dx: 0,
      dy: -1,
      force: 900,
      deltaMs: -16,
      maxSpeed: 583,
    });
    expect(negative).toEqual({ vx: 50, vy: -30, applied: false });
  });

  it('rejects zero-vector and out-of-range directions and validates stream config', () => {
    const invalidDirs: Array<[number, number]> = [
      [0, 0],
      [2, 0],
      [-2, 1],
      [0, 1.5],
      [Number.NaN, 1],
      [1, Number.POSITIVE_INFINITY],
    ];

    for (const [dx, dy] of invalidDirs) {
      expect(isValidStreamDirection(dx, dy)).toBe(false);
      const res = stepZoneStream({
        vx: 40,
        vy: -20,
        inside: true,
        dx,
        dy,
        force: 900,
        deltaMs: 16.67,
        maxSpeed: 583,
      });
      expect(res).toEqual({ vx: 40, vy: -20, applied: false });
    }

    expect(parseZoneStreamConfig({ w: 4, h: 3, dx: 1, dy: 0 })).toEqual({
      valid: true,
      config: { w: 4, h: 3, dx: 1, dy: 0, force: DEFAULT_STREAM_FORCE },
    });
    expect(parseZoneStreamConfig({ w: 0, h: 3, dx: 1, dy: 0 }).valid).toBe(false);
    expect(parseZoneStreamConfig({ w: 4, h: -1, dx: 1, dy: 0 }).valid).toBe(false);
    expect(parseZoneStreamConfig({ w: 4, h: 3, dx: 0, dy: 0 }).valid).toBe(false);
    expect(parseZoneStreamConfig({ w: 4, h: 3, dx: 2, dy: 0 }).valid).toBe(false);
    expect(parseZoneStreamConfig({ w: 4, h: 3, dx: 1, dy: 0, force: 0 }).valid).toBe(false);
  });
});
