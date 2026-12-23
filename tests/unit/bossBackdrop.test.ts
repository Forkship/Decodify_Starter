import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BOSS_BACKDROP,
  BOSS_PHASES,
  BOSS_SKY_STOPS,
  bossBackdropAssets,
  bossPhaseForSeason,
  type BossPhase,
} from '@/config/bossBackdrop';
import { BOSS_COVER_CARD } from '@/config/backdrops';
import { BOSS_TUNING } from '@/config/boss';
import { SEASON_ORDER } from '@/config/seasons';

function pngSize(path: string): { width: number; height: number } {
  const file = readFileSync(path);
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
}

describe('boss arena backdrop config', () => {
  it('maps level seasons onto the boss phases', () => {
    expect(bossPhaseForSeason('spring')).toBe('spring');
    expect(bossPhaseForSeason('summer')).toBe('summer');
    expect(bossPhaseForSeason(undefined)).toBe('summer');
    expect(bossPhaseForSeason('autumn')).toBe('autumn');
    expect(bossPhaseForSeason('winter')).toBe('winter');
    expect(bossPhaseForSeason('rainy')).toBe('rainy');
  });

  it('has weather and focal art for every phase in fight order', () => {
    expect(Object.keys(BOSS_BACKDROP.phases).sort()).toEqual([...BOSS_PHASES].sort());
    expect(BOSS_PHASES[0]).toBe('summer');
    expect(BOSS_PHASES[BOSS_PHASES.length - 1]).toBe('victory');
    for (const phase of BOSS_TUNING.phases) {
      expect(BOSS_PHASES).toContain(phase as BossPhase);
    }
  });

  it('gives the boss six HP states: opening summer, every season once, then mixed', () => {
    expect(BOSS_TUNING.hp).toBe(6);
    expect(BOSS_TUNING.phases).toHaveLength(BOSS_TUNING.hp - 1);
    expect(BOSS_TUNING.phases).toEqual(['autumn', 'winter', 'spring', 'rainy', 'mixed']);
    const opening = bossPhaseForSeason('summer');
    const seasons = BOSS_TUNING.phases.filter((phase) => phase !== 'mixed');
    expect(new Set([opening, ...seasons])).toEqual(new Set(SEASON_ORDER));
    expect(BOSS_TUNING.phases[BOSS_TUNING.phases.length - 1]).toBe('mixed');
  });

  it('gives every layer a unique texture key', () => {
    const keys = bossBackdropAssets().map((layer) => layer.texture);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('ships every layer under public/ at the Figma frame size', () => {
    for (const layer of bossBackdropAssets()) {
      const path = resolve(process.cwd(), 'public', layer.path);
      expect(existsSync(path), layer.path).toBe(true);
      expect(pngSize(path), layer.path).toEqual({
        width: BOSS_BACKDROP.width,
        height: BOSS_BACKDROP.height,
      });
    }
  });

  it('ships the level-select cover at the card art size', () => {
    const path = resolve(process.cwd(), 'public', BOSS_COVER_CARD.path);
    expect(existsSync(path)).toBe(true);
    expect(pngSize(path)).toEqual({ width: 550, height: 280 });
  });

  it('orders the twilight sky gradient stops from top to bottom', () => {
    expect(BOSS_SKY_STOPS[0].offset).toBe(0);
    expect(BOSS_SKY_STOPS[BOSS_SKY_STOPS.length - 1].offset).toBe(1);
    for (let i = 1; i < BOSS_SKY_STOPS.length; i++) {
      expect(BOSS_SKY_STOPS[i].offset).toBeGreaterThan(BOSS_SKY_STOPS[i - 1].offset);
    }
  });
});
