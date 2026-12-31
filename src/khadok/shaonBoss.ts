import type { Difficulty } from './difficulty';
export interface ShaonBossSave {
  hp: number;
  started: boolean;
  learned: boolean;
  defeated: boolean;
}
export const freshBoss = (): ShaonBossSave => ({
  hp: 6,
  started: false,
  learned: false,
  defeated: false,
});
export function validBossSave(v: unknown): v is ShaonBossSave {
  const b = v as ShaonBossSave;
  return (
    !!b &&
    Number.isInteger(b.hp) &&
    b.hp >= 0 &&
    b.hp <= 6 &&
    typeof b.started === 'boolean' &&
    typeof b.learned === 'boolean' &&
    typeof b.defeated === 'boolean' &&
    b.defeated === (b.hp === 0)
  );
}
export interface ToyShot {
  id: number;
  x: number;
  y: number;
  previousX: number;
  previousY?: number;
  vx: number;
  vy?: number;
  gravity?: number;
  high: boolean;
  reflected: boolean;
  fish?: boolean;
  bounce?: boolean;
}
/** Reusable fish shots and independent stone telegraphs, advanced by world steps. */
export class ShaonBoss {
  hp = 6;
  phase: 'idle' | 'warning' | 'recovery' | 'defeated' = 'idle';
  clock = 0;
  cycle = 0;
  echoCooldown = 0;
  fireCooldown = 0;
  hitCooldown = 0;
  throwMs = 0;
  aimX = 1450;
  projectiles: ToyShot[] = [];
  private serial = 0;
  constructor(saved?: ShaonBossSave) {
    if (saved) {
      this.hp = saved.hp;
      if (saved.defeated) this.phase = 'defeated';
    }
  }
  get high() {
    return this.cycle % 2 === 0;
  }
  get pattern() {
    return this.cycle % 3 === 1 ? 'skip' : this.hp <= 3 && this.cycle % 3 === 2 ? 'pair' : 'lob';
  }
  aim(x: number) {
    if (this.phase === 'warning' && this.clock > 600) this.aimX = Math.max(1350, Math.min(1800, x));
  }
  start() {
    if (this.phase !== 'idle' || this.hp === 0) return;
    this.phase = 'warning';
    this.clock = 1250;
    this.projectiles = [];
  }
  step(ms: number, difficulty: Difficulty, assisted: boolean) {
    if (!Number.isFinite(ms) || ms <= 0 || this.phase === 'idle' || this.phase === 'defeated')
      return;
    this.echoCooldown = Math.max(0, this.echoCooldown - ms);
    this.fireCooldown = Math.max(0, this.fireCooldown - ms);
    this.hitCooldown = Math.max(0, this.hitCooldown - ms);
    this.throwMs = Math.max(0, this.throwMs - ms);
    this.clock -= ms;
    for (const p of this.projectiles) {
      const dt = ms / 1000;
      p.previousX = p.x;
      p.previousY = p.y;
      p.x += p.vx * dt;
      p.y += (p.vy ?? 0) * dt + 0.5 * (p.gravity ?? 0) * dt * dt;
      p.vy = (p.vy ?? 0) + (p.gravity ?? 0) * dt;
      if (p.bounce && p.y >= 468 && (p.vy ?? 0) > 0) {
        p.y = 468;
        p.vy = -245;
        p.vx = -255;
        p.bounce = false;
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.x > 1270 && p.x < 1990 && p.y < 560);
    if (this.clock > 0) return;
    if (this.phase === 'warning') {
      const seconds =
        assisted || difficulty === 'relaxed' ? 1.65 : difficulty === 'hard' ? 1.05 : 1.3;
      const stone = (offset: number): ToyShot => {
        const target = this.aimX + offset,
          x = 1765,
          y = 320,
          g = 760;
        return {
          id: ++this.serial,
          x,
          previousX: x,
          previousY: y,
          y,
          vx: (target - x) / seconds,
          vy: (468 - y - 0.5 * g * seconds * seconds) / seconds,
          gravity: g,
          high: this.high,
          reflected: false,
          bounce: this.pattern === 'skip',
        };
      };
      this.projectiles.push(stone(0));
      if (this.pattern === 'pair') this.projectiles.push(stone(difficulty === 'hard' ? -85 : 85));
      this.throwMs = 280;
      this.phase = 'recovery';
      this.clock = assisted ? 1700 : 1250;
    } else {
      this.cycle++;
      this.phase = 'warning';
      this.clock = assisted ? 1500 : difficulty === 'hard' ? 950 : 1250;
    }
  }
  echo() {
    if (this.echoCooldown > 0 || this.phase === 'idle' || this.phase === 'defeated') return false;
    this.echoCooldown = 5000;
    this.phase = 'recovery';
    this.clock = 1600;
    return true;
  }
  fire(x: number, y: number) {
    if (
      this.fireCooldown > 0 ||
      this.phase === 'idle' ||
      this.phase === 'defeated' ||
      !Number.isFinite(x) ||
      !Number.isFinite(y)
    )
      return false;
    this.fireCooldown = 850;
    const flight = Math.max(0.15, (1850 - x) / 560),
      gravity = 550;
    this.projectiles.push({
      id: ++this.serial,
      x,
      previousX: x,
      y,
      previousY: y,
      vx: 560,
      vy: (360 - y - 0.5 * gravity * flight * flight) / flight,
      gravity,
      high: false,
      reflected: false,
      fish: true,
    });
    return true;
  }
  counter(kind: 'pounce' | 'slide' | 'fish') {
    if (
      kind !== 'fish' ||
      this.phase === 'idle' ||
      this.phase === 'defeated' ||
      this.hitCooldown > 0
    )
      return false;
    this.hitCooldown = 250;
    this.hp--;
    // Hits never reset the throw timer: continuous fire cannot suppress the fight.
    if (this.hp === 0) {
      this.projectiles = [];
      this.phase = 'defeated';
      this.clock = 0;
    }
    return true;
  }
  snapshot(learned: boolean): ShaonBossSave {
    return {
      hp: this.hp,
      started: this.phase !== 'idle',
      learned: learned || this.hp === 0,
      defeated: this.hp === 0,
    };
  }
}
