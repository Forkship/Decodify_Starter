import { audio } from '@/core/audio';
import { NTEX } from '@/core/knightTextures';
import { Boss } from '@/entities/bosses/Boss';
import { MushroomGrunt } from '@/entities/enemies/MushroomGrunt';
import { lob, Shot } from '@/entities/Shot';
import type { GameScene } from '@/scenes/GameScene';

type Attack = 'slam' | 'spores' | 'summon' | 'sweep';

/**
 * THE MYCELIUM KING. Lumbers toward you and fights with four moves.
 *   ground slam   shockwaves both ways
 *   spore clouds  lobbed poison that lingers where it lands
 *   summon        mushroom grunts rise from the soil
 *   sweep         a huge telegraphed swing in front of him
 * Below half health he is faster and chains attacks.
 */
export class MyceliumKing extends Boss {
  private last: Attack | null = null;
  private minions: MushroomGrunt[] = [];
  private lunging = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, {
      id: 'king',
      name: 'THE MYCELIUM KING',
      texture: NTEX.bossKing,
      maxHp: 38,
      arenaTiles: 13,
      reward: 'phantom',
      souls: 320,
    });
    this.body.setSize(60, 84);
    this.body.setOffset(18, 12);
    // Gravity back on, so he walks the arena floor.
    this.body.setAllowGravity(true);
  }

  protected think(time: number): void {
    this.minions = this.minions.filter((m) => m.active && m.alive);
    const attacking = time < this.busyUntil;

    if (!attacking) {
      // Plod toward the player, but never leave the arena.
      const speed = this.phase2 ? 62 : 42;
      const dir = this.dirToPlayer;
      this.body.setVelocityX(dir * speed);
      this.setFlipX(dir > 0);
      if (this.x < this.arenaLeft + 60) this.body.setVelocityX(Math.abs(speed));
      if (this.x > this.arenaRight - 60) this.body.setVelocityX(-Math.abs(speed));
    } else {
      this.body.setVelocityX(0);
    }

    if (attacking || time < this.nextAttackAt) return;

    const pool: Attack[] = ['slam', 'spores', 'sweep'];
    if (this.minions.length < 2) pool.push('summon');
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === this.last) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    this.last = pick;
    this[pick](time);
  }

  private finish(time: number, duration: number): void {
    this.busyUntil = time + duration;
    this.nextAttackAt = time + duration + (this.phase2 ? 500 : 1100);
  }

  private slam(time: number): void {
    const windup = this.phase2 ? 520 : 700;
    this.telegraph(windup, 0xffe0a0);
    this.setFrame(1);
    this.schedule(windup, () => {
      audio.play('heavy');
      this.game.cameras.main.shake(280, 0.013);
      const speed = this.phase2 ? 280 : 230;
      for (const dir of [-1, 1]) {
        new Shot(this.game, this.x + dir * 44, this.floorY - 12, 'shock', { vx: dir * speed, damage: 1, ttl: 2400 });
      }
      this.game.burst(this.x, this.floorY - 6, 0xb6fff0, 12);
      this.schedule(260, () => this.setFrame(0));
    });
    this.finish(time, windup + 400);
  }

  private spores(time: number): void {
    const windup = 600;
    this.telegraph(windup, 0xb8ff5a);
    this.schedule(windup, () => {
      audio.play('fire');
      const px = this.game.player.x;
      const offsets = this.phase2 ? [-170, -85, 0, 85, 170] : [-110, 0, 110];
      for (const off of offsets) {
        const { vx, vy } = lob(px + off - this.x, -540 - Math.abs(off) * 0.4, 330);
        new Shot(this.game, this.x, this.y - 90, 'poison', { vx, vy, damage: 1, gravity: true, ttl: 3200 });
      }
    });
    this.finish(time, windup + 800);
  }

  private summon(time: number): void {
    const windup = 650;
    this.telegraph(windup, 0xd9a1ff);
    this.schedule(windup, () => {
      audio.play('roar');
      const xs = [this.arenaLeft + 120, this.arenaRight - 120];
      for (const x of xs.slice(0, this.phase2 ? 2 : 1)) {
        const grunt = new MushroomGrunt(this.game, x, this.floorY - 16);
        grunt.souls = 4;
        this.minions.push(grunt);
        this.game.burst(x, this.floorY - 10, 0xd9a1ff, 12);
      }
    });
    this.finish(time, windup + 600);
  }

  private sweep(time: number): void {
    const windup = this.phase2 ? 520 : 700;
    const dir = this.dirToPlayer;
    this.setFlipX(dir > 0);
    this.telegraph(windup, 0xff9a9a);
    // A visible warning where the swing will land.
    const warn = this.scene.add
      .rectangle(this.x + dir * 90, this.floorY - 36, 150, 70, 0xff4d6d, 0.25)
      .setDepth(5);
    this.scene.tweens.add({ targets: warn, alpha: { from: 0.1, to: 0.5 }, duration: 100, yoyo: true, repeat: 4 });
    this.schedule(windup, () => {
      warn.destroy();
      audio.play('slash');
      this.game.cameras.main.shake(160, 0.009);
      this.game.spawnZone(this.x + dir * 90, this.floorY - 36, 150, 70, 220, 1, 0xffd0e6, 'sweep');
    });
    this.finish(time, windup + 450);
  }
}
