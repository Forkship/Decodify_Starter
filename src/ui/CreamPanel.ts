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
  depth = 18,
): Phaser.GameObjects.Container {
  const size = Math.max(8, Math.round(10 * u));
  const padX = Math.round(9 * u);
  const height = Math.round(25 * u);
  const width = Math.max(Math.round(26 * u), label.length * size * 0.75 + padX * 2);

  const container = scene.add.container(x, y).setDepth(depth);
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

export interface HintSegment {
  key: string;
  text: string;
}

/**
 * A row of cream keycap hints, e.g. [ENTER] Confirm  [ESC] Back.
 * Returns the created objects so callers can hide/destroy them on rebuild.
 */
export function addHintBar(
  scene: Phaser.Scene,
  cx: number,
  y: number,
  segments: HintSegment[],
  u: number,
  options: { depth?: number; gap?: number; color?: string } = {},
): Phaser.GameObjects.GameObject[] {
  const depth = options.depth ?? 18;
  const textSize = Math.max(7, Math.round(10 * u));
  const gap = options.gap ?? 16 * u;
  const labelGap = 8 * u;
  const color = options.color ?? MENU.inkSoft;

  const widths = segments.map((segment) => {
    const keyW = Math.max(26 * u, segment.key.length * textSize * 0.75 + 18 * u);
    const labelW = segment.text.length * textSize * 0.62;
    return keyW + labelGap + labelW;
  });
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, segments.length - 1);
  let x = cx - total / 2;
  const objects: Phaser.GameObjects.GameObject[] = [];

  segments.forEach((segment, index) => {
    const keyW = Math.max(26 * u, segment.key.length * textSize * 0.75 + 18 * u);
    objects.push(addFooterKeycap(scene, x + keyW / 2, y, segment.key, u, depth));
    const label = scene.add
      .text(x + keyW + labelGap, y, segment.text, {
        fontFamily: MENU_FONT,
        fontSize: `${textSize}px`,
        color,
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);
    objects.push(label);
    x += widths[index] + gap;
  });

  return objects;
}
