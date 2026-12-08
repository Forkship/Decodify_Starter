import { describe, expect, it } from 'vitest';
import { allLevels, nextLevel } from '@/levels/worlds';
import { validateLevel } from '@/utils/validateLevel';

describe('Khulna adventure', () => {
  it('registers four valid stages in progression order', () => {
    const levels = allLevels();
    expect(levels.map(level => level.id)).toEqual(['1-1', '1-2', '1-3', '1-4']);
    for (const level of levels) expect(validateLevel(level).errors).toEqual([]);
    expect(nextLevel('1-2')?.id).toBe('1-3');
    expect(nextLevel('1-3')?.id).toBe('1-4');
    expect(nextLevel('1-4')).toBeUndefined();
  });
  it('places a returning ferry in both new stages', () => {
    for (const level of allLevels().slice(2)) {
      expect(level.objects?.some(object => object.type === 'ferry.jowar' && Number(object.dx) > 0)).toBe(true);
    }
  });
});
