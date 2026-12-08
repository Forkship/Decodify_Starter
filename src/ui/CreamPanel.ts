import Phaser from 'phaser';
import { MENU, MENU_FONT } from '@/ui/menuTheme';

export interface CreamPanelOptions {
  width: number;
  height: number;
  x?: number;
  y?: number;
  depth?: number;
}

/**
 * The cream/gold rounded frame used by every Figma sub-screen. The source art
 * is a 855x546 PNG, rendered as a nine-slice so the gold rim keeps its radius
 * at any panel size.
 */
export function addCreamPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  depth = 10,
): Phaser.GameObjects.NineSlice {
  const slice = Math.max(24, Math.min(64, Math.round(Math.min(width, height) * 0.12)));
  return scene.add
    .nineslice(x, y, 'ui-panel', undefined, width, height, slice, slice, slice, slice)
    .setDepth(depth);
}

/** Left-aligned label inside the panel. */
export function addPanelLabel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  u: number,
  options: { color?: string; size?: number; origin?: number; depth?: number } = {},
): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, text, {
      fontFamily: MENU_FONT,
      fontSize: `${Math.max(8, Math.round((options.size ?? 15) * u))}px`,
      color: options.color ?? MENU.ink,
    })
    .setOrigin(options.origin ?? 0, 0.5)
    .setDepth(options.depth ?? 14);
}

/** Small cream chip with gold border used for the footer hints. */
export function addFooterKeycap(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  u: number,
): Phaser.GameObjects.Container {
  const size = Math.max(8, Math.round(10 * u));
  const padX = Math.round(9 * u);
  const height = Math.round(25 * u);
  const width = Math.max(Math.round(26 * u), label.length * size * 0.75 + padX * 2);

  const container = scene.add.container(x, y).setDepth(18);
  const bg = scene.add
    .rectangle(0, 0, width, height, 0xfff2ce, 1)
    .setStrokeStyle(Math.max(1, Math.round(2 * u)), 0xc88428, 1);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: MENU_FONT,
      fontSize: `${size}px`,
      color: MENU.ink,
    })
    .setOrigin(0.5);

  container.add([bg, text]);
  container.setSize(width, height);
  return container;
}
