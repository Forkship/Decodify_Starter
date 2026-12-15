import Phaser from 'phaser';
import { isTouchFirst } from '@/systems/device';
import { MENU, MENU_FONT } from '@/ui/menuTheme';

/** Rounded corner/rim thickness used by the compact landscape-phone panels. */
export function compactPanelRim(height: number): number {
  return Phaser.Math.Clamp(Math.round(height * 0.1), 22, 30);
}

/** Cream/gold panel for compact phone layouts, with a slimmer rim. */
export function addCompactCreamPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  rim: number,
  depth = 10,
): Phaser.GameObjects.NineSlice {
  return scene.add
    .nineslice(x, y, 'ui-panel', undefined, width, height, rim, rim, rim, rim)
    .setDepth(depth);
}

export interface CreamPanelOptions {
  width: number;
  height: number;
  x?: number;
  y?: number;
  depth?: number;
}

/** Rim thickness of the nine-sliced cream panel, in pixels. */
export function creamPanelSlice(width: number, height: number): number {
  return Math.max(24, Math.min(64, Math.round(Math.min(width, height) * 0.12)));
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
  const slice = creamPanelSlice(width, height);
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
      fontSize: `${Math.max(9, Math.round((options.size ?? 15) * u))}px`,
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
  const size = Math.max(9, Math.round(11 * u));
  const padX = Math.round(10 * u);
  const height = Math.max(30, Math.round(28 * u));
  const minWidth = Math.max(32 * u, height);

  const container = scene.add.container(x, y).setDepth(depth);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: MENU_FONT,
      fontSize: `${size}px`,
      color: MENU.ink,
    })
    .setOrigin(0.5);

  const width = Math.max(minWidth, Math.ceil(text.width + padX * 2));
  const bg = scene.add
    .rectangle(0, 0, width, height, 0xfff2ce, 1)
    .setStrokeStyle(Math.max(2, Math.round(2 * u)), 0xc88428, 1);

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
  options: {
    depth?: number;
    gap?: number;
    color?: string;
    maxWidth?: number;
    /** Draw a cream pill behind the row (for screens without a cream panel). */
    background?: boolean;
    /** Horizontal inset used when background is enabled. */
    backgroundPad?: number;
  } = {},
): Phaser.GameObjects.GameObject[] {
  // The keycaps describe keyboard shortcuts. Touch-first players have their own
  // on-screen controls and big tap targets, so don't waste space (or confuse
  // them with key names) on a footer they cannot use.
  if (isTouchFirst()) return [];

  const depth = options.depth ?? 18;
  const textSize = Math.max(9, Math.round(11 * u));
  const gap = options.gap ?? 22 * u;
  const labelGap = 10 * u;
  const color = options.color ?? MENU.ink;
  const maxWidth = options.maxWidth ?? scene.scale.width - 32 * u;

  const entries = segments.map((segment) => {
    const chip = addFooterKeycap(scene, 0, y, segment.key, u, depth);
    const labelObj = scene.add
      .text(0, y, segment.text, {
        fontFamily: MENU_FONT,
        fontSize: `${textSize}px`,
        color,
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);
    return { chip, labelObj, width: chip.width + labelGap + labelObj.width };
  });

  const total = entries.reduce((sum, entry) => sum + entry.width, 0) + gap * Math.max(0, entries.length - 1);
  const scale = total > maxWidth && total > 0 ? maxWidth / total : 1;
  let x = cx - (total * scale) / 2;
  const objects: Phaser.GameObjects.GameObject[] = [];

  if (options.background && entries.length > 0) {
    const padX = options.backgroundPad ?? 14 * u;
    const barH = Math.max(24, Math.round(28 * u)) * scale;
    const boxW = total * scale + padX * 2;
    const boxH = barH + 12 * u;
    const bg = scene.add.graphics().setDepth(depth - 1);
    bg.fillStyle(0xfff2ce, 0.92);
    bg.lineStyle(Math.max(2, Math.round(2 * u)), 0xc88428, 1);
    bg.fillRoundedRect(cx - boxW / 2, y - boxH / 2, boxW, boxH, Math.min(12 * u, boxH / 2));
    bg.strokeRoundedRect(cx - boxW / 2, y - boxH / 2, boxW, boxH, Math.min(12 * u, boxH / 2));
    objects.push(bg);
  }

  entries.forEach((entry, index) => {
    const chip = entry.chip;
    const chipW = chip.width * scale;
    const chipH = chip.height * scale;
    chip.setPosition(x + chipW / 2, y);
    chip.setScale(scale);

    entry.labelObj.setPosition(x + chipW + labelGap * scale, y);
    entry.labelObj.setScale(scale);

    objects.push(chip, entry.labelObj);
    x += entry.width * scale + (index < entries.length - 1 ? gap * scale : 0);
  });

  return objects;
}
