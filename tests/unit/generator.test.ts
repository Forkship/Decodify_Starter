import { describe, expect, it } from 'vitest';
import { generateLevel } from '@/levels/generator';
import { getLevel } from '@/levels/worlds';
import { validateLevel } from '@/utils/validateLevel';

const IDS = ['1-1', '1-2', '1-3', '1-4', '1-5', '2-1', '2-2'];

describe('procedural generator', () => {
  it('generates valid, playable-looking levels for many seeds', () => {
    for (const id of IDS) {
      const template = getLevel(id);
      expect(template, id).toBeTruthy();
      for (let seed = 1; seed <= 60; seed++) {
        const level = generateLevel(template!, seed * 101 + id.length);
        expect(level.map.length, `${id}#${seed} rows`).toBeGreaterThan(0);
        const width = level.map[0].length;
        expect(width, `${id}#${seed} width`).toBeGreaterThanOrEqual(100);
        expect(level.map.every((r) => r.length === width), `${id}#${seed} uniform`).toBe(true);
        const result = validateLevel(level);
        expect(result.errors, `${id}#${seed}: ${result.errors.join('; ')}`).toEqual([]);

        const goal = (level.objects ?? []).find((o) => o.type === 'goal');
        expect(goal, `${id}#${seed} goal`).toBeTruthy();
        const gx = Math.round(Number(goal?.x ?? -1));
        const gy = Math.round(Number(goal?.y ?? -1));
        // goal should be above solid ground
        expect(['#', '=', 'S'].includes(level.map[gy + 1]?.[gx] ?? '.'), `${id}#${seed} goal support`).toBe(true);

        // start should be safe
        expect(level.map[14][2] === '.').toBe(true);
        expect(level.map[15][2]).toBe('#');

        // no impossible wide pit: no more than 4 consecutive non-floor columns in middle
        let run = 0;
        for (let x = 8; x < width - 8; x++) {
          const floor = level.map[15][x] === '#' || level.map[16][x] === '#';
          const bridge = level.map[12][x] === '=' || level.map[11][x] === '=';
          if (!floor && !bridge) run++; else run = 0;
          expect(run, `${id}#${seed} wide pit at ${x}`).toBeLessThanOrEqual(4);
        }
      }
    }
  });

  it('produces different layouts for different seeds', () => {
    const t = getLevel('1-2')!;
    const a = generateLevel(t, 1).map.join('\n');
    const b = generateLevel(t, 2).map.join('\n');
    expect(a).not.toBe(b);
  });

  it('keeps boss arena handcrafted', () => {
    const t = getLevel('2-3')!;
    const g = generateLevel(t, 999);
    expect(g.map).toEqual(t.map);
  });
});
