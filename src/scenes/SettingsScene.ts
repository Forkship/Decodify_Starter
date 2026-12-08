import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { Button } from '@/ui/Button';
import { save } from '@/systems/SaveManager';

export class SettingsScene extends Phaser.Scene {
  private musicLabel!: Phaser.GameObjects.Text;
  private sfxLabel!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.SETTINGS);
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

    const panelW = Math.min(700, w - 60);
    const panelH = Math.min(420, h - 60);
    const panel = this.add.rectangle(cx, cy, panelW, panelH, 0x16202e, 0.96);
    panel.setStrokeStyle(3, 0xffd166, 0.8);

    this.add
      .text(cx, cy - panelH / 2 + 44, 'SETTINGS', {
        fontFamily: GAME.FONT,
        fontSize: '44px',
        fontStyle: 'bold',
        color: '#fffcee',
        stroke: '#0b1220',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    // Music toggle
    this.add
      .text(cx - panelW * 0.28, cy - 40, 'Music', {
        fontFamily: GAME.FONT,
        fontSize: '26px',
        color: '#eaf3ff',
      })
      .setOrigin(0, 0.5);

    new Button(this, cx + panelW * 0.18, cy - 40, '', {
      width: 160,
      onClick: () => this.toggleMusic(),
    });
    this.musicLabel = this.add
      .text(cx + panelW * 0.18, cy - 40, '', {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: '#f4f8ff',
      })
      .setOrigin(0.5)
      .setDepth(10);

    // SFX toggle
    this.add
      .text(cx - panelW * 0.28, cy + 30, 'Sound FX', {
        fontFamily: GAME.FONT,
        fontSize: '26px',
        color: '#eaf3ff',
      })
      .setOrigin(0, 0.5);

    new Button(this, cx + panelW * 0.18, cy + 30, '', {
      width: 160,
      onClick: () => this.toggleSfx(),
    });
    this.sfxLabel = this.add
      .text(cx + panelW * 0.18, cy + 30, '', {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: '#f4f8ff',
      })
      .setOrigin(0.5)
      .setDepth(10);

    // Reset scores
    this.add
      .text(cx - panelW * 0.28, cy + 100, 'High Scores', {
        fontFamily: GAME.FONT,
        fontSize: '26px',
        color: '#eaf3ff',
      })
      .setOrigin(0, 0.5);

    new Button(this, cx + panelW * 0.18, cy + 100, 'Reset Scores', {
      width: 160,
      onClick: () => this.resetScores(),
    });

    this.statusText = this.add
      .text(cx, cy + panelH / 2 - 78, '', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: '#b7f0c8',
      })
      .setOrigin(0.5);

    new Button(this, cx, cy + panelH / 2 - 38, 'Back', {
      width: 200,
      onClick: () => this.scene.start(SCENES.TITLE),
    });

    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.refreshLabels();
  };

  private refreshLabels(): void {
    const s = save.settings;
    this.musicLabel.setText(s.music ? 'ON' : 'OFF');
    this.musicLabel.setColor(s.music ? '#7ef2d0' : '#ffb4b4');
    this.sfxLabel.setText(s.sfx ? 'ON' : 'OFF');
    this.sfxLabel.setColor(s.sfx ? '#7ef2d0' : '#ffb4b4');
  }

  private toggleMusic(): void {
    const s = save.settings;
    save.setMusic(!s.music);
    this.refreshLabels();
    this.showStatus(save.settings.music ? 'Music enabled' : 'Music muted');
  }

  private toggleSfx(): void {
    const s = save.settings;
    save.setSfx(!s.sfx);
    this.refreshLabels();
    this.showStatus(save.settings.sfx ? 'Sound effects enabled' : 'Sound effects muted');
  }

  private resetScores(): void {
    save.resetScores();
    this.showStatus('High scores reset.');
  }

  private showStatus(message: string): void {
    this.statusText.setText(message);
    this.time.delayedCall(1800, () => {
      if (this.statusText?.active && this.statusText.text === message) {
        this.statusText.setText('');
      }
    });
  }
}
