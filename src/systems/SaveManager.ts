import { SAVE_KEY } from '@/config/game';

/** Minimal storage interface so the save system is testable in Node. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface BestEntry {
  coins: number;
  score: number;
  /** Fastest clear, ms (missing in older saves). */
  timeMs?: number;
}

/** Permanent progression: survives deaths, restarts and new runs. */
export interface MetaData {
  souls: number;
  /** Coin wallet: the second currency, spent on the merchant's supplies. */
  coins: number;
  upgrades: Record<string, number>;
  abilities: string[];
  bosses: string[];
}

export interface SaveData {
  version: 1;
  /** Level ids the player may enter. */
  unlocked: string[];
  /** Personal bests per level id. */
  best: Record<string, BestEntry>;
  /** Souls, upgrades, abilities and defeated bosses. */
  meta: MetaData;
}

const DEFAULT_UNLOCKED = ['1-1'];

function defaultMeta(): MetaData {
  return { souls: 0, coins: 0, upgrades: {}, abilities: [], bosses: [] };
}

function defaultSave(): SaveData {
  return { version: 1, unlocked: [...DEFAULT_UNLOCKED], best: {}, meta: defaultMeta() };
}

/** Accept whatever is stored, keep only well-formed fields. */
function cleanMeta(raw: unknown): MetaData {
  const meta = defaultMeta();
  if (typeof raw !== 'object' || raw === null) return meta;
  const r = raw as Partial<MetaData>;
  if (typeof r.souls === 'number' && Number.isFinite(r.souls)) meta.souls = Math.max(0, r.souls);
  if (typeof r.coins === 'number' && Number.isFinite(r.coins)) meta.coins = Math.max(0, r.coins);
  if (r.upgrades && typeof r.upgrades === 'object') {
    for (const [key, value] of Object.entries(r.upgrades)) {
      if (typeof value === 'number' && Number.isFinite(value)) meta.upgrades[key] = value;
    }
  }
  if (Array.isArray(r.abilities)) meta.abilities = r.abilities.filter((a) => typeof a === 'string');
  if (Array.isArray(r.bosses)) meta.bosses = r.bosses.filter((b) => typeof b === 'string');
  return meta;
}

function detectStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined') return null;
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

/**
 * Progress persistence. Deliberately boring: one JSON blob, one version field.
 *
 * If you add fields later, bump `version` and extend `migrate()` so old saves
 * keep working instead of silently resetting a participant's progress.
 */
export class SaveManager {
  private data: SaveData;

  constructor(private storage: StorageLike | null = detectStorage()) {
    this.data = this.load();
  }

  private load(): SaveData {
    if (!this.storage) return defaultSave();
    try {
      const raw = this.storage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      return this.migrate(JSON.parse(raw) as Partial<SaveData>);
    } catch {
      return defaultSave();
    }
  }

  private migrate(raw: Partial<SaveData>): SaveData {
    if (raw.version !== 1) return defaultSave();
    return {
      version: 1,
      unlocked:
        Array.isArray(raw.unlocked) && raw.unlocked.length > 0
          ? [...new Set([...DEFAULT_UNLOCKED, ...raw.unlocked])]
          : [...DEFAULT_UNLOCKED],
      best: raw.best && typeof raw.best === 'object' ? raw.best : {},
      meta: cleanMeta(raw.meta),
    };
  }

  private persist(): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // Private mode / quota — progress simply will not persist.
    }
  }

  get snapshot(): SaveData {
    return {
      version: this.data.version,
      unlocked: [...this.data.unlocked],
      best: { ...this.data.best },
      meta: {
        souls: this.data.meta.souls,
        coins: this.data.meta.coins,
        upgrades: { ...this.data.meta.upgrades },
        abilities: [...this.data.meta.abilities],
        bosses: [...this.data.meta.bosses],
      },
    };
  }

  /* ----------------------------------------------------- permanent progress */

  get souls(): number {
    return this.data.meta.souls;
  }

  setSouls(value: number): void {
    this.data.meta.souls = Math.max(0, Math.floor(value));
    this.persist();
  }

  get coins(): number {
    return this.data.meta.coins;
  }

  setCoins(value: number): void {
    this.data.meta.coins = Math.max(0, Math.floor(value));
    this.persist();
  }

  upgradeLevel(id: string): number {
    return this.data.meta.upgrades[id] ?? 0;
  }

  setUpgradeLevel(id: string, level: number): void {
    this.data.meta.upgrades[id] = level;
    this.persist();
  }

  hasAbility(id: string): boolean {
    return this.data.meta.abilities.includes(id);
  }

  unlockAbility(id: string): void {
    if (this.hasAbility(id)) return;
    this.data.meta.abilities.push(id);
    this.persist();
  }

  hasDefeated(bossId: string): boolean {
    return this.data.meta.bosses.includes(bossId);
  }

  markBossDefeated(bossId: string): void {
    if (this.hasDefeated(bossId)) return;
    this.data.meta.bosses.push(bossId);
    this.persist();
  }

  isUnlocked(levelId: string): boolean {
    return this.data.unlocked.includes(levelId);
  }

  unlock(levelId: string): void {
    if (this.isUnlocked(levelId)) return;
    this.data.unlocked.push(levelId);
    this.persist();
  }

  /** Unlock every provided level id (used by the Level Select judge shortcut). */
  unlockAll(levelIds: string[]): void {
    let changed = false;
    for (const id of levelIds) {
      if (!this.isUnlocked(id)) {
        this.data.unlocked.push(id);
        changed = true;
      }
    }
    if (changed) this.persist();
  }

  bestFor(levelId: string): BestEntry | undefined {
    return this.data.best[levelId];
  }

  recordBest(levelId: string, entry: BestEntry): void {
    const previous = this.data.best[levelId];
    const times = [previous?.timeMs, entry.timeMs].filter((t): t is number => typeof t === 'number');
    this.data.best[levelId] = {
      ...(times.length > 0 ? { timeMs: Math.min(...times) } : {}),
      coins: Math.max(previous?.coins ?? 0, entry.coins),
      score: Math.max(previous?.score ?? 0, entry.score),
    };
    this.persist();
  }

  reset(): void {
    this.data = defaultSave();
    this.persist();
  }
}

export const save = new SaveManager();
