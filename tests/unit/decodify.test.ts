import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  assembleCipherLevel,
  fetchAdaptiveHint,
  generateCipherStage,
} from '@/ai/decodifyAi';
import { WORLDS, allLevels, getLevel } from '@/levels/worlds';
import { SaveManager, type StorageLike } from '@/systems/SaveManager';
import { validateLevel } from '@/utils/validateLevel';

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe('Decodify Signal & Phase', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registers all 7 campaign levels across 3 worlds and every level validates cleanly', () => {
    expect(WORLDS).toHaveLength(3);
    expect(allLevels().map((l) => l.id)).toEqual(
      expect.arrayContaining(['1-1', '1-2', '1-3', '2-1', '2-2', '3-1', '3-2']),
    );

    for (const id of ['1-1', '1-2', '1-3', '2-1', '2-2', '3-1', '3-2']) {
      const level = getLevel(id);
      expect(level, `missing level ${id}`).toBeDefined();
      const result = validateLevel(level, id);
      expect(result.errors, `errors in ${id}: ${result.errors.join(', ')}`).toEqual([]);
    }
  });

  it('assembles a valid, inverted-phase Cipher Stage from a chunk blueprint', () => {
    const level = assembleCipherLevel({
      title: 'Test Cipher',
      theme: 'cipher',
      chunks: ['phase-bridge', 'drone-run', 'dual-switch'],
      invertPhase: true,
      hint: 'Test hint',
      npcLines: ['Line one', 'Line two'],
    });

    expect(validateLevel(level, 'ai-cipher').errors).toEqual([]);
    expect(level.objects?.some((o) => o.type === 'checkpoint')).toBe(true);
    expect(level.objects?.some((o) => o.type === 'goal')).toBe(true);
    expect(level.objects?.some((o) => o.type === 'phase.block' && o.phase === 'beta')).toBe(true);
  });

  it('falls back cleanly offline when AI gateway fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network offline')));

    const stage = await generateCipherStage();
    expect(stage.fromAi).toBe(false);
    expect(validateLevel(stage.level, 'ai-cipher').errors).toEqual([]);

    const hint = await fetchAdaptiveHint({ levelId: '2-1', levelName: 'Phase Shift', deaths: 3 });
    expect(hint.fromAi).toBe(false);
    expect(hint.text).toContain('Alpha');
  });

  it('persists optional shards and bestTimeMs in SaveManager without breaking v1 records', () => {
    const storage = memoryStorage();
    const save = new SaveManager(storage);
    save.recordBest('2-1', { coins: 5, score: 400, shards: 2, bestTimeMs: 42000 });
    save.recordBest('2-1', { coins: 8, score: 300, shards: 1, bestTimeMs: 31500 });

    expect(save.bestFor('2-1')).toEqual({ coins: 8, score: 400, shards: 2, bestTimeMs: 31500 });
  });
});
