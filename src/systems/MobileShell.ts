import type Phaser from 'phaser';
import {
  FULLSCREEN_BUTTON_GAP,
  FULLSCREEN_BUTTON_MARGIN,
  FULLSCREEN_BUTTON_SIZE,
  isStandaloneDisplay,
  isTouchFirst,
  shouldBlockPortrait,
} from '@/systems/device';
import { fullscreen } from '@/systems/FullscreenController';
import { input } from '@/systems/InputManager';

/** Dispatched on `window` whenever controls must drop their pressed visuals. */
export const RESET_TOUCH_EVENT = 'decodify:reset-touch';

/** CSS pixel footprint reserved at the top-right for the DOM fullscreen button. */
export const FULLSCREEN_RESERVED_WIDTH =
  FULLSCREEN_BUTTON_SIZE + FULLSCREEN_BUTTON_MARGIN + FULLSCREEN_BUTTON_GAP;

/** Touch-first devices keep the floating fullscreen button; PC/desktop uses F11 or Settings. */
export function showsFloatingFullscreenButton(): boolean {
  return isTouchFirst();
}

/** Width to reserve for the floating fullscreen button in the current device mode. */
export function fullscreenReservedWidth(): number {
  return showsFloatingFullscreenButton() ? FULLSCREEN_RESERVED_WIDTH : 0;
}

let game: Phaser.Game | null = null;
let listenersAttached = false;
let rotateBlocked = false;
let noticeTimer: number | undefined;
let lastFallbackNoticeAt = 0;

function byId<T extends HTMLElement>(id: string): T | null {
  return typeof document === 'undefined' ? null : (document.getElementById(id) as T | null);
}

function isAppleMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const iPadDesktopUa = navigator.platform === 'MacIntel' && (navigator.maxTouchPoints ?? 0) > 1;
  return /iPad|iPhone|iPod/.test(ua) || iPadDesktopUa;
}

export function showMobileNotice(text: string, durationMs = 6500): void {
  const notice = byId<HTMLDivElement>('mobile-notice');
  if (!notice) return;

  if (noticeTimer !== undefined) window.clearTimeout(noticeTimer);
  notice.textContent = text;
  notice.hidden = false;

  noticeTimer = window.setTimeout(() => {
    notice.hidden = true;
    notice.textContent = '';
    noticeTimer = undefined;
  }, durationMs);
}

/** Hide/show the DOM touch controls while Phaser overlays are open. */
export function setTouchControlsVisible(visible: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('touch-controls-hidden', !visible);
}

/** Clear all held input and tell DOM controls to release their visual state. */
export function resetInputState(): void {
  input.clearAll();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(RESET_TOUCH_EVENT));
  }
}

function syncFullscreenButton(): void {
  const button = byId<HTMLButtonElement>('fullscreen-toggle');
  if (!button) return;

  const active = fullscreen.active;
  const standalone = isStandaloneDisplay();
  const showButton = showsFloatingFullscreenButton();

  // PC/desktop uses F11 or the Settings toggle; touch-first devices keep the
  // floating button. Installed fullscreen web apps already have no browser chrome.
  button.hidden = !showButton || rotateBlocked || (standalone && !active);
  button.classList.toggle('is-active', active);
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', active ? 'Exit full screen' : 'Enter full screen');
  button.title = active ? 'Exit full screen' : 'Enter full screen';
  button.tabIndex = button.hidden ? -1 : 0;
}

function pauseForRotate(): void {
  if (!game?.isBooted) return;
  try {
    if (!game.isPaused) game.pause();
    game.sound?.pauseAll();
  } catch {
    // The game may be between boot and first frame; the next sync handles it.
  }
}

function resumeFromRotate(): void {
  if (!game?.isBooted || document.hidden) return;
  try {
    if (game.isPaused) game.resume();
    game.sound?.resumeAll();
  } catch {
    // Ignore audio/game systems that have not finished booting.
  }
}

/**
 * Keep the DOM rotate gate and the Phaser loop in sync. The gate markup and a
 * matching pre-boot CSS class are rendered by `index.html`, so the player sees
 * it immediately even before fonts or Phaser finish loading.
 */
function syncRotateGate(): void {
  if (typeof document === 'undefined') return;
  const blocked = shouldBlockPortrait();
  const root = document.documentElement;
  const gate = byId<HTMLDivElement>('rotate-gate');

  root.classList.toggle('rotate-blocked', blocked);
  if (gate) {
    gate.hidden = !blocked;
    gate.setAttribute('aria-hidden', String(!blocked));
  }

  if (blocked) {
    // If Phaser was auto-resumed by the tab becoming visible, pause again.
    resetInputState();
    pauseForRotate();
  } else if (rotateBlocked) {
    // Only resume once, and only after the gate was actually shown.
    resumeFromRotate();
  }

  rotateBlocked = blocked;
  syncFullscreenButton();
}

function fallbackNoticeText(): string {
  return isAppleMobile()
    ? "Full screen isn't available in this browser. Tap Share, then Add to Home Screen to play without browser bars."
    : "Full screen isn't available in this browser. Try your browser's fullscreen or install option.";
}

function requestFullscreen(manual: boolean): void {
  if (fullscreen.active) return;
  void fullscreen.enter().then((entered) => {
    if (!entered) {
      const now = Date.now();
      // Automatic requests repeat on every started level; don't spam the
      // notice. A deliberate tap on the fullscreen button always gets feedback.
      if (manual || now - lastFallbackNoticeAt > 60_000) {
        lastFallbackNoticeAt = now;
        showMobileNotice(fallbackNoticeText());
      }
    }
    syncFullscreenButton();
  });
}

/**
 * Return focus from the fullscreen button to the page. Otherwise Space (the
 * jump key) would re-activate the focused button on keyup and toggle
 * fullscreen/windowed mode during play.
 */
function releaseFullscreenButtonFocus(): void {
  const button = byId<HTMLButtonElement>('fullscreen-toggle');
  if (button && document.activeElement === button) {
    button.blur();
  }
}

function onFullscreenClick(): void {
  releaseFullscreenButtonFocus();

  if (fullscreen.active) {
    void fullscreen.exit().then(syncFullscreenButton);
    return;
  }
  requestFullscreen(true);
}

function attachListeners(): void {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;

  const syncSoon = (): void => {
    // Orientation changes on iOS can report stale dimensions for one frame.
    window.requestAnimationFrame(() => {
      syncRotateGate();
      window.setTimeout(syncRotateGate, 120);
    });
  };

  window.addEventListener('resize', syncSoon);
  window.addEventListener('orientationchange', syncSoon);
  window.addEventListener('pageshow', syncRotateGate);
  window.visualViewport?.addEventListener('resize', syncSoon);

  const orientation = screen.orientation as
    | (ScreenOrientation & { addEventListener?: (type: string, listener: () => void) => void })
    | undefined;
  orientation?.addEventListener?.('change', syncSoon);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resetInputState();
    } else {
      // Run after Phaser's own visibility handler so a still-blocked portrait
      // viewport is paused again instead of silently resuming behind the gate.
      window.setTimeout(syncRotateGate, 0);
    }
  });

  // Installed display mode can change while the page is alive (A2HS, PWA
  // window controls); keep the button visibility honest.
  const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
  standaloneQuery?.addEventListener?.('change', syncFullscreenButton);
}

/** Wire the DOM shell to the Phaser game once it exists. */
export function initMobileShell(phaserGame: Phaser.Game): void {
  game = phaserGame;
  attachListeners();

  const button = byId<HTMLButtonElement>('fullscreen-toggle');
  if (button) {
    button.addEventListener('click', onFullscreenClick);
  }

  fullscreen.subscribe(syncFullscreenButton);

  // Pause immediately if the game becomes ready while the phone is portrait.
  phaserGame.events.once('ready', () => {
    rotateBlocked = false;
    syncRotateGate();
  });

  syncRotateGate();
}

/**
 * Called by every route that starts or restarts gameplay. Returns false while
 * the phone is portrait; otherwise requests fullscreen (synchronously inside
 * the click gesture) and landscape lock where the browser supports it.
 */
export function preparePlayPresentation(): boolean {
  if (shouldBlockPortrait()) {
    syncRotateGate();
    return false;
  }

  releaseFullscreenButtonFocus();

  if (isStandaloneDisplay()) {
    void fullscreen.lockLandscape();
  } else if (isTouchFirst()) {
    // `enter()` invokes requestFullscreen before its first await, so this still
    // counts as part of the user's click gesture. Failure never blocks play.
    requestFullscreen(false);
  }

  return true;
}
