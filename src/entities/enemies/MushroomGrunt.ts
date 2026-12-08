import { Enemy } from '@/entities/Enemy';
import { inRange, patrolStep } from '@/entities/enemies/patrol';
import type { GameScene } from '@/scenes/GameScene';

/** A slow, sturdy mushroom. Plods back and forth; takes a few hits. */
export class MushroomGrunt extends Enemy {
  private dir = -1;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'enemy-mushroom', 0);
    this.body.setSize(22, 24);
    this.body.setOffset(5, 8);
    this.hp = 3;
    this.souls = 15;
    this.points = 150;
    this.speed = 38;
    scene.groups.enemies.add(this);
  }

  protected tick(): void {
    // Slightly faster when it has noticed you.
    const speed = inRange(this, 180, 60) ? this.speed * 1.5 : this.speed;
    this.dir = patrolStep(this, this.dir, speed);
  }
}
