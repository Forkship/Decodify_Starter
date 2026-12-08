import type { TileKind } from '../types';

export interface TileRun {
  startX: number;
  count: number;
}

export interface RectSpec {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BarMetrics {
  /** Y offset from tile top to the plank's walkable top surface. */
  topOffset: number;
  /** Thickness of the solid plank collision box. */
  height: number;
  /** Vertical center offset of the plank from tile top. */
  centerOffsetY: number;
  /** Vertical center offset of the underside spike hazard from tile top. */
  spikeCenterOffsetY: number;
  /** Height of the underside spike hazard box. */
  spikeHeight: number;
  /** Horizontal inset at each outer end of an underside spike run. */
  spikeInsetX: number;
}

/** Collect contiguous horizontal runs where `matches(x)` is true. */
export function collectContiguousRuns(width: number, matches: (x: number) => boolean): TileRun[] {
  const runs: TileRun[] = [];
  let runStart = -1;

  for (let x = 0; x <= width; x++) {
    const matched = x < width && matches(x);
    if (matched && runStart < 0) {
      runStart = x;
    } else if (!matched && runStart >= 0) {
      runs.push({ startX: runStart, count: x - runStart });
      runStart = -1;
    }
  }

  return runs;
}

/** Pixel offsets for the wooden bar and its underside spikes within a tile. */
export function barMetrics(tileSize: number): BarMetrics {
  const scale = tileSize / 32;
  const topOffset = Math.round(6 * scale);
  const height = Math.max(4, Math.round(10 * scale));
  const spikeTop = Math.round(12 * scale);
  const spikeBottom = Math.round(22 * scale);
  const spikeHeight = Math.max(4, spikeBottom - spikeTop);

  return {
    topOffset,
    height,
    centerOffsetY: topOffset + height / 2,
    spikeCenterOffsetY: spikeTop + spikeHeight / 2,
    spikeHeight,
    spikeInsetX: Math.round(4 * scale),
  };
}

/**
 * Compute solid bar bodies and exposed underside spike hazard boxes for all
 * `oneway` (`=`) tiles in a map.
 */
export function computeOnewayGeometry(
  widthTiles: number,
  heightTiles: number,
  tileSize: number,
  kindAt: (x: number, y: number) => TileKind | null,
): { platforms: RectSpec[]; hazards: RectSpec[] } {
  const m = barMetrics(tileSize);
  const platforms: RectSpec[] = [];
  const hazards: RectSpec[] = [];

  for (let y = 0; y < heightTiles; y++) {
    const tileTop = y * tileSize;

    for (const run of collectContiguousRuns(widthTiles, (x) => kindAt(x, y) === 'oneway')) {
      const width = run.count * tileSize;
      platforms.push({
        x: run.startX * tileSize + width / 2,
        y: tileTop + m.centerOffsetY,
        width,
        height: m.height,
      });
    }

    for (const run of collectContiguousRuns(
      widthTiles,
      (x) => kindAt(x, y) === 'oneway' && kindAt(x, y + 1) !== 'solid',
    )) {
      const fullWidth = run.count * tileSize;
      const width = Math.max(4, fullWidth - m.spikeInsetX * 2);
      hazards.push({
        x: run.startX * tileSize + fullWidth / 2,
        y: tileTop + m.spikeCenterOffsetY,
        width,
        height: m.spikeHeight,
      });
    }
  }

  return { platforms, hazards };
}
