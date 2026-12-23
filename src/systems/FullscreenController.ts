type FullscreenElement = Element & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: 'landscape' | 'portrait' | 'any' | 'natural') => Promise<void>;
};

/**
 * Thin wrapper around the browser Fullscreen and Screen Orientation APIs.
 *
 * The methods are intentionally fail-soft: iPhone Safari has historically not
 * exposed element fullscreen, iframes can deny the permission, and orientation
 * locking is not universal. Callers decide how to guide the player when
 * `enter()` resolves to false.
 */
export class FullscreenController {
  private listeners = new Set<(active: boolean) => void>();
  private attached = false;

  constructor() {
    this.onChange = this.onChange.bind(this);
  }

  get supported(): boolean {
    if (typeof document === 'undefined') return false;
    const doc = document as FullscreenDocument;
    const el = doc.documentElement as FullscreenElement;
    const enabled = doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? true;
    return Boolean(enabled && (el.requestFullscreen || el.webkitRequestFullscreen));
  }

  get active(): boolean {
    if (typeof document === 'undefined') return false;
    const doc = document as FullscreenDocument;
    return Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement);
  }

  attach(): void {
    if (this.attached || typeof document === 'undefined') return;
    this.attached = true;
    document.addEventListener('fullscreenchange', this.onChange);
    document.addEventListener('webkitfullscreenchange', this.onChange);
  }

  detach(): void {
    if (!this.attached || typeof document === 'undefined') return;
    this.attached = false;
    document.removeEventListener('fullscreenchange', this.onChange);
    document.removeEventListener('webkitfullscreenchange', this.onChange);
  }

  /** Subscribe to fullscreen changes. Returns an unsubscribe function. */
  subscribe(listener: (active: boolean) => void): () => void {
    this.attach();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Enter fullscreen. Must be called from a user gesture (directly or
   * synchronously before any `await`) for browsers to honour the request.
   */
  async enter(): Promise<boolean> {
    if (typeof document === 'undefined') return false;
    if (this.active) {
      await this.lockLandscape();
      return true;
    }

    const doc = document as FullscreenDocument;
    const el = doc.documentElement as FullscreenElement;

    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      } else {
        return false;
      }
    } catch {
      return false;
    }

    if (!this.active) return false;
    await this.lockLandscape();
    return true;
  }

  async exit(): Promise<boolean> {
    if (typeof document === 'undefined') return false;
    if (!this.active) return true;

    const doc = document as FullscreenDocument;
    try {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      else return false;
    } catch {
      return false;
    }
    return !this.active;
  }

  /** Ask the browser to keep gameplay in landscape. Never rejects. */
  async lockLandscape(): Promise<boolean> {
    if (typeof screen === 'undefined') return false;
    const orientation = screen.orientation as LockableOrientation | undefined;
    if (!orientation?.lock) return false;
    try {
      await orientation.lock('landscape');
      return true;
    } catch {
      return false;
    }
  }

  private onChange(): void {
    const active = this.active;
    this.listeners.forEach((listener) => listener(active));
  }
}

export const fullscreen = new FullscreenController();
