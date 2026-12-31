import { expect, test } from 'vitest';
import { KhadokProgress, KHADOK_SAVE_KEY } from '@/khadok/progress';
import { LOBBY_CHECKPOINT_KEY } from '@/khadok/lobbyState';
import bn from '@/khadok/locales/bn.json';
import en from '@/khadok/locales/en.json';

test('Bangla resources retain Unicode text and matching interpolation after shell edits', () => {
  expect(Object.keys(bn).sort()).toEqual(Object.keys(en).sort());
  for (const key of Object.keys(en) as (keyof typeof en)[]) {
    expect(bn[key], key).not.toMatch(/\?{2,}|\uFFFD/);
    expect([...bn[key].matchAll(/\{\w+\}/g)].map(m=>m[0]).sort(), key)
      .toEqual([...en[key].matchAll(/\{\w+\}/g)].map(m=>m[0]).sort());
  }
  expect(bn.chapterTwo).toBe('দারোয়ান মামার রাজত্ব');
  expect(bn.bonusCount).toBe('বোনাস ঘণ্টা {count} / ৩');
});
function store(progress?: unknown, checkpoint?: unknown) {
  const data = new Map<string, string>();
  if (progress !== undefined) data.set(KHADOK_SAVE_KEY, JSON.stringify(progress));
  if (checkpoint !== undefined) data.set(LOBBY_CHECKPOINT_KEY, JSON.stringify(checkpoint));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  };
}
test('repairs a missing summary from a validated older lobby checkpoint without losing it', () => {
  const checkpoint = { version: 1, paperwork: true, opened: true, sorted: [0], carried: 2 };
  const s = store(undefined, checkpoint),
    p = new KhadokProgress(s);
  expect(p.echoMeow).toBe(true);
  expect(p.pounce).toBe(false);
  expect(JSON.parse(s.getItem(LOBBY_CHECKPOINT_KEY)!)).toEqual(checkpoint);
  expect(new KhadokProgress(s).echoMeow).toBe(true);
});
test('repairs the already-earned Pounce prerequisite from validated practice, retaining fish and extensions', () => {
  const s = store(
    {
      version: 1,
      chapterOneCleared: false,
      bestFish: 8,
      story: { helpedLocalCat: true },
      ownerNote: 'keep',
    },
    {
      version: 1,
      paperwork: true,
      opened: true,
      sorted: [0, 1, 2],
      inspection: 3,
      practice: true,
      practiceHits: 1,
    },
  );
  const p = new KhadokProgress(s);
  expect(p.pounce).toBe(true);
  expect(p.echoMeow).toBe(true);
  expect(p.snapshot).toMatchObject({ bestFish: 8, story: { helpedLocalCat: true } });
  expect(JSON.parse(s.getItem(KHADOK_SAVE_KEY)!)).toHaveProperty('ownerNote', 'keep');
});
test('does not unlock from fish or an invalid checkpoint and does not replace future schemas', () => {
  const s = store(
    { version: 1, chapterOneCleared: false, bestFish: 11 },
    { version: 1, paperwork: false, opened: true, sorted: [] },
  );
  expect(new KhadokProgress(s).echoMeow).toBe(false);
  const future = store(
    { version: 2, chapterOneCleared: true },
    { version: 1, paperwork: true, opened: true, sorted: [] },
  );
  const before = future.getItem(KHADOK_SAVE_KEY);
  expect(new KhadokProgress(future).echoMeow).toBe(false);
  expect(future.getItem(KHADOK_SAVE_KEY)).toBe(before);
});
test('refresh notices completed progress from another tab', () => {
  const s = store(),
    first = new KhadokProgress(s),
    other = new KhadokProgress(s);
  other.completeChapterOne(4, true);
  first.refresh();
  expect(first.echoMeow).toBe(true);
  expect(first.snapshot.bestFish).toBe(4);
});
test('refresh keeps the earned session reward when storage rejects writes', () => {
  const p = new KhadokProgress({
    getItem: () => null,
    setItem: () => {
      throw Error('quota');
    },
    removeItem: () => {},
  });
  p.completeChapterOne(6, true);
  p.completeChapterTwo();
  p.refresh();
  expect(p.echoMeow).toBe(true);
  expect(p.pounce).toBe(true);
  expect(p.snapshot.bestFish).toBe(6);
});
