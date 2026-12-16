import { TEX } from '@/core/textures';
import { Coin } from '@/entities/Coin';
import type { GameScene } from '@/scenes/GameScene';

export type DrinkKind = 'bottle' | 'coffee';

/**
 * Bottle / coffee pickups reuse the coin plumbing (bob, collect, overlap) but
 * restore the seasonal meter instead of only adding score.
 */
export class SeasonPickup extends Coin {
  readonly drink: DrinkKind;

  constructor(scene: GameScene, x: number, y: number, drink: DrinkKind) {
    super(scene, x, y);
    this.drink = drink;
    this.setTexture(drink === 'bottle' ? TEX.bottle : TEX.coffee);
  }
}
