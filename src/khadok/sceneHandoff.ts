import { marketCoverBackground } from './artAssets';
import type Phaser from 'phaser';
import { t } from './localization';
/** Survives source shutdown and target preload. Never leave an empty canvas as feedback. */
export function sceneHandoff(source: Phaser.Scene, targetKey: string, label: string) {
  document.querySelector('.khadok-handoff')?.remove();
  const cover = document.createElement('section');
  cover.className = 'khadok-handoff';
  cover.setAttribute('role', 'status');
  cover.setAttribute('aria-live', 'polite');
  cover.style.backgroundImage = 'linear-gradient(#10251b88,#10251be8),' + marketCoverBackground;
  let snapshot = '';
  try {
    if (source.game.renderer.type === 1)
      snapshot = source.game.canvas.toDataURL('image/jpeg', 0.72);
  } catch {
    /* Solid fallback remains visible. */
  }
  if (snapshot)
    cover.style.backgroundImage = 'linear-gradient(#10251b88,#10251be8),url("' + snapshot + '")';
  const card = document.createElement('div'),
    heading = document.createElement('h2'),
    text = document.createElement('p'),
    bar = document.createElement('progress');
  heading.textContent = label;
  text.textContent = t('handoffLoading');
  bar.max = 1;
  bar.setAttribute('aria-label', t('handoffLoading'));
  card.append(heading, text, bar);
  cover.append(card);
  document.body.append(cover);
  const target = source.scene.manager.getScene(targetKey);
  const progress = (value: number) => {
    bar.value = value;
  };
  const remove = () => {
    clearTimeout(timeout);
    target.load.off('progress', progress);
    cover.remove();
  };
  const ready = () => requestAnimationFrame(() => requestAnimationFrame(remove));
  target.load.on('progress', progress);
  target.events.once('create', ready);
  const timeout = setTimeout(() => {
    text.textContent = t('handoffSlow');
    const retry = document.createElement('button');
    retry.textContent = t('retry');
    retry.onclick = () => reloadChapter(targetKey);
    card.append(retry);
    // Keep the cover and a usable retry if preload fails to finish.
  }, 20000);
  return () => {
    target.events.off('create', ready);
    remove();
  };
}

/** A fresh module graph is required after a failed/stale deployed scene chunk. */
export function reloadChapter(target: string) {
  const route: Record<string, string> = {
    KhadokLobby: 'lobby',
    KhadokStairs: 'stairs',
    KhadokLift: 'lift',
    KhadokKitchen: 'kitchen',
    KhadokPartTwo: 'part-two',
  };
  const url = new URL(location.href);
  if (route[target]) url.searchParams.set('khadok-retry', route[target]);
  location.replace(url);
}
