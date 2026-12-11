import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ask } from '@/ai/client';
import {
  getOfflineHint,
  requestHint,
  resetHintState,
  type LevelFacts,
  type PlayerSnapshot,
} from '@/ai/nexus';
import { getLevelFacts, LEVEL_FACTS } from '@/ai/levelFacts';

vi.mock('@/ai/client', () => ({ ask: vi.fn() }));

const snapshot = (overrides: Partial<PlayerSnapshot> = {}): PlayerSnapshot => ({
  levelId: '1-1',
  phase: 'normal',
  lives: 3,
  coins: 0,
  score: 0,
  deaths: 0,
  elapsedMs: 0,
  dashReady: true,
  xTile: 0,
  yTile: 0,
  ...overrides,
});

const facts: LevelFacts = {
  levelId: '1-1',
  zones: [{ zoneId: 'bridge', hint: 'The bridge is ahead.' }],
  defaultHint: 'Look around before moving on.',
};

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

let fakeTime = 0;

beforeEach(() => {
  vi.useFakeTimers();
  fakeTime += 100_000;
  vi.setSystemTime(fakeTime);
  resetHintState();
  vi.mocked(ask).mockReset();
});

afterEach(() => {
  resetHintState();
  vi.useRealTimers();
});

describe('getOfflineHint', () => {
  it('uses the hint for the current zone', () => {
    expect(getOfflineHint(snapshot({ zoneId: 'bridge' }), facts)).toBe('The bridge is ahead.');
  });

  it('uses a gentle prompt after many deaths', () => {
    expect(getOfflineHint(snapshot({ deaths: 3, zoneId: 'bridge' }), facts)).toBe(
      'Try a different approach: Look around before moving on.',
    );
  });

  it('prioritizes caution when lives are low', () => {
    expect(getOfflineHint(snapshot({ lives: 1, zoneId: 'bridge' }), facts)).toBe(
      'Be careful: Look around before moving on.',
    );
  });

  it('returns the default hint when no zone matches', () => {
    expect(getOfflineHint(snapshot({ zoneId: 'unknown' }), facts)).toBe(
      'Look around before moving on.',
    );
  });

  it('limits hints to fewer than 120 characters', () => {
    const longFacts = { ...facts, defaultHint: 'x'.repeat(200) };
    const hint = getOfflineHint(snapshot(), longFacts);

    expect(hint.length).toBeLessThan(120);
  });

  it('selects hints by xTile for every supplied level', () => {
    const positions: Record<string, number[]> = {
      '1-1': [12, 16, 20, 28, 47],
      '1-2': [19, 22, 41, 52],
      '1-3': [10, 14, 21, 25, 29, 33],
      '1-4': [10, 15, 24, 27, 31, 33, 38, 44, 53],
    };

    for (const [levelId, xTiles] of Object.entries(positions)) {
      const levelFacts = getLevelFacts(levelId);
      for (const xTile of xTiles) {
        const hint = getOfflineHint(
          snapshot({ levelId, xTile, zoneId: undefined }),
          levelFacts,
        );
        expect(hint.length, `${levelId} at x${xTile}`).toBeGreaterThan(0);
      }
    }
  });

  it('returns generic facts for unknown levels', () => {
    const fallback = getLevelFacts('unknown-level');

    expect(fallback.levelId).toBe('unknown-level');
    expect(fallback.zones).toEqual([]);
    expect(
      getOfflineHint(snapshot({ levelId: 'unknown-level', zoneId: undefined }), fallback),
    ).toBe(fallback.defaultHint);
  });

  it('keeps every configured hint under 120 characters', () => {
    for (const levelFacts of Object.values(LEVEL_FACTS)) {
      expect(levelFacts.defaultHint.length).toBeLessThan(120);
      for (const zone of levelFacts.zones) {
        expect(zone.hint.length).toBeLessThan(120);
      }
    }

    expect(getLevelFacts('unknown-level').defaultHint.length).toBeLessThan(120);
  });

  it('includes laser guidance only for levels with laser facts', () => {
    for (const levelId of ['1-3', '1-4']) {
      const levelFacts = getLevelFacts(levelId);
      const hint = getOfflineHint(snapshot({ levelId, zoneId: undefined }), levelFacts);

      expect(hint).toContain('avoid crossing during the 350ms warning');
      expect(hint).toContain('cross only while inactive');
      expect(hint).toContain('350ms');
      expect(hint.length).toBeLessThanOrEqual(160);
    }

    for (const levelId of ['1-1', '1-2']) {
      const levelFacts = getLevelFacts(levelId);
      expect(levelFacts.lasers ?? []).toEqual([]);
      expect(getOfflineHint(snapshot({ levelId }), levelFacts)).not.toContain('Laser');
    }
  });

  it('includes the verified Q controls, phase colors, NPCs, hazards, and coordinates', () => {
    expect(LEVEL_FACTS['1-1'].defaultHint).toContain('NORMAL (cyan)');
    expect(LEVEL_FACTS['1-1'].defaultHint).toContain('CORRUPTED (violet)');
    expect(LEVEL_FACTS['1-1'].defaultHint).toContain('250ms cooldown');

    const levelHints = (levelId: string) =>
      LEVEL_FACTS[levelId].zones.map((zone) => zone.hint).join(' ');

    expect(levelHints('1-1')).toContain('BOOT-GUIDE at x3,y14');
    expect(levelHints('1-1')).toContain('spikes at x31-32,y14');
    expect(levelHints('1-2')).toContain('Keeper x5,y14');
    expect(levelHints('1-2')).toContain('moving x22,y13');
    expect(levelHints('1-2')).toContain('spikes x44-45,y14');
    expect(levelHints('1-3')).toContain('NEXUS-ECHO at x4,y11');
    expect(levelHints('1-3')).toContain('spring x33,y7');
    expect(levelHints('1-3')).toContain('spikes x26-27,y12');
    expect(levelHints('1-4')).toContain('VAULT-GUARD x4,y11');
    expect(levelHints('1-4')).toContain('Spring x33,y6');
    expect(levelHints('1-4')).toContain('spike x42,y12');
  });

  it('keeps the existing phase-platform facts', () => {
    const expectedHints: Record<string, string[]> = {
      '1-1': ['Normal platform x16', 'corrupted platform x20'],
      '1-2': ['Corrupted platform x19', 'normal x41,y12', 'Corrupted platform x52'],
      '1-3': ['corrupted platform x10', 'Normal x14', 'corrupted x21', 'Normal x29', 'corrupted x33'],
      '1-4': ['corrupted x10', 'normal x15', 'corrupted x24', 'normal x31', 'corrupted x38', 'normal x44'],
    };

    for (const [levelId, expected] of Object.entries(expectedHints)) {
      const zoneHints = getLevelFacts(levelId).zones
        .map((zone) => zone.hint)
        .join(' ')
        .toLowerCase();
      for (const fact of expected) expect(zoneHints).toContain(fact.toLowerCase());
    }
  });

  it('keeps every generated offline hint within 160 characters', () => {
    for (const levelFacts of Object.values(LEVEL_FACTS)) {
      const snapshots = [
        snapshot({ levelId: levelFacts.levelId, zoneId: undefined }),
        ...levelFacts.zones.map((zone) =>
          snapshot({
            levelId: levelFacts.levelId,
            zoneId: zone.zoneId,
            xTile: zone.xMin ?? zone.xMax ?? 0,
          }),
        ),
      ];

      for (const playerSnapshot of snapshots) {
        expect(getOfflineHint(playerSnapshot, levelFacts).length).toBeLessThanOrEqual(160);
      }
    }
  });
});

describe('requestHint', () => {
  it('uses a valid live hint and sends only the allowed snapshot facts', async () => {
    vi.mocked(ask).mockResolvedValue('  Watch the bridge.  ');

    await expect(requestHint(snapshot({ zoneId: 'bridge' }), facts)).resolves.toEqual({
      text: 'Watch the bridge.',
      source: 'live',
    });

    const prompt = vi.mocked(ask).mock.calls[0][0];
    expect(prompt).toContain('ONE short gameplay hint');
    expect(prompt).toContain('under 140 characters');
    expect(prompt).toContain('Do not invent mechanics');
    expect(prompt).toContain('do not cross during the 350ms warning or active phase');
    expect(prompt).toContain('"zoneFacts":{"zoneId":"bridge","hint":"The bridge is ahead."}');
    expect(prompt).not.toContain('"coins"');
    expect(prompt).not.toContain('"score"');
    expect(prompt).not.toContain('"xTile"');
  });

  it('includes verified laser facts in the live prompt', async () => {
    vi.mocked(ask).mockResolvedValue(null);

    const levelFacts = getLevelFacts('1-3');
    await requestHint(
      snapshot({ levelId: '1-3', zoneId: '1-3-chain-middle', xTile: 16 }),
      levelFacts,
    );

    const prompt = vi.mocked(ask).mock.calls[0][0];
    expect(prompt).toContain('"laserFacts"');
    expect(prompt).toContain('"x":16,"y":11,"periodMs":2400,"activeMs":900');
    expect(prompt).toContain('"warningMs":350,"warningIsSafe":true,"onlyActiveDamages":true');
    expect(prompt).toContain('"levelFacts":"Q swaps NORMAL (cyan) and CORRUPTED (violet)');
    expect(prompt).toContain('cross only while inactive');
  });

  it('falls back when the client returns null', async () => {
    vi.mocked(ask).mockResolvedValue(null);

    await expect(requestHint(snapshot(), facts)).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });
  });

  it('rejects malformed or suspicious replies', async () => {
    vi.mocked(ask).mockResolvedValue('<script>alert(1)</script>');

    await expect(requestHint(snapshot(), facts)).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });
  });

  it('falls back when the client rejects', async () => {
    vi.mocked(ask).mockRejectedValue(new Error('gateway unavailable'));

    await expect(requestHint(snapshot(), facts)).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });
  });

  it('returns the offline hint after the UX timeout', async () => {
    const pending = deferred<string | null>();
    vi.mocked(ask).mockReturnValue(pending.promise);

    const result = requestHint(snapshot(), facts);
    await vi.advanceTimersByTimeAsync(7_000);

    await expect(result).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });

    pending.resolve('Late hint.');
    await Promise.resolve();
    await Promise.resolve();
    await vi.advanceTimersByTimeAsync(18_001);
    vi.mocked(ask).mockResolvedValueOnce('Fresh hint.');

    await expect(requestHint(snapshot(), facts)).resolves.toEqual({
      text: 'Fresh hint.',
      source: 'live',
    });
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it('does not start a duplicate request while one is in flight', async () => {
    const pending = deferred<string | null>();
    vi.mocked(ask).mockReturnValue(pending.promise);

    const first = requestHint(snapshot(), facts);
    await Promise.resolve();
    const duplicate = await requestHint(snapshot(), facts);

    expect(duplicate).toEqual({ text: 'Look around before moving on.', source: 'offline' });
    expect(ask).toHaveBeenCalledTimes(1);

    pending.resolve('A live hint.');
    await expect(first).resolves.toEqual({ text: 'A live hint.', source: 'live' });
  });

  it('rate limits new live requests to one per 25 seconds', async () => {
    vi.mocked(ask).mockResolvedValue('A live hint.');

    await requestHint(snapshot({ zoneId: 'bridge' }), facts);
    await expect(requestHint(snapshot({ zoneId: 'other' }), facts)).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });
    expect(ask).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(25_001);
    await expect(requestHint(snapshot({ zoneId: 'other' }), facts)).resolves.toEqual({
      text: 'A live hint.',
      source: 'live',
    });
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it('keeps the rate limit across resets and level transitions', async () => {
    vi.mocked(ask).mockResolvedValue('A live hint.');
    await requestHint(snapshot({ zoneId: 'bridge' }), facts);

    resetHintState();
    const nextLevelFacts = getLevelFacts('1-2');
    const nextLevelSnapshot = snapshot({ levelId: '1-2', zoneId: undefined });
    await expect(requestHint(nextLevelSnapshot, nextLevelFacts)).resolves.toMatchObject({
      source: 'offline',
    });
    await vi.advanceTimersByTimeAsync(24_999);
    await expect(requestHint(nextLevelSnapshot, nextLevelFacts)).resolves.toMatchObject({
      source: 'offline',
    });
    expect(ask).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);
    await expect(requestHint(nextLevelSnapshot, nextLevelFacts)).resolves.toEqual({
      text: 'A live hint.',
      source: 'live',
    });
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it('returns cached live hints for the same level and zone', async () => {
    vi.mocked(ask).mockResolvedValue('A live hint.');

    await requestHint(snapshot({ zoneId: 'bridge' }), facts);
    await expect(requestHint(snapshot({ zoneId: 'bridge' }), facts)).resolves.toEqual({
      text: 'A live hint.',
      source: 'live',
    });
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it('does not reuse cached hints when prompt snapshot context changes', async () => {
    vi.mocked(ask).mockResolvedValue('A live hint.');
    await requestHint(snapshot({ zoneId: 'bridge' }), facts);

    const changedSnapshots: Partial<PlayerSnapshot>[] = [
      { phase: 'corrupted' },
      { lives: 2 },
      { deaths: 1 },
      { dashReady: false },
    ];
    for (const changes of changedSnapshots) {
      await expect(
        requestHint(snapshot({ zoneId: 'bridge', ...changes }), facts),
      ).resolves.toMatchObject({ source: 'offline' });
    }

    expect(ask).toHaveBeenCalledTimes(1);
  });

  it('ignores a reply that finishes after reset', async () => {
    const pending = deferred<string | null>();
    vi.mocked(ask).mockReturnValue(pending.promise);

    const result = requestHint(snapshot(), facts);
    await Promise.resolve();
    resetHintState();
    await expect(requestHint(snapshot(), facts)).resolves.toMatchObject({ source: 'offline' });
    expect(ask).toHaveBeenCalledTimes(1);
    pending.resolve('Stale hint.');

    await expect(result).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });

    await vi.advanceTimersByTimeAsync(25_001);
    vi.mocked(ask).mockResolvedValueOnce('Fresh hint.');
    await expect(requestHint(snapshot(), facts)).resolves.toEqual({
      text: 'Fresh hint.',
      source: 'live',
    });
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it('ignores a reply after the player changes levels', async () => {
    const pending = deferred<string | null>();
    vi.mocked(ask).mockReturnValue(pending.promise);

    const result = requestHint(snapshot(), facts);
    await Promise.resolve();
    await requestHint(snapshot({ levelId: '1-2' }), facts);
    pending.resolve('Stale hint.');

    await expect(result).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });
  });

  it('strips HTML tags from a valid reply', async () => {
    vi.mocked(ask).mockResolvedValue('<b>Watch the bridge.</b>');

    await expect(requestHint(snapshot(), facts)).resolves.toEqual({
      text: 'Watch the bridge.',
      source: 'live',
    });
  });

  it('caps live hints at 160 characters', async () => {
    vi.mocked(ask).mockResolvedValue('x'.repeat(200));

    const result = await requestHint(snapshot(), facts);

    expect(result.source).toBe('live');
    expect(result.text).toHaveLength(160);
  });
});
