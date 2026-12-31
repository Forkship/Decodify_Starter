// Original six-eighths motif. Numeric pitches are MIDI notes.
const opening = [[0, 62], [2, 65], [3, 67], [5, 69], [6, 67], [9, 65], [12, 62]] as const;
const street = [[0, 62], [2, 65], [3, 67], [5, 69], [6, 67], [8, 65], [9, 62],
  [12, 65], [14, 67], [15, 69], [17, 72], [18, 69], [20, 67], [21, 62]] as const;
const ending = [[0, 69], [2, 72], [3, 74], [6, 72], [8, 69], [9, 67], [12, 62]] as const;
export const marketScore = { opening, street, ending };
export const beatLength = 0.26;
export const midiPitch = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

const drumPhrases = [[62, 65, 67], [69, 67, 65, 62], [65, 67, 69, 72, 74]] as const;
export function marketBeatPitch(round: number, hit: number): number {
  return midiPitch(drumPhrases[round]?.[hit] ?? 62);
}
