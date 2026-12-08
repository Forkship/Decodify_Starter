import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { audio } from '@/core/audio';

export interface ButtonOptions {
  width?: number;
  height?: number;
  primary?: boolean;
  /** Optional accent override; defaults to cyan for primary, steel otherwise. */
  accent?: number;
  onClick: () => void;
}

/**
 * A labelled button used by the menus. Panel + text + bracket details, with
 * hover/press feedback and a small sound. Easy to restyle.
 */
export class Button extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Rectangle;
  private bracketL: Phaser.GameObjects.Rectangle;
  private bracketR: Phaser.GameObjects.Rectangle;
  private labelText: Phaser.GameObjects.Text;
  private readonly accent: number;
  private hovered = false;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: ButtonOptions) {
    super(scene, x, y);

    const width = options.width ?? 260;
    const height = options.height ?? 44;
    this.accent = options.accent ?? (options.primary ? PAL.cyan : PAL.steelLight);

    this.bg = scene.add
      .rectangle(0, 0, width, height, options.primary ? PAL.panelRaised : PAL.panel, 0.95)
      .setOrigin(0.5)
      .setStrokeStyle(options.primary ? 2 : 1, this.accent, options.primary ? 0.9 : 0.5);

    this.bracketL = scene.add.rectangle(-width / 2 - 1, 0, 3, height, this.accent, 0.9);
    this.bracketR = scene.add.rectangle(width / 2 + 1, 0, 3, height, this.accent, 0.9);

    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: GAME.MONO,
        fontSize: '15px',
        color: css(options.primary ? PAL.white : PAL.mist),
      })
      .setOrigin(0.5);

    this.add([this.bg, this.bracketL, this.bracketR, this.labelText]);
    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      this.hovered = true;
      this.applyState();
    });
    this.on('pointerout', () => {
      this.hovered = false;
      this.applyState();
    });
    this.on('pointerdown', () => {
      audio.unlock();
      audio.sfx('ui');
      options.onClick();
    });

    this.applyState();
    this.setDepth(DEPTH.overlay);
    scene.add.existing(this);
  }

  private applyState(): void {
    this.bg.setFillStyle(this.hovered ? PAL.steel : PAL.panelRaised, 0.98);
    this.bg.setStrokeStyle(this.hovered ? 2 : 1, this.accent, this.hovered ? 1 : 0.55);
    this.labelText.setColor(css(this.hovered ? PAL.white : PAL.mist));
    this.bracketL.setAlpha(this.hovered ? 1 : 0.5);
    this.bracketR.setAlpha(this.hovered ? 1 : 0.5);
  }

  setSelected(selected: boolean): void {
    this.hovered = selected;
    this.applyState();
  }
}
