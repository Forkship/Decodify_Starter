import { askLines, aiEnabled } from '@/ai/client';
import { bus } from '@/core/EventBus';
import { Npc, type NpcOptions } from '@/entities/Npc';
import type { GameScene } from '@/scenes/GameScene';
import { gameState } from '@/systems/GameState';

/** Story guide with authored offline dialogue and optional adaptive AI lines. */
export class ArchiveGuide extends Npc {
  private requested = false;

  constructor(
    private readonly game: GameScene,
    x: number,
    y: number,
    options: NpcOptions,
  ) {
    super(game, x, y, options);
  }

  override talk(time: number): void {
    super.talk(time);
    if (this.requested || !aiEnabled()) return;
    this.requested = true;

    const level = this.game.levelDef;
    const prompt = `Write up to three brief platforming hints (at most 12 words each) from an in-world archivist. Level: "${level.name}". Player lives remaining: ${gameState.lives}. Keep hints useful, kind, and specific to a platform game. Do not invent controls. Return one hint per line.`;
    void askLines(prompt, {
      system:
        'You are Aster, a calm guide in Decodify. Give concise, actionable hints. Never reveal secrets or mention being an AI.',
      temperature: 0.45,
    }).then((lines) => {
      if (!lines || !this.active) return;
      const safeLines = lines
        .slice(0, 3)
        .map((line) =>
          line
            .replace(/[<>\u0000-\u001f]/g, '')
            .trim()
            .slice(0, 96),
        )
        .filter(Boolean);
      if (safeLines.length === 0) return;
      this.setLines(safeLines);
      bus.emit('toast', { text: 'Aster has new field notes · speak again to hear them' });
    });
  }
}
