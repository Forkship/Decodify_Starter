import Phaser from 'phaser';
import { MENU, MENU_FONT } from '@/ui/menuTheme';
import { playSfx } from '@/core/audio';
import { isTouchFirst } from '@/systems/device';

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
    const touch = isTouchFirst();
    this.trackWidth = Math.max(options.width ?? 118, touch ? 104 : 0);
    this.trackHeight = Math.max(options.height ?? 38, touch ? 44 : 0);
    this.isOn = options.on ?? true;
    this.onChange = options.onChange;

    this.focusRing = scene.add.graphics();
    this.track = scene.add.graphics();
    this.knob = scene.add.graphics();
    this.label = scene.add
      .text(-this.trackWidth * 0.16, 0, '', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(touch ? 10 : 8, Math.round(this.trackHeight * 0.3))}px`,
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
    playSfx(this.scene, 'click');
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
    const radius = Math.max(6, Math.round(h * 0.22));
    const track = this.track;
    const knob = this.knob;

    track.clear();
    knob.clear();
    this.focusRing.clear();

    if (this.focused) {
      this.focusRing.lineStyle(3, 0xb9741c, 1);
      this.focusRing.strokeRoundedRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, radius + 4);
    }

    const fill = this.isOn ? MENU.green : MENU.red;
    const border = this.isOn ? MENU.greenBorder : MENU.redBorder;
    track.fillStyle(fill, 1);
    track.lineStyle(Math.max(2, Math.round(h * 0.08)), border, 1);
    track.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    track.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);

    const knobSize = h - Math.max(8, Math.round(h * 0.22));
    const knobRadius = Math.max(4, Math.round(knobSize * 0.2));
    const pad = (h - knobSize) / 2;
    const knobX = this.isOn ? w / 2 - pad - knobSize / 2 : -w / 2 + pad + knobSize / 2;
    knob.fillStyle(0xfffae9, 1);
    knob.lineStyle(2, 0x8a743d, 1);
    knob.fillRoundedRect(knobX - knobSize / 2, -knobSize / 2, knobSize, knobSize, knobRadius);
    knob.strokeRoundedRect(knobX - knobSize / 2, -knobSize / 2, knobSize, knobSize, knobRadius);

    this.label
      .setText(this.isOn ? 'ON' : 'OFF')
      .setX(this.isOn ? -w * 0.18 : w * 0.18)
      .setColor(this.isOn ? MENU.btnGreenText : '#8b3b29');
  }
}
