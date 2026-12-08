import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';

/**
 * Small feedback helpers. Kept in one place so the "feel" of the game is
 * consistent: every hit, pickup and ability uses the same particle and shake
 * vocabulary.
 */

export interface BurstOptions {
  tint?: number | number[];
  quantity?: number;
  speedMin?: number;
  speedMax?: number;
  lifespan?: number;
  gravityY?: number;
  scale?: number;
  blendMode?: Phaser.BlendModes | string;
  texture?: string;
  angleMin?: number;
  angleMax?: number;
}

export function burst(scene: Phaser.Scene, x: number, y: number, options: BurstOptions = {}): void {
  const texture = options.texture ?? TEX.particle;
  if (!scene.textures.exists(texture)) return;

  const emitter = scene.add.particles(x, y, texture, {
    speed: { min: options.speedMin ?? 70, max: options.speedMax ?? 220 },
    angle: { min: options.angleMin ?? 190, max: options.angleMax ?? 350 },
    lifespan: options.lifespan ?? 460,
    gravityY: options.gravityY ?? 540,
    scale: { start: options.scale ?? 0.7, end: 0 },
    alpha: { start: 1, end: 0 },
    tint: options.tint ?? 0xffffff,
    blendMode: options.blendMode ?? 'NORMAL',
    emitting: false,
  });
  emitter.setDepth(DEPTH.effects);
  emitter.explode(options.quantity ?? 8);
  scene.time.delayedCall((options.lifespan ?? 460) + 260, () => emitter.destroy());
}

/** Leave a fading copy of a sprite. Used for the dash trail. */
export function ghost(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite, tint: number): void {
  const image = scene.add
    .image(sprite.x, sprite.y, sprite.texture.key, sprite.frame.name)
    .setFlipX(sprite.flipX)
    .setDepth(DEPTH.effects - 1)
    .setTint(tint)
    .setAlpha(0.55);

  scene.tweens.add({
    targets: image,
    alpha: 0,
    scaleX: 0.92,
    scaleY: 0.92,
    duration: 220,
    ease: 'Sine.easeOut',
    onComplete: () => image.destroy(),
  });
}

export function shake(scene: Phaser.Scene, duration = 120, intensity = 0.006): void {
  scene.cameras.main.shake(duration, intensity);
}

export function flash(scene: Phaser.Scene, color = 0xffffff, duration = 140): void {
  scene.cameras.main.flash(duration, (color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff);
}

/** Floating score / status text in world space. */
export function floatText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  color = '#ffffff',
  size = 14,
): void {
  const label = scene.add
    .text(x, y, text, {
      fontFamily: 'ui-monospace, monospace',
      fontSize: `${size}px`,
      color,
      stroke: '#04070d',
      strokeThickness: 3,
    })
    .setOrigin(0.5)
    .setDepth(DEPTH.effects + 1);

  scene.tweens.add({
    targets: label,
    y: y - 30,
    alpha: 0,
    duration: 700,
    ease: 'Cubic.easeOut',
    onComplete: () => label.destroy(),
  });
}

/**
 * Freeze physics for a handful of milliseconds on a heavy hit.
 *
 * Timers keep running, so the delayed resume is reliable; if the scene shuts
 * down first, Phaser cancels the timer and the paused world goes with it.
 */
export function hitStop(scene: Phaser.Scene, ms = 55): void {
  const world = scene.physics.world;
  if (world.isPaused) return;
  world.pause();
  scene.time.delayedCall(ms, () => {
    if (world.isPaused) world.resume();
  });
}

/** Expanding ring used by the DECODE pulse and portals. */
export function ringPulse(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  radius = 320,
  duration = 520,
): void {
  const graphics = scene.add.graphics().setDepth(DEPTH.effects);
  const counter = { t: 0 };
  scene.tweens.add({
    targets: counter,
    t: 1,
    duration,
    ease: 'Cubic.easeOut',
    onUpdate: () => {
      graphics.clear();
      const eased = counter.t;
      graphics.lineStyle(3, color, (1 - eased) * 0.9);
      graphics.strokeCircle(x, y, Math.max(1, radius * eased));
      graphics.lineStyle(1, color, (1 - eased) * 0.5);
      graphics.strokeCircle(x, y, Math.max(1, radius * eased * 0.82));
    },
    onComplete: () => graphics.destroy(),
  });
}

/** Screen-space scanline sweep used when a pulse is fired. */
export function sweep(scene: Phaser.Scene, color: number): void {
  const bar = scene.add
    .rectangle(scene.scale.width / 2, -40, scene.scale.width, 70, color, 0.09)
    .setScrollFactor(0)
    .setDepth(DEPTH.overlay - 1);
  scene.tweens.add({
    targets: bar,
    y: scene.scale.height + 40,
    duration: 420,
    ease: 'Sine.easeIn',
    onComplete: () => bar.destroy(),
  });
}
