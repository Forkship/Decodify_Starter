import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateLevel } from '@/utils/validateLevel';

const DIR = join(process.cwd(), 'src/levels/world1');
const files = readdirSync(DIR).filter((f) => f.endsWith('.json') && !f.startsWith('_'));

/** Every `type` a level may use. Keep in sync with src/content/index.ts. */
const KNOWN_TYPES = new Set([
  'coin',
  'goal',
  'npc.keeper',
  'enemy.walker',
  'enemy.slime',
  'enemy.bat',
  'hazard.saw',
  'hazard.vent',
  'platform.moving',
  'platform.falling',
  'checkpoint',
  'pickup.heart',
  'pickup.skygem',
]);

describe('shipped levels', () => {
  it('finds the four Quest levels', () => {
    expect(files.sort()).toEqual(['1-1.json', '1-2.json', '1-3.json', '1-4.json']);
  });

  for (const file of files) {
    const level = JSON.parse(readFileSync(join(DIR, file), 'utf8'));

    describe(file, () => {
      it('passes the validator', () => {
        const { errors } = validateLevel(level, file);
        expect(errors).toEqual([]);
      });

      it('only uses registered object types', () => {
        for (const object of level.objects) expect(KNOWN_TYPES.has(object.type)).toBe(true);
      });

      it('has coins to earn stars with', () => {
        const coins = level.objects.filter((o: { type: string }) => o.type === 'coin');
        expect(coins.length).toBeGreaterThan(5);
      });

      it('puts a checkpoint on every long level', () => {
        const checkpoints = level.objects.filter((o: { type: string }) => o.type === 'checkpoint');
        expect(checkpoints.length).toBeGreaterThan(0);
      });

      it('keeps every object inside the map', () => {
        const width = level.map[0].length;
        const height = level.map.length;
        for (const o of level.objects) {
          expect(o.x).toBeGreaterThanOrEqual(0);
          expect(o.x).toBeLessThan(width);
          expect(o.y).toBeGreaterThanOrEqual(0);
          expect(o.y).toBeLessThan(height);
        }
      });
    });
  }

  it('makes only the frost level icy', () => {
    const frost = JSON.parse(readFileSync(join(DIR, '1-3.json'), 'utf8'));
    expect(frost.ice).toBe(true);
    const meadow = JSON.parse(readFileSync(join(DIR, '1-1.json'), 'utf8'));
    expect(meadow.ice).toBeUndefined();
  });
});
