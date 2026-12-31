export const LIFT_SCENE = 'KhadokLift';
import { validLiftQuiz, type LiftQuizSave } from './liftQuiz';
export interface LiftCheckpoint {
  version: 1;
  stage: number;
  symbols: number;
  waves: number;
  lives: number;
  keepsake: boolean;
  position: { x: number; y: number };
  pounceCooldown: number;
  slideCooldown: number;
  quiz?: LiftQuizSave;
}
export const freshLift = (): LiftCheckpoint => ({
  version: 1,
  stage: 0,
  symbols: 0,
  waves: 0,
  lives: 3,
  keepsake: false,
  position: { x: 130, y: 435 },
  pounceCooldown: 0,
  slideCooldown: 0,
});
export function validateLift(v: unknown): LiftCheckpoint | undefined {
  const s = v as LiftCheckpoint;
  if (!s || s.version !== 1) return;
  if (s.quiz !== undefined && !validLiftQuiz(s.quiz)) return;
  if (
    s.quiz &&
    (s.quiz.answered !== s.waves ||
      (s.stage === 3 && s.quiz.phase !== 'done') ||
      (s.quiz.phase === 'done' && s.stage !== 3))
  )
    return;
  for (const [n, max] of [
    [s.stage, 3],
    [s.symbols, 3],
    [s.waves, 3],
    [s.lives, 3],
  ])
    if (!Number.isInteger(n) || n < 0 || n > max) return;
  if (
    typeof s.keepsake !== 'boolean' ||
    !Number.isFinite(s.pounceCooldown) ||
    s.pounceCooldown < 0 ||
    s.pounceCooldown > 950 ||
    !Number.isFinite(s.slideCooldown) ||
    s.slideCooldown < 0 ||
    s.slideCooldown > 1200
  )
    return;
  if ((s.stage >= 2 && s.symbols !== 3) || (s.stage === 3 && s.waves !== 3)) return;
  const p = s.position;
  return {
    ...s,
    position:
      p && Number.isFinite(p.x) && p.x >= 80 && p.x <= 1190 && Math.abs(p.y - 435) < 4
        ? { ...p }
        : { x: s.stage >= 2 ? 600 : 130, y: 435 },
  };
}
export const liftPattern = [1, 0, 2] as const;
export function acceptLiftSymbol(state: LiftCheckpoint, index: number): boolean {
  if (state.stage !== 1 || state.symbols >= 3 || liftPattern[state.symbols] !== index) return false;
  state.symbols++;
  return true;
}
export class LiftRide {
  x = 1160;
  wait = 1700;
  echoMs = 0;
  echoCooldown = 0;
  step(ms: number, speed: number) {
    this.echoCooldown = Math.max(0, this.echoCooldown - ms);
    if (this.echoMs > 0) {
      this.echoMs = Math.max(0, this.echoMs - ms);
      return;
    }
    if (this.wait > 0) {
      this.wait = Math.max(0, this.wait - ms);
      return;
    }
    this.x -= (speed * ms) / 1000;
    if (this.x < 250) this.reset();
  }
  reset() {
    this.x = 1160;
    this.wait = 1500;
  }
  echo() {
    if (this.echoCooldown > 0) return false;
    this.echoMs = 1400;
    this.echoCooldown = 5000;
    return true;
  }
}
