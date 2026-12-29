import { settings } from '@/systems/Settings';
import { input } from '@/systems/InputManager';
import { language, t } from './localization';
import { castPortraits, saifulExpressions } from './castAssets';
import type { MarketSpeaker } from './marketDialogue';
import { marketCoverBackground, marketElevation } from './artAssets';
import { chapterPreferences } from './preferences';
import type { RhythmPhase } from './RhythmLesson';

type TouchIntent = 'left' | 'right' | 'jump';

interface Action {
  label: string;
  run: () => void;
}

function button(action: Action): HTMLButtonElement {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = action.label;
  control.addEventListener('click', action.run);
  return control;
}

export class StreetOverlay {
  readonly root = document.createElement('main');
  private readonly hud = document.createElement('header');
  private readonly touch = document.createElement('nav');
  private readonly panel = document.createElement('section');
  private readonly tutorial = document.createElement('p');
  private readonly talkPrompt: HTMLButtonElement;
  private talkTarget: string | undefined;
  private readonly streetFeedback = document.createElement('div');
  private readonly caption = document.createElement('p');
  private readonly objective = document.createElement('p');
  private readonly fish = document.createElement('span');
  private readonly lives = document.createElement('p');
  private readonly beatFeedback = document.createElement('p');
  private readonly echoButton: HTMLButtonElement;
  private abilityButton?: HTMLButtonElement;
  private abilityProgress?: HTMLProgressElement;
  private readonly beat = document.createElement('p');
  private readonly beatButton = button({ label: t('tap'), run: () => {} });
  private readonly held = new Map<number, TouchIntent[]>();
  private captionTime = 0;
  private priorityTime = 0;
  private ambientTarget?: string;
  private exitAction?: () => void;
  private readonly beatPips = document.createElement('span');

  constructor(
    actions: { interact: Action; hint: Action; pause: Action; echo: Action },
    chapterTitle = t('chapter'),
    minimal = false,
  ) {
    this.root.className = 'khadok-interface';
    this.root.classList.toggle('khadok-minimal', minimal);
    this.root.lang = language;
    this.root.style.setProperty('--khadok-cover', marketCoverBackground);
    this.root.style.setProperty('--khadok-opening-mimo', 'url(' + castPortraits.mimo + ')');
    for (const url of [castPortraits.mimo, castPortraits.saiful, castPortraits.localCat]) {
      const portrait = new Image();
      portrait.src = url;
    }
    this.root.style.setProperty('--khadok-street', 'url(' + marketElevation + ')');
    this.root.setAttribute('aria-label', chapterTitle);
    this.root.addEventListener('keydown', (event) => {
      if (
        event.code !== 'Escape' && event.code !== 'KeyP' &&
        (event.target as HTMLElement).matches('button, input') &&
        (event.code === 'Space' ||
          event.code === 'Enter' ||
          (event.target as HTMLElement).matches('input'))
      ) {
        event.stopPropagation();
      }
    });
    const card = document.createElement('div');
    const title = document.createElement('h1');
    title.textContent = chapterTitle;
    this.hud.className = 'khadok-hud';
    this.objective.setAttribute('role', 'status');
    this.caption.className = 'khadok-caption';
    this.caption.setAttribute('role', 'status');
    this.caption.hidden = true;
    this.fish.className = 'khadok-fish';
    this.tutorial.className = 'khadok-tutorial';
    this.tutorial.hidden = true;
    const keyboard = document.createElement('span');
    keyboard.className = 'khadok-keyboard-help';
    keyboard.textContent = [t('tutorialMove'), t('tutorialJump'), t('tutorialTalk')].join(' ');
    const touch = document.createElement('span');
    touch.className = 'khadok-touch-help';
    touch.textContent = [t('tutorialTouch'), t('tutorialTap')].join(' ');
    this.tutorial.append(keyboard, touch);
    this.lives.className = 'khadok-lives';
    this.lives.hidden = true;
    this.lives.setAttribute('role', 'status');
    card.append(title, this.objective, this.fish, this.lives, this.tutorial);
    const buttons = document.createElement('div');
    buttons.className = 'khadok-hud-actions';
    if (!minimal) buttons.append(button(actions.interact), button(actions.hint));
    const pause = button(actions.pause);
    pause.dataset.message = 'pause';
    buttons.append(pause);
    this.echoButton = button(actions.echo);
    this.echoButton.hidden = true;
    buttons.append(this.echoButton);
    this.hud.append(card, buttons);

    this.touch.className = 'khadok-touch';
    this.touch.setAttribute('aria-label', t('movement'));
    this.touch.append(
      this.touchButton('←', t('left'), 'left'),
      this.touchButton('→', t('right'), 'right'),
      this.touchButton('↖', t('jumpLeft'), 'left', 'jump'),
      this.touchButton('↑', t('jump'), 'jump'),
      this.touchButton('↗', t('jumpRight'), 'right', 'jump'),
    );

    this.panel.className = 'khadok-panel';
    this.panel.setAttribute('role', 'dialog');
    this.panel.setAttribute('aria-modal', 'true');
    this.panel.hidden = true;
    this.beat.className = 'khadok-beat';
    this.beat.setAttribute('role', 'status');
    this.beat.setAttribute('aria-atomic', 'true');
    this.talkPrompt = button(actions.interact);
    this.talkPrompt.className = 'khadok-talk-prompt';
    this.talkPrompt.hidden = true;
    this.streetFeedback.className = 'khadok-street-feedback';
    this.streetFeedback.append(this.talkPrompt, this.caption);
    this.root.append(this.hud, this.touch, this.streetFeedback, this.panel);
    document.getElementById('game')?.append(this.root);
  }

  private touchButton(glyph: string, label: string, ...intents: TouchIntent[]): HTMLButtonElement {
    const control = button({ label: glyph, run: () => {} });
    control.setAttribute('aria-label', label);
    control.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (this.held.has(event.pointerId)) return;
      control.setPointerCapture(event.pointerId);
      this.held.set(event.pointerId, intents);
      for (const intent of intents) input.setTouch(intent, true);
    });
    const release = (event: PointerEvent) => {
      if (!this.held.delete(event.pointerId)) return;
      for (const intent of intents) {
        if (![...this.held.values()].some((held) => held.includes(intent)))
          input.setTouch(intent, false);
      }
    };
    control.addEventListener('pointerup', release);
    control.addEventListener('pointercancel', release);
    control.addEventListener('lostpointercapture', release);
    return control;
  }

  clearMovement(): void {
    for (const intents of this.held.values())
      for (const intent of intents) input.setTouch(intent, false);
    this.held.clear();
    input.clearTransient();
  }

  setTutorialVisible(visible: boolean): void {
    this.tutorial.hidden = !visible;
  }

  setTalkTarget(target: 'saiful' | 'cat' | undefined): void {
    this.setInteractionPrompt(
      target ? t(target === 'saiful' ? 'talkSaiful' : 'talkCat') : undefined,
    );
  }

  setInteractionPrompt(target: string | undefined): void {
    if (target === this.talkTarget) return;
    this.talkTarget = target;
    this.talkPrompt.hidden = target === undefined;
    if (!target) return;
    const key = document.createElement('kbd');
    key.textContent = t('talkKey');
    this.talkPrompt.replaceChildren(key, ' ' + target);
  }

  setEchoAvailable(available: boolean): void {
    this.echoButton.hidden = !available;
  }

  addPounce(run: () => void): void {
    this.abilityButton = button({ label: t('pounceAction'), run });
    this.abilityButton.hidden = true;
    this.abilityProgress = document.createElement('progress');
    this.abilityProgress.max = 950;
    this.abilityProgress.setAttribute('aria-label', t('pounceRecovery'));
    this.abilityProgress.hidden = true;
    this.hud.querySelector('.khadok-hud-actions')?.append(this.abilityButton, this.abilityProgress);
  }

  updatePounce(available: boolean, cooldown: number): void {
    if (!this.abilityButton || !this.abilityProgress) return;
    this.abilityButton.hidden = this.abilityProgress.hidden = !available;
    this.abilityButton.disabled = cooldown > 0;
    const text = t(cooldown > 0 ? 'pounceWait' : 'pounceAction');
    if (this.abilityButton.textContent !== text) this.abilityButton.textContent = text;
    this.abilityProgress.value = 950 - cooldown;
  }

  updateRhythmFeedback(text: string): void {
    this.beatFeedback.textContent = text;
  }

  updateObjective(text: string): void {
    this.objective.textContent = text;
  }

  updateFish(count: number, total: number): void {
    this.fish.textContent = t('fish', { count, total });
  }

  updateCollectibles(label: string): void {
    this.fish.textContent = label;
  }

  updateLives(remaining: number, total = 3): void {
    this.lives.hidden = false;
    this.lives.setAttribute('aria-label', t('livesRemaining', { count: remaining, total }));
    const icons = Array.from({ length: total }, (_, index) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      svg.dataset.filled = String(index < remaining);
      const path = document.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('d', 'M12 21 3.5 12.5C-3 5.5 6-2 12 5c6-7 15 0.5 8.5 7.5Z');
      svg.append(path); return svg;
    });
    const label = document.createElement('span');
    label.textContent = t('livesRemaining', { count: remaining, total });
    this.lives.replaceChildren(...icons, label);
  }

  say(text: string, portrait?: string): void {
    this.priorityTime = 1600;
    this.ambientTarget = undefined;
    this.captionTime = 6500;
    this.caption.hidden = false;
    this.caption.replaceChildren(portrait ? this.portrait(portrait) : '', text);
  }

  sayAmbient(text: string, target: string, portrait?: string): void {
    if (this.root.classList.contains('khadok-minimal') && !chapterPreferences().captions) return;
    this.say(text, portrait);
    this.ambientTarget = target;
  }

  get canShowAmbient(): boolean {
    return this.caption.hidden || this.priorityTime <= 0;
  }

  setAmbientTarget(target?: string): void {
    if (this.ambientTarget && this.ambientTarget !== target) {
      this.caption.hidden = true;
      this.ambientTarget = undefined;
    }
  }

  tick(delta: number): void {
    if (
      this.ambientTarget &&
      this.root.classList.contains('khadok-minimal') &&
      !chapterPreferences().captions
    )
      this.caption.hidden = true;
    this.priorityTime -= Math.min(delta, 100);
    if (this.captionTime <= 0) return;
    this.captionTime -= Math.min(delta, 100);
    if (this.captionTime <= 0) this.caption.hidden = true;
  }

  setExitAction(action?: () => void): void {
    this.exitAction = action;
  }
  refreshLanguage(chapterTitle = t('chapter')): void {
    this.root.lang = language;
    this.root.setAttribute('aria-label', chapterTitle);
    const pause = this.hud.querySelector<HTMLButtonElement>('[data-message="pause"]');
    if (pause) pause.textContent = t('pause');
    this.echoButton.textContent = t('echo');
    this.touch.setAttribute('aria-label', t('movement'));
    const labels = ['left', 'right', 'jumpLeft', 'jump', 'jumpRight'] as const;
    this.touch
      .querySelectorAll('button')
      .forEach((button, index) => button.setAttribute('aria-label', t(labels[index])));
    this.abilityProgress?.setAttribute('aria-label', t('pounceRecovery'));
    this.talkTarget = undefined;
  }
  setPanelPortrait(url: string): void {
    const image = this.panel.querySelector<HTMLImageElement>('.khadok-card > .khadok-portrait');
    if (image) image.src = url;
  }

  private portrait(url: string): HTMLImageElement {
    const image = document.createElement('img');
    image.alt = '';
    image.src = url;
    image.className = 'khadok-portrait';
    return image;
  }

  private encounterPortraits(speaker: MarketSpeaker, expression = 0): HTMLElement {
    const cast = document.createElement('div');
    cast.className = 'khadok-encounter-cast';
    for (const character of ['saiful', 'mimo'] as const) {
      const figure = document.createElement('figure');
      figure.dataset.active = String(character === speaker);
      const visual = document.createElement('div');
      visual.className = 'khadok-encounter-portrait';
      visual.dataset.character = character;
      visual.setAttribute('aria-hidden', 'true');
      visual.style.backgroundImage =
        'url(' +
        (character === 'saiful' ? saifulExpressions[expression] : castPortraits[character]) +
        ')';
      const name = document.createElement('figcaption');
      name.textContent = t(character === 'saiful' ? 'saiful' : 'speakerMimo');
      figure.append(visual, name);
      cast.append(figure);
    }
    return cast;
  }

  showPanel(
    title: string,
    lines: string[],
    actions: Action[],
    options?: {
      beat?: () => void;
      volume?: HTMLElement;
      content?: HTMLElement;
      shot?: number;
      reward?: boolean;
      portrait?: string;
      speaker?: MarketSpeaker;
      expression?: number;
      feastPortrait?: boolean;
    },
  ): void {
    this.clearMovement();
    this.hud.inert = this.touch.inert = this.talkPrompt.inert = true;
    this.caption.hidden = true;
    const card = document.createElement('div');
    card.className = 'khadok-card';
    this.panel.dataset.motion = String(!settings.reducedFx);
    this.panel.toggleAttribute('data-feast-portrait', options?.feastPortrait === true);
    const heading = document.createElement('h2');
    heading.id = 'khadok-panel-title';
    heading.textContent = title;
    this.panel.setAttribute('aria-labelledby', heading.id);
    card.append(heading);
    if (options?.speaker) card.append(this.encounterPortraits(options.speaker, options.expression));
    if (options?.speaker) {
      const subtitle = document.createElement('div');
      subtitle.className = 'khadok-encounter-copy';
      card.append(subtitle);
    }
    if (options?.portrait) card.append(this.portrait(options.portrait));
    for (const line of lines) {
      const paragraph = document.createElement('p');
      paragraph.textContent = line;
      (card.querySelector('.khadok-encounter-copy') ?? card).append(paragraph);
    }
    if (options?.beat) {
      this.beatButton.onclick = options.beat;
      this.beatFeedback.textContent = '';
      this.beatFeedback.setAttribute('role', 'status');
      this.beatPips.className = 'khadok-beat-pips';
      this.beatPips.setAttribute('aria-hidden', 'true');
      card.append(this.beatFeedback, this.beatPips, this.beat, this.beatButton);
    }
    if (options?.volume) card.append(options.volume);
    if (options?.content) card.append(options.content);
    const choices = document.createElement('div');
    choices.className = 'khadok-actions';
    choices.append(...actions.map(button));
    if (this.exitAction)
      choices.append(button({ label: t('exitChallenge'), run: this.exitAction }));
    (card.querySelector('.khadok-encounter-copy') ?? card).append(choices);
    delete this.panel.dataset.shot;
    delete this.panel.dataset.reward;
    delete this.panel.dataset.encounter;
    if (options?.speaker) this.panel.dataset.encounter = options.speaker;
    if (options?.shot !== undefined) this.panel.dataset.shot = String(options.shot);
    if (options?.reward) this.panel.dataset.reward = 'true';
    this.panel.toggleAttribute('data-rhythm', Boolean(options?.beat));
    this.panel.replaceChildren(card);
    this.panel.hidden = false;
    card.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
    // Keep modal keyboard focus in the active card, including reverse Tab.
    this.panel.onkeydown = (event) => {
      if (event.key !== 'Tab') return;
      const controls = [...card.querySelectorAll<HTMLElement>('button:not(:disabled), input')];
      const first = controls[0],
        last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
  }

  updateBeat(
    hits: number,
    total: number,
    open: boolean,
    untimed: boolean,
    round: number,
    totalRounds: number,
  ): void {
    const beats = t('beat', {
      count: hits,
      total,
      cue: t(untimed ? 'ready' : open ? 'now' : 'wait'),
    });
    const message = t('round', { count: round, total: totalRounds, beats });
    if (this.beat.textContent !== message) this.beat.textContent = message;
    this.beat.dataset.ready = String(open || untimed);
    const signature = `${hits}/${total}/${open || untimed}`;
    if (this.beatPips.dataset.state !== signature) {
      this.beatPips.dataset.state = signature;
      this.beatPips.replaceChildren(
        ...Array.from({ length: total }, (_, i) => {
          const pip = document.createElement('i');
          pip.dataset.hit = String(i < hits);
          pip.dataset.current = String(i === hits && (open || untimed));
          return pip;
        }),
      );
    }
  }

  updateLesson(
    phase: RhythmPhase,
    practice: boolean,
    hits: number,
    total: number,
    open: boolean,
    untimed: boolean,
    round: number,
    totalRounds: number,
    demoBeat: number,
  ): void {
    const accepting = phase === 'input';
    this.updateBeat(hits, total, open, accepting && untimed, round, totalRounds);
    const heading = practice
      ? t('rhythmPractice')
      : t('rhythmMain', { count: round, total: totalRounds });
    const instruction = t(
      phase === 'demonstration'
        ? 'rhythmWatch'
        : phase === 'preparation'
          ? 'rhythmPrepare'
          : phase === 'retry'
            ? 'rhythmRetry'
            : phase === 'success'
              ? 'rhythmSuccess'
              : phase === 'input'
                ? untimed
                  ? 'rhythmUntimedInput'
                  : 'rhythmInput'
                : 'rhythmWatch',
    );
    this.beat.textContent =
      heading +
      ' · ' +
      instruction +
      (accepting
        ? ' · ' +
          t(untimed ? 'ready' : open ? 'now' : 'wait') +
          ' · ' +
          t('rhythmRemaining', { count: total - hits })
        : '');
    this.beat.dataset.phase = phase;
    this.beat.dataset.ready = String(accepting && (open || untimed));
    this.beatButton.disabled = phase !== 'ready' && !accepting;
    this.beatButton.textContent = t(phase === 'ready' ? 'rhythmStartDemo' : 'tap');
    if (phase === 'demonstration')
      [...this.beatPips.children].forEach((p, i) => {
        (p as HTMLElement).dataset.current = String(i === demoBeat && open);
      });
  }

  hidePanel(canvas: HTMLCanvasElement): void {
    this.exitAction = undefined;
    this.panel.hidden = true;
    this.hud.inert = this.touch.inert = this.talkPrompt.inert = false;
    canvas.tabIndex = -1;
    canvas.focus({ preventScroll: true });
  }

  destroy(): void {
    this.clearMovement();
    this.root.remove();
  }
}
