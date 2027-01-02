/** Opt-in movement state. Advance only from a running fixed physics tick. */
export const POUNCE = { speed: 500, duration: 180, cooldown: 950 } as const;

export class PounceState {
  activeMs = 0;
  cooldownMs = 0;
  direction = 1;

  constructor(cooldown = 0) {
    this.cooldownMs = Number.isFinite(cooldown) ? Math.max(0, Math.min(POUNCE.cooldown, cooldown)) : 0;
  }

  get active(): boolean { return this.activeMs > 0; }
  activate(unlocked: boolean, direction: number): boolean {
    if (!unlocked || this.cooldownMs > 0 || this.active) return false;
    this.direction = direction < 0 ? -1 : 1;
    this.activeMs = POUNCE.duration;
    this.cooldownMs = POUNCE.cooldown;
    return true;
  }

  step(delta: number): void {
    if (!Number.isFinite(delta) || delta <= 0) return;
    this.activeMs = Math.max(0, this.activeMs - delta);
    this.cooldownMs = Math.max(0, this.cooldownMs - delta);
  }

  cancel(): void { this.activeMs = 0; }
}

const bindingKey = 'khadok.pounce-key.v1';
export function pounceKey(): 'SHIFT' | 'X' {
  try { return localStorage.getItem(bindingKey) === 'X' ? 'X' : 'SHIFT'; } catch { return 'SHIFT'; }
}
export function switchPounceKey(): void {
  try { localStorage.setItem(bindingKey, pounceKey() === 'SHIFT' ? 'X' : 'SHIFT'); } catch { /* Default remains available. */ }
}
