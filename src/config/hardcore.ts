export const HARDCORE = {
  /** One mistake is a run. */
  lives: 1,
  /** No extra life every 25 coins. */
  extraLife: false,
  /** Level hints are hidden. */
  hints: false,
  /** Completing this level unlocks hardcore. */
  unlockLevel: '2-3',
} as const;

export const HARDCORE_KEY = 'decodify.hardcore.v1';
