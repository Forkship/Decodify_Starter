import Phaser from 'phaser';
import { MENU, MENU_FONT } from '@/ui/menuTheme';

export type MenuButtonVariant = 'normal' | 'primary' | 'danger';

export interface MenuButtonOptions {
  width?: number;
  height?: number;
  fontSize?: number;
  variant?: MenuButtonVariant;
  primary?: boolean;
  onClick: () => void;
}

/**
 * Cream Figma-style button: warm fill, gold border, brown pixel label.
 * Variants cover the plain, selected/primary and destructive looks.
 */
export class MenuButton extends Phaser.GameObjects.Container {
  private shadow: Phaser.GameObjects.Rectangle;
  private bg: Phaser.GameObjects.Rectangle;
  private labelText: Phaser.GameObjects.Text;
  private readonly baseY: number;
  private readonly variant: MenuButtonVariant;
  private focused = false;
  private readonly onClick: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: MenuButtonOptions) {
    super(scene, x, y);
    this.baseY = y;
    this.onClick = options.onClick;
    this.variant = options.variant ?? (options.primary ? 'primary' : 'normal');

    const width = options.width ?? 298;
    const height = options.height ?? 56;
    const colors = this.colorsFor(false);
    const fontSize = options.fontSize ?? Math.max(9, Math.round(height * 0.31));

    this.shadow = scene.add
      .rectangle(4, 5, width, height, 0x8a5a20, 0.42)
      .setOrigin(0.5)
      .setStrokeStyle(0);

    this.bg = scene.add.rectangle(0, 0, width, height, colors.fill, 1).setOrigin(0.5);
    this.bg.setStrokeStyle(Math.max(2, Math.round(height * 0.07)), colors.border, 1);

    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: MENU_FONT,
        fontSize: `${fontSize}px`,
        color: colors.text,
      })
      .setOrigin(0.5);

    this.add([this.shadow, this.bg, this.labelText]);
    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      if (!this.focused) this.applyHover(false);
    });
    this.on('pointerout', () => {
      if (!this.focused) this.applyRest();
    });
    this.on('pointerdown', () => {
      this.bg.setFillStyle(this.colorsFor(false).pressed, 1);
      this.y = this.baseY + 1;
    });
    this.on('pointerup', () => {
      this.applyRest();
      this.onClick();
    });

    scene.add.existing(this);
  }

  setFocused(focused: boolean): void {
    this.focused = focused;
    if (focused) this.applyHover(true);
    else this.applyRest();
  }

  trigger(): void {
    this.onClick();
  }

  setLabel(label: string): void {
    this.labelText.setText(label);
  }

  private colorsFor(hover: boolean): {
    fill: number;
    border: number;
    text: string;
    pressed: number;
  } {
    if (this.variant === 'danger') {
      return {
        fill: hover ? 0xf7d4c9 : 0xf0c1b2,
        border: hover ? 0x9c3c28 : 0xb54a32,
        text: '#9c3524',
        pressed: 0xe5b0a2,
      };
    }
    if (this.variant === 'primary') {
      return {
        fill: hover ? 0xffd47a : 0xffe0a0,
        border: hover ? 0x9a5a12 : 0xc88428,
        text: MENU.ink,
        pressed: 0xf5cb78,
      };
    }
    return {
      fill: hover ? 0xffeabf : 0xfff2ce,
      border: hover ? 0x9a5a12 : 0xc88428,
      text: MENU.ink,
      pressed: 0xf6d98f,
    };
  }

  private applyHover(lift: boolean): void {
    const colors = this.colorsFor(true);
    this.bg.setFillStyle(colors.fill, 1);
    this.bg.setStrokeStyle(Math.max(2, Math.round(this.bg.height * 0.07)), colors.border, 1);
    this.shadow.setFillStyle(0x7a4210, 0.55);
    this.y = this.baseY + (lift ? -2 : -1);
  }

  private applyRest(): void {
    const colors = this.colorsFor(false);
    this.bg.setFillStyle(colors.fill, 1);
    this.bg.setStrokeStyle(Math.max(2, Math.round(this.bg.height * 0.07)), colors.border, 1);
    this.shadow.setFillStyle(0x8a5a20, 0.42);
    this.y = this.baseY;
  }
}
