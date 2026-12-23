import type { BossWeatherPhase } from '@/config/bossBackdrop';

export const BOSS_TUNING = {
  name: 'THE ERROR',
  hp: 6,
  patrolSpeed: 48,
  /** How long the boss attacks before it becomes vulnerable. */
  attackMs: 2600,
  /** Window where a stomp deals damage. */
  vulnerableMs: 2000,
  /** Gap between thrown volleys while attacking. */
  shotIntervalMs: 850,
  projectileSpeed: 330,
  projectileLift: 150,
  projectileLifeMs: 5200,
  /** Projectiles per volley, and the wider fan used in the final phase. */
  shotsPerVolley: 2,
  finalPhaseShots: 3,
  /** Half-angle between projectiles in a fan, in degrees. */
  spreadDegrees: 9,
  /**
   * Weather applied after each non-lethal hit (5 HP down to 1 HP). The arena
   * opens in Summer from the level definition, then cycles the remaining
   * seasons and ends with all five mixed for the final 1 HP phase. The killing
   * blow leaves the mixed weather playing through the defeat animation.
   */
  phases: [
    'autumn',
    'winter',
    'spring',
    'rainy',
    'mixed',
  ] as const satisfies readonly BossWeatherPhase[],
  /** Faster projectiles in the last phase (1 HP remaining, mixed weather). */
  finalPhaseSpeedMul: 1.25,
  /** How long the defeat animation plays in the mixed-weather finale. */
  defeatMs: 2200,
} as const;
