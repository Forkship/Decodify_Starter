import { bus } from '@/core/EventBus';

/**
 * Run state that must survive a scene restart: lives, coins, score.
 *
 * Kept as a module singleton on purpose — restarting the GameScene (death,
 * retry) should not wipe the run.
 */
export interface Checkpoint {
  levelId: string;
  x: number;
  y: number;
}

class GameState {
  readonly maxLives = 3;
  lives = 3;
  /** Coins collected across the whole run (shown in the HUD). */
  coins = 0;
  score = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  currentLevelId = '';
  /** Coins available in the current level (for the HUD and star rating). */
  totalCoins = 0;
  /** Time spent in the current level, ms (paused time excluded). */
  levelMs = 0;
  /** Where to respawn after falling, or null for the level start. */
  checkpoint: Checkpoint | null = null;
  /** Mid-air jump unlocked this level. */
  doubleJump = false;

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.startLevel(levelId);
  }

  /** Entering a new level keeps lives/score, resets per-level counters. */
  startLevel(levelId: string): void {
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    this.levelMs = 0;
    this.checkpoint = null;
    this.doubleJump = false;
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  /** Restore one heart (up to the maximum). Returns true if one was gained. */
  gainLife(): boolean {
    if (this.lives >= this.maxLives) return false;
    this.lives += 1;
    bus.emit('lives:changed', { lives: this.lives });
    return true;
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
    this.levelMs = 0;
    this.totalCoins = 0;
    this.checkpoint = null;
    this.doubleJump = false;
    this.currentLevelId = '';
  }
}

export const gameState = new GameState();
