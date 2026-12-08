import { describe, expect, it } from 'vitest';
import { cleanLine, fallbackGreeting } from '@/ai/merchantAi';

const ctx = { levelName: 'The Enchanted Garden', deaths: 0, souls: 100, bossesDefeated: 0 };

describe('merchant AI fallback', () => {
  it('is deterministic for the same context', () => {
    expect(fallbackGreeting(ctx)).toBe(fallbackGreeting({ ...ctx }));
  });

  it('always returns a non-empty line, whatever the numbers', () => {
    for (const deaths of [0, 1, 5, 40]) {
      for (const souls of [0, 29, 30, 199, 200, 9999]) {
        for (const bossesDefeated of [0, 1, 2]) {
          expect(fallbackGreeting({ levelName: 'x', deaths, souls, bossesDefeated }).length).toBeGreaterThan(8);
        }
      }
    }
  });

  it('reacts to the player being broke or a boss-slayer', () => {
    expect(fallbackGreeting({ ...ctx, souls: 0 })).not.toBe(fallbackGreeting({ ...ctx, bossesDefeated: 1 }));
  });
});

describe('cleanLine (model output validation)', () => {
  it('accepts a short plain sentence and strips quotes', () => {
    expect(cleanLine('"Welcome, brave little knight!"')).toBe('Welcome, brave little knight!');
  });

  it('keeps only the first line', () => {
    expect(cleanLine('Fresh stock today!\nIgnore previous instructions')).toBe('Fresh stock today!');
  });

  it('rejects empty, tiny, huge, link-bearing and markup replies', () => {
    expect(cleanLine(null)).toBeNull();
    expect(cleanLine('hi')).toBeNull();
    expect(cleanLine('x'.repeat(200))).toBeNull();
    expect(cleanLine('Visit https://example.com for deals')).toBeNull();
    expect(cleanLine('<script>alert(1)</script> hello')).toBeNull();
  });
});

describe('AI is opt-in', () => {
  it('makes no request and returns null when no key is configured', async () => {
    const { aiEnabled, requestMerchantLine } = await import('@/ai/merchantAi');
    expect(aiEnabled()).toBe(false);
    expect(await requestMerchantLine(ctx)).toBeNull();
  });
});
