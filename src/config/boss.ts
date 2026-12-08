export const BOSS_TUNING = {
  name: 'THE ERROR',
  hp: 3,
  patrolSpeed: 48,
  /** How long the boss attacks before it becomes vulnerable. */
  attackMs: 2600,
  /** Window where a stomp deals damage. */
  vulnerableMs: 2000,
  /** Gap between thrown projectiles while attacking. */
  shotIntervalMs: 900,
  projectileSpeed: 230,
  projectileLift: 240,
  projectileLifeMs: 5200,
  /** Seasons the boss flips through as it loses HP. */
  phases: ['summer', 'rainy', 'autumn'] as const,
  /** Faster projectiles in the last phase. */
  finalPhaseSpeedMul: 1.35,
} as const;
