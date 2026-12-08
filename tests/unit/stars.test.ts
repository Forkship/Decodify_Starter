import { describe, expect, it } from 'vitest';
import { formatTime, starsFor } from '@/utils/stars';

describe('starsFor', () => {
  it('gives one star for finishing', () => {
    expect(starsFor(0, 20)).toBe(1);
    expect(starsFor(11, 20)).toBe(1);
  });

  it('gives two stars at 60% of the coins', () => {
    expect(starsFor(12, 20)).toBe(2);
    expect(starsFor(19, 20)).toBe(2);
  });

  it('gives three stars for every coin', () => {
    expect(starsFor(20, 20)).toBe(3);
  });

  it('never divides by zero on coinless levels', () => {
    expect(starsFor(0, 0)).toBe(1);
  });
});

describe('formatTime', () => {
  it('formats m:ss', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65_000)).toBe('1:05');
    expect(formatTime(-5)).toBe('0:00');
  });
});
