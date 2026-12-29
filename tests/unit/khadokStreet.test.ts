import { expect, test } from 'vitest';
import { beatsToClear, StreetRhythm, StreetRun, streetCheckpoints, validateStreetCheckpoint } from '@/khadok/streetState';

test('legacy checkpoints start with three hearts and preserve two, one and zero across recovery', () => {
  let run = new StreetRun();
  expect(run.lives).toBe(3);
  for (const remaining of [2, 1, 0]) {
    expect(run.loseLife()).toBe(remaining);
    run = new StreetRun(run.checkpoint);
    expect(run.lives).toBe(remaining);
  }
  expect(run.loseLife()).toBe(0);
});

test('retry restores three hearts without erasing the checkpoint or puzzle rewards', () => {
  const run = new StreetRun({tile:{x:139,y:13},fish:[0,1],helpedLocalCat:true,solvedRhythm:true,gateOpened:true,bells:1,lives:0});
  run.refillLives();
  expect(run.checkpoint).toMatchObject({tile:{x:139,y:13},fish:[0,1],solvedRhythm:true,gateOpened:true,bells:1,lives:3});
});

test('checkpoint validation retains zero hearts and safely migrates missing or invalid hearts', () => {
  const saved={tile:{x:30,y:13},fish:[],helpedLocalCat:false,solvedRhythm:false};
  expect(new StreetRun(validateStreetCheckpoint(saved)!).lives).toBe(3);
  expect(validateStreetCheckpoint({...saved,lives:0})!.lives).toBe(0);
  expect(validateStreetCheckpoint({...saved,tile:{x:3,y:13},lives:0})!.lives).toBe(0);
  for(const lives of [-1,9,NaN,'0'])expect(validateStreetCheckpoint({...saved,lives})!.lives).toBe(3);
});

test('checkpoint restores the objective and the collectible state that existed when it was reached', () => {
  const run = new StreetRun();
  run.fish.add(0);
  run.helpedLocalCat = true;
  expect(run.reachCheckpoint(streetCheckpoints[0])).toBe(true);
  expect(run.reachCheckpoint(streetCheckpoints[0])).toBe(false);
  run.fish.add(1);
  run.solvedRhythm = true;
  const restored = new StreetRun(run.checkpoint);
  expect([...restored.fish]).toEqual([0]);
  expect(restored.helpedLocalCat).toBe(true);
  expect(restored.solvedRhythm).toBe(false);
  expect(restored.checkpoint.tile).toEqual(streetCheckpoints[0]);
});

test('rhythm accepts visual windows or untimed input and ignores taps after completion', () => {
  const rhythm = new StreetRhythm('relaxed');
  expect(rhythm.tap(false)).toBe(false);
  for (let i = 0; i < 5; i++) rhythm.step(100);
  expect(rhythm.cueOpen).toBe(true);
  expect(rhythm.tap(false)).toBe(true);
  expect(rhythm.tap(false)).toBe(false);
  expect(rhythm.tap(true)).toBe(true);
  expect(rhythm.tap(true)).toBe(true);
  expect(rhythm.complete).toBe(true);
  expect(rhythm.hits).toBe(beatsToClear);
  expect(rhythm.tap(true)).toBe(false);
});

test('normal and hard use additional rhythm rounds and keep early taps from advancing', () => {
  const normal = new StreetRhythm('normal');
  expect(normal.totalRounds).toBe(3);
  expect(normal.tap(false)).toBe(false);
  expect(normal.misses).toBe(1);
  for (let i = 0; i < 3; i++) expect(normal.tap(true)).toBe(true);
  expect(normal.round).toBe(1);
  expect(normal.target).toBe(4);
  expect(normal.complete).toBe(false);
  for (let i = 0; i < 4; i++) expect(normal.tap(true)).toBe(true);
  expect(normal.complete).toBe(false);
  expect(normal.target).toBe(5);
  for (let i = 0; i < 5; i++) expect(normal.tap(true)).toBe(true);
  expect(normal.complete).toBe(true);
  expect(new StreetRhythm('hard').totalRounds).toBe(3);
});

test('partial rhythm saves survive exit and reject invalid restored beat positions', () => {
  const run = new StreetRun();
  run.reachCheckpoint(streetCheckpoints[2]);
  run.saveRhythm({ round: 1, hits: 2, misses: 1, assisted: true });
  const rhythm = new StreetRhythm('normal', new StreetRun(run.checkpoint).checkpoint.rhythm);
  expect([rhythm.round, rhythm.hits, rhythm.misses]).toEqual([1,2,1]);
  expect(rhythm.tap(true)).toBe(true);
  expect(rhythm.hits).toBe(3);
  expect(new StreetRhythm('normal', {round: 8,hits: -1,misses: 0,assisted:false}).round).toBe(0);
});

test('older checkpoints keep their rhythm progress and can save the new brass-plate solution', () => {
  const run = new StreetRun({
    tile: { x: 83, y: 13 }, fish: [0], helpedLocalCat: true, solvedRhythm: true,
  });
  expect(run.gateOpened).toBe(false);
  run.fish.add(2);
  run.unlockGate();
  expect(run.checkpoint).toMatchObject({ gateOpened: true, solvedRhythm: true, fish: [0, 2] });
  expect(new StreetRun(run.checkpoint).gateOpened).toBe(true);
});
