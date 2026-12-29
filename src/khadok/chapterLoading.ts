import { marketCoverBackground } from './artAssets';
import { language, t } from './localization';

export interface ChapterLoading {
  element: HTMLElement;
  progress: HTMLProgressElement;
}
export function chapterLoading(chapter: 1 | 2): ChapterLoading {
  const element = document.createElement('section');
  element.className = 'khadok-loading';
  element.lang = language;
  element.style.setProperty('--khadok-cover', marketCoverBackground);
  const title = document.createElement('h1');
  title.textContent = t('title');
  const name = document.createElement('p');
  name.textContent = t(chapter === 2 ? 'chapterTwo' : 'chapter');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = t('loading');
  const progress = document.createElement('progress');
  progress.max = 1;
  progress.setAttribute('aria-label', t('loading'));
  element.append(title, name, status, progress);
  return { element, progress };
}
