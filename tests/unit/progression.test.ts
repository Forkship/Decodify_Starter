import { describe, expect, it } from 'vitest';
import {
  isBossLevel,
  nextSelectableLevel,
  selectableLevels,
} from '@/levels/worlds';

describe('level progression', () => {
  it('shows five seasonal levels in World 1', () => {
    expect(selectableLevels(1).map((level) => level.id)).toEqual([
      '1-1',
      '1-2',
      '1-3',
      '1-4',
      '1-5',
    ]);
  });

  it('presents World 2 as boss-only', () => {
    const levels = selectableLevels(2);
    expect(levels).toHaveLength(1);
    expect(levels[0].id).toBe('2-1');
    expect(levels[0].name).toBe('The Error');
    expect(isBossLevel(levels[0])).toBe(true);
  });

  it('unlocks The Error after the last seasonal level', () => {
    expect(nextSelectableLevel('1-1')?.id).toBe('1-2');
    expect(nextSelectableLevel('1-5')?.id).toBe('2-1');
    expect(nextSelectableLevel('2-1')).toBeUndefined();
  });

  it('never routes the carousel to the World 2 test arenas', () => {
    const ids = selectableLevels(2).map((level) => level.id);
    expect(ids).not.toContain('2-2');
    expect(ids).not.toContain('2-3');
  });
});
