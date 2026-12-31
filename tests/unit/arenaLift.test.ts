import { test, expect } from 'vitest';
import { ShaonBoss } from '@/khadok/shaonBoss';
import { segmentHitsBox } from '@/khadok/combatGeometry';
import { fadingStepIndices, stepPhase } from '@/khadok/FadingSteps';
import { freshLift, validateLift, acceptLiftSymbol, LiftRide } from '@/khadok/liftState';
import { KhadokProgress } from '@/khadok/progress';
import { exportSaveArchive, importSaveArchive } from '@/khadok/saveArchive';
import { freshStairCheckpoint } from '@/khadok/stairState';
const store = () => {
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
test('stones arc from the throwing hand and a damaged boss varies its next patterns', () => {
  const b = new ShaonBoss();
  b.start();
  b.aim(1450);
  b.step(1250, 'normal', false);
  const s = b.projectiles[0];
  expect(s.x).toBe(1765);
  expect(s.vy).toBeLessThan(0);
  const origin = s.y;
  b.step(200, 'normal', false);
  expect(s.y).toBeLessThan(origin);
  b.step(1000, 'normal', false);
  expect(s.vy).toBeGreaterThan(0);
  b.cycle = 1;
  expect(b.pattern).toBe('skip');
  b.cycle = 2;
  b.hp = 3;
  expect(b.pattern).toBe('pair');
});
test('swept segment collision catches a fast shot but rejects a diagonal near miss', () => {
  const box = { left: 20, right: 30, top: 20, bottom: 30 };
  expect(segmentHitsBox(0, 25, 100, 25, box)).toBe(true);
  expect(segmentHitsBox(0, 15, 100, 15, box)).toBe(false);
  expect(segmentHitsBox(0, 0, 100, 10, box)).toBe(false);
  expect(segmentHitsBox(25, 0, 25, 100, box)).toBe(true);
});
test('seeded disappearing steps never choose a landing; occupied steps stay safe over 1000 cycles', () => {
  expect(fadingStepIndices(73)).toEqual(fadingStepIndices(73));
  expect(new Set(fadingStepIndices()).size).toBe(5);
  expect(fadingStepIndices().every((i) => i >= 6)).toBe(true);
  for (let n = 0; n < 1000; n++) expect(stepPhase(n * 137, 991, true)).toBe('solid');
  expect(stepPhase(6200, 0, false)).toBe('missing');
  expect(stepPhase(5200, 0, false)).toBe('warning');
  expect(stepPhase(6600, 0, false)).toBe('solid');
});
test('lift symbols retain correct work on mistakes and reject impossible/future saves', () => {
  const s = freshLift();
  expect(acceptLiftSymbol(s, 1)).toBe(false);
  s.stage = 1;
  expect(acceptLiftSymbol(s, 1)).toBe(true);
  expect(acceptLiftSymbol(s, 2)).toBe(false);
  expect(s.symbols).toBe(1);
  expect(acceptLiftSymbol(s, 0)).toBe(true);
  expect(acceptLiftSymbol(s, 2)).toBe(true);
  s.stage = 2;
  expect(validateLift(s)).toBeDefined();
  expect(validateLift({ ...s, version: 2 })).toBeUndefined();
  expect(validateLift({ ...s, symbols: 2 })).toBeUndefined();
  expect(validateLift({ ...s, stage: 3, waves: 2 })).toBeUndefined();
});
test('lift requires the actual boss victory and portable saves retain fish, ride progress and scent reward', () => {
  const mem = store(),
    p = new KhadokProgress(mem);
  p.completeChapterOne(7, true);
  p.completeChapterTwo();
  p.unlockSlidePunch();
  expect(p.beginLift()).toBe(false);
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
  expect(p.beginLift()).toBe(true);
  const s = freshLift();
  s.stage = 2;
  s.symbols = 3;
  s.waves = 2;
  expect(p.saveLift(s)).toBe(true);
  const target = store();
  importSaveArchive(target, exportSaveArchive(mem));
  let r = new KhadokProgress(target);
  expect(r.lift?.waves).toBe(2);
  expect(r.snapshot.bestFish).toBe(7);
  expect(r.scentSense).toBe(false);
  s.stage = 3;
  s.waves = 3;
  p.saveLift(s);
  importSaveArchive(target, exportSaveArchive(mem));
  r = new KhadokProgress(target);
  expect(r.scentSense).toBe(true);
  expect(r.slidePunch && r.pounce && r.echoMeow).toBe(true);
});
test('lift Echo pauses the trolley, honors cooldown and preserves a live retry reset', () => {
  const r = new LiftRide();
  r.wait = 0;
  r.step(1000, 150);
  expect(r.x).toBe(1010);
  expect(r.echo()).toBe(true);
  expect(r.echo()).toBe(false);
  r.step(500, 150);
  expect(r.x).toBe(1010);
  r.reset();
  expect(r.x).toBe(1160);
  expect(r.wait).toBeGreaterThan(0);
});
test('replaying stairs cannot revoke the lift unlock or overwrite a better fish collection from another tab', () => {
  const mem = store(),
    p = new KhadokProgress(mem);
  p.completeChapterOne(4, true);
  p.completeChapterTwo();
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
  p.unlockSlidePunch();
  p.beginLift();
  const cp = freshLift();
  cp.stage = 2;
  cp.symbols = 3;
  cp.waves = 1;
  p.saveLift(cp);
  const other = new KhadokProgress(mem);
  other.completeChapterOne(10, true);
  p.saveStairs(freshStairCheckpoint());
  p.saveLift(cp);
  const restored = new KhadokProgress(mem);
  expect(restored.liftUnlocked).toBe(true);
  expect(restored.lift?.waves).toBe(1);
  expect(restored.snapshot.bestFish).toBe(10);
});
