import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { Button } from '@/ui/Button';

export class TutorialScene extends Phaser.Scene {
  constructor() {
    super(SCENES.TUTORIAL);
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
    this.cameras.main.setBackgroundColor('#1b2430');

    const panelW = Math.min(760, w - 60);
    const panelH = Math.min(460, h - 60);
    const cx = w / 2;
    const cy = h / 2;
    const panel = this.add.rectangle(cx, cy, panelW, panelH, 0x16202e, 0.96);
    panel.setStrokeStyle(3, 0xffd166, 0.8);

    this.add
      .text(cx, cy - panelH / 2 + 38, 'HOW TO PLAY', {
        fontFamily: GAME.FONT,
        fontSize: '44px',
        fontStyle: 'bold',
        color: '#fffcee',
        stroke: '#0b1220',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const controls = [
      ['Move', 'A / D  or  Left / Right arrows'],
      ['Jump', 'SPACE  /  W  /  Up arrow'],
      ['Pause', 'ESC  or  P'],
      ['Tuning panel (debug)', '`  (backtick)'],
    ];

    const startY = cy - panelH / 2 + 110;
    const lineH = 44;
    controls.forEach(([action, keys], i) => {
      const y = startY + i * lineH;
      this.add
        .text(cx - panelW * 0.28, y, action, {
          fontFamily: GAME.FONT,
          fontSize: '22px',
          color: '#ffd166',
        })
        .setOrigin(0, 0.5);
      this.add
        .text(cx - panelW * 0.02, y, keys, {
          fontFamily: GAME.MONO,
          fontSize: '18px',
          color: '#eaf3ff',
        })
        .setOrigin(0, 0.5);
    });

    const hints = [
      'Reach the goal flag to finish the level.',
      'Collect coins and stomp enemies for points.',
      'Bounce on springs for a super jump.',
      'Some platforms move — time your jumps!',
    ];

    this.add
      .text(cx, cy + 60, 'Tips', {
        fontFamily: GAME.FONT,
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#7ef2d0',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 120, hints.map((h) => `• ${h}`).join('\n'), {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: '#dbe7ff',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    new Button(this, cx, cy + panelH / 2 - 42, 'Back', {
      width: 200,
      onClick: () => this.scene.start(SCENES.TITLE),
    });

    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-ENTER', () => this.scene.start(SCENES.TITLE));
  };
}
