/**
 * Small, dependency-free device helpers shared by the Phaser scenes and the
 * DOM mobile shell. Everything here is safe to call in unit tests and during
 * server-side rendering where `window` is unavailable.
 */

export interface ViewportInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const ZERO_INSETS: ViewportInsets = { top: 0, right: 0, bottom: 0, left: 0 };

function hasWindow(): boolean {
  return typeof window !== 'undefined';
}

function media(query: string): boolean {
  if (!hasWindow() || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

/**
 * Touch-first devices (phones and tablets) get the rotated-to-landscape
 * experience. Hybrid laptops with a mouse report a fine primary pointer and
 * are intentionally left alone.
 */
export function isTouchFirst(): boolean {
  if (!hasWindow()) return false;
  const coarse = media('(pointer: coarse)');
  const noHover = media('(hover: none)');
  return coarse || (noHover && (navigator.maxTouchPoints ?? 0) > 0);
}

/** True whenever the device can produce touch input (phones, tablets, hybrids). */
export function isTouchAvailable(): boolean {
  if (!hasWindow()) return false;
  // Some low-end Android browsers (e.g. Walton Primo 10) don't reliably report
  // coarse-pointer or maxTouchPoints media queries, but do fire touch events.
  // `ontouchstart` catches those so on-screen controls still appear.
  return (
    isTouchFirst() ||
    (navigator.maxTouchPoints ?? 0) > 0 ||
    media('(any-pointer: coarse)') ||
    'ontouchstart' in window ||
    'ontouchstart' in document.documentElement
  );
}

/** Plain geometric portrait check; works even when screen.orientation is absent. */
export function isPortraitViewport(): boolean {
  if (!hasWindow()) return false;
  return window.innerHeight > window.innerWidth;
}

/** Touch-first devices may only run the game while held in landscape. */
export function shouldBlockPortrait(): boolean {
  return isTouchFirst() && isPortraitViewport();
}

export function isStandaloneDisplay(): boolean {
  if (!hasWindow()) return false;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return (
    iosStandalone ||
    media('(display-mode: standalone)') ||
    media('(display-mode: fullscreen)') ||
    media('(display-mode: minimal-ui)')
  );
}

/** Coarse viewport helper used for compact phone-landscape layouts. */
export function isCompactViewport(w: number, h: number): boolean {
  return h < 520 || w < 760;
}

/**
 * Use the compact, touch-friendly menu layout on phones/tablets and on any
 * short or narrow browser window. A desktop touchscreen with a fine primary
 * pointer keeps the desktop layout but still gets on-screen controls.
 */
export function prefersMobileLayout(w: number, h: number): boolean {
  return isTouchFirst() || isCompactViewport(w, h);
}

/** Raise a suggested control size to the touch minimum on touch-first devices. */
export function minimumTouchSize(desired: number, minimum = 44): number {
  return isTouchFirst() ? Math.max(desired, minimum) : desired;
}

function toPx(value: string | null | undefined): number {
  const parsed = Number.parseFloat(value ?? '0');
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

/**
 * Read the CSS `env(safe-area-inset-*)` values through the hidden probe in
 * `index.html`. Phaser draws on a canvas, so this is how scene layout learns
 * about notches, rounded corners and home indicators.
 */
export function readSafeAreaInsets(): ViewportInsets {
  if (typeof document === 'undefined') return { ...ZERO_INSETS };
  const el = document.getElementById('safe-area-probe');
  if (!el) return { ...ZERO_INSETS };
  const style = window.getComputedStyle(el);
  return {
    top: toPx(style.paddingTop),
    right: toPx(style.paddingRight),
    bottom: toPx(style.paddingBottom),
    left: toPx(style.paddingLeft),
  };
}

/** Safe-area inset left offset that keeps HUD content clear of the DOM fullscreen button. */
export const FULLSCREEN_BUTTON_SIZE = 48;
export const FULLSCREEN_BUTTON_MARGIN = 10;
export const FULLSCREEN_BUTTON_GAP = 8;

export interface SafeBounds {
  insets: ViewportInsets;
  /** Usable rectangle between the safe-area edges, in CSS pixels. */
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Safe-area rectangle for a scene laid out in CSS pixels (Phaser RESIZE). */
export function safeAreaBounds(w: number, h: number): SafeBounds {
  const insets = readSafeAreaInsets();
  return {
    insets,
    left: insets.left,
    top: insets.top,
    right: Math.max(insets.left + 1, w - insets.right),
    bottom: Math.max(insets.top + 1, h - insets.bottom),
  };
}
