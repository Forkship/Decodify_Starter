import type { StorageLike } from '@/systems/SaveManager';
import { KhadokProgress, KHADOK_SAVE_KEY } from './progress';
import { readLobbyCheckpoint, LOBBY_CHECKPOINT_KEY } from './lobbyState';
import { validateStreetCheckpoint } from './streetState';
import { validateStairCheckpoint } from './stairState';
import { validateLift } from './liftState';
import { validateKitchen } from './kitchenState';
import { validateRunner } from './runnerState';
import { validMoneyIds, mergeMoney } from './campaignStats';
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
          (value.chapterThreeCleared !== undefined && value.chapterThreeCleared !== true) ||
          (value.stairs !== undefined && !validateStairCheckpoint(value.stairs)) ||
          (value.lift !== undefined && !validateLift(value.lift)) ||
          (value.kitchen !== undefined && !validateKitchen(value.kitchen)) ||
          (value.partTwo !== undefined && !validateRunner(value.partTwo)) ||
          (value.campaignCleared !== undefined && value.campaignCleared !== true) ||
          (value.kitchen &&
            !value.vanish &&
            !['practice', 'escape', 'roof'].includes(value.kitchen.phase) &&
            (value.kitchen.vanishMs > 0 || value.kitchen.vanishCooldown > 0)) ||
          (value.vanish !== undefined && value.vanish !== true) ||
          (value.chapterFiveCleared !== undefined && value.chapterFiveCleared !== true) ||
          (value.chapterFourCleared !== undefined && value.chapterFourCleared !== true) ||
          (value.shaonDefeated !== undefined && value.shaonDefeated !== true) ||
          (value.moneyIds !== undefined && !validMoneyIds(value.moneyIds)) ||
          (value.slidePunch !== undefined && value.slidePunch !== true) ||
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
    moneyIds: mergeMoney(current.moneyIds, incoming.moneyIds),
    ...(current.slidePunch || incoming.slidePunch ? { slidePunch: true } : {}),
    chapterOneCleared: current.chapterOneCleared || incoming.chapterOneCleared,
    ...(current.chapterTwoCleared || incoming.chapterTwoCleared ? { chapterTwoCleared: true } : {}),
    ...(current.chapterThreeCleared || incoming.chapterThreeCleared
      ? { chapterThreeCleared: true }
      : {}),
    ...(incoming.stairs ? { stairs: incoming.stairs } : {}),
    ...(incoming.lift ? { lift: incoming.lift } : {}),
    ...(incoming.kitchen ? { kitchen: incoming.kitchen } : {}),
    ...(incoming.partTwo ? { partTwo: incoming.partTwo } : {}),
    ...(current.campaignCleared || incoming.campaignCleared ? { campaignCleared: true } : {}),
    ...(current.vanish || incoming.vanish ? { vanish: true } : {}),
    ...(current.chapterFiveCleared || incoming.chapterFiveCleared
      ? { chapterFiveCleared: true }
      : {}),
    ...(current.chapterFourCleared || incoming.chapterFourCleared
      ? { chapterFourCleared: true }
      : {}),
    ...(current.shaonDefeated || incoming.shaonDefeated ? { shaonDefeated: true } : {}),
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
