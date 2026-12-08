import Phaser from 'phaser';
import { audio } from '@/core/audio';
import { NTEX } from '@/core/knightTextures';
import { Boss } from '@/entities/bosses/Boss';
import { Shot } from '@/entities/Shot';
import type { GameScene } from '@/scenes/GameScene';

type Attack = 'slam' | 'thorns' | 'roots' | 'shield';

/**
 * THE BLOOMING ABOMINATION. Rooted in the middle of the garden.
 *   ground slam   shockwaves run along the floor: jump them
 *   thorn spread  a fan of thorns: dash through or step between them
 *   root eruption markers bloom under you, then spikes burst up: keep moving
 *   flower shield petals close, nothing hurts it: wait it out (or run!)
 */
export class BloomBoss extends Boss {
  private last: Attack | null = null;
  private shieldBubble?: Phaser.GameObjects.Arc;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, {
      id: 'bloom',
      name: 'THE BLOOMING ABOMINATION',
      texture: NTEX.bossBloom,
      maxHp: 28,
      arenaTiles: 13,
      reward: 'unstoppable',
      souls: 220,
    });
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(56, 84);
    this.body.setOffset(20, 10);
  }

  protected think(time: number): void {
    // Sway a little so it feels alive.
    this.setAngle(Math.sin(time / 420) * 1.6);
    if (time < this.busyUntil || time < this.nextAttackAt) return;

    const pool: Attack[] = ['slam', 'thorns', 'roots'];
    if (this.hp < this.maxHp * 0.8) pool.push('shield');
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === this.last) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    this.last = pick;
    this[pick](time);
  }

  private finish(time: number, duration: number): void {
    this.busyUntil = time + duration;
    this.nextAttackAt = time + duration + (this.phase2 ? 700 : 1300);
  }

  private slam(time: number): void {
    const windup = this.phase2 ? 600 : 800;
    this.telegraph(windup, 0xffe0a0);
    this.scene.tweens.add({ targets: this, y: this.y - 14, duration: windup * 0.7, yoyo: true, hold: 60 });
    this.schedule(windup, () => {
      audio.play('heavy');
      this.game.cameras.main.shake(260, 0.012);
      this.setFrame(1);
      const speed = this.phase2 ? 270 : 215;
      for (const dir of [-1, 1]) {
        new Shot(this.game, this.x + dir * 40, this.floorY - 12, 'shock', {
          vx: dir * speed,
          damage: 1,
          ttl: 2600,
        });
      }
      this.game.burst(this.x, this.floorY - 6, 0xffd166, 10);
      this.schedule(300, () => this.setFrame(0));
    });
    this.finish(time, windup + 400);
  }

  private thorns(time: number): void {
    const windup = 650;
    this.setFrame(1);
    this.telegraph(windup, 0xff9ccf);
    this.schedule(windup, () => {
      audio.play('fire');
      const p = this.game.player;
      const origin = { x: this.x, y: this.y - 62 };
      const base = Math.atan2(p.y - origin.y, p.x - origin.x);
      const count = this.phase2 ? 7 : 5;
      for (let i = 0; i < count; i++) {
        const a = base + (i - (count - 1) / 2) * 0.22;
        new Shot(this.game, origin.x, origin.y, 'thorn', {
          vx: Math.cos(a) * 250,
          vy: Math.sin(a) * 250,
          damage: 1,
          ttl: 2200,
        });
      }
      this.schedule(250, () => this.setFrame(0));
    });
    this.finish(time, windup + 500);
  }

  private roots(time: number): void {
    const p = this.game.player;
    const xs = this.phase2 ? [p.x - 110, p.x, p.x + 110] : [p.x - 40, p.x + 60];
    const warn = 900;
    for (const x of xs) {
      const marker = this.scene.add.ellipse(x, this.floorY - 4, 46, 12, 0xff4d8d, 0.7).setDepth(5);
      this.scene.tweens.add({ targets: marker, alpha: { from: 0.2, to: 0.9 }, duration: 120, yoyo: true, repeat: 3 });
      this.schedule(warn, () => {
        marker.destroy();
        audio.play('rock');
        this.game.spawnZone(x, this.floorY - 36, 30, 76, 480, 1, 0x3f9a5c, 'root');
        this.game.burst(x, this.floorY - 6, 0x3f9a5c, 8);
      });
    }
    this.finish(time, warn + 700);
  }

  private shield(time: number): void {
    audio.play('shield');
    this.invulnerable = true;
    this.shieldBubble = this.scene.add
      .circle(this.x, this.y - 50, 66, 0xffc2e6, 0.25)
      .setStrokeStyle(3, 0xff7eb6, 0.9)
      .setDepth(this.depth + 1);
    this.scene.tweens.add({ targets: this.shieldBubble, scale: { from: 0.6, to: 1 }, duration: 260 });
    const length = this.phase2 ? 1900 : 2400;
    this.schedule(length, () => {
      this.invulnerable = false;
      this.shieldBubble?.destroy();
      this.shieldBubble = undefined;
      audio.play('hit');
    });
    this.finish(time, length + 100);
  }

  protected override onPhase2(): void {
    this.invulnerable = false;
    this.shieldBubble?.destroy();
    this.shieldBubble = undefined;
  }
}
