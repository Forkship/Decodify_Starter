import { test, expect } from 'vitest';
import { CompanionMotion, celebrationPose } from '@/khadok/companionMotion';
import { KitchenBanter } from '@/khadok/kitchenBanter';
test('companion accelerates, settles without overshoot and faces actual travel on reversal', () => {
  const c = new CompanionMotion(200);
  c.step(16.667, 600, 160);
  expect(c.velocity).toBeLessThan(20);
  for (let i = 0; i < 300; i++) c.step(16.667, 600, 160);
  expect(Math.abs(c.x - 534)).toBeLessThan(5);
  expect(c.velocity).toBe(0);
  for (let i = 0; i < 200; i++) c.step(16.667, 200, -160);
  expect(Math.abs(c.x - 266)).toBeLessThan(5);
  expect(c.facing).toBe(-1);
  const x = c.x;
  c.step(0, 1000, 160);
  expect(c.x).toBe(x);
});
test('companion follows the same path at 20 and 60 Hz and never teleports to catch up', () => {
  const a = new CompanionMotion(150),
    b = new CompanionMotion(150);
  for (let i = 0; i < 60; i++) a.step(1000 / 60, 700, 160);
  for (let i = 0; i < 20; i++) b.step(50, 700, 160);
  expect(Math.abs(a.x - b.x)).toBeLessThan(1);
  const x = a.x;
  a.step(10000, 1100, 500);
  expect(a.x - x).toBeLessThanOrEqual(31.1);
});
test('dance has a bounded spring and accessible still pose; banter never repeats immediately', () => {
  for (let ms = 0; ms < 2880; ms += 10) {
    const p = celebrationPose(ms, false);
    expect(p.lift).toBeGreaterThanOrEqual(0);
    expect(p.lift).toBeLessThanOrEqual(16);
    expect(celebrationPose(ms, true)).toEqual({ frame: 0, lift: 0, angle: 0 });
  }
  const b = new KitchenBanter();
  for (const group of ['approach', 'fight', 'escape', 'together'] as const) {
    let last = '';
    for (let i = 0; i < 50; i++) {
      const line = b.next(group, () => 0);
      expect(line).not.toBe(last);
      last = line;
    }
  }
});
test('companion makes one small grounded hop per leader jump and lands without drifting vertically', () => {
  const c = new CompanionMotion(300);
  let peak = 0;
  for (let i = 0; i < 90; i++) {
    c.step(1000 / 60, 360, 0, i < 40);
    peak = Math.max(peak, c.hop);
  }
  expect(peak).toBeGreaterThan(10);
  expect(peak).toBeLessThan(20);
  expect(c.hop).toBe(0);
  c.step(0, 360, 0, true);
  expect(c.hop).toBe(0);
});
