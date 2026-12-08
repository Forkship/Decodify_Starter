export const BOSS_TUNING = {
  name: 'THE ERROR',
  hp: 3,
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
  /** Seasons the boss flips through as it loses HP (one per hit). */
  phases: ['autumn', 'winter', 'rainy'] as const,
  /** Faster projectiles in the last phase. */
  finalPhaseSpeedMul: 1.25,
} as const;
