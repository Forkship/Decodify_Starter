import type Phaser from 'phaser';
import { settings } from '@/systems/Settings';
import { SCENES } from '@/config/game';
import { KHADOK_SCENE, LOBBY_SCENE } from './campaign';
import { readLobbyCheckpoint, lobbyStorage } from './lobbyState';
import { language, setLanguage, t } from './localization';
import { cycleDifficulty, getDifficulty } from './difficulty';
import { khadokProgress } from './progress';
import { readStreetCheckpoint, writeStreetCheckpoint, type StreetCheckpoint } from './streetState';
import { marketCoverBackground } from './artAssets';
import './khadok.css';
import './definitive.css';
import { settingsView } from './settingsView';
import { StreetAudio } from './StreetAudio';
import { chapterTwoPreview } from './developmentPreview';
import { saveTransferView } from './saveTransferView';
import { forgetStreetCheckpoint } from './streetState';

export function mountKhadokEntry(title: Phaser.Scene): void {
  const host = document.getElementById('game');
  if (!host) return;
  const menu = document.createElement('main');
  menu.className = 'khadok-menu';
  menu.setAttribute('aria-label', t('title'));
  menu.lang = language;
  menu.style.setProperty('--khadok-cover', marketCoverBackground);
  let opening = false;
  const loading = document.createElement('section');
  loading.className = 'khadok-loading';
  loading.lang = language;
  loading.style.setProperty('--khadok-cover', marketCoverBackground);
  const loadingTitle = document.createElement('h1');
  const loadingChapter = document.createElement('p');
  const loadingMessage = document.createElement('p');
  loadingMessage.setAttribute('role', 'status');
  const progress = document.createElement('progress');
  progress.max = 1;
  loading.append(loadingTitle, loadingChapter, loadingMessage, progress);

  async function launch(checkpoint?: StreetCheckpoint, chapter: 1 | 2 = 1): Promise<void> {
    khadokProgress.refresh();
    if (opening || (chapter === 2 && !khadokProgress.echoMeow)) return;
    opening = true;
    loading.lang = language;
    loadingTitle.textContent = t('title');
    loadingChapter.textContent = t(chapter === 2 ? 'chapterTwo' : 'chapter');
    loadingMessage.textContent = t('loading');
    progress.setAttribute('aria-label', t('loading'));
    progress.removeAttribute('value');
    const content = menu.querySelector<HTMLElement>('.khadok-menu-content');
    if (content) content.inert = true;
    menu.append(loading);
    try {
      const [Scene] = await Promise.all([
        chapter === 2
          ? import('./LobbyScene').then((module) => module.LobbyScene)
          : import('./KhadokScene').then((module) => module.KhadokScene),
        language === 'bn'
          ? document.fonts.load('600 16px "Noto Sans Bengali"', 'মিমো')
          : Promise.resolve(),
      ]);
      if (!title.scene.isActive()) return;
      const manager = title.scene.manager;
      const key = chapter === 2 ? LOBBY_SCENE : KHADOK_SCENE;
      if (!manager.keys[key]) manager.add(key, Scene);
      if (chapter === 1 && !checkpoint) writeStreetCheckpoint(null);
      menu.parentElement?.append(loading);
      manager.getScene(key).events.once('shutdown', () => loading.remove());
      title.scene.start(key, { checkpoint, loading: { element: loading, progress } });
    } catch (error) {
      console.error(error);
      opening = false;
      loading.remove();
      setStatus(t('loadError'));
      if (content) content.inert = false;
      status.append(
        ' ',
        button(t('retry'), () => {
          const retry = new URL(location.href);
          retry.searchParams.set(
            'khadok-retry',
            chapter === 2 ? 'lobby' : checkpoint ? 'resume' : 'new',
          );
          location.replace(retry);
        }),
      );
    }
  }

  function button(label: string, action: () => void): HTMLButtonElement {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = label;
    item.addEventListener('click', action);
    return item;
  }

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.hidden = true;
  function setStatus(message: string): void {
    status.textContent = message;
    status.hidden = false;
  }

  function show(section: 'home' | 'chapters' | 'settings' | 'credits', focus = true): void {
    khadokProgress.refresh();
    menu.dataset.section = section;
    const content = document.createElement('div');
    content.className = 'khadok-menu-content';
    const heading = document.createElement('h1');
    const subtitle = document.createElement('p');
    const actions = document.createElement('nav');
    actions.setAttribute('aria-label', t('menu'));
    if (section === 'home') {
      heading.textContent = t('title');
      subtitle.textContent = t('chapter');
      const checkpoint = readStreetCheckpoint();
      const resume = button(t('resumeGame'), () => {
        if (
          khadokProgress.pendingPortal ||
          (khadokProgress.echoMeow && readLobbyCheckpoint(lobbyStorage()))
        )
          void launch(undefined, 2);
        else if (checkpoint) void launch(checkpoint);
        else if (khadokProgress.echoMeow) void launch(undefined, 2);
        else show('chapters');
      });
      resume.disabled = !checkpoint && !khadokProgress.echoMeow;
      const newGame = button(t('newGame'), () => {
        if (checkpoint) {
          show('chapters');
          setStatus(t('startOverPrompt'));
        } else void launch();
      });
      actions.append(
        newGame,
        resume,
        button(t('chapters'), () => show('chapters')),
        button(t('settings'), () => show('settings')),
        button(t('credits'), () => show('credits')),
      );
    } else {
      heading.textContent = {
        chapters: t('chapters'),
        settings: t('settings'),
        credits: t('credits'),
      }[section];
      if (section === 'chapters') {
        subtitle.textContent = t(
          khadokProgress.echoMeow ? 'chapterTwoReady' : 'chapterTwoLockedHelp',
        );
        const checkpoint = readStreetCheckpoint();
        if (checkpoint)
          actions.append(button(t('resumeCheckpoint'), () => void launch(checkpoint)));
        actions.append(button(checkpoint ? t('startOver') : t('playChapter'), () => void launch()));
        const lobby = button(
          t(khadokProgress.echoMeow ? 'playChapterTwo' : 'lockedChapterTwo'),
          () => void launch(undefined, 2),
        );
        lobby.disabled = !khadokProgress.echoMeow;
        actions.append(lobby);
      }
      if (section === 'settings') {
        const view = settingsView(new StreetAudio(), () => {
          menu.lang = language;
          menu.setAttribute('aria-label', t('title'));
          show('settings');
        });
        view.append(
          saveTransferView(() => {
            forgetStreetCheckpoint();
            khadokProgress.refresh();
          }),
        );
        content.append(view);
      }
      if (section === 'credits') {
        subtitle.textContent = t('creditIntro');
        const credits = document.createElement('section');
        credits.className = 'khadok-credits';
        credits.lang = 'en';
        for (const [label, names] of [
          ['A Work from Team', ['WeCantCode']],
          ['Developed by', ['Md. Iftee Raiyan']],
          ['Alongside', ['Mohd. Omor Faruk', 'Ahnaf Choudhury', 'Apurbo Kumar Shill']],
        ] as const) {
          const block = document.createElement('div');
          block.className = 'khadok-credit-group';
          const role = document.createElement('p');
          role.className = 'khadok-credit-label';
          role.textContent = label;
          block.append(role);
          for (const name of names) {
            const person = document.createElement('h2');
            person.textContent = name;
            block.append(person);
          }
          credits.append(block);
        }
        const affiliation = document.createElement('p');
        affiliation.className = 'khadok-credit-affiliation';
        for (const line of [
          'Department of Computer Science and Engineering',
          'East West University',
          'Bangladesh',
        ]) {
          const span = document.createElement('span');
          span.textContent = line;
          affiliation.append(span);
        }
        credits.append(affiliation);
        const legal = document.createElement('details');
        const label = document.createElement('summary');
        label.textContent = t('acknowledgments');
        const notice = document.createElement('p');
        notice.textContent = t('thirdPartyNotice');
        const link = document.createElement('a');
        link.href = 'THIRD_PARTY_NOTICES.txt';
        link.textContent = t('licenseNotices');
        link.target = '_blank';
        link.rel = 'noopener';
        legal.append(label, notice, link);
        credits.append(legal);
        content.append(credits);
      }
      actions.append(button(t('back'), () => show('home')));
    }
    status.hidden = true;
    content.prepend(heading, subtitle);
    content.append(actions, status);
    menu.replaceChildren(content);
    if (focus)
      actions
        .querySelector<HTMLButtonElement>('button:not([disabled])')
        ?.focus({ preventScroll: true });
  }

  menu.addEventListener('keydown', (event) => {
    event.stopPropagation();
  });
  host.append(menu);
  show('home');
  if (chapterTwoPreview) requestAnimationFrame(() => void launch(undefined, 2));
  const retry = new URL(location.href);
  const pending = retry.searchParams.get('khadok-retry');
  if (pending === 'new' || pending === 'resume' || pending === 'lobby') {
    retry.searchParams.delete('khadok-retry');
    history.replaceState(history.state, '', retry);
    requestAnimationFrame(
      () =>
        void launch(
          pending === 'resume' ? (readStreetCheckpoint() ?? undefined) : undefined,
          pending === 'lobby' ? 2 : 1,
        ),
    );
  }
  title.events.once('shutdown', () => menu.remove());
}
