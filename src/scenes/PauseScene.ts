import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { getOracleStatus } from '@/ai/oracle';
import { audio } from '@/core/audio';
import { getLevel } from '@/levels/worlds';
import { Button } from '@/ui/Button';
import { input } from '@/systems/InputManager';

type VisibleGameObject =
  | Phaser.GameObjects.Container
  | Phaser.GameObjects.Rectangle
  | Phaser.GameObjects.Text;

/** Pause overlay. Runs above the frozen game scene. */
export class PauseScene extends Phaser.Scene {
  private levelId = '1-1';
  private soundButton!: Phaser.GameObjects.Text;
  private pauseItems: VisibleGameObject[] = [];
  private settingsItems: VisibleGameObject[] = [];
  private settingsOpen = false;

  constructor() {
    super(SCENES.PAUSE);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? '1-1';
    this.pauseItems = [];
    this.settingsItems = [];
    this.settingsOpen = false;
    input.clearTransient();
    audio.setDucked(true);
    // Sit above the HUD so the scrim dims the whole frame, HUD included.
    this.scene.bringToTop();

    const level = getLevel(this.levelId);

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, PAL.void, 0.82)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay - 1);

    this.add
      .rectangle(GAME.WIDTH / 2, 250, 580, 400, PAL.ink, 0.94)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setStrokeStyle(1, PAL.cyan, 0.28)
      .setDepth(DEPTH.overlay - 1);

    this.add
      .rectangle(GAME.WIDTH / 2, 0, 520, 1, PAL.cyan, 0.35)
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 92, 'NEXUS // SUSPENDED', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: css(PAL.cyan),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 132, 'PAUSED', {
        fontFamily: GAME.FONT,
        fontSize: '52px',
        fontStyle: 'bold',
        color: css(PAL.white),
        stroke: '#04070d',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay)
      .setShadow(0, 0, css(PAL.cyan), 18);

    this.add
      .text(
        GAME.WIDTH / 2,
        178,
        `SECTOR ${this.levelId}  //  ${(level?.name ?? '').toUpperCase()}`,
        {
          fontFamily: GAME.MONO,
          fontSize: '11px',
          color: css(PAL.mist),
        },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.pauseItems.push(new Button(this, GAME.WIDTH / 2, 224, 'RESUME', {
      primary: true,
      onClick: () => this.resume(),
    }));
    this.pauseItems.push(
      new Button(this, GAME.WIDTH / 2, 276, 'RESTART SECTOR', { onClick: () => this.restart() }),
    );
    this.pauseItems.push(
      new Button(this, GAME.WIDTH / 2, 328, 'QUIT TO SECTOR MAP', { onClick: () => this.quit() }),
    );
    this.pauseItems.push(
      new Button(this, GAME.WIDTH / 2, 380, 'SETTINGS', { onClick: () => this.showSettings(true) }),
    );

    this.soundButton = this.add
      .text(GAME.WIDTH / 2, 270, '', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: css(PAL.cyanSoft),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.toggleSound());
    const settingsPanel = this.add
      .rectangle(GAME.WIDTH / 2, 310, 460, 220, PAL.ink, 0.98)
      .setOrigin(0.5)
      .setStrokeStyle(1, PAL.cyan, 0.55)
      .setDepth(DEPTH.overlay + 1);
    this.settingsItems.push(settingsPanel, this.soundButton);
    this.settingsItems.push(
      this.add
        .text(GAME.WIDTH / 2, 224, 'SETTINGS', {
          fontFamily: GAME.FONT,
          fontSize: '26px',
          fontStyle: 'bold',
          color: css(PAL.white),
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay + 2),
    );
    this.settingsItems.push(
      this.add
        .text(GAME.WIDTH / 2, 304, 'Hold W / ↑ to keep jumping when you land', {
          fontFamily: GAME.MONO,
          fontSize: '10px',
          color: css(PAL.mist),
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay + 2),
    );
    const backButton = new Button(this, GAME.WIDTH / 2, 354, 'BACK TO PAUSE MENU', {
      onClick: () => this.showSettings(false),
    }).setDepth(DEPTH.overlay + 2);
    const settingsResumeButton = new Button(this, GAME.WIDTH / 2, 404, 'RETURN TO GAME', {
      primary: true,
      onClick: () => this.resume(),
    }).setDepth(DEPTH.overlay + 2);
    this.settingsItems.push(backButton, settingsResumeButton);
    this.updateSoundLabel();
    this.showSettings(false);

    const oracle = getOracleStatus();
    const oracleLine =
      oracle === 'online'
        ? 'ORACLE // LINKED'
        : oracle === 'pending'
          ? 'ORACLE // SYNCING'
          : oracle === 'offline'
            ? 'ORACLE // LOCAL (offline dialogue active)'
            : 'ORACLE // STANDBY';

    this.pauseItems.push(this.add
      .text(GAME.WIDTH / 2, 412, oracleLine, {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        color: css(oracle === 'online' ? PAL.cyan : PAL.faint),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay));

    this.pauseItems.push(this.add
      .text(
        GAME.WIDTH / 2,
        452,
        'A D  move    W / ↑  hold to jump    SHIFT  dash    E  decode',
        {
          fontFamily: GAME.MONO,
          fontSize: '10px',
          color: css(PAL.dim),
        },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay));

    this.pauseItems.push(this.add
      .text(GAME.WIDTH / 2, 480, '~  live tuning panel      M  mute', {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        color: css(PAL.faint),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay));

    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.settingsOpen) this.showSettings(false);
      else this.resume();
    });
    this.input.keyboard?.on('keydown-P', () => {
      if (this.settingsOpen) this.showSettings(false);
      else this.resume();
    });
    this.input.keyboard?.on('keydown-R', () => this.restart());
    this.input.keyboard?.on('keydown-Q', () => this.quit());
    this.input.keyboard?.on('keydown-M', () => this.toggleSound());

    this.events.once('shutdown', () => audio.setDucked(false));
  }

  private toggleSound(): void {
    audio.toggleMute();
    this.updateSoundLabel();
  }

  private updateSoundLabel(): void {
    this.soundButton
      .setText(audio.isMuted ? 'SOUND OFF  [M]' : 'SOUND ON  [M]')
      .setColor(css(audio.isMuted ? PAL.danger : PAL.cyanSoft));
  }

  private showSettings(open: boolean): void {
    this.settingsOpen = open;
    this.pauseItems.forEach((item) => item.setVisible(!open));
    this.settingsItems.forEach((item) => item.setVisible(open));
  }

  private resume(): void {
    audio.setDucked(false);
    audio.sfx('ui');
    this.scene.resume(SCENES.GAME);
    this.scene.stop();
  }

  private restart(): void {
    audio.setDucked(false);
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.GAME, { levelId: this.levelId });
  }

  private quit(): void {
    audio.setDucked(false);
    audio.startMusic('menu');
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.LEVEL_SELECT);
  }
}
