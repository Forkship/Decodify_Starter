import { QTEX } from '@/core/questTextures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A bat that swoops back and forth along a bobbing sine path.
 *
 * It ignores gravity and walls (`flying = true`), and can be stomped like any
 * other enemy. `{ "type": "enemy.bat", "x": 20, "y": 12, "range": 3 }`.
 */
export class Bat extends Enemy {
  private readonly baseX: number;
  private readonly baseY: number;
  private readonly rangePx: number;
  private phase: number;

  constructor(scene: GameScene, x: number, y: number, rangeTiles: number, phase: number) {
    super(scene, x, y, QTEX.bat, 0);
    this.flying = true;
    this.baseX = x;
    this.baseY = y;
    this.rangePx = rangeTiles * 32;
    this.phase = phase;
    this.points = 75;
    this.body.setAllowGravity(false);
    this.body.setSize(22, 16);
    this.body.setOffset(5, 10);
    this.play('bat-flap');
    scene.groups.enemies.add(this);
    // Joining the group re-enables gravity on some Phaser versions.
    this.body.setAllowGravity(false);
  }

  protected tick(_time: number, delta: number): void {
    const dt = Math.min(delta, 40) / 1000;
    const prevX = this.x;
    this.phase += 1.8 * dt;
    this.x = this.baseX + ((1 + Math.sin(this.phase)) * this.rangePx) / 2;
    this.y = this.baseY + Math.sin(this.phase * 2.3) * 22;
    this.setFlipX(this.x < prevX);
  }
}
