import { expect, test } from 'vitest';
import { SoundTrail } from '@/khadok/SoundTrail';
import { StreetRhythm } from '@/khadok/streetState';

test('guided practice is unscored and never depends on a clock', () => {
  const progress = new StreetRhythm(), trail = new SoundTrail(progress);
  expect(trail.choose('tin')).toBe('ignored');
  trail.start();
  expect(trail.choose('bell')).toBe('wrong');
  expect(progress.hits).toBe(0);
  expect(progress.misses).toBe(0);
  expect(trail.choose('tin')).toBe('practice');
  expect(progress.hits).toBe(0);
  expect(trail.choose('tin')).toBe('ignored');
  trail.next();
  expect(trail.choose('tin')).toBe('hit');
  expect(progress.hits).toBe(1);
});

test.each(['relaxed', 'normal', 'hard'] as const)('%s trail completes once with explicit latch breaks', difficulty => {
  const progress = new StreetRhythm(difficulty), trail = new SoundTrail(progress);
  trail.start(); trail.choose('tin'); trail.next();
  let count = 0;
  while (!progress.complete && count++ < 20) {
    if (trail.phase === 'success') trail.next();
    expect(trail.expected).toBeDefined();
    trail.choose(trail.expected!);
  }
  expect(progress.complete).toBe(true);
  expect(progress.misses).toBe(0);
  expect(trail.choose('tin')).toBe('ignored');
});

test('legacy partial checkpoints resume the matching step; wrong choices preserve progress', () => {
  const progress = new StreetRhythm('normal', {round: 1, hits: 2, misses: 1, assisted: false});
  const trail = new SoundTrail(progress);
  expect(trail.practice).toBe(false);
  trail.start();
  expect(trail.expected).toBe('bell');
  expect(trail.choose('tin')).toBe('wrong');
  expect([progress.round, progress.hits, progress.misses]).toEqual([1, 2, 2]);
  expect(trail.choose('bell')).toBe('hit');
  expect(progress.hits).toBe(3);
});
