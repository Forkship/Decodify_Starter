/**
 * Star rating for a finished level:
 *   1 star  = reached the goal
 *   2 stars = collected at least 60% of the coins
 *   3 stars = collected every coin
 */
export function starsFor(coins: number, totalCoins: number): number {
  if (totalCoins > 0 && coins >= totalCoins) return 3;
  if (totalCoins > 0 && coins >= totalCoins * 0.6) return 2;
  return 1;
}

/** Format milliseconds as m:ss. */
export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
