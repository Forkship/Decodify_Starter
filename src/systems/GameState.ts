import { bus } from '@/core/EventBus';

/**
 * Run state that must survive a scene restart: lives, coins, score.
 *
 * Kept as a module singleton on purpose — restarting the GameScene (death,
 * retry) should not wipe the run.
 */
class GameState {
  lives = 3;
  /** Coins collected across the whole run (shown in the HUD). */
  coins = 0;
  score = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  /** Data shards collected in the current level. */
  levelShards = 0;
  levelTotalShards = 0;
  /** Deaths on the current level (feeds adaptive AI hints). */
  levelDeaths = 0;
  currentLevelId = '';

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.levelDeaths = 0;
    this.startLevel(levelId, true);
  }

  /** Entering a new level keeps lives/score, resets per-level counters. */
  startLevel(levelId: string, resetDeaths = false): void {
    if (this.currentLevelId !== levelId || resetDeaths) {
      this.levelDeaths = 0;
    }
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    this.levelShards = 0;
    this.levelTotalShards = 0;
  }

  setShardProgress(collected: number, total: number): void {
    this.levelShards = collected;
    this.levelTotalShards = total;
    bus.emit('shards:changed', { shards: this.levelShards, total: this.levelTotalShards });
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  addShard(): void {
    this.levelShards += 1;
    this.addScore(150);
    bus.emit('shards:changed', { shards: this.levelShards, total: this.levelTotalShards });
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  recordDeath(): void {
    this.levelDeaths += 1;
  }

  /** Returns true when the player still has lives left. */
  loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    bus.emit('lives:changed', { lives: this.lives });
    return this.lives > 0;
  }

  reset(): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.levelShards = 0;
    this.levelTotalShards = 0;
    this.levelDeaths = 0;
    this.currentLevelId = '';
  }
}

export const gameState = new GameState();
