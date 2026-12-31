export const difficultyModes = ['relaxed', 'normal', 'hard'] as const;
export type Difficulty = typeof difficultyModes[number];

const key = 'khadok.difficulty.v1';
let current: Difficulty = 'normal';
try {
  const stored = localStorage.getItem(key);
  if (stored === 'relaxed' || stored === 'hard') current = stored;
} catch { /* Storage can be unavailable during offline play. */ }

export function getDifficulty(): Difficulty { return current; }
export function setDifficulty(next:Difficulty):void{
  current=next;try{localStorage.setItem(key,current);}catch{/* Preserve session choice. */}
}

export function cycleDifficulty(): void {
  current = difficultyModes[(difficultyModes.indexOf(current) + 1) % difficultyModes.length];
  try { localStorage.setItem(key, current); } catch { /* Keep the session preference. */ }
}
