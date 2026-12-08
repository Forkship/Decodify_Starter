import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

export interface BossOptions {
  tint?: number;
  texture?: string;
}

/**
 * Placeholder boss for the World 2 arena.
 *
 * Big, slow and unstoppable until stomped: it chases the player across flat
 * ground but refuses ledges. Replace `tick()` with the real fight mechanics.
 */
export class Boss extends Enemy {
  private dir = -1;

  constructor(scene: GameScene, x: number, y: number, options: BossOptions = {}) {
    super(scene, x, y, options.texture ?? TEX.enemyBody, 0);
    this.setScale(1.8);
    this.body.setSize(24, 26);
    this.body.setOffset(4, 6);
    this.speed = 70;
    this.points = 500;
    this.setTint(options.tint ?? 0xff5c7a);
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
