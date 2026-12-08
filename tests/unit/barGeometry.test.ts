import { describe, expect, it } from 'vitest';
import { barMetrics, collectContiguousRuns, computeOnewayGeometry } from '@/utils/barGeometry';
import type { TileKind } from '@/types';

function makeGrid(rows: string[]): (x: number, y: number) => TileKind | null {
  const legend: Record<string, TileKind> = {
    '#': 'solid',
    '=': 'oneway',
    '^': 'spike',
    S: 'spring',
  };
  return (x, y) => {
    const ch = rows[y]?.[x];
    return ch ? (legend[ch] ?? null) : null;
  };
}

describe('collectContiguousRuns', () => {
  it('merges contiguous runs and ignores gaps', () => {
    const row = '.===..==.=';
    expect(collectContiguousRuns(row.length, (x) => row[x] === '=')).toEqual([
      { startX: 1, count: 3 },
      { startX: 6, count: 2 },
      { startX: 9, count: 1 },
    ]);
  });

  it('returns empty array when no tiles match', () => {
    expect(collectContiguousRuns(5, () => false)).toEqual([]);
  });
});

describe('computeOnewayGeometry', () => {
  it('places walkable bar bodies and inset underside spike hazards below open bars', () => {
    const rows = ['........', '..====..', '........', '########'];
    const { platforms, hazards } = computeOnewayGeometry(8, 4, 32, makeGrid(rows));
    const m = barMetrics(32);

    expect(platforms).toEqual([
      {
        x: 4 * 32,
        y: 32 + m.centerOffsetY,
        width: 4 * 32,
        height: m.height,
      },
    ]);

    expect(hazards).toEqual([
      {
        x: 4 * 32,
        y: 32 + m.spikeCenterOffsetY,
        width: 4 * 32 - m.spikeInsetX * 2,
        height: m.spikeHeight,
      },
    ]);

    const barTop = platforms[0].y - platforms[0].height / 2;
    const spikeTop = hazards[0].y - hazards[0].height / 2;
    expect(spikeTop).toBeGreaterThan(barTop);
  });

  it('omits underside spikes where solid ground supports the bar directly underneath', () => {
    const rows = ['..====..====..', '.....########.'];
    const { platforms, hazards } = computeOnewayGeometry(14, 2, 32, makeGrid(rows));

    // Both 4-tile bars are solid walkable platforms.
    expect(platforms).toHaveLength(2);
    // Only tiles 2..4 in the first bar have open space underneath; tile 5 and 8..11 rest on '#'.
    expect(hazards).toEqual([
      {
        x: 2 * 32 + (3 * 32) / 2,
        y: barMetrics(32).spikeCenterOffsetY,
        width: 3 * 32 - barMetrics(32).spikeInsetX * 2,
        height: barMetrics(32).spikeHeight,
      },
    ]);
  });
});
