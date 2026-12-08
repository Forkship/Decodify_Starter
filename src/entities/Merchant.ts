import Phaser from 'phaser';
import { fallbackGreeting, requestMerchantLine, type MerchantContext } from '@/ai/merchantAi';
import { DEPTH, GAME } from '@/config/game';
import { NTEX } from '@/core/knightTextures';
import type { Interactable } from '@/entities/interactable';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import type { GameScene } from '@/scenes/GameScene';

/** The wandering merchant. Sells upgrades for Souls; press E to open the shop. */
export class Merchant extends Phaser.GameObjects.Sprite implements Interactable {
  readonly interactLabel = 'Trade';
  /** The cheerful greeting; AI (when available) may replace it, never blocking the shop. */
  greeting = 'Souls for goodies, little knight?';

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y + GAME.TILE_SIZE / 2, NTEX.merchant);
    this.setOrigin(0.5, 1).setDepth(DEPTH.npcs);
    scene.add.existing(this);
    scene.interactables.push(this);

    scene.add
      .text(x, y + GAME.TILE_SIZE / 2 + 2, 'Merchant', {
        fontFamily: GAME.FONT,
        fontSize: '11px',
        color: '#ffe9a8',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.npcs);

    // Deterministic line now; an AI line (validated, optional) may replace it later.
    const ctx: MerchantContext = {
      levelName: scene.levelDef.name,
      deaths: gameState.deaths,
      souls: gameState.souls,
      bossesDefeated: ['bloom', 'king'].filter((id) => save.hasDefeated(id)).length,
    };
    this.greeting = fallbackGreeting(ctx);
    void requestMerchantLine(ctx).then((line) => {
      if (line && this.active) this.greeting = line;
    });

    scene.tweens.add({
      targets: this,
      scaleY: { from: 1, to: 1.05 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  interact(scene: GameScene): void {
    scene.openShop(this.greeting);
  }
}
