import { beforeEach, describe, expect, it } from 'vitest';
import { generateLevel } from '@/levels/generator';
import { WORLDS, getLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';

const SEASONAL_TEMPLATES = ['1-1', '1-2', '1-3', '1-4', '1-5'];

describe('seasonal pickups', () => {
  it('static level files only place bottles in summer and coffee in winter', () => {
    for (const world of WORLDS) {
      for (const level of world.levels) {
        const objects = level.objects ?? [];
        const bottles = objects.filter((object) => object.type === 'pickup.bottle');
        const coffees = objects.filter((object) => object.type === 'pickup.coffee');
        if (level.season !== 'summer') {
          expect(bottles, `${level.id} bottles`).toEqual([]);
        }
        if (level.season !== 'winter') {
          expect(coffees, `${level.id} coffees`).toEqual([]);
        }
      }
    }
  });

  it('generated levels never place drinks out of season', () => {
    for (const id of SEASONAL_TEMPLATES) {
      const template = getLevel(id)!;
      expect(template).toBeTruthy();
      for (let seed = 1; seed <= 60; seed++) {
        const level = generateLevel(template, seed * 97 + id.length);
        const objects = level.objects ?? [];
        const bottles = objects.filter((object) => object.type === 'pickup.bottle');
        const coffees = objects.filter((object) => object.type === 'pickup.coffee');
        if (template.season !== 'summer') {
          expect(bottles, `${id}#${seed} bottles`).toEqual([]);
        }
        if (template.season !== 'winter') {
          expect(coffees, `${id}#${seed} coffees`).toEqual([]);
        }
      }
      if (template.season === 'summer' || template.season === 'winter') {
        const level = generateLevel(template, 12345);
        const drink = template.season === 'summer' ? 'pickup.bottle' : 'pickup.coffee';
        expect(
          (level.objects ?? []).some((object) => object.type === drink),
          `${id} has seasonal drinks`,
        ).toBe(true);
      }
    }
  });
});

describe('collected collectible persistence', () => {
  beforeEach(() => {
    gameState.reset();
  });

  it('remembers collected coin ids within the current level', () => {
    gameState.startRun('1-1');
    expect(gameState.isCollected('1-1:coin:3')).toBe(false);
    gameState.markCollected('1-1:coin:3');
    expect(gameState.isCollected('1-1:coin:3')).toBe(true);
  });

  it('clears collected ids when entering a level fresh or starting a run', () => {
    gameState.startRun('1-1');
    gameState.markCollected('1-1:coin:3');
    gameState.startLevel('1-2');
    expect(gameState.isCollected('1-1:coin:3')).toBe(false);

    gameState.markCollected('1-2:coin:1');
    gameState.startRun('1-1');
    expect(gameState.isCollected('1-2:coin:1')).toBe(false);
  });

  it('preserves the run seed until the next fresh level entry', () => {
    gameState.startRun('1-2');
    expect(gameState.runSeed).toBeNull();
    gameState.runSeed = 424242;
    gameState.startRun('1-2');
    expect(gameState.runSeed).toBeNull();
  });
});
