import { Enemy } from '@/entities/Enemy';
import { inRange } from '@/entities/enemies/patrol';
import { Shot } from '@/entities/Shot';
import type { GameScene } from '@/scenes/GameScene';

/** A floating flower spirit that bobs in place and spits petals at you. */
export class FlowerWisp extends Enemy {
  private readonly homeY: number;
  private nextShotAt = 0;
  private bob = Math.random() * 6;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'enemy-wisp', 0);
    this.body.setSize(22, 22);
    this.body.setOffset(5, 5);
    this.body.setAllowGravity(false);
    this.hp = 2;
    this.souls = 25;
    this.points = 250;
    this.homeY = y;
    scene.groups.enemies.add(this);
    // A Physics Group re-applies its gravity default on add.
    this.body.setAllowGravity(false);
    this.nextShotAt = scene.time.now + 1200;
  }

  protected tick(time: number): void {
    this.bob += 0.04;
    this.setVelocityY(Math.sin(this.bob) * 34);
    this.y += (this.homeY - this.y) * 0.002;

    const t = this.target;
    if (!t) return;
    this.setFlipX(t.x > this.x);

    if (time >= this.nextShotAt && inRange(this, 300, 240)) {
      this.nextShotAt = time + 2300;
      // Pulse as a telegraph, then fire.
      this.scene.tweens.add({ targets: this, scale: { from: 1, to: 1.3 }, duration: 160, yoyo: true });
      this.scene.time.delayedCall(240, () => {
        if (!this.alive || !this.active) return;
        const dx = t.x - this.x;
        const dy = t.y - this.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        new Shot(this.scene as GameScene, this.x, this.y, 'petal', {
          vx: (dx / len) * 165,
          vy: (dy / len) * 165,
          damage: 1,
        });
      });
    }
  }
}
