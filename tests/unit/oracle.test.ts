import { describe, expect, it } from 'vitest';
import { oracleFallback, oraclePreview, type OracleContext } from '@/ai/oracle';

function context(overrides: Partial<OracleContext> = {}): OracleContext {
  return {
    levelId: '1-3',
    levelName: 'LATENT SPACE',
    deaths: 0,
    shards: 0,
    shardsTotal: 6,
    seconds: 10,
    boss: false,
    mechanic: 'Press E to make latent geometry solid.',
    ...overrides,
  };
}

describe('oracleFallback', () => {
  it('always returns usable dialogue with no network', () => {
    const lines = oracleFallback(context(), []);

    expect(lines.length).toBeGreaterThan(0);
    expect(lines.every((line) => line.trim().length > 0)).toBe(true);
    expect(lines.join(' ')).toContain('6 shards');
  });

  it('reacts to deaths, shard progress and the boss', () => {
    const rough = oracleFallback(context({ deaths: 7, shards: 6, boss: false }), []);
    expect(rough.join(' ')).toMatch(/7 deletions/);
    expect(rough.join(' ')).toMatch(/Every shard recovered/);

    const boss = oracleFallback(context({ boss: true }), []);
    expect(boss.join(' ')).toContain('The Kernel is not a wall');
  });

  it('merges authored lines without duplicates and stays short', () => {
    const lines = oracleFallback(context(), [
      'Authored one.',
      'Authored one.',
      'Authored two.',
    ]);

    expect(new Set(lines).size).toBe(lines.length);
    expect(lines.length).toBeLessThanOrEqual(7);
    expect(lines).toContain('Authored two.');
  });

  it('preview is pure and does not need a gateway', () => {
    const lines = oraclePreview(context({ deaths: 2 }), ['Hint.']);
    expect(lines).toContain('Hint.');
    expect(lines.join(' ')).toContain('2 deletions');
  });
});
