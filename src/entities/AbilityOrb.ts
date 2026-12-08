import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { NTEX } from '@/core/knightTextures';
import { ABILITIES, type AbilityId } from '@/config/upgrades';
import { save } from '@/systems/SaveManager';
import type { GameScene } from '@/scenes/GameScene';

/** A glowing orb that teaches the knight a new ability when touched. */
export class AbilityOrb extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;
  readonly ability: AbilityId;
  private taken = false;

  constructor(scene: GameScene, x: number, y: number, ability: AbilityId) {
    super(scene, x, y, NTEX.orb);
    this.ability = ability;
    // Already learned: nothing to find here.
    if (save.hasAbility(ability)) {
      this.destroy();
      return;
    }
    const def = ABILITIES.find((a) => a.id === ability);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items + 2).setTint(def?.color ?? 0xffffff);
    this.body.setSize(26, 26);
    scene.groups.orbs.add(this);

    scene.tweens.add({ targets: this, y: y - 8, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: this, scale: { from: 0.9, to: 1.2 }, duration: 600, yoyo: true, repeat: -1 });
  }

  collect(): boolean {
    if (this.taken) return false;
    this.taken = true;
    this.scene.tweens.killTweensOf(this);
    this.destroy();
    return true;
  }
}
