export interface ChapterPreferences {
  assisted: boolean;
  captions: boolean;
  effects: boolean;
}
const key = 'khadok.accessibility.v1';
let value: ChapterPreferences = { assisted: false, captions: true, effects: true };
try {
  const raw = JSON.parse(localStorage.getItem(key) ?? '{}');
  for (const name of ['assisted', 'captions', 'effects'] as const)
    if (typeof raw?.[name] === 'boolean') value[name] = raw[name];
} catch {
  /* Defaults remain available offline. */
}
export const chapterPreferences = () => ({ ...value });
export function setChapterPreference(name: keyof ChapterPreferences, next: boolean): void {
  value = { ...value, [name]: next };
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Keep session preference. */
  }
}
