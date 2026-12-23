import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

export interface ChaserOptions {
  tint?: number;
  /** Base walk speed, px/s. */
  speed?: number;
  /** Multiplies `speed` (autumn uses 1.75). */
  speedMultiplier?: number;
  texture?: string;
}

/**
 * Type 1 enemy: always walks toward the player, but refuses walls and ledges.
 *
 * It asks the level grid what is under the next step, so it stops at the edge
 * of a platform instead of walking off — safe and predictable to fight.
 */
export class Chaser extends Enemy {
  private dir = -1;

  constructor(scene: GameScene, x: number, y: number, options: ChaserOptions = {}) {
    super(scene, x, y, options.texture ?? TEX.enemyBody, 0);
    this.body.setSize(24, 26);
    this.body.setOffset(4, 6);
    this.speed = (options.speed ?? 62) * (options.speedMultiplier ?? 1);
    this.setTint(options.tint ?? 0xc7a1ff);
    this.play('enemy-walk');
    scene.groups.enemies.add(this);
  }

  protected tick(): void {
    const scene = this.scene as GameScene;
    const player = scene.player;
    if (player) this.dir = player.x < this.x ? -1 : 1;

    const level = scene.level;
    const aheadX = this.x + this.dir * (this.body.halfWidth + 4);
    const footY = this.body.bottom + 4;
    const blocked = this.dir < 0 ? this.body.blocked.left : this.body.blocked.right;
    const ledge = level ? !level.isSolidAt(aheadX, footY) : false;

    this.setVelocityX(blocked || ledge ? 0 : this.dir * this.speed);
    this.setFlipX(this.dir > 0);
  }
}
