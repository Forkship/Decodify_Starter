import { Coin } from '@/entities/Coin';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/** An optional shard that instantly restores the player's dash. */
export class ResonanceShard extends Coin {
  constructor(
    private readonly game: GameScene,
    x: number,
    y: number,
  ) {
    super(game, x, y, TEX.echoShard);
    this.setScale(1.12);
    game.tweens.add({
      targets: this,
      angle: 45,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  override collect(): boolean {
    if (!super.collect()) return false;
    const restored = this.game.player.rechargeDash();
    bus.emit('toast', {
      text: restored ? 'Resonance restored · dash is ready' : 'Echo shard collected · +10 score',
    });
    return true;
  }
}
