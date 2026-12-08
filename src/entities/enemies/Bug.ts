import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * BUG — a corrupted sprite that hops toward the player.
 *
 * It only changes direction when it hops, so it is readable and dodgeable.
 * Stomp it, dash through it, or let it bounce into spikes.
 */
export class Bug extends Enemy {
  private nextHopAt = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.bug, 0);
    this.body.setSize(20, 18);
    this.body.setOffset(6, 9);
    this.points = 150;
    this.speed = 110;
    this.play('bug-hop');
    scene.groups.enemies.add(this);
    this.nextHopAt = scene.time.now + 420 + Math.random() * 520;
  }

  protected tick(time: number): void {
    const scene = this.scene as GameScene;
    const player = scene.player;

    if (this.body.blocked.down && time >= this.nextHopAt) {
      const dir = player && player.x < this.x ? -1 : 1;
      this.setVelocity(dir * (95 + Math.random() * 45), -330);
      this.nextHopAt = time + 720 + Math.random() * 520;
      this.setFlipX(dir > 0);
      this.setScale(1.08, 0.92);
      this.scene.tweens.add({
        targets: this,
        scaleX: 1,
        scaleY: 1,
        duration: 160,
        ease: 'Sine.easeOut',
      });
    }

    if (this.body.velocity.x !== 0) this.setFlipX(this.body.velocity.x > 0);
  }
}
