export const VANISH = { duration: 2800, cooldown: 6500 } as const;
export class VanishState {
  remainingMs = 0;
  cooldownMs = 0;
  get active() {
    return this.remainingMs > 0;
  }
  activate(unlocked: boolean) {
    if (!unlocked || this.cooldownMs > 0) return false;
    this.remainingMs = VANISH.duration;
    this.cooldownMs = VANISH.cooldown;
    return true;
  }
  step(ms: number) {
    if (!Number.isFinite(ms) || ms <= 0) return;
    this.remainingMs = Math.max(0, this.remainingMs - ms);
    this.cooldownMs = Math.max(0, this.cooldownMs - ms);
  }
  cancel() {
    this.remainingMs = 0;
  }
}
