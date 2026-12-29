import type { StorageLike } from '@/systems/SaveManager';
import { KhadokProgress, KHADOK_SAVE_KEY } from './progress';
import { readLobbyCheckpoint, LOBBY_CHECKPOINT_KEY } from './lobbyState';
import { validateStreetCheckpoint } from './streetState';
import {
  campaignKeys,
  readSaveRecords,
  commitSaveRecords,
  type SaveRecords,
} from './saveTransaction';
export function exportSaveArchive(storage: StorageLike): string {
  return JSON.stringify(
    {
      format: 'khadok-save',
      version: 1,
      exportedAt: new Date().toISOString(),
      records: readSaveRecords(storage),
    },
    null,
    2,
  );
}
export function importSaveArchive(storage: StorageLike, text: string): void {
  if (text.length > 131072) throw Error('invalid');
  let archive: any;
  try {
    archive = JSON.parse(text);
  } catch {
    throw Error('invalid');
  }
  if (
    archive?.format !== 'khadok-save' ||
    archive.version !== 1 ||
    !archive.records ||
    Object.keys(archive.records).length !== 3 ||
    campaignKeys.some(
      (key) => archive.records[key] !== null && typeof archive.records[key] !== 'string',
    )
  )
    throw Error('invalid');
  const donor = archive.records as SaveRecords;
  const memory = (records: SaveRecords): StorageLike => ({
    getItem: (key) => records[key as keyof SaveRecords] ?? null,
    setItem: (key, value) => {
      records[key as keyof SaveRecords] = value;
    },
    removeItem: (key) => {
      records[key as keyof SaveRecords] = null;
    },
  });
  for (const key of campaignKeys)
    if (donor[key] !== null) {
      let value: any;
      try {
        value = JSON.parse(donor[key]!);
      } catch {
        throw Error('invalid');
      }
      if (key === KHADOK_SAVE_KEY) {
        if (
          value?.version !== 1 ||
          typeof value.chapterOneCleared !== 'boolean' ||
          !Number.isSafeInteger(value.bestFish) ||
          value.bestFish < 0 ||
          typeof value.story?.helpedLocalCat !== 'boolean' ||
          (value.chapterTwoCleared !== undefined && value.chapterTwoCleared !== true) ||
          (value.pendingPortal !== undefined && value.pendingPortal !== true)
        )
          throw Error('invalid');
      } else if (key === LOBBY_CHECKPOINT_KEY) {
        if (!readLobbyCheckpoint(memory({ ...donor }))) throw Error('invalid');
      } else if (!validateStreetCheckpoint(value)) throw Error('invalid');
    }
  const before = readSaveRecords(storage),
    existingRaw = before[KHADOK_SAVE_KEY] ? JSON.parse(before[KHADOK_SAVE_KEY]!) : null;
  if (existingRaw && existingRaw.version !== 1) throw Error('invalid');
  const current = new KhadokProgress(memory({ ...before })).snapshot,
    incoming = new KhadokProgress(memory({ ...donor })).snapshot;
  const progress = {
    ...existingRaw,
    ...current,
    chapterOneCleared: current.chapterOneCleared || incoming.chapterOneCleared,
    ...(current.chapterTwoCleared || incoming.chapterTwoCleared ? { chapterTwoCleared: true } : {}),
    ...(current.pendingPortal || incoming.pendingPortal ? { pendingPortal: true } : {}),
    bestFish: Math.max(current.bestFish, incoming.bestFish),
    story: {
      ...existingRaw?.story,
      helpedLocalCat: current.story.helpedLocalCat || incoming.story.helpedLocalCat,
    },
  };
  const after = { ...before, [KHADOK_SAVE_KEY]: JSON.stringify(progress) };
  // A supplied checkpoint intentionally becomes the imported resume point; the
  // destination's earlier state remains downloadable as a durable backup.
  for (const key of campaignKeys.slice(1)) if (donor[key] !== null) after[key] = donor[key];
  commitSaveRecords(storage, after, exportSaveArchive(storage));
}
