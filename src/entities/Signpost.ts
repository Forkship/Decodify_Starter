import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { NTEX } from '@/core/knightTextures';
import type { Interactable } from '@/entities/interactable';
import { showBubble } from '@/ui/bubble';
import type { GameScene } from '@/scenes/GameScene';

/** A wooden signpost with a lore line. Press E to read; each press shows the next line. */
export class Signpost extends Phaser.GameObjects.Sprite implements Interactable {
  readonly interactLabel = 'Read';
  private lineIndex = 0;
  private bubble?: Phaser.GameObjects.Text;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    private readonly lines: string[],
  ) {
    super(scene, x, y + GAME.TILE_SIZE / 2, NTEX.sign);
    this.setOrigin(0.5, 1).setDepth(DEPTH.npcs);
    scene.add.existing(this);
    scene.interactables.push(this);
  }

  interact(scene: GameScene): void {
    const line = this.lines[this.lineIndex % this.lines.length] ?? '...';
    this.lineIndex += 1;
    this.bubble?.destroy();
    this.bubble = showBubble(scene, this.x, this.y - 40, line, { width: 250, ms: 5200 });
  }
}
