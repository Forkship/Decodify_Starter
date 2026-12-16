import Phaser from 'phaser';

/**
 * Shared visual language for the DECODIFY menu screens.
 *
 * The Figma reference uses one warm palette across Levels, Tutorial, High
 * Score, Settings and Level Complete: a blue/green/cream sky, blocky clouds,
 * pale green ridges, a cream panel with a gold rim, and brown pixel text.
 */
export const MENU = {
  skyTop: '#8ad9ea',
  skyMid: '#cbf2da',
  skyBottom: '#fff2c7',

  cloud: 0xeafaf2,
  cloudShade: 0xd2eee2,
  ridgeFar: 0xbbe0b3,
  ridgeNear: 0x91c99a,

  grass: 0x85b95f,
  grassLight: 0xacd27d,
  grassDark: 0x629b49,
  dirt: 0xaa795c,
  dirtDark: 0x87604a,
  dirtLine: 0xc49373,

  ink: '#6b3d16',
  inkSoft: '#8a5e2d',
  inkMuted: '#a07b48',
  cream: '#fff2ce',
  creamLight: '#fff8e6',
  creamDark: '#f7e3b1',
  gold: '#c88428',
  goldDark: '#a56214',
  border: 0xc88428,
  borderDark: 0x9a5a12,
  panelFill: 0xfff2ce,
  panelSelected: 0xffe0a0,
  green: 0xbdd98f,
  greenBorder: 0x71913f,
  red: 0xf0c1b2,
  redBorder: 0xb54a32,
  white: '#fffdf6',

  // Figma pause/menu action variants.
  btnGreen: 0xd8dea1,
  btnGreenHover: 0xe3e8b4,
  btnGreenBorder: 0x7b8b47,
  btnGreenText: '#52612e',
  btnCream: 0xfff2ce,
  btnCreamHover: 0xffeabf,
  btnCreamBorder: 0xc88428,
  btnCreamText: '#765024',
  btnDanger: 0xf3d2af,
  btnDangerHover: 0xf7ddb9,
  btnDangerBorder: 0xa25435,
  btnDangerText: '#8b3b29',
  divider: 0xdec999,
} as const;

export const MENU_FONT = '"PressStart2P", "Courier New", monospace';

/** Reference frame used when the Figma screens were drawn. */
const REF_W = 1280;
const REF_H = 720;

/** A single responsive scale factor for menu typography and spacing. */
export function uiScale(w: number, h: number): number {
  return Phaser.Math.Clamp(Math.min(w / REF_W, h / REF_H), 0.58, 2.2);
}

/** Height of the grass/earth strip at the bottom of the screen. */
export function groundHeight(h: number): number {
  return Phaser.Math.Clamp(h * 0.085, 44, 96);
}

export interface MenuLayout {
  w: number;
  h: number;
  u: number;
  headingY: number;
  panelX: number;
  panelY: number;
  panelW: number;
  panelH: number;
  groundY: number;
}

/**
 * Shared layout for a titled screen with a cream panel. The panel is pulled
 * up / shrunk on short viewports so it never collides with the ground strip.
 */
export function menuLayout(w: number, h: number, baseW = 790, baseH = 500): MenuLayout {
  const u = uiScale(w, h);
  const groundY = h - groundHeight(h);
  const headingY = Phaser.Math.Clamp(h * 0.095, 52 * u, 96 * u);
  const panelTop = headingY + 44 * u;
  const available = Math.max(220, groundY - panelTop - 18 * u);
  const panelW = Math.min(baseW * u, w - 72 * u);
  const panelH = Math.min(baseH * u, available);

  return {
    w,
    h,
    u,
    headingY,
    panelX: w / 2,
    panelY: panelTop + panelH / 2,
    panelW,
    panelH,
    groundY,
  };
}

export function addHeading(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  u: number,
  depth = 20,
): Phaser.GameObjects.Text {
  const size = Math.max(24, Math.round(42 * u));
  return scene.add
    .text(x, y, text, {
      fontFamily: MENU_FONT,
      fontSize: `${size}px`,
      color: MENU.creamLight,
      stroke: '#4a3320',
      strokeThickness: Math.max(4, Math.round(7 * u)),
    })
    .setOrigin(0.5)
    .setDepth(depth)
    .setShadow(0, Math.round(4 * u), 'rgba(56, 38, 18, 0.55)', 0);
}

export interface TitleBarLayout {
  /** Centre of the back button. */
  backX: number;
  backY: number;
  /** Back button size, so callers can build it without guessing. */
  backW: number;
  backH: number;
  /** Top edge of the screen's cream panel. */
  panelTop: number;
}

/**
 * Title bar shared by Levels, Tutorial, High Score and Settings.
 *
 * The title sits in the middle when it clears the back button. On narrow
 * viewports it slides right (and shrinks if needed) instead of running into
 * the button or off the screen.
 */
export function addTitleBar(
  scene: Phaser.Scene,
  w: number,
  u: number,
  headingY: number,
  title: string,
): TitleBarLayout {
  const heading = addHeading(scene, w / 2, headingY, title, u);
  const backW = 174 * u;
  const backH = 52 * u;
  const backX = 126 * u;
  const backRight = backX + backW / 2;
  const gap = 14 * u;
  const width = heading.displayWidth;

  if (heading.x - width / 2 < backRight + gap) {
    const left = backRight + gap;
    const room = Math.max(10, w - left - 12 * u);
    const scale = Math.min(1, room / width);
    heading.setScale(scale);
    heading.setX(left + (width * scale) / 2);
  }

  return { backX, backY: headingY, backW, backH, panelTop: headingY + 82 * u };
}

export function addDivider(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  u: number,
  depth = 12,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(depth);
  g.lineStyle(Math.max(1, Math.round(2 * u)), 0xd2a45c, 0.75);
  g.lineBetween(x - width / 2, y, x + width / 2, y);
  return g;
}

/** A cream keycap chip, as used in Tutorial and the Level Complete footer. */
export function addKeyCap(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  u: number,
  depth = 14,
): Phaser.GameObjects.Container {
  const fontSize = Math.max(9, Math.round(11 * u));
  const padX = Math.round(11 * u);
  const height = Math.max(32, Math.round(30 * u));
  const width = Math.max(Math.round(34 * u), height, label.length * fontSize * 0.72 + padX * 2);

  const container = scene.add.container(x, y).setDepth(depth);
  const bg = scene.add
    .rectangle(0, 0, width, height, 0xfff2ce, 1)
    .setStrokeStyle(Math.max(1, Math.round(2 * u)), 0xc88428, 1);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: MENU_FONT,
      fontSize: `${fontSize}px`,
      color: MENU.ink,
    })
    .setOrigin(0.5);

  container.add([bg, text]);
  container.setSize(width, height);
  return container;
}

/** Convert a desired screen position into world space for a scrollFactor(0)
 * object on a zoomed camera. */
export function screenToWorld(
  scene: Phaser.Scene,
  x: number,
  y: number,
  camera: Phaser.Cameras.Scene2D.Camera = scene.cameras.main,
): { x: number; y: number } {
  const z = camera.zoom || 1;
  return {
    x: camera.width / 2 + (x - camera.width / 2) / z,
    y: camera.height / 2 + (y - camera.height / 2) / z,
  };
}
