import { ask } from '@/ai/client';

export const KEEPER_HINT_LEVEL = '1-6';

export async function writeKeeperHint(clue: string, signal: AbortSignal): Promise<string | null> {
  if (!import.meta.env.VITE_AI_BASE_URL) return null;

  const line = await ask(`Keeper's clue for Core Vault: ${clue}`, {
    system:
      'You are the Keeper, a friendly robot guiding a player through Core Vault. ' +
      'Paraphrase the clue in your voice. Preserve every direction and relay label. ' +
      'Use only facts in the clue. Reply with one plain-text line, at most 110 characters.',
    temperature: 0.3,
    timeoutMs: 4_000,
    signal,
  });

  if (!line || line.length > 110 || /[\r\n\t<>`]/.test(line)) return null;
  return line;
}
