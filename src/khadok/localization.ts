import bn from './locales/bn.json';
import en from './locales/en.json';

export type Language = 'bn' | 'en';
type Message = keyof typeof en;
type Values = Record<string, string | number>;

const key = 'khadok.language.v1';

function initialLanguage(): Language {
  if (typeof location === 'undefined') return 'bn';
  const selected = new URLSearchParams(location.search).get('lang');
  if (selected === 'bn' || selected === 'en') return selected;
  try { return localStorage.getItem(key) === 'en' ? 'en' : 'bn'; }
  catch { return 'bn'; }
}

export let language = initialLanguage();
if (typeof document !== 'undefined') document.documentElement.lang = language;

export function setLanguage(next: Language): void {
  language = next;
  document.documentElement.lang = language;
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  history.replaceState(history.state, '', url);
  try { localStorage.setItem(key, next); } catch { /* Keep the session preference. */ }
}

const banglaDigits = new Intl.NumberFormat('bn-BD', { useGrouping: false });
export function t(message: Message, values: Values = {}): string {
  const localized: Record<Message, string> = language === 'bn' ? bn : en;
  return localized[message].replace(/\{(\w+)\}/g, (token, name: string) => {
    const value = values[name];
    if (value === undefined) return token;
    return typeof value === 'number' && language === 'bn' ? banglaDigits.format(value) : String(value);
  });
}
