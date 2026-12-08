import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';

export interface ButtonOptions {
  width?: number;
  height?: number;
  primary?: boolean;
  onClick: () => void;
}

/**
 * Unified archive/cyber menu button with hover scale, press feedback, top
 * specular edge, and crisp keyboard focus highlighting via `setSelected()`.
 */
export class Button extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Rectangle;
  private highlight: Phaser.GameObjects.Rectangle;
  private labelText: Phaser.GameObjects.Text;
  private normalFill: number;
  private hoverFill: number;
  private borderNormal: number;
  private borderHover: number;
  private selected = false;
  private hovered = false;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: ButtonOptions) {
    super(scene, x, y);

    const width = options.width ?? 248;
    const height = options.height ?? 44;
    const isPrimary = Boolean(options.primary);

    this.normalFill = isPrimary ? 0x0f5c52 : 0x132033;
    this.hoverFill = isPrimary ? 0x167d6e : 0x1d314d;
    this.borderNormal = isPrimary ? 0x7ef2d0 : 0x64748b;
    this.borderHover = isPrimary ? 0xa7f3d0 : 0x7dd3fc;

    this.bg = scene.add
      .rectangle(0, 0, width, height, this.normalFill, 0.96)
      .setOrigin(0.5)
      .setStrokeStyle(2, this.borderNormal, isPrimary ? 0.85 : 0.45);

    this.highlight = scene.add
      .rectangle(0, -height / 2 + 2, width - 8, 2, 0xffffff, isPrimary ? 0.32 : 0.12)
      .setOrigin(0.5, 0);

    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        fontStyle: isPrimary ? 'bold' : 'normal',
        color: isPrimary ? '#ecfeff' : '#e2e8f0',
      })
      .setOrigin(0.5);

    this.add([this.bg, this.highlight, this.labelText]);
    this.setSize(width, height);
    this.setDepth(DEPTH.overlay);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      this.hovered = true;
      this.applyVisual(true);
      this.animateScale(1.03);
    });
    this.on('pointerout', () => {
      this.hovered = false;
      this.applyVisual(this.selected);
      this.animateScale(this.selected ? 1.03 : 1);
    });
    this.on('pointerdown', () => {
      this.setScale(0.97);
      options.onClick();
    });
    this.on('pointerup', () => {
      if (this.scene && this.active) {
        this.animateScale(this.hovered || this.selected ? 1.03 : 1);
      }
    });

    scene.add.existing(this);
  }

  private applyVisual(active: boolean): void {
    this.bg.setFillStyle(active ? this.hoverFill : this.normalFill, 0.98);
    this.bg.setStrokeStyle(active ? 2.5 : 2, active ? this.borderHover : this.borderNormal, active ? 1 : 0.55);
  }

  private animateScale(target: number): void {
    if (!this.scene?.tweens || !this.active) return;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      scaleX: target,
      scaleY: target,
      duration: 90,
      ease: 'Quad.easeOut',
    });
  }

  setSelected(selected: boolean): void {
    this.selected = selected;
    this.applyVisual(selected);
    this.animateScale(selected ? 1.03 : 1);
  }

  setLabel(label: string): void {
    this.labelText.setText(label);
  }
}
