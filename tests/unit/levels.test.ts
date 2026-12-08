import { describe, expect, it } from 'vitest';
import { WORLDS } from '@/levels/worlds';
import { validateLevel } from '@/utils/validateLevel';

/** Every object type a level may reference (see src/content/index.ts). */
const KNOWN_TYPES = new Set([
  'coin',
  'goal',
  'enemy.walker',
  'platform.moving',
  'npc.keeper',
  'crystal',
  'crystal.core',
  'checkpoint',
  'hazard.rock',
  'hazard.laser',
  'platform.fade',
  'switch.crystal',
  'gate.crystal',
  'enemy.mushroom',
  'enemy.crawler',
  'enemy.wisp',
  'enemy.spore',
  'enemy.plush',
  'boss.moth',
  'boss.bloom',
  'boss.king',
  'merchant',
  'signpost',
  'pickup.ability',
  'hazard.poison',
]);

const levels = WORLDS.flatMap((world) => world.levels);

describe('registered levels', () => {
  it('has the two starter levels plus the new regions', () => {
    expect(levels.length).toBeGreaterThanOrEqual(3);
  });

  for (const level of levels) {
    describe(level.id, () => {
      it('passes the level validator', () => {
        expect(validateLevel(level, level.id).errors).toEqual([]);
      });

      it('only uses known object types', () => {
        const unknown = (level.objects ?? []).map((o) => o.type).filter((t) => !KNOWN_TYPES.has(t));
        expect(unknown).toEqual([]);
      });

      it('has ground within a few tiles below the player start', () => {
        const { x, y } = level.playerStart;
        const column = [1, 2, 3, 4].map(
          (dy) => level.map[Math.floor(y) + dy]?.[Math.floor(x)] ?? '.',
        );
        expect(column.some((char) => !['.', ' ', '_'].includes(char))).toBe(true);
      });
    });
  }

  it('has unique level ids', () => {
    const ids = levels.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
