import { describe, expect, it } from 'vitest';
import { computeRank, formatElapsed, type RunStats } from '@/systems/RunAnalytics';

const stats = (overrides: Partial<RunStats> = {}): RunStats => ({
  deaths: 0,
  elapsedMs: 0,
  score: 0,
  coins: 0,
  ...overrides,
});

describe('computeRank', () => {
  it('awards each rank at its threshold', () => {
    expect(computeRank(stats({ score: 1_500 }))).toBe('S');
    expect(computeRank(stats({ score: 1_000 }))).toBe('A');
    expect(computeRank(stats({ score: 500 }))).toBe('B');
    expect(computeRank(stats({ score: 499 }))).toBe('C');
  });

  it('uses inclusive boundaries for each rank threshold', () => {
    expect(computeRank(stats({ score: 1_499.99 }))).toBe('A');
    expect(computeRank(stats({ score: 999.99 }))).toBe('B');
    expect(computeRank(stats({ score: 499.99 }))).toBe('C');
  });

  it('applies coin bonuses and death and time penalties', () => {
    expect(computeRank(stats({ score: 990, coins: 1 }))).toBe('A');
    expect(computeRank(stats({ score: 1_500, deaths: 1 }))).toBe('A');
    expect(computeRank(stats({ score: 1_500, elapsedMs: 1_000_000 }))).toBe('A');
  });

  it('treats negative and non-finite values as zero', () => {
    expect(
      computeRank(
        stats({
          deaths: Number.POSITIVE_INFINITY,
          elapsedMs: Number.NaN,
          score: Number.NEGATIVE_INFINITY,
          coins: -10,
        }),
      ),
    ).toBe('C');
    expect(computeRank(stats({ score: 1_500, deaths: Number.NaN }))).toBe('S');
  });
});

describe('formatElapsed', () => {
  it('formats elapsed time as mm:ss.t', () => {
    expect(formatElapsed(0)).toBe('00:00.0');
    expect(formatElapsed(1_234)).toBe('00:01.2');
    expect(formatElapsed(59_999)).toBe('00:59.9');
    expect(formatElapsed(60_000)).toBe('01:00.0');
    expect(formatElapsed(3_661_200)).toBe('61:01.2');
  });

  it('formats negative and non-finite values safely as zero', () => {
    expect(formatElapsed(-1)).toBe('00:00.0');
    expect(formatElapsed(Number.NaN)).toBe('00:00.0');
    expect(formatElapsed(Number.POSITIVE_INFINITY)).toBe('00:00.0');
  });
});
