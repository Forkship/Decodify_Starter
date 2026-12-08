/**
 * Post-level story beats. Kept as plain data so a writer can edit dialogue
 * without touching the ResultScene.
 */
export interface LoreEntry {
  npc: string;
  tint: number;
  lines: string[];
}

export const LORE: Record<string, LoreEntry> = {
  '1-1': {
    npc: 'Old Compiler',
    tint: 0x7ef2d0,
    lines: [
      'The world compiled fine for years. Then patch v2.0 hit prod on a Friday.',
      'Spring is the only season that still works. Enjoy it — it is load-bearing.',
      'Something in Core.dll is still calling functions that do not exist.',
    ],
  },
  '1-2': {
    npc: 'Sunny Daemon',
    tint: 0xffd166,
    lines: [
      'The heat is an infinite loop in the sun() function. It never yields.',
      'I left bottles around the level. Hydration is just memory management.',
      'If your water bar empties, the runtime dereferences you. Please do not.',
    ],
  },
  '1-3': {
    npc: 'Cloud Server',
    tint: 0x5aa9f2,
    lines: [
      'The rain is a memory leak. Literally. It is falling out of the heap.',
      'The ground is slippery because someone set friction = undefined.',
      'Spikes after the slide section were not in the spec. Neither was the slide.',
    ],
  },
  '1-4': {
    npc: 'Stack Leaf',
    tint: 0xffb347,
    lines: [
      'The wind is a bunch of stray pointers. They keep pointing at the same pit.',
      'When the gust warning flashes, commit your jump. Do not rebase mid-air.',
      'Something down in Core.dll keeps calling them. It signs its commits "undefined".',
    ],
  },
  '1-5': {
    npc: 'Frozen Thread',
    tint: 0x9fd8ff,
    lines: [
      'Deadlock froze the whole season. Everyone is waiting on everyone else.',
      'Coffee is a hotfix. It resets the freeze meter and buys you six seconds.',
      'The culprit is in Core.dll. It is not a bug. It is a being.',
    ],
  },
  '2-1': {
    npc: 'Bug Hunter',
    tint: 0xff8ba5,
    lines: [
      'This used to be a clean build. Now the rain and the spikes are in the same commit.',
      'It is not a regression. It is a resident process with opinions.',
      'Do not merge its branch. Do not read its stack trace after midnight.',
    ],
  },
  '2-2': {
    npc: 'Bug Hunter',
    tint: 0xff8ba5,
    lines: [
      'Wind plus springs. Someone wired the physics constants to a random seed.',
      'We are close. The error is throwing nulls because it cannot throw exceptions.',
      'Whatever happens in the arena, do not let it rewrite your save file.',
    ],
  },
  '2-3': {
    npc: 'Garbage Collector',
    tint: 0x9a6cff,
    lines: [
      'Balance restored. The seasons are compiling again.',
      'But ask yourself: who wrote the update that shipped the bug in the first place?',
      'I have marked your branch as unmerged. That is the highest honour I can give.',
    ],
  },
};
