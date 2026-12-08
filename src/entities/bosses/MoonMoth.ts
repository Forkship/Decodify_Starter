import Phaser from 'phaser';
import { audio } from '@/core/audio';
import { NTEX } from '@/core/knightTextures';
import { Boss } from '@/entities/bosses/Boss';
import { Shot } from '@/entities/Shot';
import type { GameScene } from '@/scenes/GameScene';

type Attack = 'swoop' | 'dust' | 'fan';

/**
 * THE MOONLESS MOTH. Flutters over the Crystal Hollow, just out of easy reach.
 *   swoop      dives at you, then lies exhausted on the floor: your big opening
 *   dust rain  markers glow on the floor, then moon dust falls on them
 *   fan        a small spread of shards aimed at you
 */
export class MoonMoth extends Boss {
  private last: Attack | null = null;
  private mode: 'hover' | 'dive' | 'rest' = 'hover';
  private modeUntil = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, {
      id: 'moth',
      name: 'THE MOONLESS MOTH',
      texture: NTEX.bossMoth,
      maxHp: 20,
      arenaTiles: 12,
      reward: 'nova',
      souls: 150,
    });
    this.body.setAllowGravity(false);
    this.body.setSize(52, 62);
    this.body.setOffset(22, 26);
  }

  protected think(time: number): void {
    if (this.mode === 'dive') {
      if (this.body.blocked.down || time >= this.modeUntil) {
        this.mode = 'rest';
        this.modeUntil = time + (this.phase2 ? 1100 : 1600);
        this.body.setVelocity(0, 260);
        this.setAngle(0).setFrame(0);
        audio.play('heavy');
        this.game.cameras.main.shake(140, 0.006);
        this.game.burst(this.x, this.floorY - 6, 0xb9a3ff, 10);
      }
      return;
    }
    if (this.mode === 'rest') {
      this.body.setVelocity(0, 260);
      if (time >= this.modeUntil) {
        this.mode = 'hover';
        this.nextAttackAt = time + 900;
      }
      return;
    }

    // Hover: drift above the player, never leaving the arena.
    const targetX = Phaser.Math.Clamp(
      this.game.player.x + Math.sin(time / 900) * 120,
      this.arenaLeft + 90,
      this.arenaRight - 90,
    );
    const targetY = this.floorY - 96 + Math.sin(time / 300) * 10;
    this.body.setVelocity(
      Phaser.Math.Clamp((targetX - this.x) * 1.4, -130, 130),
      Phaser.Math.Clamp((targetY - this.y) * 2.5, -220, 220),
    );
    this.setAngle(Math.sin(time / 200) * 3);
    if (time < this.busyUntil || time < this.nextAttackAt) return;

    const pool: Attack[] = ['swoop', 'dust', 'fan'];
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === this.last) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    this.last = pick;
    this[pick](time);
  }

  private finish(time: number, duration: number): void {
    this.busyUntil = time + duration;
    this.nextAttackAt = time + duration + (this.phase2 ? 600 : 1100);
  }

  private swoop(time: number): void {
    const windup = this.phase2 ? 500 : 700;
    this.setFrame(1);
    this.telegraph(windup, 0xff9ab8);
    this.schedule(windup, () => {
      audio.play('dash');
      const a = Math.atan2(this.floorY - this.y, this.game.player.x - this.x);
      const speed = this.phase2 ? 460 : 390;
      this.body.setVelocity(Math.cos(a) * speed, Math.max(150, Math.sin(a) * speed));
      this.mode = 'dive';
      this.modeUntil = this.scene.time.now + 800;
    });
    this.finish(time, windup + 100);
  }

  private dust(time: number): void {
    const warn = 850;
    this.telegraph(warn, 0xd9c8ff);
    const px = this.game.player.x;
    const offsets = this.phase2 ? [-200, -100, 0, 100, 200] : [-120, 0, 120];
    for (const off of offsets) {
      const x = Phaser.Math.Clamp(px + off, this.arenaLeft + 30, this.arenaRight - 30);
      const marker = this.scene.add.ellipse(x, this.floorY - 4, 34, 10, 0xb9a3ff, 0.7).setDepth(5);
      this.scene.tweens.add({ targets: marker, alpha: { from: 0.2, to: 0.9 }, duration: 120, yoyo: true, repeat: 3 });
      this.scene.time.delayedCall(warn, () => marker.destroy());
      this.schedule(warn, () => {
        new Shot(this.game, x, this.floorY - 330, 'petal', { vx: 0, vy: 360, damage: 1, ttl: 1600 });
      });
    }
    this.finish(time, warn + 500);
  }

  private fan(time: number): void {
    const windup = 600;
    this.setFrame(1);
    this.telegraph(windup, 0x9ee8ff);
    this.schedule(windup, () => {
      audio.play('fire');
      const p = this.game.player;
      const oy = this.y - 45;
      const base = Math.atan2(p.y - oy, p.x - this.x);
      const count = this.phase2 ? 5 : 3;
      for (let i = 0; i < count; i++) {
        const a = base + (i - (count - 1) / 2) * 0.28;
        new Shot(this.game, this.x, oy, 'thorn', { vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, damage: 1, ttl: 2200 });
      }
      this.schedule(250, () => this.setFrame(0));
    });
    this.finish(time, windup + 450);
  }
}
