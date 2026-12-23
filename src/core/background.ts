import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { screenView, type ScreenView } from '@/core/viewport';
import type { BackdropSpec, Theme } from '@/types';

/**
 * World 1's painted backdrops move at a quarter of the camera's speed, so the
 * landscape drifts gently behind the level instead of being glued to the tiles.
 */
const BACKDROP_SCROLL_FACTOR = 0.25;

/**
 * Where the painted sun sits across the screen. It is pinned to the camera
 * (sky objects are effectively at infinity), so panning never moves it away.
 */
const BACKDROP_SUN_SCREEN_X = 0.8;

/** Minimum gap kept between the pinned sun and the screen edges, as a width fraction. */
const BACKDROP_SUN_EDGE_MARGIN = 0.03;

/**
 * Cloud drift in screen pixels per second on a 720px-tall viewport. Mirrors the
 * main menu's cloud speeds (14-34 px/s at that scale) and scales with viewport
 * height so it feels the same on every display.
 */
const CLOUD_DRIFT_AT_720 = 20;

/** Longest frame step applied to cloud drift, so a background tab never jumps clouds. */
const MAX_DRIFT_DELTA_MS = 50;

const DRIFT_REFERENCE_HEIGHT = 720;

/**
 * Seasonal painted backdrop (world 1), or the cheap procedural parallax:
 * three layers of shapes at different scroll factors.
 *
 * The procedural sun, cloud opacity and cloud density all come from the
 * theme, so each season reads differently (fierce summer sun, hidden storm
 * sun, pale winter). A theme with a painted backdrop uses the layered art
 * instead: a clean panorama, a screen-pinned painted sun (Summer/Autumn) and
 * a seamless cloud strip that drifts across the sky like the menu clouds.
 *
 * Positions are derived from the zoomed camera's visible slice (`ScreenView`),
 * so the backdrop still fills the screen when `GameScene` restores the design
 * pixel scale on a large display.
 */
export function createBackground(
  scene: Phaser.Scene,
  theme: Theme,
  widthPx: number,
  view: ScreenView = screenView(scene),
): Phaser.GameObjects.GameObject[] {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Painted seasonal backdrop, if this theme has one and it finished loading.
  // A missing base texture falls through to the drawn backdrop so the level is
  // still playable.
  if (theme.backdrop && scene.textures.exists(theme.backdrop.texture)) {
    return createBackdrop(scene, theme.backdrop, widthPx, view);
  }

  const objects: Phaser.GameObjects.GameObject[] = [];

  // Sun / moon, pinned to the camera.
  if (theme.sun.visible) {
    const cx = view.x + view.width - 150;
    const cy = view.y + 110;
    const radius = theme.sun.radius;
    const sun = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.hills - 1);
    sun.fillStyle(theme.sun.color, theme.sun.glow * 0.6);
    sun.fillCircle(cx, cy, radius);
    sun.fillStyle(theme.sun.color, theme.sun.glow);
    sun.fillCircle(cx, cy, radius * 0.65);
    sun.fillStyle(theme.sun.color, 0.95);
    sun.fillCircle(cx, cy, radius * 0.5);
    objects.push(sun);
  }

  // The parallax layers only move horizontally. Pinning Y to the camera keeps
  // the ground line glued to the viewport no matter how tall the level is.
  const maxScroll = Math.max(0, widthPx - view.width);
  const left = view.x;
  const right = view.x + view.width;
  const groundY = view.y + view.height;

  const farLead = maxScroll * 0.25;
  const far = scene.add.graphics().setScrollFactor(0.25, 0).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = left - farLead - 340; x < right + farLead + 340; x += 180) {
    far.fillEllipse(x, groundY - 6, 340, 220);
  }

  const nearLead = maxScroll * 0.45;
  const near = scene.add.graphics().setScrollFactor(0.45, 0).setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = left - nearLead - 220; x < right + nearLead + 220; x += 240) {
    near.fillEllipse(x, groundY + 18, 420, 210);
  }

  const cloudLead = maxScroll * 0.1;
  const clouds = scene.add.graphics().setScrollFactor(0.1, 0).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, theme.cloudAlpha);
  let seed = 3;
  for (let x = left - cloudLead - 160; x < right + cloudLead + 300; x += theme.cloudSpacing) {
    const y = view.y + 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }

  objects.push(far, near, clouds);
  return objects;
}

/**
 * Painted seasonal backdrop:
 *  - a clean panorama (sky + landscape) bottom-anchored and scaled to cover
 *    the visible slice without stretching, scrolling at 0.25x parallax;
 *  - an optional painted sun pinned to the camera in the upper-right;
 *  - an optional seamless cloud strip tiled across the screen and drifting
 *    slowly left-to-right, wrapping forever like the main menu's clouds.
 *
 * The panorama starts centred and is clamped so neither image edge can scroll
 * into view over the whole level. Every texture is preloaded and filtered
 * LINEAR once in `PreloadScene`; per frame this only updates the TileSprite's
 * `tilePositionX`, so there are no allocations, decodes or uploads while
 * playing. The drift listener is removed when the backdrop is rebuilt on resize
 * or when the scene shuts down.
 */
function createBackdrop(
  scene: Phaser.Scene,
  backdrop: BackdropSpec,
  widthPx: number,
  view: ScreenView,
): Phaser.GameObjects.GameObject[] {
  const source = scene.textures.get(backdrop.texture).getSourceImage();
  const srcW = source.width;
  const srcH = source.height;

  // Cover the view: fit the height (the usual case), but never let the image
  // be narrower than the visible slice on very wide screens.
  const scale = Math.max(view.height / srcH, view.width / srcW);
  const drawW = srcW * scale;
  const drawH = srcH * scale;

  // Keep the parallax travel inside the image even when the panorama has
  // barely any spare width on screen.
  const pan = Math.max(0, widthPx - view.width);
  const spare = Math.max(0, drawW - view.width);
  const scrollFactor = pan > 0 ? Math.min(BACKDROP_SCROLL_FACTOR, spare / pan) : 0;
  const travel = scrollFactor * pan;

  // Show the middle of the panorama at the start of the level, clamped so the
  // left edge stays <= 0 and the right edge (`left - travel + drawW`) stays >=
  // view.width across the whole pan.
  const centered = (view.width - drawW) / 2;
  const left = Phaser.Math.Clamp(centered, view.width - drawW + travel, 0);

  const objects: Phaser.GameObjects.GameObject[] = [];

  // X is placed in camera space at scroll 0; Y is pinned to the camera
  // (scroll factor 0) and anchored to the bottom edge of the view.
  const base = scene.add
    .image(view.x + left - view.x * scrollFactor, view.y + view.height, backdrop.texture)
    .setOrigin(0, 1)
    .setScale(scale)
    .setDepth(DEPTH.hills)
    .setScrollFactor(scrollFactor, 0);
  objects.push(base);

  // Top of the panorama in camera space. Equals `view.y` on normal screens;
  // on panoramas fitted to width it can sit above the viewport.
  const baseTop = view.y + view.height - drawH;

  // Painted sun: fixed to the screen, scaled and placed vertically like the
  // original artwork, and nudged inward on narrow screens so it stays whole.
  if (backdrop.sun && scene.textures.exists(backdrop.sun.texture)) {
    const sunSource = scene.textures.get(backdrop.sun.texture).getSourceImage();
    const sunW = sunSource.width * scale;
    const margin = view.width * BACKDROP_SUN_EDGE_MARGIN;
    const minX = sunW / 2 + margin;
    const maxX = view.width - sunW / 2 - margin;
    const desiredX = view.width * BACKDROP_SUN_SCREEN_X;
    const sunX = maxX < minX ? view.width / 2 : Phaser.Math.Clamp(desiredX, minX, maxX);
    const sunY = baseTop + backdrop.sun.y * srcH * scale;

    const sun = scene.add
      .image(view.x + sunX, sunY, backdrop.sun.texture)
      .setScale(scale)
      .setDepth(DEPTH.hills + 1)
      .setScrollFactor(0);
    objects.push(sun);
  }

  // Drifting clouds: a screen-fixed TileSprite aligned with the panorama's
  // scale and vertical origin. The strip begins and ends in transparent gaps,
  // so the repeating period wraps without a visible seam.
  if (backdrop.clouds && scene.textures.exists(backdrop.clouds.texture)) {
    const cloudSource = scene.textures.get(backdrop.clouds.texture).getSourceImage();
    const period = cloudSource.width;
    const clouds = scene.add
      .tileSprite(view.x, baseTop, view.width, drawH, backdrop.clouds.texture)
      .setOrigin(0, 0)
      .setTileScale(scale, scale)
      .setDepth(DEPTH.clouds)
      .setScrollFactor(0);
    objects.push(clouds);

    // Convert the target screen speed into strip pixels per millisecond.
    // Because the strip scales with the viewport height, this ratio is
    // independent of the current zoom or display size.
    const stripSpeed = (CLOUD_DRIFT_AT_720 * srcH) / DRIFT_REFERENCE_HEIGHT / 1000;
    let drift = 0;
    const tick = (_time: number, delta: number): void => {
      drift = (drift + stripSpeed * Math.min(delta, MAX_DRIFT_DELTA_MS)) % period;
      // Larger tilePositionX pulls the pattern left; wrap it so the pattern
      // moves left-to-right and repeats seamlessly.
      clouds.tilePositionX = drift === 0 ? 0 : period - drift;
    };
    const stop = (): void => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      scene.events.off(Phaser.Scenes.Events.SHUTDOWN, stop);
      clouds.off(Phaser.GameObjects.Events.DESTROY, stop);
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
    clouds.once(Phaser.GameObjects.Events.DESTROY, stop);
  }

  return objects;
}
