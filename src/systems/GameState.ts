import { SHARD_BONUS } from '@/config/abilities';
import { bus } from '@/core/EventBus';

/**
 * Run state that must survive a scene restart: lives, coins, score, shards.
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
  /** Data shards collected in the current attempt. */
  levelShards = 0;
  /** How many shards the current level contains. */
  levelShardTotal = 0;
  /** Deaths in the current run, used by the Oracle and the rank. */
  deaths = 0;
  currentLevelId = '';

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.deaths = 0;
    this.startLevel(levelId);
  }

  /** Entering a level (or restarting it) keeps lives/score, resets pickups. */
  startLevel(levelId: string): void {
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    this.levelShards = 0;
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  /** A data shard: counts separately, pays a fatter bonus. */
  addShard(): void {
    this.levelShards += 1;
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10 + SHARD_BONUS);
    bus.emit('coins:changed', { coins: this.coins });
    bus.emit('shards:changed', { shards: this.levelShards, total: this.levelShardTotal });
  }

  addScore(points: number): void {
    this.score += Math.round(points);
    bus.emit('score:changed', { score: this.score });
  }

  addDeath(): void {
    this.deaths += 1;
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
    this.levelShardTotal = 0;
    this.deaths = 0;
    this.currentLevelId = '';
  }
}

export const gameState = new GameState();
