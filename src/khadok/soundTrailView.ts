import { t } from './localization';
import { SoundTrail, trailSounds, type TrailSound } from './SoundTrail';

export const soundName = (sound: TrailSound): string =>
  t(sound === 'tin' ? 'trailTin' : sound === 'bell' ? 'trailBell' : 'trailBowl');
function soundIcon(sound: TrailSound): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 40 40');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '36'); svg.setAttribute('height', '36');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', sound === 'tin'
    ? 'M10 10 Q20 5 30 10 L30 31 Q20 36 10 31 Z M10 10 Q20 15 30 10 M11 20 L29 20 M11 26 L29 26'
    : sound === 'bell'
      ? 'M8 29 L12 23 V17 A8 8 0 0 1 28 17 V23 L32 29 Z M17 33 Q20 39 23 33 M20 9 V5'
      : 'M5 17 H35 Q32 33 20 33 Q8 33 5 17 Z M6 17 Q20 23 34 17');
  path.setAttribute('stroke', 'currentColor'); path.setAttribute('fill', 'none');
  path.setAttribute('stroke-width', '2'); path.setAttribute('stroke-linejoin', 'round');
  svg.append(path); return svg;
}

export function soundTrailView(
  trail: SoundTrail,
  choose: (sound: TrailSound) => void,
  advance: () => void,
  assist: () => void,
): { element: HTMLElement; refresh: () => void } {
  const element = document.createElement('section');
  element.className = 'khadok-sound-trail';
  element.setAttribute('aria-label', t('trailTitle'));
  const heading = document.createElement('p');
  const sequence = document.createElement('ol');
  sequence.className = 'khadok-trail-sequence';
  sequence.setAttribute('aria-label', t('trailSequence'));
  const feedback = document.createElement('p');
  feedback.className = 'khadok-trail-feedback';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-atomic', 'true');
  const choices = document.createElement('div');
  choices.className = 'khadok-trail-choices';
  const buttons = trailSounds.map((sound, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.sound = sound;
    button.setAttribute('aria-keyshortcuts', String(index + 1));
    button.append(soundIcon(sound), `${index + 1} · ${soundName(sound)}`);
    button.onclick = () => choose(sound);
    choices.append(button);
    return button;
  });
  const next = document.createElement('button');
  next.type = 'button'; next.className = 'khadok-trail-next'; next.onclick = advance;
  const hint = document.createElement('button');
  hint.type = 'button'; hint.textContent = t('trailHint');
  hint.onclick = () => {
    assist();
    feedback.textContent = t('trailHintReply', { sound: soundName(trail.expected ?? 'tin') });
    buttons[trailSounds.indexOf(trail.expected ?? 'tin')].focus();
  };
  element.append(heading, sequence, feedback, choices, next, hint);
  function refresh(): void {
    heading.textContent = trail.practice ? t('trailPractice') : t('trailLatch', {
      count: trail.progress.round + 1, total: trail.progress.totalRounds,
    });
    sequence.replaceChildren(...trail.sequence.map((sound, i) => {
      const item = document.createElement('li');
      const done = i < trail.index;
      item.append(soundIcon(sound), `${done ? '✓ ' : ''}${soundName(sound)}`);
      if (i === trail.index && trail.phase === 'input') item.setAttribute('aria-current', 'step');
      item.dataset.done = String(done);
      item.dataset.sound = sound;
      return item;
    }));
    feedback.textContent = t(trail.phase === 'success'
      ? trail.feedback === 'practice' ? 'trailPracticeDone' : 'trailLatchDone'
      : trail.feedback === 'wrong' ? 'trailWrong'
        : trail.feedback === 'right' ? 'trailRight' : 'trailInstructions');
    choices.hidden = trail.phase !== 'input';
    hint.hidden = trail.phase !== 'input';
    next.hidden = trail.phase === 'input';
    buttons.forEach(button => { button.disabled = trail.phase !== 'input'; });
    hint.disabled = trail.phase !== 'input';
    next.disabled = trail.phase === 'input';
    next.textContent = t(trail.phase === 'ready' ? trail.practice ? 'trailStart' : 'trailResume' : 'trailNext');
    if (trail.phase === 'success') next.focus();
    else if (document.activeElement === next)
      buttons[0].focus();
  }
  refresh();
  return { element, refresh };
}
