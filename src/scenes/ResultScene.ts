import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { resolveTheme } from '@/config/theme';
import { audio } from '@/core/audio';
import { createBackground } from '@/core/background';
import { bus } from '@/core/EventBus';
import { getLevel, levelNumber, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';
import type { RunResult } from '@/types';

/** End-of-level / game-over screen, with rank and run stats. */
export class ResultScene extends Phaser.Scene {
  result!: RunResult;

  constructor() {
    super(SCENES.RESULT);
  }

  create(data: RunResult): void {
    this.result = data;
    const complete = data.outcome === 'complete';
    const level = getLevel(data.levelId);
    const next = nextLevel(data.levelId);
    const best = save.bestFor(data.levelId);
    const theme = resolveTheme(level?.theme ?? 'menu');

    createBackground(this, theme, GAME.WIDTH);
    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, PAL.void, 0.82)
      .setOrigin(0)
      .setDepth(DEPTH.background + 1);

    if (complete) audio.startMusic('menu');

    const bossEnd = complete && data.levelId === '1-5';
    const title = complete ? (bossEnd ? 'KERNEL PURGED' : 'SECTOR CLEARED') : 'SIGNAL LOST';

    this.add
      .text(GAME.WIDTH / 2, 64, title, {
        fontFamily: GAME.FONT,
        fontSize: '46px',
        fontStyle: 'bold',
        color: css(complete ? PAL.cyanSoft : PAL.danger),
        stroke: '#04070d',
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setShadow(0, 0, css(complete ? theme.accent : PAL.danger), 16)
      .setDepth(DEPTH.overlay);

    this.add
      .text(
        GAME.WIDTH / 2,
        112,
        `SECTOR ${String(levelNumber(data.levelId)).padStart(2, '0')}  //  ${(level?.name ?? data.levelId).toUpperCase()}`,
        {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          color: css(PAL.mist),
        },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    // Rank plaque
    const rank = data.rank ?? 'C';
    const rankColors: Record<string, number> = {
      S: PAL.gold,
      A: PAL.cyan,
      B: PAL.violet,
      C: PAL.mist,
      F: PAL.danger,
    };
    const rankColor = rankColors[rank] ?? PAL.mist;

    this.add
      .rectangle(232, 250, 150, 150, PAL.panel, 0.9)
      .setStrokeStyle(2, rankColor, 0.8)
      .setDepth(DEPTH.overlay);

    this.add
      .text(232, 236, rank, {
        fontFamily: GAME.FONT,
        fontSize: '96px',
        fontStyle: 'bold',
        color: css(rankColor),
      })
      .setOrigin(0.5)
      .setShadow(0, 0, css(rankColor), 28)
      .setDepth(DEPTH.overlay);

    this.add
      .text(232, 296, 'RANK', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: css(PAL.dim),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    // Stats
    const time = typeof data.timeMs === 'number' ? formatTime(data.timeMs) : '—';
    const shardLine = data.shardsTotal
      ? `${String(data.shards ?? 0).padStart(2, '0')} / ${String(data.shardsTotal).padStart(2, '0')}`
      : '—';

    const rows: Array<[string, string]> = [
      ['DATA BITS', String(data.coins).padStart(2, '0')],
      ['SHARDS', shardLine],
      ['TIME', time],
      ['SCORE', String(data.score)],
      ['LIVES LEFT', String(data.lives)],
    ];

    rows.forEach(([label, value], index) => {
      const y = 196 + index * 30;
      this.add
        .text(410, y, label, {
          fontFamily: GAME.MONO,
          fontSize: '11px',
          color: css(PAL.dim),
        })
        .setOrigin(0, 0.5)
        .setDepth(DEPTH.overlay);
      this.add
        .text(700, y, value, {
          fontFamily: GAME.MONO,
          fontSize: '15px',
          color: css(index === 3 ? PAL.gold : PAL.white),
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.overlay);
    });

    this.add.rectangle(555, 214, 300, 1, PAL.steelLight, 0.35).setDepth(DEPTH.overlay);

    if (best) {
      this.add
        .text(
          GAME.WIDTH / 2,
          372,
          `PERSONAL BEST  ${best.score} PTS  ·  ${String(best.shards ?? 0).padStart(2, '0')} SHARDS`,
          {
            fontFamily: GAME.MONO,
            fontSize: '10px',
            color: css(PAL.mist),
          },
        )
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    this.add
      .text(
        GAME.WIDTH / 2,
        390,
        complete
          ? 'S RANK requires every shard in the sector.'
          : 'The system restored from a backup. Try again.',
        {
          fontFamily: GAME.MONO,
          fontSize: '9px',
          color: css(PAL.dim),
        },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    if (complete && next) {
      new Button(this, GAME.WIDTH / 2, 432, `JACK IN // ${next.name.toUpperCase()}`, {
        primary: true,
        onClick: () => this.startNext(next.id),
      });
      new Button(this, GAME.WIDTH / 2, 482, 'RETRY SECTOR', { onClick: () => this.retry() });
      this.add
        .text(GAME.WIDTH / 2, 518, 'ENTER  next      R  retry      ESC  sector map      M  mute', {
          fontFamily: GAME.MONO,
          fontSize: '9px',
          color: css(PAL.faint),
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    } else {
      this.add
        .rectangle(GAME.WIDTH / 2, 272, 580, 296, PAL.ink, 0.86)
        .setOrigin(0.5)
        .setStrokeStyle(1, PAL.cyan, 0.22)
        .setDepth(DEPTH.overlay - 1);

      new Button(this, GAME.WIDTH / 2, 432, complete ? 'BACK TO SECTOR MAP' : 'TRY AGAIN', {
        primary: true,
        onClick: () => (complete ? this.toSelect() : this.retry()),
      });
      new Button(this, GAME.WIDTH / 2, 482, complete ? 'RETRY SECTOR' : 'SECTOR MAP', {
        onClick: () => (complete ? this.retry() : this.toSelect()),
      });
      this.add
        .text(GAME.WIDTH / 2, 518, 'ENTER / ESC  sector map      R  retry      M  mute', {
          fontFamily: GAME.MONO,
          fontSize: '9px',
          color: css(PAL.faint),
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (complete && next) this.startNext(next.id);
      else this.toSelect();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.toSelect());
    this.input.keyboard?.on('keydown-R', () => this.retry());
    this.input.keyboard?.on('keydown-M', () => audio.toggleMute());

    this.cameras.main.fadeIn(260, 3, 5, 10);
  }

  private startNext(levelId: string): void {
    gameState.startLevel(levelId);
    audio.startMusic(levelId === '1-5' ? 'boss' : 'sector');
    this.scene.start(SCENES.GAME, { levelId });
  }

  private retry(): void {
    audio.startMusic('sector');
    gameState.startRun(this.result.levelId);
    this.scene.start(SCENES.GAME, { levelId: this.result.levelId });
  }

  private toSelect(): void {
    bus.emit('toast', { text: '' });
    gameState.reset();
    this.scene.start(SCENES.LEVEL_SELECT);
  }
}

function formatTime(ms: number): string {
  const total = Math.max(0, Math.round(ms / 100) / 10);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${seconds.toFixed(1).padStart(4, '0')}`;
}
