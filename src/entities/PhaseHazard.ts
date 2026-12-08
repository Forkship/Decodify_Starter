import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';
import type { Phase } from '@/types';

/**
 * Frequency-synced laser barrier. Lethal ONLY when its phase matches the
 * world's activePhase — shift to the opposite frequency (`X` / `E`) to pass
 * safely through the ghosted beam!
 */
export class PhaseHazard extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly phase: Phase;

  constructor(scene: GameScene, x: number, y: number, phase: Phase) {
    super(scene, x, y, phase === 'alpha' ? TEX.laserAlpha : TEX.laserBeta);
    this.phase = phase;

    scene.add.existing(this);
    scene.groups.phaseHazards.add(this);
    this.setDepth(DEPTH.hazards + 1);
    this.body.setSize(12, 60);
    this.refreshBody();
    this.applyPhase(scene.activePhase);
  }

  isLethal(activePhase: Phase): boolean {
    return this.phase === activePhase;
  }

  applyPhase(activePhase: Phase): void {
    const lethal = this.isLethal(activePhase);
    this.setAlpha(lethal ? 0.96 : 0.18);
    this.setScale(lethal ? 1 : 0.85, 1);
  }
}
