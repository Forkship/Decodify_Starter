import Phaser from 'phaser';
import { MENU, MENU_FONT } from '@/ui/menuTheme';
import { playSfx } from '@/core/audio';
import { isTouchFirst } from '@/systems/device';

export type MenuButtonVariant = 'normal' | 'primary' | 'danger' | 'green';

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
 * Variants cover the plain, selected/primary, green and destructive looks.
 */
export class MenuButton extends Phaser.GameObjects.Container {
  private shadow: Phaser.GameObjects.Graphics;
  private bg: Phaser.GameObjects.Graphics;
  private labelText: Phaser.GameObjects.Text;
  private readonly baseY: number;
  private readonly variant: MenuButtonVariant;
  private readonly btnWidth: number;
  private readonly btnHeight: number;
  private focused = false;
  private readonly onClick: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: MenuButtonOptions) {
    super(scene, x, y);
    this.baseY = y;
    this.onClick = options.onClick;
    this.variant = options.variant ?? (options.primary ? 'primary' : 'normal');

    const touch = isTouchFirst();
    this.btnWidth = Math.max(options.width ?? 298, touch ? 96 : 0);
    this.btnHeight = Math.max(options.height ?? 56, touch ? 44 : 0);
    const colors = this.colorsFor(false);
    const fontSize = Math.max(
      touch ? 10 : 8,
      options.fontSize ?? Math.max(9, Math.round(this.btnHeight * 0.31)),
    );

    this.shadow = scene.add.graphics();
    this.bg = scene.add.graphics();
    this.draw(colors, false);

    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: MENU_FONT,
        fontSize: `${fontSize}px`,
        color: colors.text,
      })
      .setOrigin(0.5);

    this.add([this.shadow, this.bg, this.labelText]);
    this.setSize(this.btnWidth, this.btnHeight);

    // Long labels shrink to fit instead of spilling out of the cream button.
    const textRoom = this.btnWidth - Math.max(10, this.btnHeight * 0.3);
    if (this.labelText.width > textRoom) {
      this.labelText.setScale(textRoom / this.labelText.width);
    }

    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      if (!this.focused) this.applyHover(false);
    });
    this.on('pointerout', () => {
      if (!this.focused) this.applyRest();
    });
    this.on('pointerdown', () => {
      this.draw(this.colorsFor(false), true);
      this.y = this.baseY + 1;
    });
    this.on('pointerup', () => {
      this.applyRest();
      playSfx(this.scene, 'click');
      this.onClick();
    });
    this.on('pointerupoutside', () => this.applyRest());

    scene.add.existing(this);
  }

  setFocused(focused: boolean): void {
    this.focused = focused;
    if (focused) this.applyHover(true);
    else this.applyRest();
  }

  trigger(): void {
    playSfx(this.scene, 'click');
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
        fill: hover ? MENU.btnDangerHover : MENU.btnDanger,
        border: MENU.btnDangerBorder,
        text: MENU.btnDangerText,
        pressed: 0xe8bda4,
      };
    }
    if (this.variant === 'green') {
      return {
        fill: hover ? MENU.btnGreenHover : MENU.btnGreen,
        border: MENU.btnGreenBorder,
        text: MENU.btnGreenText,
        pressed: 0xc9d38f,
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
      fill: hover ? MENU.btnCreamHover : MENU.btnCream,
      border: MENU.btnCreamBorder,
      text: MENU.btnCreamText,
      pressed: 0xf6d98f,
    };
  }

  private applyHover(lift: boolean): void {
    this.draw(this.colorsFor(true), false, lift);
    this.y = this.baseY + (lift ? -2 : -1);
  }

  private applyRest(): void {
    this.draw(this.colorsFor(false), false, false);
    this.y = this.baseY;
  }

  private draw(
    colors: { fill: number; border: number; text: string; pressed: number },
    pressed: boolean,
    hoverLift = false,
  ): void {
    const w = this.btnWidth;
    const h = this.btnHeight;
    const r = Math.max(6, Math.round(h * 0.16));
    const stroke = Math.max(2, Math.round(h * 0.06));
    const x = -w / 2;
    const y = -h / 2;

    this.shadow.clear();
    this.bg.clear();

    const shadowAlpha = pressed ? 0.2 : hoverLift ? 0.5 : 0.38;
    const shadowY = pressed ? 2 : 5;
    this.shadow.fillStyle(0x8a5a20, shadowAlpha);
    this.shadow.fillRoundedRect(x + 3, y + shadowY, w, h, r);

    this.bg.fillStyle(pressed ? colors.pressed : colors.fill, 1);
    this.bg.lineStyle(stroke, colors.border, 1);
    this.bg.fillRoundedRect(x, y, w, h, r);
    this.bg.strokeRoundedRect(x, y, w, h, r);

    this.labelText?.setColor(colors.text);
  }
}
