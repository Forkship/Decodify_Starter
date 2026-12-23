import Phaser from 'phaser';
import { safeAreaBounds, type ViewportInsets } from '@/systems/device';
import { fullscreenReservedWidth } from '@/systems/MobileShell';
import { addCompactCreamPanel, compactPanelRim } from '@/ui/CreamPanel';
import { MenuButton } from '@/ui/MenuButton';
import { groundHeight, MENU, MENU_FONT } from '@/ui/menuTheme';

/**
 * Shared geometry for phone-landscape (short viewport) menu screens.
 *
 * All values are CSS pixels: Phaser runs in RESIZE mode, so scene coordinates
 * map 1:1 to CSS pixels. The layout keeps the back button and screen title in
 * one 44px row clear of safe-area insets and the floating fullscreen button
 * (touch-first devices only), then gives the cream panel whatever height remains
 * above the ground strip.
 */
export interface CompactHeader {
  w: number;
  h: number;
  insets: ViewportInsets;
  /** Usable horizontal bounds after safe-area insets. */
  left: number;
  right: number;
  /** Usable vertical bounds after safe-area insets. */
  top: number;
  bottom: number;
  cx: number;
  groundY: number;
  backX: number;
  backY: number;
  backW: number;
  backH: number;
  /** Top edge of the content panel: just below the header row. */
  panelTop: number;
}

export const COMPACT_BACK_HEIGHT = 44;
const COMPACT_BACK_WIDTH = 92;

/** Create the compact top row: a 44px back button and a fitted screen title. */
export function addCompactHeader(
  scene: Phaser.Scene,
  title: string,
  onBack: () => void,
): CompactHeader {
  const w = scene.scale.width;
  const h = scene.scale.height;
  const insets = safeAreaBounds(w, h).insets;
  const left = insets.left + 12;
  // Stop short of the floating fullscreen button in the top-right corner on touch-first devices.
  const right = Math.max(left + 160, w - insets.right - fullscreenReservedWidth() - 4);
  const top = insets.top + 8;
  const bottom = h - insets.bottom - 8;
  const backW = COMPACT_BACK_WIDTH;
  const backH = COMPACT_BACK_HEIGHT;
  const backX = left + backW / 2;
  const backY = top + backH / 2;

  const back = new MenuButton(scene, backX, backY, '< Menu', {
    width: backW,
    height: backH,
    fontSize: 11,
    onClick: onBack,
  });
  back.setDepth(30);

  const room = Math.max(80, right - (left + backW) - 14);
  const titleX = left + backW + 10 + room / 2;
  const heading = scene.add
    .text(titleX, backY, title, {
      fontFamily: MENU_FONT,
      fontSize: '24px',
      color: MENU.creamLight,
      stroke: '#4a3320',
      strokeThickness: 5,
    })
    .setOrigin(0.5)
    .setDepth(30)
    .setShadow(0, 3, 'rgba(56, 38, 18, 0.55)', 0);
  if (heading.displayWidth > room) heading.setScale(room / heading.displayWidth);

  return {
    w,
    h,
    insets,
    left,
    right,
    top,
    bottom,
    cx: (left + right) / 2,
    groundY: h - groundHeight(h),
    backX,
    backY,
    backW,
    backH,
    panelTop: top + backH + 10,
  };
}

export interface CompactPanel {
  /** Centre + size of the panel. */
  x: number;
  y: number;
  w: number;
  h: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  rim: number;
  innerTop: number;
  innerBottom: number;
  innerLeft: number;
  innerRight: number;
  innerW: number;
  innerH: number;
}

export interface CompactPanelOptions {
  maxWidth?: number;
  /** Minimum height before the panel is allowed to overlap the ground strip. */
  minHeight?: number;
  top?: number;
  bottomGap?: number;
  depth?: number;
}

/**
 * Draw the cream/gold content panel for a compact screen and return its
 * inset geometry. Short phones (e.g. 568x320) may dip into the decorative
 * ground strip rather than squeezing controls below the touch minimum.
 */
export function addCompactPanel(
  scene: Phaser.Scene,
  header: CompactHeader,
  options: CompactPanelOptions = {},
): CompactPanel {
  const maxWidth = options.maxWidth ?? 640;
  const minHeight = options.minHeight ?? 232;
  const depth = options.depth ?? 10;
  const width = Math.min(maxWidth, header.right - header.left);
  const dx = (header.left + header.right) / 2;
  const top = options.top ?? header.panelTop;
  let bottom = header.groundY - (options.bottomGap ?? 8);
  if (bottom - top < minHeight) {
    bottom = Math.min(header.bottom, top + minHeight);
  }
  const height = Math.max(120, bottom - top);
  const y = top + height / 2;
  const rim = compactPanelRim(height);
  addCompactCreamPanel(scene, dx, y, width, height, rim, depth);

  const left = dx - width / 2;
  const right = dx + width / 2;
  return {
    x: dx,
    y,
    w: width,
    h: height,
    left,
    right,
    top,
    bottom: top + height,
    rim,
    innerTop: top + rim,
    innerBottom: top + height - rim,
    innerLeft: left + rim,
    innerRight: right - rim,
    innerW: width - rim * 2,
    innerH: height - rim * 2,
  };
}

/** Draw a cream/gold keycap-style pill, sized in CSS pixels. */
export function addCompactChip(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  options: {
    width?: number;
    height?: number;
    fontSize?: number;
    depth?: number;
    fill?: number;
    border?: number;
    color?: string;
  } = {},
): Phaser.GameObjects.Container {
  const height = options.height ?? 32;
  const fontSize = options.fontSize ?? 11;
  const depth = options.depth ?? 14;
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: MENU_FONT,
      fontSize: `${fontSize}px`,
      color: options.color ?? MENU.ink,
    })
    .setOrigin(0.5);
  const width = options.width ?? Math.max(height, Math.ceil(text.width + fontSize * 1.6));
  const bg = scene.add
    .rectangle(0, 0, width, height, options.fill ?? 0xfff2ce, 1)
    .setStrokeStyle(2, options.border ?? 0xc88428, 1);
  const container = scene.add.container(x, y, [bg, text]).setDepth(depth);
  container.setSize(width, height);
  return container;
}
