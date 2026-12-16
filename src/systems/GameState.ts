import { HARDCORE } from '@/config/hardcore';
import { POWERUP_TUNING } from '@/config/powerups';
import { bus } from '@/core/EventBus';
import { hardcore } from '@/systems/Hardcore';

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
  currentLevelId = '';
  /** Stable IDs of collectibles already collected in the current level. */
  collectedCollectibleIds = new Set<string>();
  /** Seed used to generate the current level, preserved across restarts. */
  runSeed: number | null = null;

  get maxLives(): number {
    return hardcore.active ? HARDCORE.lives : 3;
  }

  startRun(levelId: string): void {
    this.lives = this.maxLives;
    this.coins = 0;
    this.score = 0;
    this.runSeed = null;
    this.startLevel(levelId);
  }

  /** Entering a new level keeps lives/score, resets per-level counters. */
  startLevel(levelId: string): void {
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    this.collectedCollectibleIds.clear();
    this.runSeed = null;
  }

  /** True when the collectible with the given stable ID was already collected. */
  isCollected(id: string): boolean {
    return this.collectedCollectibleIds.has(id);
  }

  /** Mark a collectible as collected so it does not reappear after death. */
  markCollected(id: string): void {
    this.collectedCollectibleIds.add(id);
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });

    // Every 25 coins is a bonus life, except in hardcore.
    if (!hardcore.active && this.coins % POWERUP_TUNING.extraLifeCoins === 0) {
      this.gainLife(1);
      bus.emit('toast', { text: `25 coins — +1 life (${this.lives}/${this.maxLives})` });
    }
  }

  addScore(points: number): void {
    this.score = Math.max(0, this.score + points);
    bus.emit('score:changed', { score: this.score });
  }

  gainLife(amount = 1): boolean {
    if (this.lives >= this.maxLives) return false;
    this.lives = Math.min(this.maxLives, this.lives + amount);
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
    this.currentLevelId = '';
    this.collectedCollectibleIds.clear();
    this.runSeed = null;
  }
}

export const gameState = new GameState();
