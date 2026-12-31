import { test, expect } from 'vitest';
import { LandingDamage } from '@/khadok/landingDamage';
test('a long real landing damages once and ordinary jumps do not', () => {
  const f = new LandingDamage();
  f.reset(500);
  f.step(420, false);
  f.step(390, false);
  f.step(430, false);
  expect(f.step(500, true)).toBe(false);
  f.reset(100);
  f.step(110, false);
  f.step(220, false);
  f.step(340, false);
  f.step(450, false);
  expect(f.step(510, true)).toBe(true);
  expect(f.step(510, true)).toBe(false);
});
test('scene entry and teleports are harmless', () => {
  const f = new LandingDamage();
  expect(f.step(1000, true)).toBe(false);
  f.reset(100);
  expect(f.step(1000, true)).toBe(false);
  f.step(1010, false);
  expect(f.step(1100, true)).toBe(false);
});
