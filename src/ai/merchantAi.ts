import { ask } from '@/ai/client';

/**
 * Optional AI for the merchant's greeting.
 *
 * Rules (docs/AI.md): the game never waits for this. The merchant starts with
 * a deterministic line, a model reply (if one ever arrives and passes
 * validation) replaces it, and every failure is silent.
 */

export interface MerchantContext {
  levelName: string;
  deaths: number;
  souls: number;
  bossesDefeated: number;
}

const FALLBACKS = {
  broke: [
    'Pockets empty? Go smack a mushroom, then come back.',
    'No Souls, no sparkles. Defeat a few monsters, little knight.',
  ],
  rich: [
    'Oho, a heavy wallet! Let us fix that.',
    'So many Souls! Spend them before the next monster does.',
  ],
  struggling: [
    'You look rough. Hearts and blades make dying less fashionable.',
    'Falling over a lot? Try not doing that. Or buy something.',
  ],
  hero: [
    'A boss-slayer! The good stock is yours.',
    'Word travels fast. Guardian-slayers get my best prices. (Not really.)',
  ],
  plain: [
    'Souls for goodies, little knight?',
    'Fresh stock! Everything sparkles and nothing is refundable.',
  ],
} as const;

/** Offline greeting: the same context always gives the same line. */
export function fallbackGreeting(ctx: MerchantContext): string {
  const pick = (list: readonly string[]): string =>
    list[(ctx.deaths + ctx.souls + ctx.bossesDefeated) % list.length] ?? list[0] ?? '';
  if (ctx.bossesDefeated > 0) return pick(FALLBACKS.hero);
  if (ctx.deaths >= 3) return pick(FALLBACKS.struggling);
  if (ctx.souls >= 200) return pick(FALLBACKS.rich);
  if (ctx.souls < 30) return pick(FALLBACKS.broke);
  return pick(FALLBACKS.plain);
}

/** Accept one short, plain, single-line sentence; reject everything else. */
export function cleanLine(raw: string | null): string | null {
  if (!raw) return null;
  const line = raw
    .split(/\r?\n/)[0]
    ?.replace(/^["'“”‘’\s]+|["'“”‘’\s]+$/g, '')
    .trim();
  if (!line || line.length < 8 || line.length > 110) return null;
  if (/[<>{}[\]`]|https?:/i.test(line)) return null;
  return line;
}

const cache = new Map<string, string>();

/**
 * AI is opt-in: with no key and no explicit switch the game makes no network
 * request at all (so there is never a failed request in the console).
 */
export function aiEnabled(): boolean {
  const env = import.meta.env as Record<string, unknown> | undefined;
  const key = env?.VITE_AI_API_KEY;
  return (typeof key === 'string' && key.length > 0) || env?.VITE_AI_ENABLED === '1';
}

function key(ctx: MerchantContext): string {
  return `${ctx.levelName}|${Math.min(ctx.deaths, 5)}|${ctx.souls >= 200 ? 'rich' : ctx.souls < 30 ? 'poor' : 'mid'}|${ctx.bossesDefeated}`;
}

/** Fire-and-forget: resolves with a validated model line, or null. Never throws. */
export async function requestMerchantLine(ctx: MerchantContext): Promise<string | null> {
  if (!aiEnabled()) return null;
  const k = key(ctx);
  const hit = cache.get(k);
  if (hit) return hit;

  const prompt =
    `You are a cheerful, slightly greedy travelling merchant in a cute fantasy platformer. ` +
    `The player is a tiny cat knight in "${ctx.levelName}", has died ${ctx.deaths} times, ` +
    `carries ${ctx.souls} Souls and has beaten ${ctx.bossesDefeated} bosses. ` +
    `Say ONE short greeting (under 15 words). No quotes, no emoji, no markdown.`;

  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000));
  try {
    const line = cleanLine(await Promise.race([ask(prompt, { temperature: 0.9 }), timeout]));
    if (line) cache.set(k, line);
    return line;
  } catch {
    return null;
  }
}
