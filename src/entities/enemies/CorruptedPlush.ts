import { Enemy } from '@/entities/Enemy';
import { inRange, patrolStep } from '@/entities/enemies/patrol';
import type { GameScene } from '@/scenes/GameScene';

/** A once-cuddly plush, now fast and aggressive. Chases, hops over small gaps. */
export class CorruptedPlush extends Enemy {
  private dir = -1;
  private nextHopAt = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'enemy-plush', 0);
    this.body.setSize(22, 24);
    this.body.setOffset(5, 8);
    this.hp = 2;
    this.souls = 20;
    this.points = 200;
    this.speed = 40;
    scene.groups.enemies.add(this);
  }

  protected tick(time: number): void {
    const t = this.target;
    if (t && inRange(this, 260, 70)) {
      this.dir = t.x < this.x ? -1 : 1;
      this.setVelocityX(this.dir * 150);
      this.setFlipX(this.dir > 0);
      const blocked = this.dir < 0 ? this.body.blocked.left : this.body.blocked.right;
      if (blocked && this.body.blocked.down && time >= this.nextHopAt) {
        this.nextHopAt = time + 500;
        this.setVelocityY(-420);
      }
    } else {
      this.dir = patrolStep(this, this.dir, this.speed);
    }
  }
}
