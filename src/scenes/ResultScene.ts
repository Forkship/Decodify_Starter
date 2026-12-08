import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';
import type { RunResult } from '@/types';

/** End-of-level / game-over screen. */
export class ResultScene extends Phaser.Scene {
  private result!: RunResult;

  constructor() {
    super(SCENES.RESULT);
  }

  create(data: RunResult): void {
    this.result = data;
    const complete = data.outcome === 'complete';
    const level = getLevel(data.levelId);
    const next = nextLevel(data.levelId);
    const best = save.bestFor(data.levelId);

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, complete ? 0x10251c : 0x26141a, 0.92)
      .setOrigin(0)
      .setDepth(DEPTH.background);

    this.add
      .text(GAME.WIDTH / 2, 118, complete ? 'LEVEL COMPLETE' : 'GAME OVER', {
        fontFamily: GAME.FONT,
        fontSize: '54px',
        fontStyle: 'bold',
        color: complete ? '#b7f0c8' : '#ffb4b4',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 172, level?.name ?? data.levelId, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: '#eaf3ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    const stats = [
      { label: 'Coins collected', value: data.coins },
      { label: 'Score', value: data.score },
    ];
    if (complete) stats.push({ label: 'Lives remaining', value: data.lives });

    const personalBest = complete ? best : undefined;
    const panelTop = 204;
    const panelWidth = 396;
    const horizontalPadding = 24;
    const verticalPadding = 12;
    const rowHeight = 26;
    const statsHeight = stats.length * rowHeight;
    const panelHeight = verticalPadding * 2 + statsHeight + (personalBest ? 38 : 0);
    const left = (GAME.WIDTH - panelWidth) / 2 + horizontalPadding;
    const right = (GAME.WIDTH + panelWidth) / 2 - horizontalPadding;

    this.add
      .rectangle(GAME.WIDTH / 2, panelTop, panelWidth, panelHeight, 0x0b1820, 0.68)
      .setOrigin(0.5, 0)
      .setStrokeStyle(1, 0x819eab, 0.4)
      .setDepth(DEPTH.overlay);

    for (const [index, { label, value }] of stats.entries()) {
      const y = panelTop + verticalPadding + (index + 0.5) * rowHeight;
      this.add
        .text(left, y, label, { fontFamily: GAME.FONT, fontSize: '17px', color: '#dbe7ff' })
        .setOrigin(0, 0.5)
        .setDepth(DEPTH.overlay);
      this.add
        .text(right, y, String(value), {
          fontFamily: GAME.MONO,
          fontSize: '17px',
          color: '#ffffff',
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.overlay);
    }

    if (personalBest) {
      const dividerY = panelTop + verticalPadding + statsHeight + 6;
      this.add
        .rectangle(GAME.WIDTH / 2, dividerY, right - left, 1, 0x819eab, 0.45)
        .setDepth(DEPTH.overlay);
      const y = dividerY + 19;
      this.add
        .text(left, y, 'Best on this level', {
          fontFamily: GAME.FONT,
          fontSize: '15px',
          color: '#bccfda',
        })
        .setOrigin(0, 0.5)
        .setDepth(DEPTH.overlay);
      this.add
        .text(right, y, `${personalBest.coins} coins · ${personalBest.score} pts`, {
          fontFamily: GAME.MONO,
          fontSize: '14px',
          color: '#dbe7ff',
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.overlay);
    }

    const primaryAction = !complete
      ? { label: 'Retry this level', run: () => this.retry() }
      : next
        ? { label: `Next: ${next.name}`, run: () => this.startNext(next.id) }
        : { label: 'Back to level select', run: () => this.toSelect() };

    new Button(this, GAME.WIDTH / 2, 392, primaryAction.label, {
      width: 340,
      primary: true,
      onClick: primaryAction.run,
    }).setSelected(true);
    new Button(this, GAME.WIDTH / 2, 452, complete ? 'Retry this level' : 'Level select', {
      onClick: complete ? () => this.retry() : () => this.toSelect(),
    });

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 26,
        'Enter / Space  Confirm    •    R  Retry    •    Esc  Level select',
        { fontFamily: GAME.MONO, fontSize: '15px', color: '#e9f2ff' },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.input.keyboard?.on('keydown-ENTER', primaryAction.run);
    this.input.keyboard?.on('keydown-SPACE', primaryAction.run);
    this.input.keyboard?.on('keydown-ESC', () => this.toSelect());
    this.input.keyboard?.on('keydown-R', () => this.retry());
  }

  private startNext(levelId: string): void {
    gameState.startLevel(levelId);
    this.scene.start(SCENES.GAME, { levelId });
  }

  private retry(): void {
    gameState.startRun(this.result.levelId);
    this.scene.start(SCENES.GAME, { levelId: this.result.levelId });
  }

  private toSelect(): void {
    bus.emit('toast', { text: '' });
    gameState.reset();
    this.scene.start(SCENES.LEVEL_SELECT);
  }
}
