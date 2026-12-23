import Phaser from 'phaser';
import {
  BOSS_BACKDROP,
  BOSS_SKY_STOPS,
  type BossArtLayer,
  type BossPhase,
} from '@/config/bossBackdrop';
import { DEPTH } from '@/config/game';
import { screenView } from '@/core/viewport';

/** Generated canvas texture holding the twilight sky gradient. */
const SKY_GRADIENT_TEXTURE = 'bg-boss-sky-gradient';
const SKY_GRADIENT_HEIGHT = 256;

/**
 * Where the revealed exit portal sits in the 1645x922 `focal-victory` art:
 * the centre of the carved doorway and the chamber's floor line. Anchoring
 * these to the real goal keeps the portal on the exit while the camera pans.
 */
const VICTORY_PORTAL_ART_X = 1424;
const VICTORY_PORTAL_FLOOR_ART_Y = 826;

/** Crossfade time when the boss flips the arena weather. */
const PHASE_FADE_MS = 450;

/** All boss layers sit below the level's tiles (depth 0). */
const LAYER_DEPTH = {
  gradient: DEPTH.background,
  sky: DEPTH.background + 1,
  ridgelines: DEPTH.background + 2,
  chamber: DEPTH.background + 3,
  weather: DEPTH.background + 4,
  focal: DEPTH.background + 5,
} as const;

/**
 * Painted boss arena backdrop (`The Error`), layered like the Figma Boss
 * section (`40:768`):
 *
 *  - bottom-anchored, cover-scaled camera-space layers so the chamber floor
 *    stays lined up with the level floor and the ceiling/floor bands frame the
 *    viewport;
 *  - twilight sky gradient -> painted sun/clouds -> ridgelines -> stone chamber
 *    -> weather overlay -> encounter focal point;
 *  - `setPhase()` swaps the weather/focal pair (fading the new pair in) as the
 *    boss flips the weather or dies;
 *  - the victory focal art is world-anchored to the real exit so the carved
 *    portal stays on the goal while the camera moves.
 *
 * Build it with `BossBackdrop.create()`; it returns `undefined` when the base
 * textures failed to load so the caller can fall back to the drawn backdrop.
 */
export class BossBackdrop {
  phase: BossPhase;

  private readonly gradient: Phaser.GameObjects.Image;
  private readonly sky: Phaser.GameObjects.Image;
  private readonly ridgelines: Phaser.GameObjects.Image;
  private readonly chamber: Phaser.GameObjects.Image;
  private weather?: Phaser.GameObjects.Image;
  private focal?: Phaser.GameObjects.Image;

  private coverScale = 1;
  private coverLeft = 0;
  private coverBottom = 0;
  private destroyed = false;

  private constructor(
    private readonly scene: Phaser.Scene,
    phase: BossPhase,
    private readonly portalGoal?: { x: number; y: number },
  ) {
    ensureSkyGradient(scene);
    this.phase = phase;

    this.gradient = scene.add
      .image(0, 0, SKY_GRADIENT_TEXTURE)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(LAYER_DEPTH.gradient);
    this.sky = this.addCoverLayer(BOSS_BACKDROP.sky, LAYER_DEPTH.sky);
    this.ridgelines = this.addCoverLayer(BOSS_BACKDROP.ridgelines, LAYER_DEPTH.ridgelines);
    this.chamber = this.addCoverLayer(BOSS_BACKDROP.chamber, LAYER_DEPTH.chamber);

    this.relayout();
    this.createPhaseLayers(true);
  }

  static create(
    scene: Phaser.Scene,
    phase: BossPhase,
    goal?: { x: number; y: number },
  ): BossBackdrop | undefined {
    const base = [BOSS_BACKDROP.sky, BOSS_BACKDROP.ridgelines, BOSS_BACKDROP.chamber];
    if (!base.every((layer) => scene.textures.exists(layer.texture))) return undefined;
    return new BossBackdrop(scene, phase, goal);
  }

  /** Swap the weather/focal art for a new phase, fading the new pair in. */
  setPhase(phase: BossPhase): void {
    if (this.destroyed || this.phase === phase) return;
    this.phase = phase;
    this.clearPhaseLayers();
    this.createPhaseLayers(false);
  }

  /** Re-fit every layer after a viewport resize (keeps the current phase). */
  relayout(): void {
    if (this.destroyed) return;
    const view = screenView(this.scene);
    const frameW = BOSS_BACKDROP.width;
    const frameH = BOSS_BACKDROP.height;
    const scale = Math.max(view.height / frameH, view.width / frameW);

    this.coverScale = scale;
    this.coverLeft = view.x + (view.width - frameW * scale) / 2;
    this.coverBottom = view.y + view.height;

    this.gradient.setPosition(view.x, view.y).setDisplaySize(view.width, view.height);
    for (const layer of [this.sky, this.ridgelines, this.chamber]) {
      layer.setPosition(this.coverLeft, this.coverBottom).setScale(scale);
    }
    this.layoutPhaseLayers();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clearPhaseLayers();
    this.gradient.destroy();
    this.sky.destroy();
    this.ridgelines.destroy();
    this.chamber.destroy();
  }

  private addCoverLayer(layer: BossArtLayer, depth: number): Phaser.GameObjects.Image {
    return this.scene.add
      .image(0, 0, layer.texture)
      .setOrigin(0, 1)
      .setScrollFactor(0)
      .setDepth(depth);
  }

  private createPhaseLayers(immediate: boolean): void {
    const art = BOSS_BACKDROP.phases[this.phase];
    const scene = this.scene;
    const alpha = immediate ? 1 : 0;

    if (scene.textures.exists(art.weather.texture)) {
      this.weather = scene.add
        .image(0, 0, art.weather.texture)
        .setDepth(LAYER_DEPTH.weather)
        .setAlpha(alpha);
    }
    if (scene.textures.exists(art.focal.texture)) {
      this.focal = scene.add
        .image(0, 0, art.focal.texture)
        .setDepth(LAYER_DEPTH.focal)
        .setAlpha(alpha);
    }
    this.layoutPhaseLayers();

    if (immediate) return;
    for (const layer of [this.weather, this.focal]) {
      if (!layer) continue;
      scene.tweens.add({
        targets: layer,
        alpha: 1,
        duration: PHASE_FADE_MS,
        ease: 'Sine.easeOut',
      });
    }
  }

  private clearPhaseLayers(): void {
    for (const layer of [this.weather, this.focal]) {
      if (!layer) continue;
      this.scene.tweens.killTweensOf(layer);
      layer.destroy();
    }
    this.weather = undefined;
    this.focal = undefined;
  }

  private layoutPhaseLayers(): void {
    if (this.weather) this.layoutCover(this.weather);
    if (!this.focal) return;
    if (this.phase === 'victory' && this.portalGoal) {
      this.layoutVictoryPortal(this.focal, this.portalGoal);
    } else {
      this.layoutCover(this.focal);
    }
  }

  private layoutCover(image: Phaser.GameObjects.Image): void {
    image
      .setOrigin(0, 1)
      .setScrollFactor(0)
      .setPosition(this.coverLeft, this.coverBottom)
      .setScale(this.coverScale);
  }

  private layoutVictoryPortal(
    image: Phaser.GameObjects.Image,
    goal: { x: number; y: number },
  ): void {
    const scale = this.coverScale;
    image
      .setOrigin(0, 0)
      .setScrollFactor(1)
      .setPosition(
        goal.x - VICTORY_PORTAL_ART_X * scale,
        goal.y - VICTORY_PORTAL_FLOOR_ART_Y * scale,
      )
      .setScale(scale);
  }
}

/** Create the shared twilight sky gradient texture once (canvas, 2x256). */
function ensureSkyGradient(scene: Phaser.Scene): void {
  if (scene.textures.exists(SKY_GRADIENT_TEXTURE)) return;
  const texture = scene.textures.createCanvas(SKY_GRADIENT_TEXTURE, 2, SKY_GRADIENT_HEIGHT);
  if (!texture) return;
  const ctx = texture.getContext();
  const gradient = ctx.createLinearGradient(0, 0, 0, SKY_GRADIENT_HEIGHT);
  for (const stop of BOSS_SKY_STOPS) gradient.addColorStop(stop.offset, stop.color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 2, SKY_GRADIENT_HEIGHT);
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
}
