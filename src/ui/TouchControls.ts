import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { RESET_TOUCH_EVENT } from '@/systems/MobileShell';
import { readSafeAreaInsets } from '@/systems/device';
import { input, type TouchAction } from '@/systems/InputManager';

/**
 * On-screen movement + jump controls for touch devices.
 *
 * They talk to the same InputManager as the keyboard, so the player code does
 * not know or care which one is in use. Each Phaser pointer owns at most one
 * action, which lets a player hold "right" with one thumb and tap jump with the
 * other without either release cancelling the other.
 *
 * Sizes are authored in CSS pixels and converted through the HUD camera zoom,
 * so a button is the same physical size on a small phone and a large tablet.
 * Placement respects the CSS safe-area insets reported by `index.html`.
 */
export class TouchControls {
  private readonly buttons: TouchButton[] = [];
  private readonly owned = new Map<number, TouchButton>();
  private enabled = true;
  private readonly px: (cssPixels: number) => number;

  constructor(
    private readonly scene: Phaser.Scene,
    width: number,
    height: number,
    zoom: number,
  ) {
    this.px = (cssPixels: number) => cssPixels / zoom;

    // Three simultaneous touch pointers are enough for two thumbs + one
    // accidental palm touch, while the mouse pointer keeps working on hybrids.
    const missing = 4 - scene.input.manager.pointers.length;
    if (missing > 0) scene.input.addPointer(missing);

    const sizeCss = Phaser.Math.Clamp(scene.scale.height * 0.14, 44, 64);
    const jumpSizeCss = Math.min(sizeCss + 4, 68);
    const marginCss = 16;
    const gapCss = 10;

    const insets = readSafeAreaInsets();
    const size = this.px(sizeCss);
    const jumpSize = this.px(jumpSizeCss);
    const margin = this.px(marginCss);
    const gap = this.px(gapCss);
    const bottom = this.px(marginCss + insets.bottom);

    const leftX = this.px(insets.left) + margin + size / 2;
    const y = height - bottom - size / 2;

    this.buttons.push(
      this.makeButton(leftX, y, size, 'left'),
      this.makeButton(leftX + size + gap, y, size, 'right'),
      this.makeButton(width - this.px(insets.right) - margin - jumpSize / 2, y, jumpSize, 'jump'),
    );

    scene.input.on('pointerup', this.onPointerUp);
    scene.input.on('pointerupoutside', this.onPointerUp);
    scene.input.on('pointercancel', this.onPointerUp);
    scene.input.on('pointermove', this.onPointerMove);
    scene.input.on('gameout', this.onGameOut);
    if (typeof window !== 'undefined') {
      window.addEventListener(RESET_TOUCH_EVENT, this.resetAll);
    }
  }

  /** Whether the buttons are currently visible and accepting touches. */
  get isEnabled(): boolean {
    return this.enabled;
  }

  /** Hide the controls and drop any held input while an overlay is open. */
  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    this.resetAll();
    for (const button of this.buttons) {
      button.container.setVisible(enabled);
      if (enabled) button.container.setInteractive(button.hitArea, Phaser.Geom.Circle.Contains);
      else button.container.disableInteractive();
    }
  }

  destroy(): void {
    this.resetAll();
    this.scene.input.off('pointerup', this.onPointerUp);
    this.scene.input.off('pointerupoutside', this.onPointerUp);
    this.scene.input.off('pointercancel', this.onPointerUp);
    this.scene.input.off('pointermove', this.onPointerMove);
    this.scene.input.off('gameout', this.onGameOut);
    if (typeof window !== 'undefined') {
      window.removeEventListener(RESET_TOUCH_EVENT, this.resetAll);
    }
    this.buttons.forEach((button) => button.container.destroy());
    this.buttons.length = 0;
  }

  private makeButton(x: number, y: number, size: number, action: TouchAction): TouchButton {
    const container = this.scene.add
      .container(x, y)
      .setDepth(DEPTH.hud + 5)
      .setSize(size, size);
    const bg = this.scene.add.graphics();
    const glyph = this.scene.add.graphics();
    container.add([bg, glyph]);

    // Containers normalize hit-test coordinates to their top-left (display
    // origin), so the circle is centred at size/2 rather than (0, 0).
    const hitArea = new Phaser.Geom.Circle(size / 2, size / 2, size * 0.58);
    const button: TouchButton = {
      action,
      container,
      bg,
      glyph,
      size,
      hitArea,
      pointers: new Set<number>(),
    };

    this.drawButton(button, false);
    container.setInteractive(hitArea, Phaser.Geom.Circle.Contains);
    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.enabled) return;
      this.press(button, pointer.id);
    });

    return button;
  }

  private press(button: TouchButton, pointerId: number): void {
    const previous = this.owned.get(pointerId);
    if (previous === button) return;
    if (previous) this.release(pointerId);

    button.pointers.add(pointerId);
    this.owned.set(pointerId, button);
    input.setTouch(button.action, pointerId, true);
    this.drawButton(button, true);
  }

  private release(pointerId: number): void {
    const button = this.owned.get(pointerId);
    if (!button) return;
    this.owned.delete(pointerId);
    button.pointers.delete(pointerId);
    input.releasePointer(pointerId);
    this.drawButton(button, button.pointers.size > 0);
  }

  private onPointerUp = (pointer: Phaser.Input.Pointer): void => {
    if (this.owned.has(pointer.id)) this.release(pointer.id);
  };

  /**
   * Let a thumb slide from the left button to the right button without lifting.
   * Jump is deliberately excluded so a thumb can rest on it safely.
   */
  private onPointerMove = (pointer: Phaser.Input.Pointer): void => {
    const current = this.owned.get(pointer.id);
    if (!current || !pointer.isDown) return;
    if (current.action !== 'left' && current.action !== 'right') return;

    const point = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const left = this.buttons.find((button) => button.action === 'left');
    const right = this.buttons.find((button) => button.action === 'right');
    const overLeft = left ? this.contains(left, point.x, point.y) : false;
    const overRight = right ? this.contains(right, point.x, point.y) : false;

    if (overLeft && current.action !== 'left' && left) this.press(left, pointer.id);
    else if (overRight && current.action !== 'right' && right) this.press(right, pointer.id);
  };

  /**
   * Release only the pointer that left the game canvas. Resetting everything
   * here would drop the other thumb's active button during multitouch.
   */
  private onGameOut = (pointer?: Phaser.Input.Pointer): void => {
    if (pointer && this.owned.has(pointer.id)) {
      this.release(pointer.id);
      return;
    }
    // Fallback for unexpected event shapes: only clear when nothing is pressed.
    if (!pointer && this.owned.size === 0) this.resetAll();
  };

  private contains(button: TouchButton, x: number, y: number): boolean {
    const radius = button.size * 0.62;
    return Math.abs(x - button.container.x) <= radius && Math.abs(y - button.container.y) <= radius;
  }

  /** Drop every held pointer and restore the resting visuals. */
  private resetAll = (): void => {
    for (const pointerId of this.owned.keys()) input.releasePointer(pointerId);
    this.owned.clear();
    for (const button of this.buttons) {
      button.pointers.clear();
      this.drawButton(button, false);
    }
  };

  private drawButton(button: TouchButton, pressed: boolean): void {
    const s = button.size;
    const px = this.px;
    const radius = s * 0.24;
    const offsetY = pressed ? px(2) : 0;
    const shadowY = pressed ? px(2) : px(5);
    const bg = button.bg;
    const glyph = button.glyph;

    bg.clear();
    bg.fillStyle(0x8a5a20, pressed ? 0.14 : 0.25);
    bg.fillRoundedRect(-s / 2 + px(2), -s / 2 + shadowY, s, s, radius);

    bg.fillStyle(pressed ? 0xffe0a0 : 0xfff2ce, 0.72);
    bg.lineStyle(px(3), pressed ? 0x9a5a12 : 0xc88428, 0.85);
    bg.fillRoundedRect(-s / 2, -s / 2 + offsetY, s, s, radius);
    bg.strokeRoundedRect(-s / 2, -s / 2 + offsetY, s, s, radius);

    // Tiny top highlight keeps the cream surface from looking flat.
    bg.lineStyle(px(1.5), 0xffffff, 0.45);
    bg.lineBetween(-s / 2 + px(9), -s / 2 + px(8) + offsetY, s / 2 - px(9), -s / 2 + px(8) + offsetY);

    glyph.clear();
    glyph.fillStyle(pressed ? 0x8a5a20 : 0x6b3d16, 0.9);
    const cy = offsetY;

    if (button.action === 'left') {
      glyph.fillTriangle(-s * 0.18, cy, s * 0.06, cy - s * 0.18, s * 0.06, cy + s * 0.18);
      glyph.fillRect(s * 0.03, cy - s * 0.055, s * 0.14, s * 0.11);
    } else if (button.action === 'right') {
      glyph.fillTriangle(s * 0.18, cy, -s * 0.06, cy - s * 0.18, -s * 0.06, cy + s * 0.18);
      glyph.fillRect(-s * 0.17, cy - s * 0.055, s * 0.14, s * 0.11);
    } else {
      glyph.fillTriangle(0, cy - s * 0.19, -s * 0.18, cy + s * 0.02, s * 0.18, cy + s * 0.02);
      glyph.fillRect(-s * 0.055, cy, s * 0.11, s * 0.17);
    }
  }
}

interface TouchButton {
  action: TouchAction;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  glyph: Phaser.GameObjects.Graphics;
  size: number;
  hitArea: Phaser.Geom.Circle;
  pointers: Set<number>;
}
