import { describe, expect, it } from 'vitest';
import { ABILITIES, UPGRADES, upgradeCost } from '@/config/upgrades';

describe('merchant upgrades', () => {
  it('sells the five required upgrades', () => {
    expect(UPGRADES.map((u) => u.name)).toEqual([
      'Sharpened Blade',
      'Vitality Heart',
      'Swift Boots',
      'Soul Collector',
      'Flame Mastery',
    ]);
  });

  it('gets more expensive with each level and stops at the maximum', () => {
    for (const def of UPGRADES) {
      const costs: number[] = [];
      for (let level = 0; level < def.maxLevel; level++) costs.push(upgradeCost(def, level) ?? -1);
      expect(costs.every((c) => c > 0)).toBe(true);
      expect([...costs].sort((a, b) => a - b)).toEqual(costs);
      expect(upgradeCost(def, def.maxLevel)).toBeNull();
    }
  });
});

describe('abilities', () => {
  it('uses F, Q and X so Z stays jump', () => {
    expect(ABILITIES.map((a) => a.key)).toEqual(['F', 'Q', 'X']);
  });

  it('Unstoppable Form lasts about five seconds', () => {
    expect(ABILITIES.find((a) => a.id === 'unstoppable')?.durationMs).toBe(5000);
  });
});
