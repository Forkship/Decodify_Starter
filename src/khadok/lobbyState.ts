import type { StorageLike } from '@/systems/SaveManager';
import { chapterTwoPreview, previewStorage } from './developmentPreview';

export const LOBBY_CHECKPOINT_KEY = 'khadok.lobby-checkpoint.v1';

export interface LobbyCheckpoint {
  version: 1;
  paperwork: boolean;
  opened: boolean;
  sorted: number[];
  carried?: number;
  formStep?: number;
  inspection?: number;
  prepared?: number;
  practice?: boolean;
  practiceHits?: number;
  pounceCooldown?: number;
  postcards?: number;
  lives?:number;
  position?: { x: number; y: number };
}

export function validLobbyPosition(
  saved: Pick<LobbyCheckpoint, 'opened' | 'practice'>,
  position: unknown,
): position is { x: number; y: number } {
  const p = position as { x?: number; y?: number } | null;
  if (
    !p ||
    typeof p.x !== 'number' ||
    typeof p.y !== 'number' ||
    !Number.isFinite(p.x) ||
    !Number.isFinite(p.y)
  )
    return false;
  if (p.x < 32 || p.x > 3424 || p.y < 160 || p.y > 432) return false;
  if (!saved.opened && p.x > 790) return false;
  if (!saved.practice && p.x > 2210) return false;
  if (saved.practice && (p.x < 2290 || p.y !== 432)) return false;
  // Save only actual authored standing surfaces, never an airborne/falling state.
  return (
    p.y === 432 ||
    [
      [1040, 364],
      [1280, 314],
      [1510, 264],
    ].some(([x, y]) => p.y === y && Math.abs(p.x! - x) <= 58)
  );
}

export function readLobbyCheckpoint(storage: StorageLike | null): LobbyCheckpoint | undefined {
  try {
    const saved = JSON.parse(
      storage?.getItem(LOBBY_CHECKPOINT_KEY) ?? 'null',
    ) as Partial<LobbyCheckpoint> | null;
    if (
      saved?.version !== 1 ||
      typeof saved.paperwork !== 'boolean' ||
      typeof saved.opened !== 'boolean' ||
      !Array.isArray(saved.sorted)
    )
      return;
    const parcel = (value: unknown): value is number =>
      Number.isInteger(value) && Number(value) >= 0 && Number(value) < 3;
    if (
      saved.sorted.some((value) => !parcel(value)) ||
      new Set(saved.sorted).size !== saved.sorted.length ||
      (saved.opened && !saved.paperwork) ||
      (!saved.opened && (saved.sorted.length > 0 || saved.carried !== undefined)) ||
      (saved.carried !== undefined &&
        (!parcel(saved.carried) || saved.sorted.includes(saved.carried)))
    )
      return;
    const range = (value: unknown, max: number): boolean =>
      value === undefined ||
      (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max);
    if (
      !range(saved.formStep, 2) ||
      !range(saved.inspection, 3) ||
      !range(saved.prepared, 7) ||
      !range(saved.practiceHits, 7) ||
      !range(saved.pounceCooldown, 950) ||
      !range(saved.postcards, 7) ||
      !range(saved.lives,3) ||
      (saved.position !== undefined &&
        !validLobbyPosition({ opened: saved.opened, practice: saved.practice }, saved.position)) ||
      (saved.practice !== undefined && typeof saved.practice !== 'boolean') ||
      ((saved.inspection || saved.practice) && saved.sorted.length !== 3) ||
      (saved.formStep !== undefined && saved.paperwork !== (saved.formStep === 2)) ||
      (saved.prepared && !saved.opened) ||
      (saved.practiceHits && !saved.practice) ||
      (saved.practice && saved.inspection !== undefined && saved.inspection !== 3)
    )
      return;
    return {
      ...saved,
      version: 1,
      paperwork: saved.paperwork,
      opened: saved.opened,
      sorted: [...saved.sorted],
      carried: saved.carried,
    };
  } catch {
    return;
  }
}

export function writeLobbyCheckpoint(
  storage: StorageLike | null,
  checkpoint: LobbyCheckpoint | undefined,
): boolean {
  try {
    if (!storage) return false;
    if(checkpoint){
      const existing=JSON.parse(storage.getItem(LOBBY_CHECKPOINT_KEY)??'null');
      if(existing && existing.version!==1) return false;
    }
    if (checkpoint) storage?.setItem(LOBBY_CHECKPOINT_KEY, JSON.stringify(checkpoint));
    else storage?.removeItem(LOBBY_CHECKPOINT_KEY);
    return true;
  } catch {
    /* Storage failures must not interrupt the playable session. */
    return false;
  }
}

export function lobbyStorage(): StorageLike | null {
  if (chapterTwoPreview) return previewStorage;
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
