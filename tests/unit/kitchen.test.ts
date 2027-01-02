import { test, expect } from 'vitest';
import { freshKitchen, validateKitchen, LadyDonEncounter } from '@/khadok/kitchenState';
import { VanishState } from '@/khadok/vanish';
import { KhadokProgress } from '@/khadok/progress';
import { exportSaveArchive, importSaveArchive } from '@/khadok/saveArchive';
const storage = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => {
      m.set(k, v);
    },
    removeItem: (k: string) => {
      m.delete(k);
    },
  };
};
function earned() {
  const s = storage(),
    p = new KhadokProgress(s);
  p.completeChapterOne(11, true);
  p.completeChapterTwo();
  p.unlockSlidePunch();
  p.saveStairs({
    version: 1,
    stage: 8,
    slalom: 7,
    bells: 2,
    tokens: 0,
    finalPounce: false,
    finalEcho: false,
    cooldown: 0,
    position: { x: 1450, y: 467 },
    boss: { hp: 0, started: true, learned: true, defeated: true },
  });
  p.saveLift({
    version: 1,
    stage: 3,
    symbols: 3,
    waves: 3,
    lives: 3,
    keepsake: true,
    position: { x: 780, y: 435 },
    pounceCooldown: 0,
    slideCooldown: 0,
  });
  return { s, p };
}
test('Chapter 5 is gated by actual Chapter 4 progress; rescue unlocks Vanish once and roof never defeats Lady Don', () => {
  const locked = new KhadokProgress(storage());
  expect(locked.beginKitchen()).toBe(false);
  const { p } = earned();
  expect(p.kitchenUnlocked).toBe(true);
  expect(p.beginKitchen()).toBe(true);
  expect(p.vanish).toBe(false);
  const cp = freshKitchen();
  cp.hp = 6;
  cp.phase = 'rescue';
  expect(p.saveKitchen(cp)).toBe(true);
  expect(p.vanish).toBe(false);
  cp.phase = 'practice';
  expect(p.saveKitchen(cp)).toBe(true);
  expect(p.vanish).toBe(true);
  cp.phase = 'roof';
  p.saveKitchen(cp);
  expect(p.rooftopReached).toBe(true);
  expect(p.kitchen?.hp).toBe(6);
  expect(p.snapshot.bestFish).toBe(11);
});
test('Vanish activation, cooldown, pause and duplicate requests remain deterministic', () => {
  const v = new VanishState();
  expect(v.activate(false)).toBe(false);
  expect(v.activate(true)).toBe(true);
  expect(v.activate(true)).toBe(false);
  v.step(1000);
  expect(v.remainingMs).toBe(1800);
  expect(v.cooldownMs).toBe(5500);
  v.step(NaN);
  expect(v.cooldownMs).toBe(5500);
  v.cancel();
  expect(v.active).toBe(false);
  expect(v.cooldownMs).toBe(5500);
  v.step(5500);
  expect(v.activate(true)).toBe(true);
});
test('1000 encounters use warned patterns and stop at the rescue threshold without defeating Lady Don', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const cp = freshKitchen();
    cp.phase = 'fight';
    const boss = new LadyDonEncounter(cp);
    const patterns = new Set<number>();
    for (let tick = 0; tick < 460 && cp.phase === 'fight'; tick++) {
      patterns.add(boss.pattern);
      boss.step(100, 250 + (seed % 500));
      if (tick % 4 === 0) boss.hit(seed % 5 === 0);
      expect(cp.hp).toBeGreaterThanOrEqual(6);
      expect(validateKitchen(cp)).toBeDefined();
    }
    expect(cp.phase).toBe('cornered');
    expect(cp.hp).toBe(6);
    expect(cp.clock).toBe(0);
    expect(patterns.size).toBeGreaterThanOrEqual(2);
  }
}, 20000);
test('fish cannot fire outside the arena or spend collection; guard, recovery, retry and resumed attack are bounded', () => {
  const cp = freshKitchen(),
    b = new LadyDonEncounter(cp);
  expect(b.fire()).toBe(false);
  cp.phase = 'fight';
  expect(b.fire()).toBe(true);
  expect(b.fire()).toBe(false);
  expect(b.hit()).toBe(false);
  b.step(100, 400);
  cp.attackClock = b.windup + 600;
  expect(b.hit()).toBe(true);
  expect(b.hit()).toBe(false);
  cp.lives = 0;
  b.retry();
  expect(cp.lives).toBe(3);
  expect(cp.hp).toBe(12);
  cp.attackClock = 1100;
  const resumed = new LadyDonEncounter(cp);
  resumed.step(50, 400);
  expect(resumed.waves).toHaveLength(0);
});
test('checkpoint validation rejects future/invalid phases and impossible unlock timing', () => {
  const c = freshKitchen();
  for (const bad of [
    { ...c, version: 2 },
    { ...c, phase: 'defeated' },
    { ...c, hp: 0 },
    { ...c, phase: 'practice' },
    { ...c, vanishMs: 100 },
    { ...c, clock: Infinity },
    { ...c, lives: -1 },
  ])
    expect(validateKitchen(bad)).toBeUndefined();
  expect(validateKitchen({ ...c, position: { x: NaN, y: 900 } })?.position).toEqual({
    x: 190,
    y: 435,
  });
});
test('portable saves restore rescue/escape and permanent Vanish without changing earlier fish or completion', () => {
  const { s, p } = earned();
  p.beginKitchen();
  const c = freshKitchen();
  c.phase = 'escape';
  c.hp = 6;
  c.vanishMs = 2000;
  c.vanishCooldown = 5700;
  c.position = { x: 850, y: 435 };
  p.saveKitchen(c);
  const to = storage();
  importSaveArchive(to, exportSaveArchive(s));
  const q = new KhadokProgress(to);
  expect(q.kitchen).toEqual(c);
  expect(q.vanish).toBe(true);
  expect(q.snapshot.bestFish).toBe(11);
  expect(q.scentSense).toBe(true);
  expect(q.slidePunch).toBe(true);
});
test('permanent Vanish can be used on a replay but cannot be minted before the first rescue', () => {
  const { p } = earned();
  p.beginKitchen();
  const c = freshKitchen();
  c.phase = 'fight';
  c.vanishMs = 2000;
  c.vanishCooldown = 5700;
  expect(p.saveKitchen(c)).toBe(false);
  const rescued = { ...freshKitchen(), phase: 'practice' as const, hp: 6 };
  p.saveKitchen(rescued);
  expect(p.vanish).toBe(true);
  expect(p.saveKitchen(c)).toBe(true);
  expect(p.kitchen?.vanishMs).toBe(2000);
});
test('Relaxed/assistance slow the warned broom and Hard makes it faster, without changing its safe rescue ending', () => {
  const a = freshKitchen(),
    b = freshKitchen();
  a.phase = b.phase = 'fight';
  const relaxed = new LadyDonEncounter(a, 1.3),
    hard = new LadyDonEncounter(b, 0.85);
  expect(relaxed.windup).toBeGreaterThan(hard.windup);
  for (let i = 0; i < 15; i++) {
    relaxed.step(100, 300);
    hard.step(100, 300);
  }
  expect(relaxed.waves[0].x).toBeGreaterThan(hard.waves[0].x);
});
