import type { StorageLike } from '@/systems/SaveManager';
import { readLobbyCheckpoint } from './lobbyState';
import { chapterTwoPreview, previewStorage } from './developmentPreview';
import { recoverInterruptedImport } from './saveTransaction';

export const KHADOK_SAVE_KEY = 'khadok.progress.v1';

interface Progress {
  version: 1;
  chapterOneCleared: boolean;
  chapterTwoCleared?: true;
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
      if(!this.storage) return false;
      const existing=JSON.parse(this.storage.getItem(KHADOK_SAVE_KEY)??'null');
      if(existing && existing.version!==1) return false;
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
      const result: Progress = {
        version: 1,
        chapterOneCleared: one,
        ...(one && raw?.pendingPortal === true ? { pendingPortal: true as const } : {}),
        ...(two ? { chapterTwoCleared: true as const } : {}),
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
