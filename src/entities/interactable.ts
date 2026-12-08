import type Phaser from 'phaser';
import type { GameScene } from '@/scenes/GameScene';

/** Anything the player can use with E: signposts, the merchant, shrines. */
export interface Interactable extends Phaser.GameObjects.GameObject {
  x: number;
  y: number;
  /** Short verb shown in the "E" prompt. */
  interactLabel: string;
  interact(scene: GameScene): void;
}

export function isInteractable(obj: unknown): obj is Interactable {
  return typeof obj === 'object' && obj !== null && typeof (obj as Interactable).interact === 'function';
}
