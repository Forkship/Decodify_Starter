import Phaser from 'phaser';

/**
 * The rectangle of world space that a zoomed camera shows, expressed in
 * camera-space coordinates for `scrollFactor(0)` objects.
 *
 * Phaser applies camera zoom around the viewport centre, so a fixed object at
 * `(0, 0)` does **not** sit in the top-left once `zoom !== 1`. For a fixed
 * object spanning the screen you need both the offset back to the top-left and
 * the viewport size divided by the zoom. `screenView()` returns exactly that.
 */
export interface ScreenView {
  /** Camera-space X of the visible screen's left edge. */
  x: number;
  /** Camera-space Y of the visible screen's top edge. */
  y: number;
  /** Visible width in camera-space units (viewport width / zoom). */
  width: number;
  /** Visible height in camera-space units (viewport height / zoom). */
  height: number;
  /** Current camera zoom. */
  zoom: number;
}

export function screenView(scene: Phaser.Scene): ScreenView {
  const camera = scene.cameras.main;
  const viewportWidth = scene.scale.width;
  const viewportHeight = scene.scale.height;
  const zoom = camera.zoom || 1;
  const width = viewportWidth / zoom;
  const height = viewportHeight / zoom;

  return {
    x: (viewportWidth - width) / 2,
    y: (viewportHeight - height) / 2,
    width,
    height,
    zoom,
  };
}
