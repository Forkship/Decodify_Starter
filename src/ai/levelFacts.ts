import type { LevelFacts } from '@/ai/nexus';

const GENERIC_DEFAULT_HINT =
  'Q swaps NORMAL (cyan) and CORRUPTED (violet); phase platforms match phase; 250ms cooldown.';

export const LEVEL_FACTS: Record<string, LevelFacts> = {
  '1-1': {
    levelId: '1-1',
    zones: [
      {
        zoneId: '1-1-enemy-12',
        xMin: 0,
        xMax: 14,
        hint: 'BOOT-GUIDE at x3,y14; walker at x12,y14.',
      },
      {
        zoneId: '1-1-phase-platforms',
        xMin: 15,
        xMax: 23,
        hint: 'Normal platform x16,y13; corrupted platform x20,y12.',
      },
      {
        zoneId: '1-1-enemy-28',
        xMin: 24,
        xMax: 39,
        hint: 'Walker at x28,y14; spikes at x31-32,y14.',
      },
      {
        zoneId: '1-1-enemy-47',
        xMin: 40,
        hint: 'Walker at x47,y14; spring at x50,y14.',
      },
    ],
    defaultHint: GENERIC_DEFAULT_HINT,
  },
  '1-2': {
    levelId: '1-2',
    zones: [
      {
        zoneId: '1-2-opening',
        xMin: 0,
        xMax: 22,
        hint: 'Keeper x5,y14; walker x14,y14; Corrupted platform x19,y11 leads to moving x22,y13.',
      },
      {
        zoneId: '1-2-normal-platform',
        xMin: 23,
        xMax: 45,
        hint: 'Walkers x32/x38; spring x34,y14; normal x41,y12; spikes x44-45,y14.',
      },
      {
        zoneId: '1-2-final',
        xMin: 46,
        hint: 'Corrupted platform x52,y12; walker x60,y14.',
      },
    ],
    defaultHint: GENERIC_DEFAULT_HINT,
  },
  '1-3': {
    levelId: '1-3',
    zones: [
      {
        zoneId: '1-3-chain-opening',
        xMin: 0,
        xMax: 12,
        hint: 'NEXUS-ECHO at x4,y11; corrupted platform x10,y10.',
      },
      {
        zoneId: '1-3-chain-middle',
        xMin: 13,
        xMax: 23,
        hint: 'Normal x14,y8; corrupted x21,y10; walker x19,y11; laser x16,y11.',
      },
      {
        zoneId: '1-3-upper-route',
        xMin: 24,
        xMax: 31,
        hint: 'Moving platform x25,y11; spikes x26-27,y12.',
      },
      {
        zoneId: '1-3-chain-end',
        xMin: 32,
        hint: 'Normal x29,y10; spring x33,y7; corrupted x33,y9; laser x35,y11.',
      },
    ],
    lasers: [
      {
        x: 16,
        y: 11,
        periodMs: 2400,
        activeMs: 900,
        warningMs: 350,
        warningIsSafe: true,
        onlyActiveDamages: true,
      },
      {
        x: 35,
        y: 11,
        periodMs: 2600,
        activeMs: 850,
        warningMs: 350,
        warningIsSafe: true,
        onlyActiveDamages: true,
      },
    ],
    defaultHint: GENERIC_DEFAULT_HINT,
  },
  '1-4': {
    levelId: '1-4',
    zones: [
      {
        zoneId: '1-4-chain-opening',
        xMin: 0,
        xMax: 13,
        hint: 'VAULT-GUARD x4,y11; corrupted x10,y10; spikes x12-13,y12.',
      },
      {
        zoneId: '1-4-chain-middle',
        xMin: 14,
        xMax: 23,
        hint: 'Normal x15,y9; laser x18,y11; walker x20,y11.',
      },
      {
        zoneId: '1-4-moving-platform',
        xMin: 24,
        xMax: 32,
        hint: 'Corrupted x24,y10; moving platform x27,y11; normal x31,y9; spike x30,y12.',
      },
      {
        zoneId: '1-4-spring-and-spikes',
        xMin: 33,
        xMax: 45,
        hint: 'Spring x33,y6; laser x36,y11; corrupted x38,y10; normal x44,y9; spike x42,y12.',
      },
      {
        zoneId: '1-4-goal',
        xMin: 46,
        hint: 'Walker x47,y11; laser x49,y11; goal x53,y11.',
      },
    ],
    lasers: [
      {
        x: 18,
        y: 11,
        periodMs: 2500,
        activeMs: 850,
        warningMs: 350,
        warningIsSafe: true,
        onlyActiveDamages: true,
      },
      {
        x: 36,
        y: 11,
        periodMs: 2600,
        activeMs: 850,
        warningMs: 350,
        warningIsSafe: true,
        onlyActiveDamages: true,
      },
      {
        x: 49,
        y: 11,
        periodMs: 2700,
        activeMs: 800,
        warningMs: 350,
        warningIsSafe: true,
        onlyActiveDamages: true,
      },
    ],
    defaultHint: GENERIC_DEFAULT_HINT,
  },
};

export function getLevelFacts(levelId: string): LevelFacts {
  return (
    LEVEL_FACTS[levelId] ?? {
      levelId,
      zones: [],
      defaultHint: GENERIC_DEFAULT_HINT,
    }
  );
}
