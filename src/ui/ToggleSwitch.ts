import Phaser from 'phaser';
import { MENU, MENU_FONT } from '@/ui/menuTheme';

export interface ToggleSwitchOptions {
  width?: number;
  height?: number;
  on?: boolean;
  onChange?: (on: boolean) => void;
}

/**
 * Music / SFX pill switch. Matches the Figma: pale green when ON, pale red
 * when OFF, white knob on the live side, brown pixel label.
 */
export class ToggleSwitch extends Phaser.GameObjects.Container {
  private readonly track: Phaser.GameObjects.Graphics;
  private readonly knob: Phaser.GameObjects.Graphics;
  private readonly label: Phaser.GameObjects.Text;
  private readonly focusRing: Phaser.GameObjects.Graphics;
  private readonly trackWidth: number;
  private readonly trackHeight: number;
  private readonly onChange?: (on: boolean) => void;
  private isOn: boolean;
  private focused = false;

  constructor(scene: Phaser.Scene, x: number, y: number, options: ToggleSwitchOptions = {}) {
    super(scene, x, y);
    this.trackWidth = options.width ?? 118;
    this.trackHeight = options.height ?? 38;
    this.isOn = options.on ?? true;
    this.onChange = options.onChange;

    this.focusRing = scene.add.graphics();
    this.track = scene.add.graphics();
    this.knob = scene.add.graphics();
    this.label = scene.add
      .text(-this.trackWidth * 0.16, 0, '', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(this.trackHeight * 0.36))}px`,
        color: MENU.ink,
      })
      .setOrigin(0.5);

    this.add([this.focusRing, this.track, this.knob, this.label]);
    this.setSize(this.trackWidth, this.trackHeight);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerdown', () => this.toggle());
    this.on('pointerover', () => this.setFocused(true));
    this.on('pointerout', () => this.setFocused(false));

    this.redraw();
    scene.add.existing(this);
  }

  get enabled(): boolean {
    return this.isOn;
  }

  setOn(on: boolean, notify = false): void {
    if (this.isOn === on) {
      this.redraw();
      return;
    }
    this.isOn = on;
    this.redraw();
    if (notify) this.onChange?.(on);
  }

  toggle(): void {
    this.setOn(!this.isOn, true);
  }

  setFocused(focused: boolean): void {
    if (this.focused === focused) return;
    this.focused = focused;
    this.redraw();
  }

  private redraw(): void {
    const w = this.trackWidth;
    const h = this.trackHeight;
    const radius = h / 2;
    const track = this.track;
    const knob = this.knob;

    track.clear();
    knob.clear();
    this.focusRing.clear();

    if (this.focused) {
      this.focusRing.lineStyle(3, 0xb9741c, 1);
      this.focusRing.strokeRoundedRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, radius + 5);
    }

    const fill = this.isOn ? MENU.green : MENU.red;
    const border = this.isOn ? MENU.greenBorder : MENU.redBorder;
    track.fillStyle(fill, 1);
    track.lineStyle(3, border, 1);
    track.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    track.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);

    const knobRadius = radius - Math.max(3, h * 0.1);
    const knobX = this.isOn ? w / 2 - radius : -w / 2 + radius;
    knob.fillStyle(0xfffdf4, 1);
    knob.lineStyle(2, border, 0.85);
    knob.fillCircle(knobX, 0, knobRadius);
    knob.strokeCircle(knobX, 0, knobRadius);

    this.label
      .setText(this.isOn ? 'ON' : 'OFF')
      .setX(this.isOn ? -w * 0.16 : w * 0.16)
      .setColor(MENU.ink);
  }
}
