import { QTEX } from '@/core/questTextures';
import { Pickup } from '@/entities/pickups/Pickup';
import { gameState } from '@/systems/GameState';
import type { GameScene } from '@/scenes/GameScene';

/** Restores one heart. Stays put (untouched) while the player is at full health. */
export class HeartPickup extends Pickup {
  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, QTEX.heart);
    this.body.setSize(20, 20);
    this.body.setOffset(2, 2);
  }

  override canCollect(): boolean {
    return gameState.lives < gameState.maxLives;
  }

  protected apply(): void {
    this.gameScene.restoreHeart(this.x, this.y);
  }
}
