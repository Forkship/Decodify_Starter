import { bus } from '@/core/EventBus';
import { save } from '@/systems/SaveManager';

/** Everything that must roll back when the player respawns or restarts a level. */
export interface RunSnapshot {
  coins: number;
  score: number;
  levelCoins: number;
  crystals: number;
  levelCrystals: number;
  levelCores: number;
  souls: number;
  collected: string[];
}

export interface Checkpoint {
  levelId: string;
  x: number;
  y: number;
  snap: RunSnapshot;
}

/** How GameScene is (re)entered. */
export type EntryMode = 'fresh' | 'restart' | 'respawn';

/**
 * Run state that must survive a scene restart: lives, coins, score.
 *
 * Kept as a module singleton on purpose — restarting the GameScene (death,
 * retry) should not wipe the run.
 *
 * Collected pickups are remembered per attempt by spawn id, so dying or
 * pressing R rolls coins/score back instead of letting them be farmed.
 */
class GameState {
  /** Current health. Reaching 0 means respawning at the last shrine. */
  hp = 7;
  /** Deaths this session (shown on the result screen, used by NPC dialogue). */
  deaths = 0;
  /** Souls: the currency. Mirrors the saved wallet and rolls back on death. */
  souls = 0;
  /** Coins: the second currency (merchant supplies). Mirrors the saved wallet, rolls back on death. */
  coins = 0;
  score = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  /** Crystals collected across the whole run. */
  crystals = 0;
  levelCrystals = 0;
  /** Core crystals (the final-level objective) collected in this level. */
  levelCores = 0;
  /** Time and defeats in this attempt at the level (for the end rating). */
  levelTimeMs = 0;
  levelDeaths = 0;
  /** Showcase mode (G): the player cannot die. `levelShowcase`: it was used this attempt. */
  showcase = false;
  levelShowcase = false;
  currentLevelId = '';
  /** Spawn ids of pickups already taken in this attempt. */
  collected = new Set<string>();
  checkpoint: Checkpoint | null = null;

  private entry: { levelId: string; snap: RunSnapshot } | null = null;

  /** Max health = 7 base, +1 per Vitality Heart. */
  get maxHp(): number {
    return 7 + save.upgradeLevel('heart');
  }

  /** Extra sword damage from Sharpened Blade. */
  get meleeBonus(): number {
    return save.upgradeLevel('blade');
  }

  get flameBonus(): number {
    return save.upgradeLevel('flame');
  }

  /** Dash cooldown reduction from Swift Boots, ms. */
  get dashCooldownCut(): number {
    return save.upgradeLevel('boots') * 150;
  }

  startRun(levelId: string): void {
    this.hp = this.maxHp;
    this.souls = save.souls;
    this.coins = save.coins;
    this.score = 0;
    this.crystals = 0;
    this.entry = null;
    this.startLevel(levelId);
  }

  /** Entering a new level keeps lives/score, resets per-level counters. */
  startLevel(levelId: string): void {
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    this.levelCrystals = 0;
    this.levelCores = 0;
    this.resetLevelClock();
    this.collected.clear();
    this.checkpoint = null;
    this.entry = null;
  }

  private resetLevelClock(): void {
    this.levelTimeMs = 0;
    this.levelDeaths = 0;
    this.levelShowcase = this.showcase;
  }

  snapshot(): RunSnapshot {
    return {
      coins: this.coins,
      score: this.score,
      levelCoins: this.levelCoins,
      crystals: this.crystals,
      levelCrystals: this.levelCrystals,
      levelCores: this.levelCores,
      souls: this.souls,
      collected: [...this.collected],
    };
  }

  private restore(snap: RunSnapshot): void {
    this.coins = snap.coins;
    this.score = snap.score;
    this.levelCoins = snap.levelCoins;
    this.crystals = snap.crystals;
    this.levelCrystals = snap.levelCrystals;
    this.levelCores = snap.levelCores;
    this.souls = snap.souls;
    this.collected = new Set(snap.collected);
  }

  /**
   * Called by GameScene.create. `fresh` starts the level clean; `restart` (R)
   * returns to how the level was first entered; `respawn` (death) returns to
   * the last checkpoint, or the level start if none was touched.
   */
  enterLevel(levelId: string, mode: EntryMode): void {
    if (mode === 'respawn' && this.checkpoint?.levelId === levelId) {
      this.restore(this.checkpoint.snap);
    } else if (mode !== 'fresh' && this.entry?.levelId === levelId) {
      this.checkpoint = null;
      this.restore(this.entry.snap);
      if (mode === 'restart') this.resetLevelClock();
    } else {
      this.startLevel(levelId);
      this.entry = { levelId, snap: this.snapshot() };
    }
    this.currentLevelId = levelId;
    // Every (re)entry starts at full health; Souls rolled back with the snapshot.
    this.hp = this.maxHp;
    bus.emit('hp:changed', { hp: this.hp, max: this.maxHp });
    bus.emit('souls:changed', { souls: this.souls });
  }

  setCheckpoint(levelId: string, x: number, y: number): void {
    this.checkpoint = { levelId, x, y, snap: this.snapshot() };
  }

  hasCollected(id: string): boolean {
    return this.collected.has(id);
  }

  addCoin(spawnId?: string): void {
    this.coins += 1;
    this.levelCoins += 1;
    if (spawnId) this.collected.add(spawnId);
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  /** Award Souls (Soul Collector adds +25% per level). Returns the amount given. */
  addSouls(base: number): number {
    const amount = Math.max(0, Math.round(base * (1 + 0.25 * save.upgradeLevel('collector'))));
    this.souls += amount;
    bus.emit('souls:changed', { souls: this.souls });
    return amount;
  }

  /** Spend Souls. Returns false (and spends nothing) when the wallet is too small. */
  spendSouls(cost: number): boolean {
    if (cost > this.souls) return false;
    this.souls -= cost;
    // Money spent is gone for good: dying must not refund it from an old snapshot.
    for (const snap of [this.checkpoint?.snap, this.entry?.snap]) {
      if (snap) snap.souls = Math.max(0, snap.souls - cost);
    }
    bus.emit('souls:changed', { souls: this.souls });
    return true;
  }

  /** Spend Coins. Returns false (and spends nothing) when the purse is too small. */
  spendCoins(cost: number): boolean {
    if (cost > this.coins) return false;
    this.coins -= cost;
    for (const snap of [this.checkpoint?.snap, this.entry?.snap]) {
      if (snap) snap.coins = Math.max(0, snap.coins - cost);
    }
    bus.emit('coins:changed', { coins: this.coins });
    return true;
  }

  /**
   * Trade Coins for Souls at the merchant. Like a purchase, the trade is final:
   * the snapshots move too, so dying neither refunds the coins nor loses the Souls.
   * Returns the Souls received, or 0 when the purse is too small.
   */
  exchangeCoins(cost: number, souls: number): number {
    if (!this.spendCoins(cost)) return 0;
    const gained = this.addSouls(souls);
    for (const snap of [this.checkpoint?.snap, this.entry?.snap]) {
      if (snap) snap.souls += gained;
    }
    return gained;
  }

  /** Write both wallets to the save file (shrines, boss kills, purchases, level end). */
  persistSouls(): void {
    save.setSouls(this.souls);
    save.setCoins(this.coins);
  }

  addCrystal(spawnId: string | undefined, core: boolean): void {
    this.crystals += 1;
    this.levelCrystals += 1;
    if (core) this.levelCores += 1;
    if (spawnId) this.collected.add(spawnId);
    this.addScore(core ? 150 : 50);
    this.addSouls(core ? 60 : 30);
    this.emitCrystals();
  }

  emitCrystals(): void {
    bus.emit('crystals:changed', {
      crystals: this.crystals,
      levelCrystals: this.levelCrystals,
      levelCores: this.levelCores,
    });
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  /** Take damage. Returns true while the player is still alive. */
  damage(amount: number): boolean {
    this.hp = Math.max(0, this.hp - amount);
    bus.emit('hp:changed', { hp: this.hp, max: this.maxHp });
    return this.hp > 0;
  }

  heal(amount: number): void {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    bus.emit('hp:changed', { hp: this.hp, max: this.maxHp });
  }

  recordDeath(): void {
    this.deaths += 1;
    this.levelDeaths += 1;
  }

  reset(): void {
    this.hp = this.maxHp;
    this.souls = save.souls;
    this.coins = save.coins;
    this.score = 0;
    this.levelCoins = 0;
    this.crystals = 0;
    this.levelCrystals = 0;
    this.levelCores = 0;
    this.currentLevelId = '';
    this.collected.clear();
    this.checkpoint = null;
    this.entry = null;
  }
}

export const gameState = new GameState();
