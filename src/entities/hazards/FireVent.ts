import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { QTEX } from '@/core/questTextures';
import { audio } from '@/systems/Audio';
import type { GameScene } from '@/scenes/GameScene';

/** Cycle lengths in ms: dormant, flicker warning, blast. */
const CYCLE = 2667;
const WARN_AT = 1000;
const BLAST_AT = 1500;
const BLAST_END = 2333;
const FLAME_HEIGHT = 96;

/**
 * A fire vent. It sleeps, flickers a warning, then blasts a column of fire.
 *
 * The vent's physics body is a tall column above the grate that is only
 * *enabled* during the blast, so the warning phase is safe to stand in.
 * Give neighbouring vents different `offset`s (ms) so they never fire together.
 */
export class FireVent extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private readonly offsetMs: number;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly embers: Phaser.GameObjects.Particles.ParticleEmitter;
  private phase: 'sleep' | 'warn' | 'blast' = 'sleep';

  constructor(scene: GameScene, x: number, y: number, offsetMs: number) {
    // `y` is the tile centre; the 16px grate sits on the tile floor.
    super(scene, x, y + 8, QTEX.vent);
    this.offsetMs = offsetMs;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.hazards);
    scene.groups.dangers.add(this);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    // A column that reaches FLAME_HEIGHT above the grate.
    this.body.setSize(22, FLAME_HEIGHT - 8);
    this.body.setOffset(5, 16 - FLAME_HEIGHT);
    this.body.enable = false;

    this.flame = scene.add
      .image(x, y + 16 - 8, QTEX.flame)
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.hazards + 2)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this.glow = scene.add
      .image(x, y + 8, QTEX.glow)
      .setTint(0xff7a2e)
      .setAlpha(0)
      .setScale(1.4)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.hazards + 2);

    this.embers = scene.add.particles(x, y + 4, QTEX.spark, {
      speedY: { min: -260, max: -120 },
      speedX: { min: -40, max: 40 },
      lifespan: 520,
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xffd25e, 0xff7a2e, 0xff3d00],
      blendMode: 'ADD',
      frequency: 30,
      emitting: false,
    });
    this.embers.setDepth(DEPTH.hazards + 3);

    this.once('destroy', () => {
      this.flame.destroy();
      this.glow.destroy();
      this.embers.destroy();
    });
  }

  /** Distance-based volume so far-away vents are quiet. */
  private nearVolume(): number {
    const scene = this.scene as GameScene;
    const cam = scene.cameras.main;
    const dx = Math.abs(this.x - (cam.scrollX + cam.width / 2));
    return Phaser.Math.Clamp(1 - dx / 700, 0, 1);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    const t = (time + this.offsetMs) % CYCLE;

    let next: 'sleep' | 'warn' | 'blast' = 'sleep';
    if (t >= BLAST_AT && t < BLAST_END) next = 'blast';
    else if (t >= WARN_AT && t < BLAST_AT) next = 'warn';

    if (next !== this.phase) {
      this.phase = next;
      this.body.enable = next === 'blast';
      this.embers.emitting = next === 'blast';
      if (next === 'blast') {
        audio.play('whoosh', this.nearVolume());
        this.scene.cameras.main.shake(90, 0.002 * this.nearVolume());
      }
      if (next === 'warn') audio.play('rumble', this.nearVolume() * 0.5);
    }

    if (next === 'blast') {
      const flicker = 1 + Math.sin(time / 35) * 0.04;
      this.flame.setVisible(true).setAlpha(0.95).setScale(1.1, flicker);
      this.glow.setAlpha(0.6);
    } else if (next === 'warn') {
      const on = Math.floor(time / 90) % 2 === 0;
      this.flame.setVisible(on).setAlpha(0.7).setScale(0.6, 0.22);
      this.glow.setAlpha(on ? 0.35 : 0.1);
    } else {
      this.flame.setVisible(false);
      this.glow.setAlpha(0.05);
    }
  }
}
