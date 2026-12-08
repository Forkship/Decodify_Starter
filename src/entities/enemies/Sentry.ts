import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * SENTRY — a fixed turret.
 *
 * It telegraphs for a moment (bright lens, second animation frame) and then
 * fires an aimed packet at the player. A DECODE pulse stuns it for a couple of
 * seconds, which is the safest way past a corridor of them.
 */
export class Sentry extends Enemy {
  private nextShotAt: number;
  private aimDir = 1;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.sentry, 0);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(26, 26);
    this.body.setOffset(3, 4);
    this.points = 220;
    this.stompable = true;
    this.pulseKillable = false;
    this.setDepth(DEPTH.enemies);
    scene.groups.enemies.add(this);
    this.nextShotAt = scene.time.now + 900 + Math.random() * 800;
  }

  protected tick(time: number): void {
    const scene = this.scene as GameScene;
    this.body.setVelocity(0, 0);

    if (!scene.player || this.isStunned(time)) {
      this.setFrame(0);
      this.setTint(0x6b8199);
      return;
    }
    this.clearTint();

    const dx = scene.player.x - this.x;
    const dy = scene.player.y - 6 - this.y;
    const distance = Math.hypot(dx, dy) || 1;
    this.aimDir = dx < 0 ? -1 : 1;
    this.setFlipX(dx < 0);

    if (distance > 540) {
      this.setFrame(0);
      return;
    }

    const charging = this.nextShotAt - time < 420;
    this.setFrame(charging ? 1 : 0);

    if (time >= this.nextShotAt) {
      const speed = 235;
      const muzzleX = this.x + this.aimDir * 18;
      scene.spawnBullet(
        muzzleX,
        this.y - 4,
        (dx / distance) * speed,
        (dy / distance) * speed,
        0xff2f7d,
      );
      this.nextShotAt = time + 1700;
      this.setFrame(0);
    }
  }
}
