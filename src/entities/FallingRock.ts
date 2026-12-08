import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { KTEX } from '@/core/kingdomTextures';
import type { GameScene } from '@/scenes/GameScene';

export interface FallingRockOptions {
  /** Horizontal trigger range in tiles either side of the rock. */
  range?: number;
}

type RockState = 'idle' | 'shaking' | 'falling' | 'gone';

/**
 * A boulder hanging from the ceiling. When the player walks beneath it, it
 * trembles for half a second (the warning), then drops. It only hurts while
 * falling, shatters on landing, and re-forms a few seconds later so it can
 * never permanently block a route.
 */
export class FallingRock extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  phase: RockState = 'idle';

  private readonly home: { x: number; y: number };
  private readonly rangePx: number;

  constructor(scene: GameScene, x: number, y: number, options: FallingRockOptions = {}) {
    super(scene, x, y, KTEX.rock);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.hazards + 1);

    // Join the group first: a Physics Group re-applies its defaults on add.
    scene.groups.fallers.add(this);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(24, 24);
    this.body.setOffset(4, 4);

    this.home = { x, y };
    this.rangePx = (options.range ?? 1.5) * 32;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.phase !== 'idle') return;

    const player = (this.scene as GameScene).player;
    if (!player || player.dead) return;
    if (Math.abs(player.x - this.x) < this.rangePx && player.y > this.y) this.warn();
  }

  private warn(): void {
    this.phase = 'shaking';
    this.scene.tweens.add({
      targets: this,
      x: { from: this.home.x - 2, to: this.home.x + 2 },
      duration: 55,
      yoyo: true,
      repeat: 4,
      onComplete: () => this.drop(),
    });
  }

  private drop(): void {
    if (!this.active) return;
    this.x = this.home.x;
    this.phase = 'falling';
    this.body.setImmovable(false);
    this.body.setAllowGravity(true);
    this.body.setVelocityY(40);
  }

  /** Called by the scene when a falling rock touches ground. */
  land(): void {
    if (this.phase !== 'falling') return;
    this.phase = 'gone';
    this.body.setVelocity(0, 0);
    this.body.setAllowGravity(false);
    this.body.enable = false;
    const scene = this.scene as GameScene;
    scene.burst(this.x, this.y, 0x8fa07a, 8);
    scene.cameras.main.shake(90, 0.004);
    scene.tweens.add({ targets: this, alpha: 0, scale: 0.6, duration: 180 });
    scene.time.delayedCall(3200, () => this.reform());
  }

  private reform(): void {
    if (!this.active) return;
    this.setPosition(this.home.x, this.home.y);
    this.setScale(1);
    this.body.enable = true;
    this.body.setImmovable(true);
    this.body.setAllowGravity(false);
    this.body.reset(this.home.x, this.home.y);
    this.scene.tweens.add({ targets: this, alpha: { from: 0, to: 1 }, duration: 300 });
    this.phase = 'idle';
  }
}
