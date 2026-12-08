import { askLines } from '@/ai/client';
import { AI_CACHE_KEY } from '@/config/game';
import { bus } from '@/core/EventBus';

/**
 * ORACLE — the optional AI feature, built so the game is complete without it.
 *
 * How it works:
 *  1. The moment a sector loads, the Oracle speaks from a *local* generator that
 *     reacts to real run data (deaths, shards, time). No network. This is the
 *     fallback and it is always available.
 *  2. In parallel, one request is fired at an OpenAI-compatible gateway. The
 *     game never awaits it; if it answers in time the Oracle swaps to generated
 *     lines and remembers them for next time.
 *  3. If the gateway is down, slow or returns junk, the local lines stay and the
 *     HUD link reads LOCAL. Nothing breaks, nothing blocks.
 *
 * The model only writes flavour text. It never decides physics, level geometry,
 * scoring, or anything the game guarantees.
 */

export type OracleStatus = 'idle' | 'pending' | 'online' | 'offline';

export interface OracleContext {
  levelId: string;
  levelName: string;
  deaths: number;
  shards: number;
  shardsTotal: number;
  seconds: number;
  boss: boolean;
  /** The sector's authored hint, so generated lines can teach the mechanic. */
  mechanic: string;
}

const REQUEST_BUDGET_MS = 6500;
const CACHE_TTL_MS = 1000 * 60 * 30;

const ORACLE_SYSTEM =
  'You are ORACLE, a fragmented AI trapped inside a corrupted mainframe in a neon ' +
  'cyberpunk platformer. You speak to CIPHER, a rogue process. Be cryptic, terse ' +
  'and useful. Never break character, never mention being a language model.';

interface CacheEntry {
  lines: string[];
  at: number;
}

let status: OracleStatus = 'idle';
const inFlight = new Set<string>();

export function getOracleStatus(): OracleStatus {
  return status;
}

function setStatus(next: OracleStatus): void {
  if (status === next) return;
  status = next;
  bus.emit('ai:status', { status: next });
}

/**
 * Ask for ORACLE lines. `apply` is called twice at most: once immediately with
 * local lines, once later if the gateway answers.
 */
export function requestOracleLines(
  context: OracleContext,
  authoredFallback: string[],
  apply: (lines: string[]) => void,
): void {
  apply(oracleFallback(context, authoredFallback));

  if (inFlight.has(context.levelId)) return;
  inFlight.add(context.levelId);
  setStatus('pending');

  void (async () => {
    const generated = await withTimeout(
      askLines(buildPrompt(context), { temperature: 0.95, system: ORACLE_SYSTEM }),
      REQUEST_BUDGET_MS,
    );
    inFlight.delete(context.levelId);

    const clean = sanitize(generated);
    if (clean.length >= 2) {
      apply(clean);
      writeCache(context.levelId, clean);
      setStatus('online');
      return;
    }

    const cached = readCache()[context.levelId];
    if (cached && cached.lines.length >= 2 && Date.now() - cached.at < CACHE_TTL_MS) {
      apply(cached.lines);
    }
    setStatus('offline');
  })();
}

/** The always-available, run-aware dialogue pool. */
export function oracleFallback(context: OracleContext, authored: string[]): string[] {
  const lines: string[] = [];

  if (context.deaths === 0) {
    lines.push('No deletions yet. The firewall is disappointed.');
  } else if (context.deaths < 4) {
    lines.push(
      `${context.deaths} deletion${context.deaths === 1 ? '' : 's'}. Your pattern is still intact.`,
    );
  } else {
    lines.push(`${context.deaths} deletions. I am running out of copies of you.`);
  }

  if (context.shardsTotal > 0 && context.shards >= context.shardsTotal) {
    lines.push('Every shard recovered. The Kernel can see you now.');
  } else if (context.shards > 0) {
    lines.push(`${context.shards} of ${context.shardsTotal} shards. Keep decoding the dark.`);
  } else if (context.shardsTotal > 0) {
    lines.push(`I count ${context.shardsTotal} shards in this sector. None are yours.`);
  }

  if (context.boss) {
    lines.push('The Kernel is not a wall. It is a lock. Dash through it.');
  } else if (context.mechanic) {
    lines.push(context.mechanic);
  }

  if (context.seconds > 150) lines.push('You are slow. The system notices slow things.');

  const merged = [...lines, ...authored].filter((line) => line.trim().length > 0);
  return [...new Set(merged)].slice(0, 7);
}

function buildPrompt(context: OracleContext): string {
  return [
    `Sector: ${context.levelName} (${context.levelId}).`,
    `Player deaths this run: ${context.deaths}.`,
    `Shards: ${context.shards}/${context.shardsTotal}.`,
    `Seconds in sector: ${Math.round(context.seconds)}.`,
    `Boss present: ${context.boss ? 'yes' : 'no'}.`,
    `Sector mechanic: ${context.mechanic || 'standard platforming'}.`,
    '',
    'Write exactly 3 lines. Each line must be a single short sentence under 12 words.',
    'One line should hint at the sector mechanic, one should react to the player’s run,',
    'one should be ominous. No quotation marks, no numbering, no emoji, one line each.',
  ].join('\n');
}

function sanitize(lines: string[] | null): string[] {
  if (!lines) return [];
  const cleaned = lines
    .map((line) =>
      line
        .replace(/^[\s>*#\-\d.)]+/, '')
        .replace(/^["'“”]+|["'“”]+$/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((line) => line.length >= 8 && line.length <= 110);

  return [...new Set(cleaned)].slice(0, 4);
}

function withTimeout(promise: Promise<string[] | null>, ms: number): Promise<string[] | null> {
  return Promise.race([
    promise,
    new Promise<string[] | null>((resolve) => {
      setTimeout(() => resolve(null), ms);
    }),
  ]);
}

/* ---------------------------------------------------------------- caching */

function readCache(): Record<string, CacheEntry> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(AI_CACHE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {};

    const out: Record<string, CacheEntry> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value !== 'object' || value === null) continue;
      const entry = value as { lines?: unknown; at?: unknown };
      if (!Array.isArray(entry.lines) || typeof entry.at !== 'number') continue;
      const lines = entry.lines.filter((line): line is string => typeof line === 'string');
      if (lines.length > 0) out[key] = { lines, at: entry.at };
    }
    return out;
  } catch {
    return {};
  }
}

function writeCache(levelId: string, lines: string[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const cache = readCache();
    cache[levelId] = { lines, at: Date.now() };

    // Keep the cache small: newest six sectors only.
    const entries = Object.entries(cache)
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, 6);
    localStorage.setItem(AI_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore quota/private mode; the feature simply stays uncached.
  }
}

/** Test/console hook: what would the Oracle say with no gateway? */
export function oraclePreview(context: OracleContext, authored: string[] = []): string[] {
  return oracleFallback(context, authored);
}
