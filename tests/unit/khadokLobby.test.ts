import { expect, test } from 'vitest';
import { LOBBY_CHECKPOINT_KEY, readLobbyCheckpoint, writeLobbyCheckpoint } from '@/khadok/lobbyState';

function storage() {
  const entries = new Map([['decodify.save.v1', 'legacy'], ['khadok.progress.v1', 'campaign']]);
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
    removeItem: (key: string) => { entries.delete(key); },
  };
}

test('lobby reload preserves delivered and carried parcels without changing campaign saves', () => {
  const store = storage();
  const checkpoint = { version: 1 as const, paperwork: true, opened: true, sorted: [0], carried: 2 };
  writeLobbyCheckpoint(store, checkpoint);
  expect(readLobbyCheckpoint(store)).toEqual(checkpoint);
  writeLobbyCheckpoint(store, undefined);
  expect(readLobbyCheckpoint(store)).toBeUndefined();
  expect(store.getItem('decodify.save.v1')).toBe('legacy');
  expect(store.getItem('khadok.progress.v1')).toBe('campaign');
});

test.each([
  null, {}, { version: 2 },
  { version: 1, paperwork: false, opened: true, sorted: [] },
  { version: 1, paperwork: true, opened: false, sorted: [0] },
  { version: 1, paperwork: true, opened: false, sorted: [], carried: 0 },
  { version: 1, paperwork: true, opened: true, sorted: [0, 0] },
  { version: 1, paperwork: true, opened: true, sorted: [3] },
  { version: 1, paperwork: true, opened: true, sorted: [], carried: -1 },
  { version: 1, paperwork: true, opened: true, sorted: [0], carried: 0 },
])('rejects malformed or impossible lobby checkpoint %j', value => {
  const store = storage();
  store.setItem(LOBBY_CHECKPOINT_KEY, JSON.stringify(value));
  expect(readLobbyCheckpoint(store)).toBeUndefined();
});

test('lobby remains playable when storage is unavailable, corrupt or full', () => {
  expect(readLobbyCheckpoint(null)).toBeUndefined();
  const store = storage();
  store.setItem(LOBBY_CHECKPOINT_KEY, '{');
  expect(readLobbyCheckpoint(store)).toBeUndefined();
  const broken = { getItem: () => { throw Error('blocked'); },
    setItem: () => { throw Error('full'); }, removeItem: () => { throw Error('blocked'); } };
  expect(readLobbyCheckpoint(broken)).toBeUndefined();
  expect(() => writeLobbyCheckpoint(broken, { version: 1, paperwork: false, opened: false, sorted: [] })).not.toThrow();
  expect(() => writeLobbyCheckpoint(broken, undefined)).not.toThrow();
});
