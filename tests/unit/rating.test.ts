import { describe, expect, it } from 'vitest';
import { formatTime, rateRun } from '@/utils/rating';

describe('rating', () => {
  const base = { levelId: '1-1', timeMs: 50_000, deaths: 0, coins: 10, coinTotal: 10 };

  it('rewards fast, deathless, thorough runs', () => {
    expect(rateRun(base)).toBe('S');
    expect(rateRun({ ...base, deaths: 2, coins: 5 })).toBe('A');
    expect(rateRun({ ...base, timeMs: 999_000, deaths: 5, coins: 0 })).toBe('C');
  });

  it('formats time', () => {
    expect(formatTime(83_450)).toBe('1:23.4');
  });
});
