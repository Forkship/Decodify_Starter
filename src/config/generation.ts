import type { Season } from '@/types';

export interface GenerationConfig {
  width: number;
  height: number;
  maxGap: number;
  minRun: number;
  enemyCount: [number, number];
  coinClusters: number;
  powerups: number;
}

const BASE: Record<string, GenerationConfig> = {
  '1-1': { width: 132, height: 17, maxGap: 3, minRun: 6, enemyCount: [4, 6], coinClusters: 10, powerups: 1 },
  '1-2': { width: 140, height: 17, maxGap: 3, minRun: 6, enemyCount: [5, 7], coinClusters: 11, powerups: 2 },
  '1-3': { width: 140, height: 17, maxGap: 3, minRun: 6, enemyCount: [5, 7], coinClusters: 10, powerups: 2 },
  '1-4': { width: 148, height: 17, maxGap: 3, minRun: 6, enemyCount: [6, 8], coinClusters: 11, powerups: 2 },
  '1-5': { width: 148, height: 17, maxGap: 3, minRun: 6, enemyCount: [6, 8], coinClusters: 11, powerups: 2 },
  '2-1': { width: 152, height: 17, maxGap: 3, minRun: 5, enemyCount: [7, 9], coinClusters: 12, powerups: 2 },
  '2-2': { width: 152, height: 17, maxGap: 3, minRun: 5, enemyCount: [7, 9], coinClusters: 12, powerups: 2 },
};

export function generationFor(levelId: string, season: Season): GenerationConfig {
  const cfg = { ...(BASE[levelId] ?? BASE['1-1']) };
  // Rainy/winter are slower/slippery: keep gaps conservative.
  if (season === 'rainy' || season === 'winter') cfg.maxGap = Math.min(cfg.maxGap, 3);
  else cfg.maxGap = Math.min(cfg.maxGap, 4);
  return cfg;
}
