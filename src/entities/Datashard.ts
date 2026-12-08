import Phaser from 'phaser';
import { audio } from '@/core/audio';
import { burst } from '@/core/juice';
import { TEX } from '@/core/textures';
import { Coin } from '@/entities/Coin';
import type { GameScene } from '@/scenes/GameScene';

export interface DatashardOptions {
  /** Hidden shards are invisible and intangible until a DECODE pulse reveals them. */
  hidden?: boolean;
}

/**
 * A data shard: the level's premium collectible.
 *
 * Subclassing Coin means it inherits the coin group, the overlap wiring and the
 * pop animation for free. Shards are worth 70 (10 + 60) and count toward the
 * per-sector total shown in the HUD and on the level select cards.
 */
export class Datashard extends Coin {
  readonly isShard = true;
  hidden: boolean;

  constructor(scene: GameScene, x: number, y: number, options: DatashardOptions = {}) {
    super(scene, x, y);

    this.setTexture(TEX.shard);
    this.body.setSize(18, 18);
    this.body.setOffset(2, 2);
    this.setBlendMode(Phaser.BlendModes.ADD);
    this.setDepth(11);
    this.hidden = options.hidden ?? false;

    // Replace the inherited bob with a slower hover + rotation.
    scene.tweens.killTweensOf(this);
    scene.tweens.add({
      targets: this,
      y: y - 6,
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    scene.tweens.add({
      targets: this,
      angle: 360,
      duration: 5200,
      repeat: -1,
    });

    if (this.hidden) {
      this.setVisible(false);
      this.setAlpha(0);
      this.body.enable = false;
    }
  }

  /** Revealed by a DECODE pulse. */
  reveal(): void {
    if (!this.hidden) return;
    this.hidden = false;
    this.setVisible(true);
    this.body.enable = true;
    this.setAlpha(0);
    this.setScale(0.4);

    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      scale: 1,
      duration: 260,
      ease: 'Back.easeOut',
    });

    burst(this.scene, this.x, this.y, {
      tint: [0x3df5d8, 0x9dffef],
      quantity: 8,
      speedMin: 30,
      speedMax: 130,
      gravityY: 0,
      lifespan: 420,
      scale: 0.5,
      blendMode: 'ADD',
    });
  }

  override collect(): boolean {
    if (this.hidden) return false;
    if (!super.collect(true)) return false;
    audio.sfx('shard');
    burst(this.scene, this.x, this.y, {
      tint: [0x3df5d8, 0xffffff, 0xffd166],
      quantity: 16,
      speedMin: 50,
      speedMax: 210,
      gravityY: 140,
      lifespan: 520,
      scale: 0.6,
      blendMode: 'ADD',
    });
    return true;
  }
}
