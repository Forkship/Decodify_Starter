import { describe, it, expect } from 'vitest';
import {
  chasePoint,
  chasePair,
  cinemaShot,
  cinemaShots,
  CHASE_GROUND_SPEED,
} from '../../src/khadok/runnerCamera';
describe('elevated chase camera', () => {
  for (const [w, h] of [
    [1440, 900],
    [412, 915],
    [915, 412],
  ])
    it(`keeps both complete cats inside their shared lane at ${w}×${h}`, () => {
      for (let lane = -1; lane <= 1; lane += 0.025) {
        const pair = chasePair(w, h, lane),
          left = chasePoint(w, h, lane - 0.5, 0.91).x,
          right = chasePoint(w, h, lane + 0.5, 0.91).x;
        expect(pair.tuki.x - (pair.catWidth * 5) / 12).toBeGreaterThan(left);
        expect(pair.mimo.x + pair.catWidth / 2).toBeLessThan(right);
        expect(pair.mimo.x - pair.catWidth / 2).toBeGreaterThan(
          pair.tuki.x + (pair.catWidth * 5) / 12,
        );
        expect((pair.mimo.x + pair.tuki.x) / 2).toBeCloseTo(chasePoint(w, h, lane, 0.91).x);
      }
    });
  it('keeps the projected vanishing point aligned with the cover-cropped plates', () => {
    expect(chasePoint(412, 839, 0, 0).y / 839).toBeCloseTo(0.145);
    expect(chasePoint(915, 412, 0, 0).y / 412).toBeGreaterThanOrEqual(0.08);
    expect(chasePoint(915, 412, 0, 0).y / 412).toBeLessThan(0.1);
  });
  it('moves the street and collision approach at the same world speed', () => {
    const far = chasePoint(1440, 900, 0, 0.91 * (1 - 3000 / 7000));
    const near = chasePoint(1440, 900, 0, 0.91 * (1 - 2000 / 7000));
    expect(far.distance - near.distance).toBeCloseTo(CHASE_GROUND_SPEED * 1000);
  });
  for (const [w, h] of [
    [1440, 900],
    [412, 915],
    [915, 412],
  ]) {
    it(`keeps the three collision lanes visible and aligned at ${w}×${h}`, () => {
      const lanes = [-1, 0, 1].map((l) => chasePoint(w, h, l, 0.91));
      expect(lanes[0].x).toBeGreaterThan(0);
      expect(lanes[2].x).toBeLessThan(w);
      expect(lanes[1].x).toBeCloseTo(w / 2);
      expect(lanes[0].y).toBeCloseTo(lanes[2].y);
      for (const p of lanes) {
        expect(p.y).toBeGreaterThan(h * 0.65);
        expect(p.y).toBeLessThan(h * 0.82);
      }
    });
    it(`approaches the player continuously with increasing scale at ${w}×${h}`, () => {
      let previous = chasePoint(w, h, 1, 0);
      for (let i = 1; i <= 100; i++) {
        const p = chasePoint(w, h, 1, i / 100);
        expect(p.y).toBeGreaterThan(previous.y);
        expect(p.x).toBeGreaterThan(previous.x);
        expect(p.scale).toBeGreaterThanOrEqual(previous.scale);
        previous = p;
      }
    });
  }
  it('covers the existing 24 second checkpoint timeline with fifteen short authored shots', () => {
    expect(cinemaShots).toHaveLength(15);
    expect(cinemaShots[0].at).toBe(0);
    expect(cinemaShots.at(-1)?.end).toBe(24000);
    cinemaShots.forEach((s, i) => {
      expect(s.end - s.at).toBeLessThanOrEqual(2200);
      expect(cinemaShot(s.at).id).toBe(s.id);
      if (i) expect(s.at).toBe(cinemaShots[i - 1].end);
    });
    expect(cinemaShot(23999).id).toBe('title');
  });
});
