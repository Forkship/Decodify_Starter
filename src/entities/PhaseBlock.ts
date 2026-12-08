import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';
import type { Phase } from '@/types';

/**
 * Frequency-bound platform that alternates between solid and ghosted when
 * the player triggers Phase Shift (`X` / `E`).
 *
 * Kept in a StaticGroup with a collider `processCallback` in GameScene so
 * static Arcade Physics bodies are never mutated mid-frame.
 */
export class PhaseBlock extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly phase: Phase;

  constructor(scene: GameScene, x: number, y: number, phase: Phase) {
    super(scene, x, y, phase === 'alpha' ? TEX.phaseAlpha : TEX.phaseBeta);
    this.phase = phase;

    scene.add.existing(this);
    scene.groups.phaseBlocks.add(this);
    this.setDepth(DEPTH.tiles + 2);
    this.refreshBody();
    this.applyPhase(scene.activePhase);
  }

  isSolid(activePhase: Phase): boolean {
    return this.phase === activePhase;
  }

  applyPhase(activePhase: Phase): void {
    const solid = this.isSolid(activePhase);
    this.setAlpha(solid ? 1 : 0.24);
    this.setScale(solid ? 1 : 0.94);
  }
}
