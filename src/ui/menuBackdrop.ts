import Phaser from 'phaser';
import { MENU, groundHeight, uiScale } from '@/ui/menuTheme';
import { THEMES } from '@/config/theme';
import type { Theme } from '@/types';

interface DriftingCloud {
  container: Phaser.GameObjects.Container;
  speed: number;
  width: number;
}

/** Cover-fit painted backdrop with drifting clouds tinted to match its art. */
export interface ImageBackdrop {
  texture: string;
  cloud: number;
  cloudShade: number;
}

interface BackdropPalette {
  skyTop: number;
  skyMid: number;
  skyBottom: number;
  cloud: number;
  cloudShade: number;
  ridgeFar: number;
  ridgeNear: number;
  grass: number;
  grassLight: number;
  grassDark: number;
  dirt: number;
  dirtDark: number;
  dirtLine: number;
  sunVisible: boolean;
  sunColor: number;
  sunGlow: number;
}

/** The spring menu palette from the Figma reference (used when no theme is passed). */
const MENU_PALETTE: BackdropPalette = {
  skyTop: 0x8ad9ea,
  skyMid: 0xcbf2da,
  skyBottom: 0xfff2c7,
  cloud: MENU.cloud,
  cloudShade: MENU.cloudShade,
  ridgeFar: MENU.ridgeFar,
  ridgeNear: MENU.ridgeNear,
  grass: MENU.grass,
  grassLight: MENU.grassLight,
  grassDark: MENU.grassDark,
  dirt: MENU.dirt,
  dirtDark: MENU.dirtDark,
  dirtLine: MENU.dirtLine,
  sunVisible: true,
  sunColor: 0xffffff,
  sunGlow: 0.16,
};

function mix(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 0xff;
  const ag = (a >> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >> 16) & 0xff;
  const bg = (b >> 8) & 0xff;
  const bb = b & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

function darken(color: number, t: number): number {
  return mix(color, 0x000000, t);
}

function lighten(color: number, t: number): number {
  return mix(color, 0xffffff, t);
}

/** Derive a backdrop palette from a level theme so the result backdrop matches it. */
function paletteForTheme(theme?: Theme): BackdropPalette {
  if (!theme || theme === THEMES.spring || theme === THEMES.meadow) return MENU_PALETTE;

  return {
    skyTop: theme.sky,
    skyMid: mix(theme.sky, theme.cloud, 0.55),
    skyBottom: theme.cloud,
    cloud: theme.cloud,
    cloudShade: darken(theme.cloud, 0.14),
    ridgeFar: theme.hillFar,
    ridgeNear: theme.hillNear,
    grass: theme.hillNear,
    grassLight: theme.hillFar,
    grassDark: darken(theme.hillNear, 0.18),
    dirt: theme.accent,
    dirtDark: darken(theme.accent, 0.22),
    dirtLine: lighten(theme.accent, 0.18),
    sunVisible: theme.sun.visible,
    sunColor: theme.sun.color,
    sunGlow: theme.sun.glow,
  };
}

/**
 * The shared DECODIFY menu backdrop: sky gradient, soft sun, pixel clouds that
 * drift left-to-right and wrap, two blocky ridge layers, and a grass/earth
 * strip. It fills the whole viewport, so menu screens never letterbox.
 *
 * When a `theme` is supplied the sky, clouds, ridges and ground are tinted to
 * match the finished level's theme (so the result screen shows the same
 * backdrop as the level just played). Falls back to the spring menu palette.
 *
 * When `imageBackdrop` is supplied the painted image is drawn cover-fit in
 * place of the sky, sun, ridges and ground, and only the drifting cloud layer
 * is overlaid, tinted with the backdrop's own cloud colours — used for the
 * World 2 level-select screen.
 *
 * Build one per scene layout, destroy it before rebuilding on resize.
 */
export class MenuBackdrop {
  private readonly scene: Phaser.Scene;
  private readonly w: number;
  private readonly h: number;
  private readonly clouds: DriftingCloud[] = [];
  private readonly u: number;
  private readonly palette: BackdropPalette;
  private readonly imageBackdrop?: ImageBackdrop;
  private destroyed = false;

  constructor(
    scene: Phaser.Scene,
    w: number,
    h: number,
    theme?: Theme,
    imageBackdrop?: ImageBackdrop,
  ) {
    this.scene = scene;
    this.w = w;
    this.h = h;
    this.u = uiScale(w, h);
    const palette = paletteForTheme(theme);
    this.palette = imageBackdrop
      ? { ...palette, cloud: imageBackdrop.cloud, cloudShade: imageBackdrop.cloudShade }
      : palette;
    this.imageBackdrop = imageBackdrop;

    if (imageBackdrop) {
      this.drawImage();
    } else {
      this.drawSky();
      this.drawSun();
      this.drawGround();
    }
    this.createClouds();

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.tick, this);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.tick, this);
    this.clouds.length = 0;
  }

  private tick(_time: number, delta: number): void {
    if (this.destroyed) return;
    const dt = Math.min(delta, 50) / 1000;
    const margin = 90 * this.u;

    for (const cloud of this.clouds) {
      cloud.container.x += cloud.speed * dt;
      if (cloud.container.x - cloud.width / 2 > this.w + margin) {
        this.resetCloud(cloud);
      }
    }
  }

  private drawImage(): void {
    const image = this.scene.add
      .image(this.w / 2, this.h / 2, this.imageBackdrop!.texture)
      .setOrigin(0.5)
      .setDepth(0);
    // Cover-fit the viewport without stretching the artwork.
    const scale = Math.max(this.w / image.width, this.h / image.height);
    image.setScale(scale);
  }

  private drawSky(): void {
    const g = this.scene.add.graphics().setDepth(0);
    const top = Phaser.Display.Color.ValueToColor(this.palette.skyTop);
    const mid = Phaser.Display.Color.ValueToColor(this.palette.skyMid);
    const bottom = Phaser.Display.Color.ValueToColor(this.palette.skyBottom);
    const midStop = Math.floor(this.h * 0.58);

    for (let y = 0; y < midStop; y += 2) {
      const t = y / Math.max(1, midStop);
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(top, mid, 100, Math.floor(t * 100));
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      g.fillRect(0, y, this.w, 2);
    }
    for (let y = midStop; y < this.h; y += 2) {
      const t = (y - midStop) / Math.max(1, this.h - midStop);
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(mid, bottom, 100, Math.floor(t * 100));
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      g.fillRect(0, y, this.w, 2);
    }
  }

  private drawSun(): void {
    if (!this.palette.sunVisible) return;
    const g = this.scene.add.graphics().setDepth(1);
    const sx = this.w * 0.56;
    const sy = this.h * 0.03;
    const r = 120 * this.u;
    g.fillStyle(this.palette.sunColor, this.palette.sunGlow * 0.625);
    g.fillCircle(sx, sy, r * 1.35);
    g.fillStyle(this.palette.sunColor, this.palette.sunGlow * 0.875);
    g.fillCircle(sx, sy, r);
    g.fillStyle(this.palette.sunColor, this.palette.sunGlow);
    g.fillCircle(sx, sy, r * 0.62);
  }

  private createClouds(): void {
    const count = Math.max(7, Math.floor(this.w / (210 * this.u)));
    for (let i = 0; i < count; i++) {
      this.spawnCloud(true);
    }
    for (let i = 0; i < 3; i++) {
      this.spawnCloud(false);
    }
  }

  private spawnCloud(randomX: boolean): void {
    const container = this.scene.add.container(0, 0).setDepth(2);
    const cloud: DriftingCloud = { container, speed: 0, width: 0 };
    this.clouds.push(cloud);
    this.drawCloudShape(cloud);
    cloud.container.x = randomX
      ? Phaser.Math.Between(-120, this.w + 120)
      : -Phaser.Math.Between(80, 320) * this.u;
    cloud.container.y = Phaser.Math.Between(
      Math.round(22 * this.u),
      Math.round(Math.max(90, this.h * 0.42)),
    );
  }

  private resetCloud(cloud: DriftingCloud): void {
    cloud.container.removeAll(true);
    this.drawCloudShape(cloud);
    cloud.container.x = -Phaser.Math.Between(120, 360) * this.u;
    cloud.container.y = Phaser.Math.Between(
      Math.round(22 * this.u),
      Math.round(Math.max(90, this.h * 0.42)),
    );
  }

  private drawCloudShape(cloud: DriftingCloud): void {
    const u = this.u;
    // Smaller clouds are faster, so the sky parallaxes even while idle.
    const scale = Phaser.Math.FloatBetween(0.45, 1.15);
    const baseW = Phaser.Math.Between(120, 200) * u * scale;
    const baseH = Phaser.Math.Between(34, 58) * u * scale;
    const speed = Phaser.Math.FloatBetween(14, 34) * (1.2 - scale * 0.5) + Phaser.Math.FloatBetween(0, 6);

    const g = this.scene.add.graphics();
    cloud.container.add(g);

    const shadow = Phaser.Math.RoundTo(baseH * 0.16, 1);
    const blocks: Array<{ x: number; y: number; w: number; h: number }> = [
      { x: 0.0, y: 0.52, w: 1.0, h: 0.3 },
      { x: 0.1, y: 0.36, w: 0.55, h: 0.34 },
      { x: 0.36, y: 0.2, w: 0.36, h: 0.36 },
      { x: 0.58, y: 0.38, w: 0.34, h: 0.28 },
    ];

    g.fillStyle(this.palette.cloudShade, 1);
    g.fillRect(baseW * 0.08, baseH - shadow, baseW * 0.84, shadow);
    g.fillStyle(this.palette.cloud, 1);
    for (const block of blocks) {
      g.fillRect(block.x * baseW, block.y * baseH, block.w * baseW, block.h * baseH);
    }
    g.fillRect(baseW * 0.02, baseH * 0.76, baseW * 0.96, baseH * 0.14);

    cloud.container.setSize(baseW, baseH);
    cloud.container.setScale(1);
    cloud.width = baseW;
    cloud.speed = speed * u;
  }

  private drawGround(): void {
    const g = this.scene.add.graphics().setDepth(5);
    const u = this.u;
    const groundH = groundHeight(this.h);
    const groundY = this.h - groundH;
    const palette = this.palette;

    // Distant + near blocky ridges behind the ground.
    this.drawRidge(g, palette.ridgeFar, groundY - groundH * 0.18, 108 * u, 58 * u, 100 * u, 0.0);
    this.drawRidge(g, palette.ridgeNear, groundY + 4 * u, 82 * u, 34 * u, 68 * u, 18 * u);

    // Earth.
    g.fillStyle(palette.dirtDark, 1);
    g.fillRect(0, groundY, this.w, groundH);
    g.fillStyle(palette.dirt, 1);
    g.fillRect(0, groundY + 8 * u, this.w, groundH);
    g.fillStyle(palette.dirtLine, 0.75);
    for (let row = 0; row < 2; row++) {
      for (let x = (row % 2) * 22 * u; x < this.w; x += 44 * u) {
        g.fillRect(x, groundY + 22 * u + row * 12 * u, 24 * u, 2 * u);
      }
    }

    // Grass cap.
    g.fillStyle(palette.grassDark, 1);
    g.fillRect(0, groundY - 6 * u, this.w, 8 * u);
    g.fillStyle(palette.grass, 1);
    g.fillRect(0, groundY - 4 * u, this.w, 7 * u);
    g.fillStyle(palette.grassLight, 1);
    for (let x = 0; x < this.w; x += 22 * u) {
      g.fillRect(x, groundY - 4 * u, 11 * u, 3 * u);
    }
  }

  private drawRidge(
    g: Phaser.GameObjects.Graphics,
    color: number,
    baseY: number,
    stepW: number,
    minH: number,
    maxH: number,
    capOffset: number,
  ): void {
    const u = this.u;
    g.fillStyle(color, 1);
    let x = -stepW * 2;
    let i = 0;
    while (x < this.w + stepW * 2) {
      const wave = (Math.sin(i * 1.31) + 1) * 0.5;
      const ridgeH = minH + wave * (maxH - minH) + (i % 3) * 7 * u;
      g.fillRect(x, baseY - ridgeH - capOffset, stepW + 3, ridgeH + this.h);
      g.fillRect(x + stepW * 0.18, baseY - ridgeH - capOffset - 9 * u, stepW * 0.58, 12 * u);
      x += stepW;
      i++;
    }
  }
}
