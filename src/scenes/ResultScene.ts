import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { getLevel, nextLevel } from '@/levels/worlds';
import { audio } from '@/systems/Audio';
import { gameState } from '@/systems/GameState';
import { formatTime } from '@/utils/stars';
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

    // Stars pop in one by one.
    if (complete) {
      for (let i = 0; i < 3; i++) {
        const earned = i < data.stars;
        const star = this.add
          .text(GAME.WIDTH / 2 + (i - 1) * 64, 204, '★', {
            fontFamily: GAME.FONT,
            fontSize: '44px',
            color: earned ? '#ffd166' : '#3a4256',
          })
          .setOrigin(0.5)
          .setDepth(DEPTH.overlay)
          .setScale(0);
        this.tweens.add({
          targets: star,
          scale: 1,
          duration: 260,
          delay: 250 + i * 260,
          ease: 'Back.easeOut',
          onStart: () => {
            if (earned) audio.play('star');
          },
        });
      }
    } else {
      audio.startMusic('menu');
    }

    const lines = complete
      ? [
          `Coins collected   ${data.coins}/${data.totalCoins}`,
          `Hearts left       ${data.lives}`,
          `Time              ${formatTime(data.timeMs)}`,
          `Score             ${data.score}`,
        ]
      : [
          `Coins collected   ${data.coins}/${data.totalCoins}`,
          `Time              ${formatTime(data.timeMs)}`,
          `Score             ${data.score}`,
        ];

    this.add
      .text(GAME.WIDTH / 2, 240, lines.join('\n'), {
        fontFamily: GAME.MONO,
        fontSize: '16px',
        color: '#dbe7ff',
        align: 'center',
        lineSpacing: 5,
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.overlay);

    if (complete && best) {
      this.add
        .text(
          GAME.WIDTH / 2,
          334,
          `best   ${'★'.repeat(best.stars ?? 0)}  ${best.coins} coins  ·  ${best.score} pts${
            best.timeMs !== undefined ? `  ·  ${formatTime(best.timeMs)}` : ''
          }`,
          {
            fontFamily: GAME.MONO,
            fontSize: '13px',
            color: '#9fb4cc',
          },
        )
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    if (complete && next) {
      new Button(this, GAME.WIDTH / 2, 398, `Next: ${next.name}`, {
        primary: true,
        onClick: () => this.startNext(next.id),
      });
      new Button(this, GAME.WIDTH / 2, 458, 'Retry this level', { onClick: () => this.retry() });
    } else {
      new Button(this, GAME.WIDTH / 2, 398, complete ? 'Back to level select' : 'Try again', {
        primary: !complete,
        onClick: () => (complete ? this.toSelect() : this.retry()),
      });
      new Button(this, GAME.WIDTH / 2, 458, 'Level select', { onClick: () => this.toSelect() });
    }

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 26,
        complete && next
          ? 'ENTER  next      R  retry      ESC  level select'
          : 'ENTER / ESC  level select      R  retry',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#c9d6e8' },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (complete && next) this.startNext(next.id);
      else this.toSelect();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.toSelect());
    this.input.keyboard?.on('keydown-R', () => this.retry());
  }

  private startNext(levelId: string): void {
    // Every world starts with a fresh set of hearts and a fresh score.
    gameState.startRun(levelId);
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
