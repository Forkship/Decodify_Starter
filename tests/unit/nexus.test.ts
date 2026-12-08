import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ask } from '@/ai/client';
import {
  getOfflineHint,
  requestHint,
  resetHintState,
  type LevelFacts,
  type PlayerSnapshot,
} from '@/ai/nexus';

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

beforeEach(() => {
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
    expect(prompt).toContain('"zoneFacts":{"zoneId":"bridge","hint":"The bridge is ahead."}');
    expect(prompt).not.toContain('"coins"');
    expect(prompt).not.toContain('"score"');
    expect(prompt).not.toContain('"xTile"');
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
    vi.useFakeTimers();
    vi.mocked(ask).mockReturnValue(new Promise<string | null>(() => {}));

    const result = requestHint(snapshot(), facts);
    await vi.advanceTimersByTimeAsync(7_000);

    await expect(result).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });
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
    vi.useFakeTimers();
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

  it('returns cached live hints for the same level and zone', async () => {
    vi.mocked(ask).mockResolvedValue('A live hint.');

    await requestHint(snapshot({ zoneId: 'bridge' }), facts);
    await expect(requestHint(snapshot({ zoneId: 'bridge' }), facts)).resolves.toEqual({
      text: 'A live hint.',
      source: 'live',
    });
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it('ignores a reply that finishes after reset', async () => {
    const pending = deferred<string | null>();
    vi.mocked(ask).mockReturnValue(pending.promise);

    const result = requestHint(snapshot(), facts);
    await Promise.resolve();
    resetHintState();
    pending.resolve('Stale hint.');

    await expect(result).resolves.toEqual({
      text: 'Look around before moving on.',
      source: 'offline',
    });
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
