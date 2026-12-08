/** End-of-level rating. Pure, so it is easy to test. */
export type Rank = 'S' | 'A' | 'B' | 'C';

/** Target time per level, seconds. */
const PAR: Record<string, number> = { '1-1': 75, '1-2': 150, '1-3': 210, '1-4': 240 };

export interface RatingInput {
  levelId: string;
  timeMs: number;
  deaths: number;
  coins: number;
  coinTotal: number;
}

/** Up to 40 points for time, 35 for staying alive, 25 for coins. */
export function rateRun(run: RatingInput): Rank {
  const par = (PAR[run.levelId] ?? 180) * 1000;
  const time = run.timeMs <= par ? 40 : run.timeMs <= par * 1.6 ? 25 : 10;
  const alive = Math.max(0, 35 - run.deaths * 12);
  const coins = run.coinTotal > 0 ? 25 * Math.min(1, run.coins / run.coinTotal) : 25;
  const total = time + alive + coins;
  return total >= 85 ? 'S' : total >= 63 ? 'A' : total >= 45 ? 'B' : 'C';
}

export function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}.${Math.floor((ms % 1000) / 100)}`;
}
