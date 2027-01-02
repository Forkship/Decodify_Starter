/** Stable campaign collectible IDs; replay and import never mint duplicate money. */
export function validMoneyIds(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= 256 &&
    new Set(value).size === value.length &&
    value.every((x) => typeof x === 'string' && /^(street|lobby|stairs):[0-9]{1,3}$/.test(x))
  );
}
export const mergeMoney = (a: readonly string[] = [], b: readonly string[] = []) => [
  ...new Set([...a, ...b]),
];
export class ThreeHearts {
  remaining: number;
  invulnerableMs = 0;
  constructor(saved = 3) {
    this.remaining = Number.isInteger(saved) && saved >= 0 && saved <= 3 ? saved : 3;
  }
  step(ms: number) {
    this.invulnerableMs = Math.max(0, this.invulnerableMs - Math.max(0, ms));
  }
  hurt(force = false) {
    if (this.remaining === 0 || (!force && this.invulnerableMs > 0)) return false;
    this.remaining--;
    this.invulnerableMs = 1200;
    return true;
  }
  refill() {
    this.remaining = 3;
    this.invulnerableMs = 0;
  }
}
