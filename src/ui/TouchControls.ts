import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { input, type TouchAction } from '@/systems/InputManager';

/**
 * On-screen controls for touch devices.
 *
 * They talk to the same InputManager as the keyboard, so the player code does
 * not know or care which one is in use.
 */
export class TouchControls {
  private objects: Phaser.GameObjects.GameObject[] = [];

  constructor(private scene: Phaser.Scene) {
    scene.input.addPointer(4);

    this.makeButton(76, GAME.HEIGHT - 76, 38, '◀', 'left', PAL.cyan);
    this.makeButton(168, GAME.HEIGHT - 76, 38, '▶', 'right', PAL.cyan);
    this.makeButton(GAME.WIDTH - 84, GAME.HEIGHT - 92, 46, '⤒', 'jump', PAL.cyanSoft);
    this.makeButton(GAME.WIDTH - 188, GAME.HEIGHT - 70, 32, '⚡', 'dash', PAL.cyan);
    this.makeButton(GAME.WIDTH - 196, GAME.HEIGHT - 158, 30, '◎', 'pulse', PAL.violet);
  }

  private makeButton(
    x: number,
    y: number,
    radius: number,
    glyph: string,
    action: TouchAction,
    color: number,
  ): void {
    const circle = this.scene.add
      .circle(x, y, radius, color, 0.14)
      .setStrokeStyle(2, color, 0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: false });

    const label = this.scene.add
      .text(x, y, glyph, {
        fontFamily: 'ui-monospace, monospace',
        fontSize: `${Math.round(radius * 0.78)}px`,
        color: css(color),
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    const press = (down: boolean) => {
      input.setTouch(action, down);
      circle.setFillStyle(color, down ? 0.32 : 0.14);
      label.setScale(down ? 0.92 : 1);
    };

    circle.on('pointerdown', () => press(true));
    circle.on('pointerup', () => press(false));
    circle.on('pointerout', () => press(false));
    circle.on('pointerupoutside', () => press(false));

    this.objects.push(circle, label);
  }

  destroy(): void {
    input.setTouch('left', false);
    input.setTouch('right', false);
    input.setTouch('jump', false);
    input.setTouch('dash', false);
    input.setTouch('pulse', false);
    this.objects.forEach((object) => object.destroy());
    this.objects = [];
  }
}
