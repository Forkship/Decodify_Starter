import { stairAnchor, stairSurface } from './stairCourse';
import { validBossSave, type ShaonBossSave } from './shaonBoss';
export interface StairCheckpoint {
  version: 1;
  stage: number;
  slalom: number;
  bells: number;
  tokens: number;
  finalPounce: boolean;
  finalEcho: boolean;
  cooldown: number;
  position: { x: number; y: number };
  lives?: number;
  boss?: ShaonBossSave;
  slideCooldown?: number;
}
export function freshStairCheckpoint(): StairCheckpoint {
  return {
    version: 1,
    stage: 0,
    slalom: 0,
    bells: 0,
    tokens: 0,
    finalPounce: false,
    finalEcho: false,
    cooldown: 0,
    position: stairAnchor(0),
    lives: 3,
  };
}
export function validateStairCheckpoint(raw: unknown): StairCheckpoint | undefined {
  const s = raw as StairCheckpoint | undefined;
  if (!s || s.version !== 1 || !Number.isInteger(s.stage) || s.stage < 0 || s.stage > 8) return;
  if (s.lives !== undefined && (!Number.isInteger(s.lives) || s.lives < 0 || s.lives > 3)) return;
  if (
    s.boss !== undefined &&
    (!validBossSave(s.boss) || s.stage < 7 || (s.stage === 8 && !s.boss.defeated))
  )
    return;
  if (
    s.slideCooldown !== undefined &&
    (!Number.isFinite(s.slideCooldown) || s.slideCooldown < 0 || s.slideCooldown > 1200)
  )
    return;
  for (const [v, max] of [
    [s.slalom, 7],
    [s.bells, 2],
    [s.tokens, 31],
  ] as const)
    if (!Number.isInteger(v) || v < 0 || v > max) return;
  if (
    typeof s.finalPounce !== 'boolean' ||
    typeof s.finalEcho !== 'boolean' ||
    !Number.isFinite(s.cooldown) ||
    s.cooldown < 0 ||
    s.cooldown > 950
  )
    return;
  if (
    (s.stage >= 6 && s.slalom !== 7) ||
    (s.stage >= 7 && s.bells !== 2) ||
    (s.stage === 8 && !s.boss?.defeated && (!s.finalPounce || !s.finalEcho))
  )
    return;
  const p = s.position;
  return { ...s, position: p && stairSurface(p.x, p.y) ? { ...p } : stairAnchor(s.stage) };
}
