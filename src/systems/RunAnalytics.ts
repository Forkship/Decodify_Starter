const RANK_S_THRESHOLD = 1_500;
const RANK_A_THRESHOLD = 1_000;
const RANK_B_THRESHOLD = 500;
const COIN_RANK_BONUS = 10;
const DEATH_RANK_PENALTY = 150;
const TIME_RANK_PENALTY_PER_SECOND = 0.5;
const MAX_SAFE_STAT = Number.MAX_SAFE_INTEGER;

export interface RunStats {
  deaths: number;
  elapsedMs: number;
  score: number;
  coins: number;
}

function safeStat(value: number): number {
  return Number.isFinite(value) ? Math.min(MAX_SAFE_STAT, Math.max(0, value)) : 0;
}

export function computeRank(stats: RunStats): 'S' | 'A' | 'B' | 'C' {
  const rankScore =
    safeStat(stats.score) +
    safeStat(stats.coins) * COIN_RANK_BONUS -
    safeStat(stats.deaths) * DEATH_RANK_PENALTY -
    (safeStat(stats.elapsedMs) / 1_000) * TIME_RANK_PENALTY_PER_SECOND;

  if (rankScore >= RANK_S_THRESHOLD) return 'S';
  if (rankScore >= RANK_A_THRESHOLD) return 'A';
  if (rankScore >= RANK_B_THRESHOLD) return 'B';
  return 'C';
}

export function formatElapsed(ms: number): string {
  const safeMs = Math.floor(safeStat(ms));
  const tenths = Math.floor(safeMs / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor(tenths / 10) % 60;
  const tenth = tenths % 10;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenth}`;
}
