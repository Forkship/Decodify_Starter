import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { getOracleStatus } from '@/ai/oracle';
import { audio } from '@/core/audio';
import { getLevel } from '@/levels/worlds';
import { Button } from '@/ui/Button';
import { input } from '@/systems/InputManager';

/** Pause overlay. Runs above the frozen game scene. */
export class PauseScene extends Phaser.Scene {
  private levelId = '1-1';
  private soundButton!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.PAUSE);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? '1-1';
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

    new Button(this, GAME.WIDTH / 2, 236, 'RESUME', {
      primary: true,
      onClick: () => this.resume(),
    });
    new Button(this, GAME.WIDTH / 2, 288, 'RESTART SECTOR', { onClick: () => this.restart() });
    new Button(this, GAME.WIDTH / 2, 340, 'QUIT TO SECTOR MAP', { onClick: () => this.quit() });

    this.soundButton = this.add
      .text(GAME.WIDTH / 2, 388, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: css(PAL.cyanSoft),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.toggleSound());
    this.updateSoundLabel();

    const oracle = getOracleStatus();
    const oracleLine =
      oracle === 'online'
        ? 'ORACLE // LINKED'
        : oracle === 'pending'
          ? 'ORACLE // SYNCING'
          : oracle === 'offline'
            ? 'ORACLE // LOCAL (offline dialogue active)'
            : 'ORACLE // STANDBY';

    this.add
      .text(GAME.WIDTH / 2, 412, oracleLine, {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        color: css(oracle === 'online' ? PAL.cyan : PAL.faint),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(
        GAME.WIDTH / 2,
        460,
        'A D  move    SPACE  jump    SHIFT  dash    E  decode    R  restart    Q  quit',
        {
          fontFamily: GAME.MONO,
          fontSize: '10px',
          color: css(PAL.dim),
        },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 480, '~  live tuning panel      M  mute', {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        color: css(PAL.faint),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.input.keyboard?.on('keydown-ESC', () => this.resume());
    this.input.keyboard?.on('keydown-P', () => this.resume());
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
