export const KITCHEN_SCENE = 'KhadokKitchen';
export const kitchenPhases = [
  'approach',
  'door',
  'fight',
  'cornered',
  'rescue',
  'practice',
  'escape',
  'roof',
] as const;
export type KitchenPhase = (typeof kitchenPhases)[number];
export interface KitchenCheckpoint {
  version: 1;
  phase: KitchenPhase;
  clock: number;
  lives: number;
  hp: number;
  hits: number;
  fightMs: number;
  cycle: number;
  attackClock: number;
  aimX: number;
  position: { x: number; y: number };
  pounceCooldown: number;
  slideCooldown: number;
  vanishCooldown: number;
  vanishMs: number;
}
export const freshKitchen = (): KitchenCheckpoint => ({
  version: 1,
  phase: 'approach',
  clock: 0,
  lives: 3,
  hp: 12,
  hits: 0,
  fightMs: 0,
  cycle: 0,
  attackClock: 0,
  aimX: 450,
  position: { x: 130, y: 435 },
  pounceCooldown: 0,
  slideCooldown: 0,
  vanishCooldown: 0,
  vanishMs: 0,
});
export function validateKitchen(v: unknown): KitchenCheckpoint | undefined {
  const s = v as KitchenCheckpoint;
  if (!s || s.version !== 1 || !kitchenPhases.includes(s.phase)) return;
  for (const [n, max] of [
    [s.clock, 12000],
    [s.lives, 3],
    [s.hp, 12],
    [s.hits, 100],
    [s.cycle, 10000],
    [s.attackClock, 5000],
    [s.fightMs, 3600000],
  ])
    if (!Number.isFinite(n) || n < 0 || n > max) return;
  if (![s.lives, s.hp, s.hits, s.cycle].every(Number.isInteger) || s.hp < 6) return;
  const rescued = ['practice', 'escape', 'roof'].includes(s.phase);
  if (rescued && s.hp !== 6) return;
  for (const [n, max] of [
    [s.pounceCooldown, 950],
    [s.slideCooldown, 1200],
    [s.vanishCooldown, 6500],
    [s.vanishMs, 2800],
  ])
    if (!Number.isFinite(n) || n < 0 || n > max) return;
  if (s.vanishMs > s.vanishCooldown) return;
  const p = s.position;
  return {
    ...s,
    position:
      p &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      p.x >= 70 &&
      p.x <= 1190 &&
      p.y >= 180 &&
      p.y <= 436
        ? { ...p }
        : { x: rescued ? 330 : 190, y: 435 },
  };
}
export interface KitchenWave {
  id: number;
  x: number;
  previousX: number;
}
export class LadyDonEncounter {
  pace = 1;
  waves: KitchenWave[] = [];
  serial = 0;
  fired = false;
  second = false;
  hitCooldown = 0;
  fishCooldown = 0;
  constructor(
    readonly state: KitchenCheckpoint,
    pace = 1,
  ) {
    this.pace = pace;
    this.fired = state.attackClock >= this.windup;
    this.second = state.attackClock >= this.windup + 420;
  }
  get pattern() {
    return this.state.cycle % 3;
  }
  get windup() {
    return (this.pattern === 1 ? 1050 : this.state.hp <= 9 ? 800 : 1000) * this.pace;
  }
  get attacking() {
    return this.state.attackClock >= this.windup && this.state.attackClock < this.windup + 550;
  }
  get recovering() {
    return this.state.attackClock >= this.windup + 550;
  }
  start() {
    if (this.state.phase === 'door') this.transition('fight');
  }
  transition(phase: KitchenPhase) {
    this.state.phase = phase;
    this.state.clock = 0;
    this.waves = [];
  }
  step(ms: number, x: number) {
    if (!Number.isFinite(ms) || ms <= 0) return;
    ms = Math.min(ms, 100);
    this.hitCooldown = Math.max(0, this.hitCooldown - ms);
    this.fishCooldown = Math.max(0, this.fishCooldown - ms);
    if (this.state.phase !== 'fight') return;
    this.state.fightMs += ms;
    this.state.attackClock += ms;
    if (this.state.attackClock <= ms) this.state.aimX = Math.max(180, Math.min(850, x));
    if (this.state.attackClock >= this.windup && !this.fired) {
      this.fired = true;
      if (this.pattern !== 1) this.wave();
    }
    if (this.pattern === 2 && this.state.attackClock >= this.windup + 420 && !this.second) {
      this.second = true;
      this.wave();
    }
    for (const w of this.waves) {
      w.previousX = w.x;
      w.x -= (460 * ms) / (1000 * this.pace);
    }
    this.waves = this.waves.filter((w) => w.x > 100);
    if (this.state.attackClock >= this.windup + 1450) {
      this.state.cycle++;
      this.state.attackClock = 0;
      this.fired = false;
      this.second = false;
    }
    if ((this.state.hp === 6 && this.state.fightMs >= 12000) || this.state.fightMs >= 45000) {
      this.state.hp = 6;
      this.transition('cornered');
    }
  }
  wave() {
    this.waves.push({ id: ++this.serial, x: 925, previousX: 925 });
  }
  fire() {
    if (this.state.phase !== 'fight' || this.fishCooldown > 0) return false;
    this.fishCooldown = 420;
    return true;
  }
  hit(punch = false) {
    if (this.state.phase !== 'fight' || this.hitCooldown > 0 || (!punch && !this.recovering))
      return false;
    this.hitCooldown = 360;
    this.state.hits++;
    this.state.hp = Math.max(6, this.state.hp - (punch ? 2 : 1));
    return true;
  }
  retry() {
    this.waves = [];
    this.fired = this.second = false;
    this.hitCooldown = this.fishCooldown = 0;
    this.state.lives = 3;
    this.state.attackClock = 0;
    this.state.position = { x: 190, y: 435 };
    if (this.state.phase === 'fight') {
      this.state.hp = 12;
      this.state.fightMs = 0;
      this.state.hits = 0;
      this.state.cycle = 0;
    }
  }
}
