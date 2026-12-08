import Phaser from 'phaser';
import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * WRAITH — a corrupted process that drifts through walls.
 *
 * It cannot be stomped (land on it and you take the hit). It *can* be deleted
 * by a dash, and a DECODE pulse disintegrates every wraith it touches — that
 * is the intended answer, and it makes the pulse a weapon, not just a torch.
 */
export class Wraith extends Enemy {
  private readonly phase = Math.random() * Math.PI * 2;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.wraith, 0);
    this.body.setAllowGravity(false);
    this.body.setSize(20, 22);
    this.body.setOffset(6, 5);
    this.points = 260;
    this.speed = 52;
    this.stompable = false;
    this.dashKillable = true;
    this.pulseKillable = true;
    this.phasing = true;

    // Keep overlap detection (so the player can be hurt) but stop the body from
    // ever colliding with terrain: a wraith passes through walls.
    this.body.checkCollision.up = false;
    this.body.checkCollision.down = false;
    this.body.checkCollision.left = false;
    this.body.checkCollision.right = false;

    this.setDepth(Phaser.Math.Between(0, 1) ? 20 : 22);
    this.setBlendMode(Phaser.BlendModes.ADD);
    this.play('wraith-float');
    scene.groups.enemies.add(this);
  }

  protected tick(time: number): void {
    const scene = this.scene as GameScene;
    const player = scene.player;
    if (!player) return;

    const dx = player.x - this.x;
    const dy = player.y - 18 - this.y;
    const distance = Math.hypot(dx, dy) || 1;

    this.body.setVelocity(
      (dx / distance) * this.speed,
      (dy / distance) * this.speed * 0.55 + Math.sin(time / 420 + this.phase) * 16,
    );

    this.setFlipX(dx > 0);
    this.setAlpha(0.8 + Math.sin(time / 300 + this.phase) * 0.12);
  }
}
