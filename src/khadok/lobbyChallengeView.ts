import { t } from './localization';

/** Silent demonstrations use the same symbols printed on the carried parcels. */
export function lobbyChallengeView(
  kind: 'form' | 'tea' | 'books' | 'ledger',
  round = 0,
): HTMLElement {
  const figure = document.createElement('figure');
  figure.className = 'khadok-lobby-diagram';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 300 76');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '3');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute(
    'd',
    kind === 'tea'
      ? 'M100 25 H164 L157 62 H107 Z M164 31 C194 26 190 55 160 51 M94 20 H170 M125 14 V6 M139 14 V6 M86 66 H182'
      : kind === 'books'
        ? 'M70 51 H220 V69 H70 Z M90 29 H201 V47 H90 Z M112 7 H182 V25 H112 Z M81 60 H212 M102 39 H192 M121 17 H174'
        : kind === 'form'
          ? 'M65 20 V59 M111 20 V59 M157 20 V59 M203 20 V59 M52 62 H78 M98 62 H124 M144 62 H170 M190 62 H216'
          : 'M38 15 L58 35 L38 55 L18 35 Z M122 35 A20 20 0 1 0 162 35 A20 20 0 1 0 122 35 M246 10 L251 28 L269 35 L251 42 L246 60 L239 42 L222 35 L239 28 Z',
  );
  svg.append(path);
  const caption = document.createElement('figcaption');
  caption.textContent = t(
    kind === 'tea'
      ? 'teaClue'
      : kind === 'books'
        ? 'booksClue'
        : kind === 'form'
          ? 'formPaws'
          : 'inspectionLegend',
  );
  figure.append(svg, caption);
  if (kind === 'ledger') {
    caption.remove();
    figure.classList.add('khadok-inspector-table');
    const parcel = document.createElement('div');
    parcel.className = 'khadok-inspector-parcel';
    parcel.textContent = ['\u25c6', '\u25cf', '\u2726'][round];
    parcel.setAttribute('aria-hidden', 'true');
    const paw = document.createElement('span');
    paw.className = 'khadok-inspector-paw';
    paw.textContent = '\u25cf';
    paw.setAttribute('aria-hidden', 'true');
    figure.prepend(parcel, paw);
    svg.style.display = 'none';
  }
  return figure;
}
