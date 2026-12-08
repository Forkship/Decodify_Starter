import { QTEX } from '@/core/questTextures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A slime that patrols a fixed stretch of ground and never leaves it.
 *
 * Unlike `Walker` (which reads the tile grid for ledges), the patrol range is
 * level data: `{ "type": "enemy.slime", "x": 28, "y": 13, "range": 5 }`
 * means "walk across 5 tiles starting at x". Stomp it from above.
 */
export class Slime extends Enemy {
  private dir = 1;
  private readonly minX: number;
  private readonly maxX: number;

  /** @param x centre of the patrol's first tile; @param rangeTiles patrol width */
  constructor(scene: GameScene, x: number, y: number, rangeTiles: number) {
    super(scene, x, y, QTEX.slime, 0);
    this.body.setSize(24, 22);
    this.body.setOffset(4, 10);
    this.speed = 54;
    this.points = 50;
    this.minX = x - 16 + 13;
    this.maxX = x - 16 + Math.max(2, rangeTiles) * 32 - 13;
    this.setX(this.minX + (this.maxX - this.minX) * 0.5);
    this.play('slime-bounce');
    scene.groups.enemies.add(this);
  }

  protected tick(): void {
    if (this.x <= this.minX) this.dir = 1;
    else if (this.x >= this.maxX) this.dir = -1;
    this.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir < 0);
  }
}
