import { test, expect } from 'vitest';
import { BoliFight } from '../../src/khadok/boliFight';
test('a separate jump avoids a low sweep, lands, and cannot restart in mid-air', () => {
  const fight = new BoliFight();
  fight.cat = 0.4;
  fight.lady = 0.57;
  fight.next = 300;
  expect(fight.leap()).toBe(true);
  expect(fight.leap()).toBe(false);
  for (let i = 0; i < 16; i++) fight.step(20);
  expect(fight.life).toBe(100);
  for (let i = 0; i < 21; i++) fight.step(20);
  expect(fight.jumpMs).toBe(0);
  expect(fight.leap()).toBe(true);
});
test('jump stays locked after defeat or victory', () => {
  expect(new BoliFight(0).leap()).toBe(false);
  expect(new BoliFight(120, 0).leap()).toBe(false);
});
test('a winning airborne kick lands before the award, and Slide Punch stays grounded', () => {
  const fight = new BoliFight(8);
  fight.cat = 0.35;
  fight.lady = 0.52;
  expect(fight.leap()).toBe(true);
  expect(fight.act('slide')).toBe(false);
  expect(fight.cooldown.slide).toBe(0);
  expect(fight.act('kick')).toBe(true);
  for (let n = 0; n < 12; n++) fight.step(20);
  expect(fight.victory).toBeGreaterThan(0);
  expect(fight.jumpHeight).toBeGreaterThan(0.5);
  for (let n = 0; n < 30; n++) fight.step(20);
  expect(fight.jumpHeight).toBe(0);
  expect(fight.move).toBe('');
});
test('a leap clears a sweep but does not block the overhead attack', () => {
  const fight = new BoliFight();
  fight.turn = 2;
  fight.lady = 0.46;
  fight.next = 320;
  fight.leap();
  for (let n = 0; n < 16; n++) fight.step(20);
  expect(fight.life).toBe(70);
});
