import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { audio } from '@/core/audio';
import { bus } from '@/core/EventBus';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { formatTime } from '@/utils/rating';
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
    const finale = complete && !next;
    audio.music(finale ? 'sky' : 'menu');

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, complete ? 0x10251c : 0x26141a, 0.92)
      .setOrigin(0)
      .setDepth(DEPTH.background);

    this.add
      .text(
        GAME.WIDTH / 2,
        118,
        finale ? 'KINGDOM RESTORED' : complete ? 'LEVEL COMPLETE' : 'GAME OVER',
        {
          fontFamily: GAME.FONT,
          fontSize: finale ? '46px' : '54px',
          fontStyle: 'bold',
          color: complete ? '#b7f0c8' : '#ffb4b4',
          stroke: '#0b1220',
          strokeThickness: 8,
        },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(
        GAME.WIDTH / 2,
        172,
        finale ? 'The guardians have fallen. Thank you, little knight.' : (level?.name ?? data.levelId),
        {
          fontFamily: GAME.FONT,
          fontSize: '20px',
          color: '#eaf3ff',
        },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    const crystalLine =
      data.crystalTotal && data.crystalTotal > 0
        ? [`Crystals          ${data.crystals ?? 0}/${data.crystalTotal}`]
        : [];
    const lines = complete
      ? [
          `Time              ${formatTime(data.timeMs ?? 0)}`,
          `Coins collected   ${data.coins}`,
          ...crystalLine,
          `Score             ${data.score}`,
          `Defeats           ${data.deaths ?? 0}`,
        ]
      : [`Coins collected   ${data.coins}`, `Score             ${data.score}`];

    this.add
      .text(GAME.WIDTH / 2, 206, lines.join('\n'), {
        fontFamily: GAME.MONO,
        fontSize: '17px',
        color: '#dbe7ff',
        align: 'left',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.overlay);

    if (complete && data.rank) {
      const colors: Record<string, string> = { S: '#ffd166', A: '#7ef2d0', B: '#9ee8ff', C: '#d9c8ff' };
      const x = GAME.WIDTH - 160;
      this.add
        .text(x, 206, data.showcase ? 'RATING (showcase)' : 'RATING', {
          fontFamily: GAME.MONO,
          fontSize: '15px',
          color: '#c9d6e8',
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
      const letter = this.add
        .text(x, 285, data.rank, {
          fontFamily: GAME.FONT,
          fontSize: '120px',
          fontStyle: 'bold',
          color: colors[data.rank] ?? '#ffffff',
          stroke: '#0b1220',
          strokeThickness: 12,
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
      this.tweens.add({
        targets: letter,
        scale: { from: 2.4, to: 1 },
        alpha: { from: 0, to: 1 },
        duration: 420,
        ease: 'Back.easeOut',
      });
    }

    if (complete && best) {
      this.add
        .text(
          GAME.WIDTH / 2,
          356,
          `best on this level   ${best.coins} coins  ·  ${best.score} pts${best.timeMs ? `  ·  ${formatTime(best.timeMs)}` : ''}`,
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
      new Button(this, GAME.WIDTH / 2, 392, `Next: ${next.name}`, {
        primary: true,
        onClick: () => this.startNext(next.id),
      });
      new Button(this, GAME.WIDTH / 2, 452, 'Retry this level', { onClick: () => this.retry() });
    } else {
      new Button(this, GAME.WIDTH / 2, 392, complete ? 'Back to level select' : 'Try again', {
        primary: !complete,
        onClick: () => (complete ? this.toSelect() : this.retry()),
      });
      new Button(this, GAME.WIDTH / 2, 452, 'Level select', { onClick: () => this.toSelect() });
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

    if (finale) this.celebrate();

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (complete && next) this.startNext(next.id);
      else this.toSelect();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.toSelect());
    this.input.keyboard?.on('keydown-R', () => this.retry());
  }

  /** Golden confetti rain for finishing the last level. */
  private celebrate(): void {
    this.add
      .particles(0, -10, 'spark', {
        x: { min: 0, max: GAME.WIDTH },
        speedY: { min: 90, max: 220 },
        speedX: { min: -40, max: 40 },
        lifespan: 4200,
        scale: { start: 1.4, end: 0.6 },
        alpha: { start: 1, end: 0.2 },
        tint: [0xffd166, 0x5be7ff, 0xc46bff, 0xffffff, 0x7ef2d0],
        frequency: 40,
        quantity: 2,
      })
      .setDepth(DEPTH.overlay - 1);
    this.cameras.main.flash(500, 255, 240, 180);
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
