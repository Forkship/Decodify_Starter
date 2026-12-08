import Phaser from 'phaser';

export interface MenuButtonOptions {
  width?: number;
  height?: number;
  primary?: boolean;
  onClick: () => void;
}

/**
 * Main-menu button styled to match the DECODIFY Figma menu:
 * warm yellow fill, brown border, drop shadow, bold label.
 */
export class MenuButton extends Phaser.GameObjects.Container {
  private shadow: Phaser.GameObjects.Rectangle;
  private bg: Phaser.GameObjects.Rectangle;
  private labelText: Phaser.GameObjects.Text;
  private readonly baseY: number;
  private readonly fill: number;
  private readonly hoverFill: number;
  private focused = false;
  private readonly onClick: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: MenuButtonOptions) {
    super(scene, x, y);
    this.baseY = y;
    this.onClick = options.onClick;

    const width = options.width ?? 298;
    const height = options.height ?? 56;
    // Keep all menu buttons visually consistent.
    this.fill = 0xfff2ce;
    this.hoverFill = 0xffeabf;

    this.shadow = scene.add.rectangle(4, 5, width, height, 0x3e7569, 0.65).setOrigin(0.5);
    this.shadow.setStrokeStyle(0);

    this.bg = scene.add.rectangle(0, 0, width, height, this.fill, 1).setOrigin(0.5);
    this.bg.setStrokeStyle(4, 0xc88428, 1);

    // Rounded corners via a graphics mask-like look aren't native for Rectangle,
    // but a slight radius effect is approximated by the border; keep it crisp/pixel-y.
    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: '"PressStart2P", "Courier New", monospace',
        fontSize: '18px',
        color: '#8b4e17',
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
      this.bg.setFillStyle(0xf6d98f);
      this.y = this.baseY + 1;
    });
    this.on('pointerup', () => {
      this.applyHover(true);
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

  private applyHover(lift: boolean): void {
    this.bg.setFillStyle(0xffe08a);
    this.bg.setStrokeStyle(4, 0x9a5a12, 1);
    this.shadow.setFillStyle(0x2f6a5d, 0.75);
    this.y = this.baseY + (lift ? -2 : -1);
  }

  private applyRest(): void {
    this.bg.setFillStyle(this.fill);
    this.bg.setStrokeStyle(4, 0xc88428, 1);
    this.shadow.setFillStyle(0x3e7569, 0.65);
    this.y = this.baseY;
  }
}
