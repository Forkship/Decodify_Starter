import { test, expect } from 'vitest';
import { BoliFight } from '../../src/khadok/boliFight';
import { RunnerModel, freshRunner, CHASE_MS, ARENA_ARRIVAL_MS } from '../../src/khadok/runnerState';
const earned = { echo: true, pounce: true, punch: true, vanish: true };
test('arena arrival has a protected breathing beat and starts one undamaged fight afterward', () => {
  const m = new RunnerModel(
    { ...freshRunner(1), stage: 'rescue', clock: 0, elapsed: CHASE_MS },
    earned,
  );
  for (let i = 0; i < ARENA_ARRIVAL_MS / 20 - 1; i++) {
    m.fight.act('jab');
    m.step(20);
  }
  expect(m.state.stage).toBe('rescue');
  expect(m.fight.time).toBe(0);
  expect(m.fight.hp).toBe(120);
  expect(m.fight.life).toBe(100);
  m.step(20);
  expect(m.state.stage).toBe('finale');
  expect(m.state.clock).toBe(0);
});
test('a connected jab chains into a rising kick while a miss retains its recovery', () => {
  const f = new BoliFight();
  f.cat = 0.5;
  f.lady = 0.66;
  f.next = 5000;
  f.act('jab');
  for (let i = 0; i < 10; i++) f.step(20);
  expect(f.hp).toBe(115);
  expect(f.act('kick')).toBe(true);
  expect(f.style).toBe('rising');
  for (let i = 0; i < 12; i++) f.step(20);
  expect(f.hp).toBeLessThan(106);
  expect(f.combo).toBe(2);
  const miss = new BoliFight();
  miss.act('jab');
  for (let i = 0; i < 10; i++) miss.step(20);
  expect(miss.hp).toBe(120);
  expect(miss.act('kick')).toBe(true);
  expect(miss.move).toBe('jab');
});
test('precise guard has a visible counter window and cannot be held forever', () => {
  const f = new BoliFight();
  f.cat = 0.5;
  f.lady = 0.67;
  f.next = 100;
  f.act('guard');
  for (let i = 0; i < 5; i++) f.step(20);
  expect(f.life).toBe(100);
  expect(f.perfectGuard).toBeGreaterThan(0);
  expect(f.counter).toBe(1100);
  for (let i = 0; i < 40; i++) f.step(20);
  expect(f.perfectGuard).toBe(0);
  expect(f.move).toBe('');
});
test('timed dash slips one broom strike but an early dash does not grant lasting immunity', () => {
  const f = new BoliFight();
  f.cat = 0.5;
  f.lady = 0.67;
  f.next = 100;
  f.act('dash');
  for (let i = 0; i < 5; i++) f.step(20);
  expect(f.life).toBe(100);
  expect(f.hit).toBe('guard');
  const early = new BoliFight();
  early.cat = 0.5;
  early.lady = 0.67;
  early.next = 300;
  early.act('dash');
  for (let i = 0; i < 15; i++) early.step(20);
  expect(early.life).toBeLessThan(100);
});
