import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';
import { formatTime } from '@/utils/time';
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

    if (complete) {
      this.createComplete(data, level?.name ?? data.levelId, next?.id, next?.name, best);
    } else {
      this.createGameOver(data, level?.name ?? data.levelId);
    }
  }

  private createComplete(
    data: RunResult,
    levelName: string,
    nextId: string | undefined,
    nextName: string | undefined,
    best: ReturnType<typeof save.bestFor>,
  ): void {
    this.add
      .text(GAME.WIDTH / 2, 98, 'LEVEL COMPLETE', {
        fontFamily: GAME.FONT,
        fontSize: '54px',
        fontStyle: 'bold',
        color: '#b7f0c8',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 152, levelName, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: '#eaf3ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    const lines = [
      `Coins collected   ${data.coins}`,
      `Score             ${data.score}`,
      `Lives remaining   ${data.lives}`,
    ];

    this.add
      .text(GAME.WIDTH / 2, 196, lines.join('\n'), {
        fontFamily: GAME.MONO,
        fontSize: '17px',
        color: '#dbe7ff',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 290, `Time   ${formatTime(gameState.levelTimeMs)}`, {
        fontFamily: GAME.MONO,
        fontSize: '17px',
        color: '#dbe7ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    if (best?.timeMs !== undefined) {
      this.add
        .text(GAME.WIDTH / 2, 314, `Best   ${formatTime(best.timeMs)}`, {
          fontFamily: GAME.MONO,
          fontSize: '17px',
          color: '#dbe7ff',
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    if (best?.timeMs !== undefined && best.timeMs === gameState.levelTimeMs) {
      const newBest = this.add
        .text(GAME.WIDTH / 2, 340, 'NEW BEST!', {
          fontFamily: GAME.FONT,
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#FFC857',
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
      this.tweens.add({
        targets: newBest,
        scale: 1.12,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    if (best) {
      this.add
        .text(
          GAME.WIDTH / 2,
          366,
          `best on this level   ${best.coins} coins  ·  ${best.score} pts`,
          {
            fontFamily: GAME.MONO,
            fontSize: '13px',
            color: '#9fb4cc',
          },
        )
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    if (nextId && nextName) {
      new Button(this, GAME.WIDTH / 2, 408, `Next: ${nextName}`, {
        primary: true,
        onClick: () => this.startNext(nextId),
      });
      new Button(this, GAME.WIDTH / 2, 466, 'Retry this level', { onClick: () => this.retry() });
    } else {
      new Button(this, GAME.WIDTH / 2, 408, 'Back to level select', {
        primary: true,
        onClick: () => this.toSelect(),
      });
      new Button(this, GAME.WIDTH / 2, 466, 'Level select', { onClick: () => this.toSelect() });
    }

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 24,
        nextId
          ? 'ENTER  next      R  retry      ESC  level select'
          : 'ENTER / ESC  level select      R  retry',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#c9d6e8' },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (nextId) this.startNext(nextId);
      else this.toSelect();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.toSelect());
    this.input.keyboard?.on('keydown-R', () => this.retry());
  }

  private createGameOver(data: RunResult, levelName: string): void {
    this.add
      .text(GAME.WIDTH / 2, 118, 'GAME OVER', {
        fontFamily: GAME.FONT,
        fontSize: '54px',
        fontStyle: 'bold',
        color: '#ffb4b4',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 172, levelName, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: '#eaf3ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(
        GAME.WIDTH / 2,
        236,
        [`Coins collected   ${data.coins}`, `Score             ${data.score}`].join('\n'),
        {
          fontFamily: GAME.MONO,
          fontSize: '17px',
          color: '#dbe7ff',
          align: 'center',
          lineSpacing: 8,
        },
      )
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.overlay);

    new Button(this, GAME.WIDTH / 2, 392, 'Try again', {
      primary: true,
      onClick: () => this.retry(),
    });
    new Button(this, GAME.WIDTH / 2, 452, 'Level select', { onClick: () => this.toSelect() });

    this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT - 26, 'ENTER / ESC  level select      R  retry', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#c9d6e8',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.input.keyboard?.on('keydown-ENTER', () => this.toSelect());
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
