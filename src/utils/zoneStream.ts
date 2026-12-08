/** Pure environmental stream configuration validation and velocity stepping. */

export const DEFAULT_STREAM_FORCE = 900;

export type StreamAxisDir = -1 | 0 | 1;

export interface ZoneStreamRawConfig {
  w?: unknown;
  h?: unknown;
  dx?: unknown;
  dy?: unknown;
  force?: unknown;
}

export interface ZoneStreamConfig {
  w: number;
  h: number;
  dx: StreamAxisDir;
  dy: StreamAxisDir;
  force: number;
}

export type ZoneStreamParseResult =
  | { valid: true; config: ZoneStreamConfig }
  | { valid: false; reason: string };

export interface ZoneStreamStepInput {
  vx: number;
  vy: number;
  inside: boolean;
  dx: number;
  dy: number;
  force: number;
  deltaMs: number;
  maxSpeed: number;
}

export interface ZoneStreamStepResult {
  vx: number;
  vy: number;
  applied: boolean;
}

/** True when (dx, dy) each belong to {-1, 0, 1} and are not both zero. */
export function isValidStreamDirection(dx: number, dy: number): boolean {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return false;
  const validX = dx === -1 || dx === 0 || dx === 1;
  const validY = dy === -1 || dy === 0 || dy === 1;
  return validX && validY && (dx !== 0 || dy !== 0);
}

/** Validate raw JSON options for `zone.stream`, rejecting invalid dimensions, directions, or force. */
export function parseZoneStreamConfig(raw: ZoneStreamRawConfig): ZoneStreamParseResult {
  if (typeof raw.w !== 'number' || !Number.isFinite(raw.w) || raw.w <= 0) {
    return { valid: false, reason: 'Stream width `w` must be a positive finite number' };
  }
  if (typeof raw.h !== 'number' || !Number.isFinite(raw.h) || raw.h <= 0) {
    return { valid: false, reason: 'Stream height `h` must be a positive finite number' };
  }
  if (
    typeof raw.dx !== 'number' ||
    typeof raw.dy !== 'number' ||
    !isValidStreamDirection(raw.dx, raw.dy)
  ) {
    return {
      valid: false,
      reason: 'Stream direction `(dx, dy)` must use integers in {-1, 0, 1} and not be (0, 0)',
    };
  }

  const force = raw.force === undefined ? DEFAULT_STREAM_FORCE : raw.force;
  if (typeof force !== 'number' || !Number.isFinite(force) || force <= 0) {
    return { valid: false, reason: 'Stream `force` must be a positive finite number' };
  }

  return {
    valid: true,
    config: {
      w: raw.w,
      h: raw.h,
      dx: raw.dx as StreamAxisDir,
      dy: raw.dy as StreamAxisDir,
      force,
    },
  };
}

/** Apply frame-rate-independent environmental push force inside a stream with a total speed cap. */
export function stepZoneStream(input: ZoneStreamStepInput): ZoneStreamStepResult {
  const { vx, vy, inside, dx, dy, force, deltaMs, maxSpeed } = input;

  if (!inside || !isValidStreamDirection(dx, dy)) {
    return { vx, vy, applied: false };
  }
  if (!Number.isFinite(force) || force <= 0 || !Number.isFinite(deltaMs) || deltaMs <= 0) {
    return { vx, vy, applied: false };
  }

  const len = Math.hypot(dx, dy);
  const deltaSeconds = deltaMs / 1000;
  const dv = force * deltaSeconds;

  let nextVx = vx + (dx / len) * dv;
  let nextVy = vy + (dy / len) * dv;

  if (Number.isFinite(maxSpeed) && maxSpeed > 0) {
    const speed = Math.hypot(nextVx, nextVy);
    if (speed > maxSpeed) {
      const scale = maxSpeed / speed;
      nextVx *= scale;
      nextVy *= scale;
    }
  }

  return { vx: nextVx, vy: nextVy, applied: true };
}
