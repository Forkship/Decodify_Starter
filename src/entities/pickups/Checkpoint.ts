import { QTEX } from '@/core/questTextures';
import { Pickup } from '@/entities/pickups/Pickup';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A checkpoint flag. Touch it once and every later fall into a pit (or loss of
 * a heart to a fall) respawns you here instead of at the start.
 *
 * It extends Pickup for the overlap plumbing, but stays in the world and does
 * not bob.
 */
export class Checkpoint extends Pickup {
  /** Where the player reappears (centre of the flag's tile, slightly above ground). */
  readonly respawn: { x: number; y: number };

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, QTEX.flagOff);
    // Origin bottom-centre so the pole stands on the floor of its tile.
    this.setOrigin(0.5, 1);
    this.y = y + 16;
    scene.tweens.killTweensOf(this);
    this.body.setSize(28, 60);
    this.body.setOffset(2, 4);
    this.respawn = { x, y: y - 2 };
  }

  override tryCollect(): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.body.enable = false;
    this.setTexture(QTEX.flagOn);
    this.gameScene.activateCheckpoint(this);
    this.scene.tweens.add({ targets: this, scaleX: 1.15, scaleY: 1.08, duration: 120, yoyo: true });
    return true;
  }

  protected apply(): void {
    // Handled in tryCollect: the flag stays in the world.
  }
}
