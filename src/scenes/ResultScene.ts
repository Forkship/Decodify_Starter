import Phaser from 'phaser';
import { DEPTH, GAME, SCENES, UI } from '@/config/game';
import { bus } from '@/core/EventBus';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';
import { formatTime } from '@/utils/format';
import { sfx } from '@/core/sfx';
import type { RunResult } from '@/types';

/** End-of-level / game-over screen. */
export class ResultScene extends Phaser.Scene {
  private result!: RunResult;

  constructor() {
    super(SCENES.RESULT);
  }

  create(data: RunResult): void {
    sfx.stopMusic();
    this.result = data;
    const complete = data.outcome === 'complete';
    const level = getLevel(data.levelId);
    const next = nextLevel(data.levelId);
    const best = save.bestFor(data.levelId);

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, complete ? 0x061a22 : 0x1e0714, 0.96)
      .setOrigin(0)
      .setDepth(DEPTH.background);

    this.add
      .text(GAME.WIDTH / 2, 112, complete ? 'SECTOR RESTORED' : 'SIGNAL LOST', {
        fontFamily: GAME.FONT,
        fontSize: '52px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setShadow(0, 0, complete ? UI.cyan : UI.magenta, 16, false, true)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 172, level?.name ?? data.levelId, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: complete ? UI.cyan : UI.magenta,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    const row = (label: string, value: string) => `${label.padEnd(18)}${value.padStart(9)}`;
    const lines = complete
      ? [
          row('Time', `${formatTime(data.timeMs)}`),
          row('Shards', `${data.levelCoins} / ${data.shardsTotal}`),
          row('Secrets', `${data.secrets} / ${data.secretsTotal}`),
          row('Deaths', `${data.deaths}`),
          row('Score', `${data.score}`),
          row('Lives remaining', `${data.lives}`),
        ]
      : [
          row('Time', `${formatTime(data.timeMs)}`),
          row('Shards', `${data.levelCoins} / ${data.shardsTotal}`),
          row('Score', `${data.score}`),
        ];

    this.add
      .text(GAME.WIDTH / 2, 194, lines.join('\n'), {
        fontFamily: GAME.MONO,
        fontSize: '17px',
        color: UI.text,
        align: 'left',
        lineSpacing: 6,
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.overlay);

    if (complete && data.rank) this.showRank(data.rank);

    if (complete && best) {
      this.add
        .text(
          GAME.WIDTH / 2,
          362,
          `best on this level   ${best.coins} shards  ·  ${best.score} pts` +
            (best.timeMs ? `  ·  ${formatTime(best.timeMs)}` : ''),
          {
            fontFamily: GAME.MONO,
            fontSize: '13px',
            color: UI.dim,
          },
        )
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    if (complete && next) {
      new Button(this, GAME.WIDTH / 2, 404, `Next: ${next.name}`, {
        primary: true,
        onClick: () => this.startNext(next.id),
      });
      new Button(this, GAME.WIDTH / 2, 462, 'Retry this level', { onClick: () => this.retry() });
    } else {
      new Button(this, GAME.WIDTH / 2, 404, complete ? 'Back to level select' : 'Try again', {
        primary: !complete,
        onClick: () => (complete ? this.toSelect() : this.retry()),
      });
      new Button(this, GAME.WIDTH / 2, 462, 'Level select', { onClick: () => this.toSelect() });
    }

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 26,
        complete && next
          ? 'ENTER  next      R  retry      ESC  level select'
          : 'ENTER / ESC  level select      R  retry',
        { fontFamily: GAME.MONO, fontSize: '12px', color: UI.dim },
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
    gameState.enterLevel(levelId);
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

  /** Big stamped rank letter beside the stats. */
  private showRank(rank: NonNullable<RunResult['rank']>): void {
    const colors = { S: UI.amber, A: UI.cyan, B: UI.lime, C: UI.dim };
    const x = GAME.WIDTH / 2 + 250;
    const y = 262;
    this.add
      .text(x, y - 62, 'RANK', { fontFamily: GAME.MONO, fontSize: '13px', color: UI.dim })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);
    const letter = this.add
      .text(x, y, rank, {
        fontFamily: GAME.FONT,
        fontSize: '96px',
        fontStyle: 'bold',
        color: colors[rank],
      })
      .setOrigin(0.5)
      .setShadow(0, 0, colors[rank], 18, false, true)
      .setDepth(DEPTH.overlay)
      .setScale(2.4)
      .setAlpha(0);
    this.tweens.add({
      targets: letter,
      scale: 1,
      alpha: 1,
      delay: 380,
      duration: 260,
      ease: 'Back.easeOut',
      onStart: () => sfx.play(rank === 'S' ? 'goal' : 'stomp'),
      onComplete: () => this.cameras.main.shake(90, 0.004),
    });
  }
}
