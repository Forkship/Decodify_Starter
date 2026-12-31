import { test, expect } from 'vitest';
import { freshStairCheckpoint, validateStairCheckpoint } from '@/khadok/stairState';
import { KhadokProgress, KHADOK_SAVE_KEY } from '@/khadok/progress';
import { exportSaveArchive, importSaveArchive } from '@/khadok/saveArchive';
function memory() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}
test('Chapter 3 requires earned Pounce and saves its checkpoint atomically with rewards', () => {
  const s = memory(),
    p = new KhadokProgress(s);
  expect(p.beginStairs()).toBe(false);
  p.completeChapterOne(7, true);
  p.completeChapterTwo();
  expect(p.beginStairs()).toBe(true);
  const cp = freshStairCheckpoint();
  cp.stage = 5;
  expect(p.saveStairs(cp)).toBe(true);
  const restored = new KhadokProgress(s);
  expect(restored.stairs?.stage).toBe(5);
  expect(restored.echoMeow && restored.pounce).toBe(true);
  expect(restored.snapshot.bestFish).toBe(7);
});
test('invalid future checkpoints and impossible completion are rejected', () => {
  const s = freshStairCheckpoint();
  expect(validateStairCheckpoint({ ...s, version: 2 })).toBeUndefined();
  expect(validateStairCheckpoint({ ...s, stage: 8 })).toBeUndefined();
  expect(
    validateStairCheckpoint({ ...s, stage: 6, slalom: 7, position: { x: NaN, y: Infinity } })
      ?.position,
  ).toEqual({ x: 1740, y: 1232 });
});
test('portable saves preserve Chapter 3, the ribbon and earlier abilities', () => {
  const a = memory(),
    p = new KhadokProgress(a);
  p.completeChapterOne(9, true);
  p.completeChapterTwo();
  const cp = freshStairCheckpoint();
  cp.stage = 8;
  cp.slalom = 7;
  cp.bells = 2;
  cp.finalEcho = cp.finalPounce = true;
  expect(p.saveStairs(cp)).toBe(true);
  const b = memory();
  importSaveArchive(b, exportSaveArchive(a));
  const r = new KhadokProgress(b);
  expect(r.athleteRibbon).toBe(true);
  expect(r.stairs?.stage).toBe(8);
  r.completeChapterOne(1, false);
  expect(new KhadokProgress(b).athleteRibbon).toBe(true);
  expect(JSON.parse(b.getItem(KHADOK_SAVE_KEY)!).bestFish).toBe(9);
});

test('every drawn stair top corresponds to a real one-way map surface',async()=>{
 const {stairPlatforms}=await import('@/khadok/stairCourse');const {default:map}=await import('@/levels/khadok/03.json');
 for(const p of stairPlatforms)for(let x=p.x/32;x<(p.x+p.width)/32;x++)expect(map.map[p.y/32][x]).toBe('=');
});
