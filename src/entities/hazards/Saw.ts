import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { QTEX } from '@/core/questTextures';
import type { GameScene } from '@/scenes/GameScene';

export interface SawOptions {
  /** Travel distance in tiles. */
  range: number;
  /** `x` slides left/right from the start tile, `y` slides downward. */
  axis: 'x' | 'y';
  /** Phase offset in radians so neighbouring saws are out of sync. */
  phase?: number;
}

/**
 * A spinning saw blade that glides along a rail. Touching it hurts.
 *
 * Lives in `scene.groups.dangers`: GameScene overlaps that group with the
 * player and hurts on contact. Motion is a sine wave, so the blade slows at
 * each end — easy to time a jump past.
 */
export class Saw extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private readonly startX: number;
  private readonly startY: number;
  private readonly rangePx: number;
  private readonly axis: 'x' | 'y';
  private phase: number;

  constructor(scene: GameScene, x: number, y: number, options: SawOptions) {
    super(scene, x, y, QTEX.saw);
    this.startX = x;
    this.startY = y;
    this.rangePx = options.range * 32;
    this.axis = options.axis;
    this.phase = options.phase ?? 0;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.hazards + 1);
    scene.groups.dangers.add(this);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    // A forgiving circle, a little smaller than the art.
    this.body.setCircle(11, 5, 5);

    this.drawRail(scene);
    this.place();
  }

  /** A thin groove so players can read where the blade will travel. */
  private drawRail(scene: GameScene): void {
    const w = this.axis === 'x' ? this.rangePx + 8 : 4;
    const h = this.axis === 'y' ? this.rangePx + 8 : 4;
    const cx = this.axis === 'x' ? this.startX + this.rangePx / 2 : this.startX;
    const cy = this.axis === 'y' ? this.startY + this.rangePx / 2 : this.startY;
    const rail = scene.add.rectangle(cx, cy, w, h, 0x0b0612, 0.45).setDepth(DEPTH.hazards);
    this.once('destroy', () => rail.destroy());
  }

  private place(): void {
    const offset = ((1 + Math.sin(this.phase)) * this.rangePx) / 2;
    if (this.axis === 'x') this.x = this.startX + offset;
    else this.y = this.startY + offset;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    const dt = Math.min(delta, 40) / 1000;
    this.phase += 2.1 * dt; // ~0.035 rad per 60 Hz frame
    this.place();
    this.rotation += 15 * dt;
  }
}
