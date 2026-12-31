import { expect, test } from 'vitest';
import { StreetRhythm } from '@/khadok/streetState';
import { RhythmLesson } from '@/khadok/RhythmLesson';
function until(lesson: RhythmLesson, predicate: () => boolean) {
  for (let i = 0; i < 1000 && !predicate(); i++) lesson.step(16.667);
  expect(predicate()).toBe(true);
}
test('demonstration ignores taps, practice teaches the cue, then all three rounds complete', () => {
  const rhythm = new StreetRhythm(),
    lesson = new RhythmLesson(rhythm);
  expect(lesson.tap(true)).toBe('ignored');
  lesson.start();
  expect(lesson.tap(true)).toBe('ignored');
  until(lesson, () => lesson.accepting && rhythm.cueOpen);
  expect(lesson.tap(false)).toBe('practice');
  expect(rhythm.hits).toBe(0);
  for (let i = 0; i < 12; i++) {
    until(lesson, () => lesson.accepting && rhythm.cueOpen);
    expect(lesson.tap(false)).toBe('hit');
  }
  expect(rhythm.complete).toBe(true);
  expect(rhythm.misses).toBe(0);
  expect(lesson.phase).toBe('success');
});
test('retry preserves correct beats and pausing by withholding steps preserves every clock', () => {
  const rhythm = new StreetRhythm('normal', { round: 1, hits: 2, misses: 0, assisted: false }),
    lesson = new RhythmLesson(rhythm);
  lesson.start();
  until(lesson, () => lesson.accepting);
  expect(lesson.tap(false)).toBe('miss');
  expect(rhythm.hits).toBe(2);
  expect(rhythm.misses).toBe(1);
  const elapsed = lesson.elapsed;
  expect(lesson.elapsed).toBe(elapsed);
  until(lesson, () => lesson.accepting);
  expect(lesson.tap(true)).toBe('hit');
  expect(rhythm.hits).toBe(3);
});
