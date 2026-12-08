import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { WORLDS } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';

export class HighScoreScene extends Phaser.Scene {
  constructor() {
    super(SCENES.HIGH_SCORE);
  }

  create(): void {
    this.build();
    this.scale.on('resize', this.build, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off('resize', this.build, this));
  }

  private build = (): void => {
    // Don't use scene.isActive() here: during create() the scene status is
    // CREATING, so that guard would skip the first build entirely.
    const w = this.scale.width;
    const h = this.scale.height;
    if (w < 10 || h < 10) return;
    this.children.removeAll(true);
    this.input.keyboard?.removeAllListeners();
    const cx = w / 2;
    const cy = h / 2;
    this.cameras.main.setBackgroundColor('#1b2430');

    const panelW = Math.min(760, w - 60);
    const panelH = Math.min(460, h - 60);
    const panel = this.add.rectangle(cx, cy, panelW, panelH, 0x16202e, 0.96);
    panel.setStrokeStyle(3, 0xffd166, 0.8);

    this.add
      .text(cx, cy - panelH / 2 + 40, 'HIGH SCORES', {
        fontFamily: GAME.FONT,
        fontSize: '44px',
        fontStyle: 'bold',
        color: '#fffcee',
        stroke: '#0b1220',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    // Header
    this.add
      .text(cx - panelW * 0.33, cy - panelH / 2 + 95, 'LEVEL', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: '#9fb4cc',
      })
      .setOrigin(0, 0.5);
    this.add
      .text(cx + panelW * 0.05, cy - panelH / 2 + 95, 'BEST COINS', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: '#9fb4cc',
      })
      .setOrigin(0, 0.5);
    this.add
      .text(cx + panelW * 0.25, cy - panelH / 2 + 95, 'BEST SCORE', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: '#9fb4cc',
      })
      .setOrigin(0, 0.5);

    const levels = WORLDS.flatMap((world) => world.levels);
    let y = cy - panelH / 2 + 135;
    const rowH = 42;

    if (levels.length === 0) {
      this.add
        .text(cx, cy, 'No levels found.', {
          fontFamily: GAME.FONT,
          fontSize: '20px',
          color: '#dbe7ff',
        })
        .setOrigin(0.5);
    }

    for (const level of levels) {
      const best = save.bestFor(level.id);
      const name = `${level.id}  ${level.name}`;

      this.add
        .text(cx - panelW * 0.33, y, name, {
          fontFamily: GAME.FONT,
          fontSize: '20px',
          color: '#eaf3ff',
        })
        .setOrigin(0, 0.5);

      this.add
        .text(cx + panelW * 0.12, y, best ? String(best.coins) : '—', {
          fontFamily: GAME.MONO,
          fontSize: '20px',
          color: best ? '#ffd166' : '#6f7f93',
        })
        .setOrigin(0.5);

      this.add
        .text(cx + panelW * 0.31, y, best ? String(best.score) : '—', {
          fontFamily: GAME.MONO,
          fontSize: '20px',
          color: best ? '#7ef2d0' : '#6f7f93',
        })
        .setOrigin(0.5);

      const line = this.add.graphics();
      line.lineStyle(1, 0xffffff, 0.08);
      line.lineBetween(cx - panelW * 0.35, y + 18, cx + panelW * 0.35, y + 18);

      y += rowH;
    }

    const hasAny = levels.some((l) => !!save.bestFor(l.id));
    if (!hasAny) {
      this.add
        .text(cx, y + 24, 'Play some levels to set your first high score!', {
          fontFamily: GAME.FONT,
          fontSize: '16px',
          color: '#9fb4cc',
        })
        .setOrigin(0.5);
    }

    new Button(this, cx, cy + panelH / 2 - 38, 'Back', {
      width: 200,
      onClick: () => this.scene.start(SCENES.TITLE),
    });

    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-ENTER', () => this.scene.start(SCENES.TITLE));
  };
}
