import { Enemy } from '@/entities/Enemy';
import { inRange, patrolStep } from '@/entities/enemies/patrol';
import type { GameScene } from '@/scenes/GameScene';

type CrawlerState = 'patrol' | 'wind' | 'charge' | 'rest';

/** A thorn bush that rattles, then charges when you are in front of it. */
export class ThornCrawler extends Enemy {
  private dir = -1;
  private mode: CrawlerState = 'patrol';
  private until = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'enemy-crawler', 0);
    this.body.setSize(26, 20);
    this.body.setOffset(3, 12);
    this.hp = 2;
    this.souls = 20;
    this.points = 200;
    this.speed = 46;
    scene.groups.enemies.add(this);
  }

  protected tick(time: number): void {
    const t = this.target;
    switch (this.mode) {
      case 'patrol':
        this.dir = patrolStep(this, this.dir, this.speed);
        if (t && inRange(this, 210, 40)) {
          this.dir = t.x < this.x ? -1 : 1;
          this.mode = 'wind';
          this.until = time + 420;
          this.setVelocityX(0);
          this.setTint(0xff9a9a);
        }
        break;
      case 'wind':
        this.setVelocityX(0);
        this.x += Math.sin(time / 18) * 0.6; // rattle: the telegraph
        if (time >= this.until) {
          this.mode = 'charge';
          this.until = time + 750;
        }
        break;
      case 'charge': {
        const level = (this.scene as GameScene).level;
        const aheadX = this.x + this.dir * (this.body.halfWidth + 6);
        const ledge = level && !level.isSolidAt(aheadX, this.body.bottom + 4);
        this.setVelocityX(this.dir * 235);
        this.setFlipX(this.dir > 0);
        if (time >= this.until || this.body.blocked.left || this.body.blocked.right || ledge) {
          this.mode = 'rest';
          this.until = time + 900;
          this.setVelocityX(0);
          this.restoreTint();
        }
        break;
      }
      case 'rest':
        this.setVelocityX(0);
        if (time >= this.until) this.mode = 'patrol';
        break;
    }
  }
}
