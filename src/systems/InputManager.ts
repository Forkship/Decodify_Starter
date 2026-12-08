/**
 * One global input abstraction: keyboard today, touch (and whatever you add)
 * behind the same four intents.
 *
 * Game code never asks "is Space down?" — it asks for the *intent*:
 * `input.left`, `input.right`, `input.jumpHeld`, `input.consumeJump()`.
 */

const LEFT_KEYS = ['ArrowLeft', 'KeyA'];
const RIGHT_KEYS = ['ArrowRight', 'KeyD'];
const DOWN_KEYS = ['ArrowDown', 'KeyS'];
const JUMP_KEYS = ['Space', 'KeyZ', 'KeyW', 'ArrowUp'];
const DASH_KEYS = ['ShiftLeft', 'ShiftRight'];

/** One-shot action buttons (queued on keydown, consumed once). */
export type ActionName = 'light' | 'heavy' | 'ability1' | 'ability2' | 'ability3' | 'interact';
const ACTION_KEYS: Record<ActionName, string[]> = {
  light: ['KeyJ'],
  heavy: ['KeyK'],
  ability1: ['KeyF'],
  ability2: ['KeyQ'],
  ability3: ['KeyX'],
  interact: ['KeyE'],
};
const ACTION_BY_CODE = new Map<string, ActionName>(
  (Object.entries(ACTION_KEYS) as Array<[ActionName, string[]]>).flatMap(([name, codes]) =>
    codes.map((code) => [code, name] as [string, ActionName]),
  ),
);

const BLOCK_KEYS = ['KeyL'];

const CAPTURED = new Set([
  ...LEFT_KEYS,
  ...RIGHT_KEYS,
  ...DOWN_KEYS,
  ...JUMP_KEYS,
  ...DASH_KEYS,
  ...BLOCK_KEYS,
]);

class InputManager {
  private held = new Set<string>();
  private jumpQueued = false;
  private dashQueued = false;
  private actions = new Set<ActionName>();
  private touch = { left: false, right: false, jump: false, block: false };

  constructor() {
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    const action = ACTION_BY_CODE.get(event.code);
    if (action && !event.repeat) this.actions.add(action);

    // Do NOT preventDefault here: Phaser's own keyboard manager ignores any
    // event that is already defaultPrevented, which silently disabled the
    // arrow keys and Space in menu scenes. index.html has overflow:hidden, so
    // the page cannot scroll anyway.
    if (CAPTURED.has(event.code)) {
      if (event.repeat) return;
      this.held.add(event.code);
      if (JUMP_KEYS.includes(event.code)) this.jumpQueued = true;
      if (DASH_KEYS.includes(event.code)) this.dashQueued = true;
    }
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    if (CAPTURED.has(event.code)) {
      this.held.delete(event.code);
    }
  };

  private onBlur = (): void => {
    this.held.clear();
    this.actions.clear();
    this.touch.left = this.touch.right = this.touch.jump = this.touch.block = false;
  };

  get left(): boolean {
    return this.touch.left || LEFT_KEYS.some((k) => this.held.has(k));
  }

  get right(): boolean {
    return this.touch.right || RIGHT_KEYS.some((k) => this.held.has(k));
  }

  /** True while the block button (L) is held. */
  get blockHeld(): boolean {
    return this.touch.block || BLOCK_KEYS.some((k) => this.held.has(k));
  }

  /** Any captured key or touch button held right now (used to detect idling). */
  get anyHeld(): boolean {
    return this.held.size > 0 || Object.values(this.touch).some(Boolean);
  }

  /** Up / down aim the fireball. */
  get up(): boolean {
    return this.held.has('KeyW') || this.held.has('ArrowUp');
  }

  get down(): boolean {
    return DOWN_KEYS.some((k) => this.held.has(k));
  }

  /** True while a jump button is held — used for variable jump height. */
  get jumpHeld(): boolean {
    return this.touch.jump || JUMP_KEYS.some((k) => this.held.has(k));
  }

  /**
   * Returns true exactly once per jump press. The player calls this every
   * frame; the result feeds the jump buffer.
   */
  consumeJump(): boolean {
    if (!this.jumpQueued) return false;
    this.jumpQueued = false;
    return true;
  }

  /** True exactly once per press of an action button (attacks, abilities, interact). */
  consumeAction(name: ActionName): boolean {
    return this.actions.delete(name);
  }

  /** True exactly once per dash press (Shift). */
  consumeDash(): boolean {
    if (!this.dashQueued) return false;
    this.dashQueued = false;
    return true;
  }

  /** Called by on-screen touch buttons. */
  setTouch(action: 'left' | 'right' | 'jump' | 'dash' | 'block' | ActionName, down: boolean): void {
    if (action === 'dash') {
      if (down) this.dashQueued = true;
      return;
    }
    if (action === 'block') {
      this.touch.block = down;
      return;
    }
    if (action !== 'left' && action !== 'right' && action !== 'jump') {
      if (down) this.actions.add(action);
      return;
    }
    this.touch[action] = down;
    if (action === 'jump' && down) this.jumpQueued = true;
  }

  /** Drop transient state between levels so a held key does not leak. */
  clearTransient(): void {
    this.jumpQueued = false;
    this.dashQueued = false;
    this.actions.clear();
  }

  destroy(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }
}

export const input = new InputManager();
