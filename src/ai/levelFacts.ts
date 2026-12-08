import type { LevelFacts } from '@/ai/nexus';

const GENERIC_DEFAULT_HINT =
  'Press Q to swap phases; phase platforms are solid only in their own phase.';

export const LEVEL_FACTS: Record<string, LevelFacts> = {
  '1-1': {
    levelId: '1-1',
    zones: [
      { zoneId: '1-1-enemy-12', xMin: 0, xMax: 14, hint: 'Enemies are around x12. Handle the gaps.' },
      {
        zoneId: '1-1-phase-platforms',
        xMin: 15,
        xMax: 23,
        hint: 'Normal platform x16, corrupted platform x20: practice Q shifts.',
      },
      { zoneId: '1-1-enemy-28', xMin: 24, xMax: 39, hint: 'Enemies are around x28. Handle the gaps.' },
      { zoneId: '1-1-enemy-47', xMin: 40, hint: 'Enemies are around x47. Handle the gaps.' },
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
        hint: 'Corrupted platform x19 leads to the moving platform at x22.',
      },
      { zoneId: '1-2-normal-platform', xMin: 23, xMax: 45, hint: 'Normal platform at x41.' },
      {
        zoneId: '1-2-final',
        xMin: 46,
        hint: 'Corrupted x52, spikes, final timing: remember the 250ms cooldown.',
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
        hint: 'The dual-reality chain includes corrupted platform x10.',
      },
      {
        zoneId: '1-3-chain-middle',
        xMin: 13,
        xMax: 23,
        hint: 'The chain includes normal x14 and corrupted x21.',
      },
      {
        zoneId: '1-3-upper-route',
        xMin: 24,
        xMax: 31,
        hint: 'Moving platform x25; springs serve upper coins/platforms at y5, 6, 9.',
      },
      {
        zoneId: '1-3-chain-end',
        xMin: 32,
        hint: 'The chain includes normal x29 and corrupted platform x33.',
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
        hint: 'The chained platforms include corrupted x10.',
      },
      {
        zoneId: '1-4-chain-middle',
        xMin: 14,
        xMax: 23,
        hint: 'The chain includes normal x15 and corrupted x24.',
      },
      {
        zoneId: '1-4-moving-platform',
        xMin: 24,
        xMax: 32,
        hint: 'Corrupted x24, moving platform x27, normal x31.',
      },
      {
        zoneId: '1-4-spring-and-spikes',
        xMin: 33,
        xMax: 45,
        hint: 'Spring x33, corrupted x38, normal x44, and spikes.',
      },
      { zoneId: '1-4-goal', xMin: 46, hint: 'Goal at x53, y11.' },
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
