export const marketDialogue = {
  greeting: [
    { speaker: 'saiful', line: 'saifulGreets' },
    { speaker: 'saiful', line: 'saifulExplains' },
  ],
  success: [
    { speaker: 'saiful', line: 'saifulSeesWin' },
    { speaker: 'mimo', line: 'mimoSeesWin' },
  ],
  farewell: [{ speaker: 'saiful', line: 'saifulAfterBells' }],
} as const;

export type MarketConversation = keyof typeof marketDialogue;
export type MarketSpeaker = typeof marketDialogue[MarketConversation][number]['speaker'];
