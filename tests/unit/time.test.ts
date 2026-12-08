import { describe, expect, it } from 'vitest';
import { formatTime } from '@/utils/time';

describe('formatTime', () => {
  it('formats zero', () => {
    expect(formatTime(0)).toBe('0:00.0');
  });

  it('formats tenths with truncation', () => {
    expect(formatTime(7349)).toBe('0:07.3');
  });

  it('formats minutes and exact tenths', () => {
    expect(formatTime(65000)).toBe('1:05.0');
  });

  it('truncates rather than rounds near a second boundary', () => {
    expect(formatTime(720999)).toBe('12:00.9');
  });

  it('rejects negative values', () => {
    expect(formatTime(-1)).toBe('--:--.-');
  });

  it('rejects NaN', () => {
    expect(formatTime(Number.NaN)).toBe('--:--.-');
  });

  it('rejects Infinity', () => {
    expect(formatTime(Number.POSITIVE_INFINITY)).toBe('--:--.-');
  });
});
