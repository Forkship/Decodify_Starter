import { Coin } from '@/entities/Coin';
import { KTEX } from '@/core/kingdomTextures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A kingdom crystal. It rides the coin pipeline (same group, same overlap,
 * same collect animation) but is counted separately and is worth more.
 *
 * `core` crystals are the final level's objective: the exit stays locked until
 * every core crystal is collected.
 */
export class Crystal extends Coin {
  readonly core: boolean;

  constructor(scene: GameScene, x: number, y: number, core = false) {
    super(scene, x, y);
    this.core = core;
    this.setTexture(core ? KTEX.core : KTEX.crystal);
    if (core) {
      this.body.setSize(26, 26);
      this.body.setOffset(3, 3);
    } else {
      this.body.setSize(20, 20);
      this.body.setOffset(2, 2);
    }

    // A slow shimmer so crystals read as magical, not as coins.
    scene.tweens.add({
      targets: this,
      scale: { from: 1, to: core ? 1.18 : 1.1 },
      duration: core ? 520 : 760,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
