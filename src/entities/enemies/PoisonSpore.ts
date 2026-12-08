import { Enemy } from '@/entities/Enemy';
import { inRange } from '@/entities/enemies/patrol';
import { lob, Shot } from '@/entities/Shot';
import type { GameScene } from '@/scenes/GameScene';

/** A rooted fungus that lobs poison in a high arc. Stand still and you pay for it. */
export class PoisonSpore extends Enemy {
  private nextShotAt = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'enemy-spore', 0);
    this.body.setSize(22, 24);
    this.body.setOffset(5, 8);
    this.hp = 3;
    this.souls = 25;
    this.points = 250;
    scene.groups.enemies.add(this);
    this.nextShotAt = scene.time.now + 1500;
  }

  protected tick(time: number): void {
    this.setVelocityX(0);
    const t = this.target;
    if (!t) return;
    this.setFlipX(t.x > this.x);

    if (time >= this.nextShotAt && inRange(this, 330, 200)) {
      this.nextShotAt = time + 2700;
      this.scene.tweens.add({ targets: this, scaleY: { from: 1, to: 0.8 }, duration: 200, yoyo: true });
      this.scene.time.delayedCall(260, () => {
        if (!this.alive || !this.active) return;
        const { vx, vy } = lob(t.x - this.x, -520, 260);
        new Shot(this.scene as GameScene, this.x, this.y - 12, 'poison', {
          vx,
          vy,
          damage: 1,
          gravity: true,
          ttl: 3000,
        });
      });
    }
  }
}
