import { expect, test } from 'vitest';
import { KhadokProgress, KHADOK_SAVE_KEY } from '@/khadok/progress';
import {
  LOBBY_CHECKPOINT_KEY,
  readLobbyCheckpoint,
  writeLobbyCheckpoint,
} from '@/khadok/lobbyState';
import { exportSaveArchive, importSaveArchive } from '@/khadok/saveArchive';
import { campaignKeys, recoverInterruptedImport, latestSaveBackup } from '@/khadok/saveTransaction';
function store() {
  const entries = new Map<string, string>();
  return {
    entries,
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => {
      entries.set(key, value);
    },
    removeItem: (key: string) => {
      entries.delete(key);
    },
  };
}
test('atomic portal intent preserves rewards before the destination checkpoint and clears only on acknowledgement', () => {
  const s = store(),
    progress = new KhadokProgress(s);
  progress.completeChapterOne(8, true, true);
  expect(JSON.parse(s.getItem(KHADOK_SAVE_KEY)!)).toMatchObject({
    chapterOneCleared: true,
    pendingPortal: true,
    bestFish: 8,
    story: { helpedLocalCat: true },
  });
  const reloaded = new KhadokProgress(s);
  expect(reloaded.pendingPortal).toBe(true);
  expect(
    writeLobbyCheckpoint(s, {
      version: 1,
      paperwork: false,
      opened: false,
      sorted: [],
      position: { x: 112, y: 432 },
    }),
  ).toBe(true);
  reloaded.acknowledgePortal();
  expect(new KhadokProgress(s).pendingPortal).toBe(false);
  expect(readLobbyCheckpoint(s)?.position).toEqual({ x: 112, y: 432 });
  expect(new KhadokProgress(s).echoMeow).toBe(true);
});
test('failed durable completion reports failure while retaining its earned session reward',()=>{
 const s=store();s.setItem('khadok.street-checkpoint.v1','previous checkpoint');
 const p=new KhadokProgress({...s,setItem:()=>{throw Error('quota');}});
 expect(p.completeChapterOne(8,true,true)).toBe(false);
 expect(p.snapshot).toMatchObject({chapterOneCleared:true,bestFish:8,pendingPortal:true});
 expect(s.getItem('khadok.street-checkpoint.v1')).toBe('previous checkpoint');
});
test('automatic handoff writes never overwrite unknown future campaign or lobby formats',()=>{
 const s=store(),future=JSON.stringify({version:2,ownerData:'retain'});
 s.setItem(KHADOK_SAVE_KEY,future);s.setItem(LOBBY_CHECKPOINT_KEY,future);
 expect(new KhadokProgress(s).completeChapterOne(4,true,true)).toBe(false);
 expect(writeLobbyCheckpoint(s,{version:1,paperwork:false,opened:false,sorted:[]})).toBe(false);
 expect(s.getItem(KHADOK_SAVE_KEY)).toBe(future);expect(s.getItem(LOBBY_CHECKPOINT_KEY)).toBe(future);
});
test.each([
  { x: 900, y: 432 },
  { x: 100, y: 300 },
  { x: 4000, y: 432 },
  { x: NaN, y: 432 },
  { x: 100, y: 0 },
])('rejects unsafe/airborne pre-grille saved position %j', (position) => {
  const s = store();
  s.setItem(
    LOBBY_CHECKPOINT_KEY,
    JSON.stringify({ version: 1, paperwork: false, opened: false, sorted: [], position }),
  );
  expect(readLobbyCheckpoint(s)).toBeUndefined();
});
test('preserves legacy checkpoints and standing shelf positions', () => {
  const s = store();
  for (const position of [
    undefined,
    { x: 1040, y: 364 },
    { x: 1280, y: 314 },
    { x: 1510, y: 264 },
  ]) {
    writeLobbyCheckpoint(s, { version: 1, paperwork: true, opened: true, sorted: [0], position });
    expect(readLobbyCheckpoint(s)).toBeDefined();
  }
});
test('portable save imports retain earned rewards and a downloadable pre-import backup', () => {
  const source = store(),
    destination = store();
  new KhadokProgress(source).completeChapterOne(4, true, true);
  writeLobbyCheckpoint(source, {
    version: 1,
    paperwork: true,
    opened: true,
    sorted: [0],
    carried: 1,
    position: { x: 1140, y: 432 },
  });
  const old = new KhadokProgress(destination);
  old.completeChapterOne(11, false);
  old.completeChapterTwo();
  importSaveArchive(destination, exportSaveArchive(source));
  const result = new KhadokProgress(destination);
  expect(result.pounce).toBe(true);
  expect(result.snapshot.bestFish).toBe(11);
  expect(result.snapshot.story.helpedLocalCat).toBe(true);
  expect(readLobbyCheckpoint(destination)?.position).toEqual({ x: 1140, y: 432 });
  expect(JSON.parse(latestSaveBackup(destination)!).records[KHADOK_SAVE_KEY]).toContain(
    'chapterTwoCleared',
  );
});
test('rejects unknown versions and malformed imports without changing campaign keys', () => {
  const s = store();
  new KhadokProgress(s).completeChapterOne(5, true);
  const before = exportSaveArchive(s);
  for (const text of [
    '{',
    JSON.stringify({ format: 'khadok-save', version: 2, records: {} }),
    JSON.stringify({
      format: 'khadok-save',
      version: 1,
      records: Object.fromEntries(campaignKeys.map((key) => [key, '{}'])),
    }),
  ])
    expect(() => importSaveArchive(s, text)).toThrow();
  expect(JSON.parse(exportSaveArchive(s)).records).toEqual(JSON.parse(before).records);
});
test('failed import rolls back campaign values and interrupted journal recovers on reload', () => {
  const s = store(),
    donor = store();
  new KhadokProgress(s).completeChapterOne(8, true);
  new KhadokProgress(donor).completeChapterOne(2, false);
  writeLobbyCheckpoint(donor, { version: 1, paperwork: true, opened: true, sorted: [] });
  const before = JSON.parse(exportSaveArchive(s)).records;
  let fail = true;
  const flaky = {
    ...s,
    setItem: (key: string, value: string) => {
      if (key === LOBBY_CHECKPOINT_KEY && fail) {
        fail = false;
        throw Error('quota');
      }
      s.setItem(key, value);
    },
  };
  expect(() => importSaveArchive(flaky, exportSaveArchive(donor))).toThrow();
  expect(JSON.parse(exportSaveArchive(s)).records).toEqual(before);
  s.setItem('khadok.import-pending.v1', JSON.stringify(before));
  s.setItem(KHADOK_SAVE_KEY, 'corrupt');
  expect(recoverInterruptedImport(s)).toBe(true);
  expect(JSON.parse(exportSaveArchive(s)).records).toEqual(before);
});
