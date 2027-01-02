import type { StorageLike } from '@/systems/SaveManager';
export const campaignKeys = [
  'khadok.progress.v1',
  'khadok.street-checkpoint.v1',
  'khadok.lobby-checkpoint.v1',
] as const;
const pending = 'khadok.import-pending.v1';
export type SaveRecords = Record<(typeof campaignKeys)[number], string | null>;
export function readSaveRecords(storage: StorageLike): SaveRecords {
  return Object.fromEntries(campaignKeys.map((key) => [key, storage.getItem(key)])) as SaveRecords;
}
function restore(storage: StorageLike, records: SaveRecords): void {
  for (const key of campaignKeys)
    if (records[key] === null) storage.removeItem(key);
    else storage.setItem(key, records[key]!);
}
export function recoverInterruptedImport(storage: StorageLike): boolean {
  try {
    const raw = storage.getItem(pending);
    if (!raw) return true;
    const records = JSON.parse(raw) as SaveRecords;
    if (
      !records ||
      campaignKeys.some((key) => records[key] !== null && typeof records[key] !== 'string')
    )
      return false;
    restore(storage, records);
    storage.removeItem(pending);
    return true;
  } catch {
    return false;
  }
}
export function commitSaveRecords(
  storage: StorageLike,
  records: SaveRecords,
  backup: string,
): void {
  if (!recoverInterruptedImport(storage)) throw Error('storage');
  const before = readSaveRecords(storage),
    key = 'khadok.save-backup.' + Date.now() + '.' + Math.random().toString(36).slice(2, 8);
  // Durable backup and rollback journal precede the first campaign write.
  storage.setItem(key, backup);
  storage.setItem('khadok.save-backup.latest', key);
  storage.setItem(pending, JSON.stringify(before));
  try {
    restore(storage, records);
    storage.removeItem(pending);
  } catch {
    recoverInterruptedImport(storage);
    throw Error('storage');
  }
}
export function latestSaveBackup(storage: StorageLike): string | null {
  try {
    const key = storage.getItem('khadok.save-backup.latest');
    return key ? storage.getItem(key) : null;
  } catch {
    return null;
  }
}
