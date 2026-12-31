import { t } from './localization';

/** Untimed ekka-dokka: follow the marked chalk square, with no reflex gate. */
export function lobbyHopscotch(step: number, choose: (answer: number) => void): HTMLElement {
  const board = document.createElement('div');
  board.className = 'khadok-hopscotch';
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', t('hopscotchBoard'));
  const target = step === 0 ? 4 : 1;
  const instruction = document.createElement('p');
  instruction.textContent = t('hopscotchTarget', { square: target });
  const cells = document.createElement('div'); cells.className = 'khadok-hopscotch-cells';
  for (const square of [6, 5, 4, 3, 2, 1]) {
    const button = document.createElement('button'); button.type = 'button';
    button.textContent = t('hopscotchSquare', { square }) + (square === target ? ' 🐾' : '');
    button.dataset.target = String(square === target);
    button.setAttribute('aria-label', t('hopscotchSquare', { square }));
    button.onclick = () => choose(step === 0 ? square : square === 1 ? 1 : 0);
    cells.append(button);
  }
  board.append(instruction, cells); return board;
}
