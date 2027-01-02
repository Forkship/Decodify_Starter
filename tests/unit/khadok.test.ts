import { expect, test } from 'vitest';
import { chapters, firstChapter } from '@/khadok/campaign';
import { KHADOK_SAVE_KEY, KhadokProgress } from '@/khadok/progress';
import { SAVE_KEY } from '@/config/game';
import { allLevels, nextLevel } from '~fixtures/worlds';
import { validateLevel } from '@/utils/validateLevel';

test('registers five Part I chapters without exposing separate Chapters 6–10 or changing legacy progression', () => {
  expect(chapters.map((chapter) => chapter.number)).toEqual([1, 2, 3, 4, 5]);
  expect(chapters.map((chapter) => chapter.mode)).toEqual(Array(5).fill('solo'));
  expect(chapters.flatMap((chapter) => chapter.level ? [chapter.level.id] : [])).toEqual(['khadok-01', 'khadok-02', 'khadok-03', 'khadok-04', 'khadok-05']);
  expect(validateLevel(firstChapter)).toEqual({ errors: [], warnings: [] });
  expect(allLevels().map((level) => level.id)).toEqual(['1-1', '1-2', '1-3', '1-4']);
  expect(nextLevel('1-4')).toBeUndefined();
});

test('persists Echo Meow and story flags in a separate versioned save', () => {
  const keys = new Map([[SAVE_KEY, 'legacy progress']]);
  const storage = {
    getItem: (key: string) => keys.get(key) ?? null,
    setItem: (key: string, value: string) => { keys.set(key, value); },
    removeItem: (key: string) => { keys.delete(key); },
  };
  const initial = new KhadokProgress(storage);
  expect(initial.echoMeow).toBe(false);
  initial.completeChapterOne(3, true);
  new KhadokProgress(storage).completeChapterOne(1, false);
  const reloaded = new KhadokProgress(storage);
  expect(reloaded.echoMeow).toBe(true);
  expect(reloaded.snapshot).toEqual({ version: 1, chapterOneCleared: true, bestFish: 3, moneyIds:[], story: { helpedLocalCat: true } });
  expect(keys.get(SAVE_KEY)).toBe('legacy progress');
  expect(keys.has(KHADOK_SAVE_KEY)).toBe(true);
});

test('Chapter 2 requires Echo Meow and preserves newer Chapter 1 progress from another tab', () => {
  const keys = new Map<string, string>();
  const storage = { getItem: (key: string) => keys.get(key) ?? null,
    setItem: (key: string, value: string) => { keys.set(key, value); },
    removeItem: (key: string) => { keys.delete(key); } };
  const first = new KhadokProgress(storage);
  first.completeChapterTwo();
  expect(first.pounce).toBe(false);
  first.completeChapterOne(1, false);
  const otherTab = new KhadokProgress(storage);
  otherTab.completeChapterOne(11, true);
  first.completeChapterTwo();
  const restored = new KhadokProgress(storage);
  expect(restored.pounce).toBe(true);
  expect(restored.snapshot).toMatchObject({ bestFish: 11, story: { helpedLocalCat: true } });
  otherTab.completeChapterOne(2, false);
  expect(new KhadokProgress(storage).pounce).toBe(true);
});
