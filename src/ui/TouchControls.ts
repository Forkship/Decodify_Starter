import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { input } from '@/systems/InputManager';

/**
 * On-screen controls for touch devices: Left, Right, Jump, Dash, and Phase Shift.
 * Routes through InputManager so gameplay code stays input-agnostic.
 */
export class TouchControls {
  private objects: Phaser.GameObjects.GameObject[] = [];

  constructor(private scene: Phaser.Scene) {
    scene.input.addPointer(3);

    this.makeButton(76, GAME.HEIGHT - 76, 38, '◀', 'left', 0xffffff);
    this.makeButton(168, GAME.HEIGHT - 76, 38, '▶', 'right', 0xffffff);
    this.makeButton(GAME.WIDTH - 80, GAME.HEIGHT - 88, 44, '⤒', 'jump', 0x7ef2d0);
    this.makeButton(GAME.WIDTH - 178, GAME.HEIGHT - 64, 34, '✦', 'dash', 0x38bdf8);
    this.makeButton(GAME.WIDTH - 154, GAME.HEIGHT - 148, 32, '⇄', 'phase', 0xf472b6);
  }

  private makeButton(
    x: number,
    y: number,
    radius: number,
    glyph: string,
    action: 'left' | 'right' | 'jump' | 'dash' | 'phase',
    tint: number,
  ): void {
    const circle = this.scene.add
      .circle(x, y, radius, tint, 0.16)
      .setStrokeStyle(2, tint, 0.45)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: false });

    const label = this.scene.add
      .text(x, y, glyph, {
        fontFamily: GAME.FONT,
        fontSize: `${Math.round(radius * 0.78)}px`,
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    const press = (down: boolean) => {
      input.setTouch(action, down);
      circle.setFillStyle(tint, down ? 0.36 : 0.16);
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
    input.setTouch('phase', false);
    this.objects.forEach((object) => object.destroy());
    this.objects = [];
  }
}
