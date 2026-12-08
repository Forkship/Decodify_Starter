import { ask } from '@/ai/client';

export interface PlayerSnapshot {
  levelId: string;
  phase: 'normal' | 'corrupted';
  lives: number;
  coins: number;
  score: number;
  deaths: number;
  elapsedMs: number;
  dashReady: boolean;
  xTile: number;
  yTile: number;
  zoneId?: string;
}

export interface LevelFacts {
  levelId: string;
  zones: { zoneId: string; hint: string; xMin?: number; xMax?: number }[];
  defaultHint: string;
  lasers?: LaserFact[];
}

export interface LaserFact {
  x: number;
  y: number;
  periodMs: number;
  activeMs: number;
  warningMs: number;
  warningIsSafe: true;
  onlyActiveDamages: true;
}

export type HintSource = 'live' | 'offline';

export interface HintResult {
  text: string;
  source: HintSource;
}

const SAFE_DEFAULT_HINT = 'Keep going, one step at a time.';
const MANY_DEATHS_THRESHOLD = 3;
const LOW_LIVES_THRESHOLD = 1;
const MAX_HINT_LENGTH = 119;
const MAX_HINT_LENGTH_WITH_LASERS = 160;
const MAX_LIVE_HINT_LENGTH = 160;
const LIVE_REQUEST_INTERVAL_MS = 25_000;
const LIVE_REQUEST_TIMEOUT_MS = 7_000;
const LASER_HINT = 'Laser reminder: wait for the safe 350ms warning; only active lasers damage.';

const hintCache = new Map<string, string>();
let requestCounter = 0;
let inFlightToken: number | null = null;
let lastLiveRequestAt = Number.NEGATIVE_INFINITY;
let activeLevelId: string | undefined;

function boundedHint(hint: string, maxLength = MAX_HINT_LENGTH): string {
  const trimmed = hint.trim() || SAFE_DEFAULT_HINT;
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 3).trimEnd()}...`;
}

function findZone(snapshot: PlayerSnapshot, facts: LevelFacts): LevelFacts['zones'][number] | undefined {
  if (snapshot.levelId !== facts.levelId) return undefined;

  const zoneById = snapshot.zoneId
    ? facts.zones.find((zone) => zone.zoneId === snapshot.zoneId)
    : undefined;
  if (zoneById) return zoneById;

  return facts.zones.find(
    (zone) =>
      (zone.xMin !== undefined || zone.xMax !== undefined) &&
      (zone.xMin === undefined || snapshot.xTile >= zone.xMin) &&
      (zone.xMax === undefined || snapshot.xTile <= zone.xMax),
  );
}

export function getOfflineHint(snapshot: PlayerSnapshot, facts: LevelFacts): string {
  const defaultHint = facts.defaultHint.trim() || SAFE_DEFAULT_HINT;
  let hint = defaultHint;

  if (snapshot.lives <= LOW_LIVES_THRESHOLD) {
    hint = `Be careful: ${defaultHint}`;
  } else if (snapshot.deaths >= MANY_DEATHS_THRESHOLD) {
    hint = `Try a different approach: ${defaultHint}`;
  } else {
    hint = findZone(snapshot, facts)?.hint || defaultHint;
  }

  if (snapshot.levelId === facts.levelId && facts.lasers?.length) {
    return boundedHint(`${hint} ${LASER_HINT}`, MAX_HINT_LENGTH_WITH_LASERS);
  }
  return boundedHint(hint);
}

function cacheKey(levelId: string, zoneId: string | undefined): string {
  return JSON.stringify([levelId, zoneId ?? null]);
}

function sanitizeLiveHint(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const raw = value.trim();
  if (
    /<\s*(script|style|iframe|object|embed|svg|math)\b|javascript\s*:|data\s*:/i.test(raw)
  ) {
    return null;
  }

  const text = raw
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
    .trim();

  if (
    !text ||
    /(?:https?:\/\/|www\.)/i.test(text) ||
    /```/.test(text) ||
    /^\s*[{[]/.test(text)
  ) {
    return null;
  }

  return text.slice(0, MAX_LIVE_HINT_LENGTH).trim() || null;
}

export function resetHintState(): void {
  requestCounter += 1;
  hintCache.clear();
  inFlightToken = null;
  lastLiveRequestAt = Number.NEGATIVE_INFINITY;
  activeLevelId = undefined;
}

export async function requestHint(
  snapshot: PlayerSnapshot,
  facts: LevelFacts,
): Promise<HintResult> {
  let offlineHint = SAFE_DEFAULT_HINT;
  try {
    offlineHint = getOfflineHint(snapshot, facts);
  } catch {
    return { text: offlineHint, source: 'offline' };
  }

  let startedToken: number | null = null;
  try {
    if (activeLevelId !== snapshot.levelId) {
      activeLevelId = snapshot.levelId;
      requestCounter += 1;
    }

    if (inFlightToken !== null) return { text: offlineHint, source: 'offline' };

    const verifiedZone = findZone(snapshot, facts);
    const key = cacheKey(snapshot.levelId, verifiedZone?.zoneId);
    const cachedHint = hintCache.get(key);
    if (cachedHint) return { text: cachedHint, source: 'live' };

    const now = Date.now();
    if (now - lastLiveRequestAt < LIVE_REQUEST_INTERVAL_MS) {
      return { text: offlineHint, source: 'offline' };
    }

    const prompt = [
      'Give ONE short gameplay hint in plain text, under 140 characters.',
      'Use only the provided facts. Do not invent mechanics.',
      'When laser facts are present, mention the safe warning and that only active lasers damage.',
      JSON.stringify({
        levelId: snapshot.levelId,
        zoneId: verifiedZone?.zoneId ?? null,
        phase: snapshot.phase,
        deaths: snapshot.deaths,
        lives: snapshot.lives,
        dashReady: snapshot.dashReady,
        laserFacts: snapshot.levelId === facts.levelId ? facts.lasers ?? [] : [],
        zoneFacts: verifiedZone
          ? { zoneId: verifiedZone.zoneId, hint: verifiedZone.hint }
          : null,
      }),
    ].join('\n');

    const token = ++requestCounter;
    startedToken = token;
    inFlightToken = token;
    lastLiveRequestAt = now;

    const liveRequest = Promise.resolve()
      .then(() => ask(prompt))
      .then(
        (reply) => ({ kind: 'reply' as const, reply }),
        () => ({ kind: 'error' as const }),
      )
      .then((result) => {
        if (inFlightToken === token) inFlightToken = null;
        return result;
      });

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<{ kind: 'timeout' }>((resolve) => {
      timeoutId = setTimeout(() => resolve({ kind: 'timeout' }), LIVE_REQUEST_TIMEOUT_MS);
    });

    const result = await Promise.race([liveRequest, timeout]);
    if (timeoutId !== undefined) clearTimeout(timeoutId);

    if (result.kind !== 'reply') return { text: offlineHint, source: 'offline' };
    if (token !== requestCounter || activeLevelId !== snapshot.levelId) {
      return { text: offlineHint, source: 'offline' };
    }

    const text = sanitizeLiveHint(result.reply);
    if (!text) return { text: offlineHint, source: 'offline' };

    hintCache.set(key, text);
    return { text, source: 'live' };
  } catch {
    if (startedToken !== null && inFlightToken === startedToken) {
      inFlightToken = null;
    }
    return { text: offlineHint, source: 'offline' };
  }
}
