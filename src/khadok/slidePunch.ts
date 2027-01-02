export const SLIDE = { speed: 560, duration: 220, cooldown: 1200 } as const;
/** Grounded opt-in ability. Does not change the ordinary controller's tuning. */
export class SlidePunchState {
  activeMs = 0;
  cooldownMs = 0;
  direction = 1;
  get active() {
    return this.activeMs > 0;
  }
  activate(unlocked: boolean, grounded: boolean, direction: number) {
    if (!unlocked || !grounded || this.cooldownMs > 0 || this.active) return false;
    this.direction = direction < 0 ? -1 : 1;
    this.activeMs = SLIDE.duration;
    this.cooldownMs = SLIDE.cooldown;
    return true;
  }
  step(ms: number) {
    if (!Number.isFinite(ms) || ms <= 0) return;
    this.activeMs = Math.max(0, this.activeMs - ms);
    this.cooldownMs = Math.max(0, this.cooldownMs - ms);
  }
  cancel() {
    this.activeMs = 0;
  }
}
