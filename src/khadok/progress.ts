import type { StorageLike } from '@/systems/SaveManager';
import { readLobbyCheckpoint } from './lobbyState';
import { chapterTwoPreview, previewStorage } from './developmentPreview';
import { recoverInterruptedImport } from './saveTransaction';
import { freshStairCheckpoint, validateStairCheckpoint, type StairCheckpoint } from './stairState';
import { mergeMoney, validMoneyIds } from './campaignStats';
import { freshLift, validateLift, type LiftCheckpoint } from './liftState';
import { freshKitchen, validateKitchen, type KitchenCheckpoint } from './kitchenState';
import { freshRunner, validateRunner, type RunnerSave } from './runnerState';

export const KHADOK_SAVE_KEY = 'khadok.progress.v1';

interface Progress {
  version: 1;
  chapterOneCleared: boolean;
  chapterTwoCleared?: true;
  chapterThreeCleared?: true;
  stairs?: StairCheckpoint;
  lift?: LiftCheckpoint;
  chapterFourCleared?: true;
  shaonDefeated?: true;
  kitchen?: KitchenCheckpoint;
  vanish?: true;
  chapterFiveCleared?: true;
  partTwo?: RunnerSave;
  campaignCleared?: true;
  moneyIds?: string[];
  slidePunch?: true;
  pendingPortal?: true;
  bestFish: number;
  story: { helpedLocalCat: boolean };
}

const empty = (): Progress => ({
  version: 1,
  chapterOneCleared: false,
  bestFish: 0,
  story: { helpedLocalCat: false },
});

export class KhadokProgress {
  private data: Progress;

  constructor(private storage: StorageLike | null) {
    this.data = this.read();
  }

  get echoMeow(): boolean {
    return this.data.chapterOneCleared;
  }

  refresh(): void {
    const latest = this.read();
    // Earned progress remains available in this session even if storage is
    // blocked/full, or another tab still has an older summary.
    this.data = {
      ...latest,
      ...((latest.partTwo ?? this.data.partTwo)
        ? { partTwo: latest.partTwo ?? this.data.partTwo }
        : {}),
      ...(latest.campaignCleared || this.data.campaignCleared
        ? { campaignCleared: true as const }
        : {}),
      ...((latest.kitchen ?? this.data.kitchen)
        ? { kitchen: latest.kitchen ?? this.data.kitchen }
        : {}),
      ...(latest.vanish || this.data.vanish ? { vanish: true as const } : {}),
      ...(latest.chapterFiveCleared || this.data.chapterFiveCleared
        ? { chapterFiveCleared: true as const }
        : {}),
      ...(latest.shaonDefeated || this.data.shaonDefeated ? { shaonDefeated: true as const } : {}),
      ...((latest.lift ?? this.data.lift) ? { lift: latest.lift ?? this.data.lift } : {}),
      ...(latest.chapterFourCleared || this.data.chapterFourCleared
        ? { chapterFourCleared: true as const }
        : {}),
      moneyIds: mergeMoney(latest.moneyIds, this.data.moneyIds),
      ...(latest.slidePunch || this.data.slidePunch ? { slidePunch: true as const } : {}),
      ...((latest.stairs ?? this.data.stairs) ? { stairs: latest.stairs ?? this.data.stairs } : {}),
      ...(latest.chapterThreeCleared || this.data.chapterThreeCleared
        ? { chapterThreeCleared: true as const }
        : {}),
      chapterOneCleared: latest.chapterOneCleared || this.data.chapterOneCleared,
      ...(latest.chapterTwoCleared || this.data.chapterTwoCleared
        ? { chapterTwoCleared: true as const }
        : {}),
      bestFish: Math.max(latest.bestFish, this.data.bestFish),
      story: { helpedLocalCat: latest.story.helpedLocalCat || this.data.story.helpedLocalCat },
      ...(latest.pendingPortal || this.data.pendingPortal ? { pendingPortal: true as const } : {}),
    };
  }

  get pounce(): boolean {
    return this.data.chapterTwoCleared === true;
  }
  get money(): number {
    return this.data.moneyIds?.length ?? 0;
  }
  get slidePunch(): boolean {
    return this.data.slidePunch === true;
  }
  hasMoney(id: string): boolean {
    return this.data.moneyIds?.includes(id) === true;
  }
  collectMoney(id: string): boolean {
    if (!validMoneyIds([id])) return false;
    const ids = mergeMoney(this.read().moneyIds, this.data.moneyIds);
    if (ids.includes(id)) {
      this.data.moneyIds = ids;
      return false;
    }
    this.data.moneyIds = [...ids, id];
    this.write();
    return true;
  }
  unlockSlidePunch(): void {
    if (!this.pounce) return;
    this.data.slidePunch = true;
    this.write();
  }

  get stairs(): StairCheckpoint | undefined {
    return this.data.stairs ? structuredClone(this.data.stairs) : undefined;
  }
  get athleteRibbon(): boolean {
    return this.data.chapterThreeCleared === true;
  }
  get liftUnlocked(): boolean {
    return (
      (this.data.shaonDefeated === true || this.data.stairs?.boss?.defeated === true) &&
      this.slidePunch
    );
  }
  get lift(): LiftCheckpoint | undefined {
    return this.data.lift ? structuredClone(this.data.lift) : undefined;
  }
  get scentSense(): boolean {
    return this.data.chapterFourCleared === true;
  }
  get kitchenUnlocked(): boolean {
    return this.scentSense && this.liftUnlocked;
  }
  get kitchen(): KitchenCheckpoint | undefined {
    return this.data.kitchen ? structuredClone(this.data.kitchen) : undefined;
  }
  get vanish(): boolean {
    return this.data.vanish === true;
  }
  get rooftopReached(): boolean {
    return this.data.chapterFiveCleared === true;
  }
  get partTwo(): RunnerSave | undefined {
    return this.data.partTwo ? structuredClone(this.data.partTwo) : undefined;
  }
  get campaignCleared() {
    return this.data.campaignCleared === true;
  }
  beginPartTwo() {
    if (!this.rooftopReached) return false;
    this.data.partTwo ??= freshRunner();
    return this.write();
  }
  savePartTwo(cp: RunnerSave) {
    const valid = validateRunner(cp);
    if (!valid || !this.rooftopReached) return false;
    this.data.partTwo = valid;
    if (valid.stage === 'ending') this.data.campaignCleared = true;
    return this.write();
  }
  beginKitchen(): boolean {
    if (!this.kitchenUnlocked) return false;
    this.data.kitchen ??= freshKitchen();
    return this.write();
  }
  saveKitchen(cp: KitchenCheckpoint): boolean {
    const valid = validateKitchen(cp);
    if (!valid || !this.kitchenUnlocked) return false;
    if (
      !this.vanish &&
      !['practice', 'escape', 'roof'].includes(valid.phase) &&
      (valid.vanishMs > 0 || valid.vanishCooldown > 0)
    )
      return false;
    this.data.kitchen = valid;
    if (['practice', 'escape', 'roof'].includes(valid.phase)) this.data.vanish = true;
    if (valid.phase === 'roof') this.data.chapterFiveCleared = true;
    return this.write();
  }
  beginLift(): boolean {
    if (!this.liftUnlocked) return false;
    this.data.lift ??= freshLift();
    return this.write();
  }
  saveLift(checkpoint: LiftCheckpoint): boolean {
    const valid = validateLift(checkpoint);
    if (!valid || !this.liftUnlocked) return false;
    const latest = this.read();
    this.data = {
      ...latest,
      ...this.data,
      lift: valid,
      bestFish: Math.max(latest.bestFish, this.data.bestFish),
      ...(latest.chapterFourCleared || this.data.chapterFourCleared || valid.stage === 3
        ? { chapterFourCleared: true as const }
        : {}),
    };
    return this.write();
  }
  beginStairs(): boolean {
    if (!this.pounce) return false;
    this.data.stairs ??= freshStairCheckpoint();
    return this.write();
  }
  saveStairs(checkpoint: StairCheckpoint): boolean {
    const valid = validateStairCheckpoint(checkpoint);
    if (!this.pounce || !valid) return false;
    const previous = this.read();
    this.data = {
      ...previous,
      ...this.data,
      stairs: valid,
      ...(previous.shaonDefeated || this.data.shaonDefeated || valid.boss?.defeated
        ? { shaonDefeated: true as const }
        : {}),
      ...(previous.chapterThreeCleared || this.data.chapterThreeCleared || valid.stage === 8
        ? { chapterThreeCleared: true as const }
        : {}),
      bestFish: Math.max(previous.bestFish, this.data.bestFish),
    };
    return this.write();
  }

  get pendingPortal(): boolean {
    return this.data.pendingPortal === true;
  }

  acknowledgePortal(): void {
    delete this.data.pendingPortal;
    this.write();
  }

  get snapshot(): Progress {
    return { ...this.data, story: { ...this.data.story } };
  }

  completeChapterOne(fish: number, helpedLocalCat: boolean, portal = false): boolean {
    const previous = this.read();
    this.data = {
      ...previous,
      ...this.data,
      version: 1,
      chapterOneCleared: true,
      ...(portal || this.data.pendingPortal || previous.pendingPortal
        ? { pendingPortal: true as const }
        : {}),
      ...(this.data.chapterTwoCleared || previous.chapterTwoCleared
        ? { chapterTwoCleared: true as const }
        : {}),
      bestFish: Math.max(this.data.bestFish, previous.bestFish, fish),
      story: {
        helpedLocalCat:
          this.data.story.helpedLocalCat || previous.story.helpedLocalCat || helpedLocalCat,
      },
    };
    return this.write();
  }

  completeChapterTwo(): void {
    if (!this.echoMeow) return;
    // Another tab may have improved Chapter 1 since this scene was loaded.
    const previous = this.read();
    this.data = {
      ...this.data,
      chapterTwoCleared: true,
      bestFish: Math.max(this.data.bestFish, previous.bestFish),
      story: { helpedLocalCat: this.data.story.helpedLocalCat || previous.story.helpedLocalCat },
    };
    this.write();
  }

  private write(): boolean {
    try {
      if (!this.storage) return false;
      const existing = JSON.parse(this.storage.getItem(KHADOK_SAVE_KEY) ?? 'null');
      if (existing && existing.version !== 1) return false;
      this.data.moneyIds = mergeMoney(
        validMoneyIds(existing?.moneyIds) ? existing.moneyIds : [],
        this.data.moneyIds,
      );
      this.data.bestFish = Math.max(
        this.data.bestFish,
        Number.isSafeInteger(existing?.bestFish) && existing.bestFish >= 0 ? existing.bestFish : 0,
      );
      if (existing?.shaonDefeated === true) this.data.shaonDefeated = true;
      if (existing?.slidePunch === true) this.data.slidePunch = true;
      if (
        existing?.chapterFourCleared === true &&
        this.data.shaonDefeated &&
        this.data.chapterTwoCleared
      )
        this.data.chapterFourCleared = true;
      if (existing?.vanish === true) this.data.vanish = true;
      if (existing?.chapterFiveCleared === true) this.data.chapterFiveCleared = true;
      if (existing?.campaignCleared === true) this.data.campaignCleared = true;
      this.storage?.setItem(KHADOK_SAVE_KEY, JSON.stringify(this.data));
      return true;
    } catch {
      // Private-mode and quota failures keep progress available for this session.
      return false;
    }
  }

  private read(): Progress {
    try {
      const raw = JSON.parse(
        this.storage?.getItem(KHADOK_SAVE_KEY) ?? 'null',
      ) as Partial<Progress> | null;
      if (raw && raw.version !== 1) return empty();
      // A validated lobby checkpoint can only be earned after Chapter 1. Recover
      // that prerequisite when an older/interrupted save lost its summary flag.
      // Never infer completion from fish, an arbitrary string or a future schema.
      const lobby = readLobbyCheckpoint(this.storage);
      const one = raw?.chapterOneCleared === true || raw?.chapterTwoCleared === true || !!lobby;
      const two = raw?.chapterTwoCleared === true || lobby?.practice === true;
      const four =
        two &&
        (raw?.shaonDefeated === true || validateStairCheckpoint(raw?.stairs)?.boss?.defeated) &&
        (raw?.chapterFourCleared === true || validateLift(raw?.lift)?.stage === 3);
      const kitchen = four ? validateKitchen(raw?.kitchen) : undefined;
      const five = four && (raw?.chapterFiveCleared === true || kitchen?.phase === 'roof');
      const partTwo = five ? validateRunner(raw?.partTwo) : undefined;
      const result: Progress = {
        version: 1,
        chapterOneCleared: one,
        ...(partTwo ? { partTwo } : {}),
        ...(five && (raw?.campaignCleared === true || partTwo?.stage === 'ending')
          ? { campaignCleared: true as const }
          : {}),
        ...(kitchen ? { kitchen } : {}),
        ...(four &&
        (raw?.vanish === true ||
          (kitchen && ['practice', 'escape', 'roof'].includes(kitchen.phase)))
          ? { vanish: true as const }
          : {}),
        ...(four && (raw?.chapterFiveCleared === true || kitchen?.phase === 'roof')
          ? { chapterFiveCleared: true as const }
          : {}),
        moneyIds: validMoneyIds(raw?.moneyIds) ? [...raw.moneyIds] : [],
        ...(two && (raw?.slidePunch === true || validateStairCheckpoint(raw?.stairs)?.boss?.learned)
          ? { slidePunch: true as const }
          : {}),
        ...(one && raw?.pendingPortal === true ? { pendingPortal: true as const } : {}),
        ...(two ? { chapterTwoCleared: true as const } : {}),
        ...(two && raw?.chapterThreeCleared === true ? { chapterThreeCleared: true as const } : {}),
        ...(two && validateStairCheckpoint(raw?.stairs)
          ? { stairs: validateStairCheckpoint(raw?.stairs) }
          : {}),
        ...(two &&
        (raw?.shaonDefeated === true || validateStairCheckpoint(raw?.stairs)?.boss?.defeated)
          ? { shaonDefeated: true as const }
          : {}),
        ...(two &&
        (raw?.shaonDefeated === true || validateStairCheckpoint(raw?.stairs)?.boss?.defeated) &&
        validateLift(raw?.lift)
          ? { lift: validateLift(raw?.lift) }
          : {}),
        ...(two &&
        (raw?.shaonDefeated === true || validateStairCheckpoint(raw?.stairs)?.boss?.defeated) &&
        (raw?.chapterFourCleared === true || validateLift(raw?.lift)?.stage === 3)
          ? { chapterFourCleared: true as const }
          : {}),
        bestFish: Number.isSafeInteger(raw?.bestFish) && raw!.bestFish! >= 0 ? raw!.bestFish! : 0,
        story: { helpedLocalCat: raw?.story?.helpedLocalCat === true },
      };
      if (one && (!raw?.chapterOneCleared || (two && !raw?.chapterTwoCleared))) {
        try {
          this.storage?.setItem(KHADOK_SAVE_KEY, JSON.stringify({ ...raw, ...result }));
        } catch {
          /* Retain repaired session state if writes are unavailable. */
        }
      }
      return result;
    } catch {
      return empty();
    }
  }
}

function browserStorage(): StorageLike | null {
  if (chapterTwoPreview) return previewStorage;
  try {
    const storage = globalThis.localStorage ?? null;
    if (storage) recoverInterruptedImport(storage);
    return storage;
  } catch {
    return null;
  }
}

export const khadokProgress = new KhadokProgress(browserStorage());
