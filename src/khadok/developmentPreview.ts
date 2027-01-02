import type { StorageLike } from '@/systems/SaveManager';

/** Vite removes this route from ordinary production builds. Never touches owner saves. */
export const chapterTwoPreview =
  import.meta.env.DEV &&
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('khadok-preview') === 'chapter-two';
const memory = new Map<string, string>();
if (chapterTwoPreview)
  memory.set(
    'khadok.progress.v1',
    JSON.stringify({
      version: 1,
      chapterOneCleared: true,
      bestFish: 0,
      story: { helpedLocalCat: false },
    }),
  );
export const previewStorage: StorageLike = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => {
    memory.set(key, value);
  },
  removeItem: (key) => {
    memory.delete(key);
  },
};
