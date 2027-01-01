/**
 * Single owner of "where is the game rectangle on this screen".
 *
 * Chapters 1-5 author a fixed 960x540 (16:9) world. Before this module the
 * canvas was FIT-centred by Phaser while the DOM HUD, captions and touch
 * controls were laid out against the full viewport with magic-number offsets,
 * so on a portrait phone the game was a thin strip in the middle quarter of
 * the screen and every DOM layer floated somewhere unrelated to it.
 *
 * The stage service computes the largest 16:9 rect inside the *visible*
 * viewport (visualViewport, so mobile browser chrome is accounted for),
 * publishes it as CSS custom properties (--stage-x/y/w/h, --app-width/height)
 * plus data-orientation / data-input on <html>, and stage.css anchors the
 * canvas, HUD, caption and control deck to those variables. In portrait the
 * stage sits upper-middle and the letterbox below it becomes the control
 * deck; in landscape the stage fills the height and HUD corners are stage
 * corners.
 */

export interface StageRect {
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'portrait' | 'landscape';
}

/** Pure stage math, unit-tested in tests/unit/stage.test.ts. */
export function computeStageRect(appWidth: number, appHeight: number): StageRect {
  const w = Math.max(1, Math.floor(appWidth));
  const h = Math.max(1, Math.floor(appHeight));
  if (h > w) {
    // Portrait: full-width 16:9 strip, upper-middle. The space above holds
    // the HUD bar; the space below is the control deck (caption, skills,
    // touch clusters), so the strip must not be vertically centred.
    const stageH = Math.round((w * 9) / 16);
    return {
      x: 0,
      y: Math.round((h - stageH) * 0.3),
      w,
      h: stageH,
      orientation: 'portrait',
    };
  }
  const scale = Math.min(w / 16, h / 9);
  const stageW = Math.round(16 * scale);
  const stageH = Math.round(9 * scale);
  return {
    x: Math.round((w - stageW) / 2),
    y: Math.round((h - stageH) / 2),
    w: stageW,
    h: stageH,
    orientation: 'landscape',
  };
}

export type InputMode = 'coarse' | 'fine';

/** Coarse when any attached pointer is coarse (phone, tablet, touch laptop). */
export function inputMode(anyCoarse: boolean): InputMode {
  return anyCoarse ? 'coarse' : 'fine';
}

let installed = false;
let current: StageRect = computeStageRect(960, 540);

export function stageRect(): StageRect {
  return current;
}

function visibleSize(): { w: number; h: number } {
  const vv = window.visualViewport;
  // visualViewport tracks the actually-visible area as mobile browser chrome
  // shows/hides; innerWidth/innerHeight track the layout viewport and can
  // leave bottom controls under the URL/gesture bar.
  return {
    w: Math.round(vv?.width ?? window.innerWidth),
    h: Math.round(vv?.height ?? window.innerHeight),
  };
}

/**
 * Install once (from the menu entry). Safe to call repeatedly; later calls
 * just refresh the published rect.
 */
export function installStageService(): void {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  const coarse = window.matchMedia('(any-pointer: coarse)');
  const primaryCoarse = window.matchMedia('(pointer: coarse)');
  let frame = 0;
  const update = () => {
    frame = 0;
    const { w, h } = visibleSize();
    current = computeStageRect(w, h);
    const style = root.style;
    style.setProperty('--app-width', `${w}px`);
    style.setProperty('--app-height', `${h}px`);
    style.setProperty('--stage-x', `${current.x}px`);
    style.setProperty('--stage-y', `${current.y}px`);
    style.setProperty('--stage-w', `${current.w}px`);
    style.setProperty('--stage-h', `${current.h}px`);
    style.setProperty('--deck-top', `${current.y + current.h}px`);
    if (root.dataset.orientation !== current.orientation)
      root.dataset.orientation = current.orientation;
    const mode = inputMode(coarse.matches);
    if (root.dataset.input !== mode) root.dataset.input = mode;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  update();
  if (installed) return;
  installed = true;
  window.addEventListener('resize', schedule);
  window.addEventListener('orientationchange', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  window.visualViewport?.addEventListener('scroll', schedule);
  // Input mode can change mid-session (foldable, keyboard attached/detached);
  // re-evaluate instead of sampling once at construction.
  coarse.addEventListener?.('change', schedule);
  primaryCoarse.addEventListener?.('change', schedule);
  document.addEventListener('fullscreenchange', schedule);
}

/**
 * Landscape-first display request, called from a Play tap (user gesture).
 * Android/desktop: fullscreen + landscape lock where supported. iOS Safari
 * on iPhone has neither element fullscreen nor orientation lock, so this
 * resolves false there and the rotate gate takes over. Desktop (fine
 * pointer) is never hijacked into fullscreen.
 */
export async function requestPlayDisplay(): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  if (document.documentElement.dataset.input !== 'coarse') return false;
  const el = document.documentElement as HTMLElement & {
    requestFullscreen?: () => Promise<void>;
  };
  if (typeof el.requestFullscreen !== 'function') return false;
  try {
    if (!document.fullscreenElement) await el.requestFullscreen();
  } catch {
    return false;
  }
  try {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (o: string) => Promise<void>;
    };
    await orientation.lock?.('landscape');
  } catch {
    // Lock is best-effort (unsupported on desktop Safari, needs fullscreen
    // on Android). Fullscreen alone still removes the browser chrome.
  }
  return true;
}

/** True when a portrait phone cannot be rotated for the player by the OS. */
export function needsRotateGate(): boolean {
  if (typeof window === 'undefined') return false;
  const root = document.documentElement;
  if (root.dataset.input !== 'coarse') return false;
  if (root.dataset.orientation !== 'portrait') return false;
  if (document.fullscreenElement) return false;
  const el = document.documentElement as HTMLElement & {
    requestFullscreen?: () => Promise<void>;
  };
  // Where fullscreen+lock exist, requestPlayDisplay handles rotation; the
  // gate is for platforms (iPhone Safari) where the player must rotate by hand.
  return typeof el.requestFullscreen !== 'function';
}

const GATE_KEY = 'khadok.rotateGate.dismissed.v1';

export function rotateGateDismissed(): boolean {
  try {
    return sessionStorage.getItem(GATE_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Designed rotate gate (Bangla + English) with a portrait escape. Shown at
 * most once per session; auto-dismisses if the player rotates to landscape.
 * Calls onContinue exactly once.
 */
export function showRotateGate(
  labels: { title: string; body: string; portrait: string },
  onContinue: () => void,
): void {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    try {
      sessionStorage.setItem(GATE_KEY, '1');
    } catch {
      // Session-only dismissal is fine.
    }
    window.removeEventListener('resize', onResize);
    gate.remove();
    onContinue();
  };
  const onResize = () => {
    if (window.innerWidth > window.innerHeight) finish();
  };
  const gate = document.createElement('div');
  gate.className = 'khadok-rotate-gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-label', labels.title);
  const phone = document.createElement('div');
  phone.className = 'khadok-rotate-phone';
  phone.setAttribute('aria-hidden', 'true');
  const title = document.createElement('h2');
  title.textContent = labels.title;
  const body = document.createElement('p');
  body.textContent = labels.body;
  const escape = document.createElement('button');
  escape.type = 'button';
  escape.textContent = labels.portrait;
  escape.addEventListener('click', finish);
  gate.append(phone, title, body, escape);
  document.body.append(gate);
  window.addEventListener('resize', onResize);
  escape.focus({ preventScroll: true });
}

/**
 * Android/browser Back should pause the game, not exit it. Push a guard
 * history entry when play starts; the first Back pops it and pauses (and
 * re-arms the guard), a second Back while paused is left alone so the
 * player can actually leave. Returns a cleanup function.
 */
export function installBackGuard(isPaused: () => boolean, pause: () => void): () => void {
  try {
    history.pushState({ khadokPlayGuard: true }, '');
  } catch {
    return () => {};
  }
  const onPop = () => {
    if (isPaused()) return;
    pause();
    try {
      history.pushState({ khadokPlayGuard: true }, '');
    } catch {
      // History unavailable (sandboxed iframe): Back keeps default behaviour.
    }
  };
  window.addEventListener('popstate', onPop);
  return () => window.removeEventListener('popstate', onPop);
}
