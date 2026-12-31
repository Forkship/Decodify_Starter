import type { Difficulty } from './difficulty';
import type { TilePoint } from '@/types';
import { firstChapter } from './campaign';

export const fishTrail: readonly TilePoint[] = [
  { x: 8, y: 13 },
  { x: 18, y: 11 },
  { x: 26, y: 11 },
  { x: 37, y: 13 },
  { x: 42, y: 11 },
  { x: 51, y: 10 },
  { x: 74, y: 11 },
  { x: 96, y: 11 },
];
export const streetCheckpoints: readonly TilePoint[] = [
  { x: 30, y: 13 },
  { x: 61, y: 13 },
  { x: 78, y: 13 },
];
export const localCatTile: TilePoint = { x: 22, y: 13 };
export const saifulTile: TilePoint = { x: 83, y: 13 };
export const beatsToClear = 3;
export const STREET_LIVES = 3;
export const brassGateTile: TilePoint = { x: 104, y: 13 };
export const yardCheckpoints: readonly TilePoint[] = [
  { x: 111, y: 13 },
  { x: 139, y: 13 },
];
export const yardBells: readonly TilePoint[] = [
  { x: 126, y: 10 },
  { x: 160, y: 13 },
];
export const yardFish: readonly TilePoint[] = [
  { x: 134, y: 9 },
  { x: 154, y: 10 },
  { x: 162, y: 13 },
];

export interface StreetCheckpoint {
  tile: TilePoint;
  fish: number[];
  helpedLocalCat: boolean;
  solvedRhythm: boolean;
  gateOpened?: boolean;
  mastered?: boolean;
  bells?: number;
  lives?: number;
  rhythm?: { round: number; hits: number; misses: number; assisted: boolean };
}

const initialCheckpoint = (): StreetCheckpoint => ({
  tile: firstChapter.playerStart,
  fish: [],
  helpedLocalCat: false,
  solvedRhythm: false,
});

export class StreetRun {
  readonly fish: Set<number>;
  helpedLocalCat: boolean;
  solvedRhythm: boolean;
  gateOpened: boolean;
  mastered: boolean;
  bells: number;
  lives: number;
  private saved: StreetCheckpoint;

  constructor(saved = initialCheckpoint()) {
    this.saved = { ...saved, tile: { ...saved.tile }, fish: [...saved.fish] };
    this.fish = new Set(saved.fish);
    this.helpedLocalCat = saved.helpedLocalCat;
    this.solvedRhythm = saved.solvedRhythm;
    this.gateOpened = saved.gateOpened === true;
    this.mastered = saved.mastered === true;
    this.bells = saved.bells ?? 0;
    this.lives = Number.isInteger(saved.lives) && saved.lives! >= 0 && saved.lives! <= STREET_LIVES
      ? saved.lives! : STREET_LIVES;
  }

  get checkpoint(): StreetCheckpoint {
    return { ...this.saved, tile: { ...this.saved.tile }, fish: [...this.saved.fish] };
  }

  loseLife(): number {
    this.lives = Math.max(0, this.lives - 1);
    this.saved = { ...this.saved, lives: this.lives };
    return this.lives;
  }

  refillLives(): void {
    this.lives = STREET_LIVES;
    this.saved = { ...this.saved, lives: this.lives };
  }

  ringBell(index: number): boolean {
    if (index < 0 || index >= yardBells.length || this.bells & (1 << index)) return false;
    this.bells |= 1 << index;
    this.saved = { ...this.saved, bells: this.bells, fish: [...this.fish] };
    return true;
  }

  get bellsRung(): number {
    return Number(Boolean(this.bells & 1)) + Number(Boolean(this.bells & 2));
  }

  unlockGate(): void {
    this.gateOpened = true;
    this.saved = { ...this.saved, gateOpened: true, fish: [...this.fish] };
  }

  saveRhythm(rhythm: StreetCheckpoint['rhythm']): void {
    this.saved = { ...this.saved, rhythm, helpedLocalCat: this.helpedLocalCat };
  }

  reachCheckpoint(tile: TilePoint): boolean {
    if (tile.x <= this.saved.tile.x) return false;
    this.saved = {
      ...this.saved,
      tile: { ...tile },
      fish: [...this.fish],
      helpedLocalCat: this.helpedLocalCat,
      solvedRhythm: this.solvedRhythm,
      gateOpened: this.gateOpened,
      mastered: this.mastered,
      bells: this.bells,
    };
    return true;
  }
}

const patterns: Record<Difficulty, readonly (readonly number[])[]> = {
  relaxed: [[460, 460, 460]],
  normal: [
    [460, 460, 460],
    [320, 730, 410, 580],
    [480, 290, 720, 360, 540],
  ],
  hard: [
    [460, 460, 460],
    [260, 730, 350, 610],
    [480, 290, 720, 360, 540],
  ],
};
const baseWindows: Record<Difficulty, number> = { relaxed: 680, normal: 590, hard: 350 };

export class StreetRhythm {
  private readonly rounds: readonly (readonly number[])[];
  private readonly window: number;
  private elapsed = 0;
  round = 0;
  hits = 0;
  misses = 0;

  constructor(mode: Difficulty = 'normal', saved?: StreetCheckpoint['rhythm']) {
    this.rounds = patterns[mode];
    this.window = baseWindows[mode];
    if (
      saved &&
      Number.isInteger(saved.round) &&
      saved.round >= 0 &&
      saved.round < this.rounds.length &&
      Number.isInteger(saved.hits) &&
      saved.hits >= 0 &&
      saved.hits < this.rounds[saved.round].length
    ) {
      this.round = saved.round;
      this.hits = saved.hits;
      this.misses = Math.max(0, saved.misses || 0);
    }
  }

  private get cueLength(): number {
    return this.window * (this.round === 0 ? 1 : this.round === 1 ? 0.78 : 0.64);
  }
  get timing(): 'early' | 'late' {
    const lead = this.rounds[this.round]?.[this.hits] ?? 0;
    return this.elapsed % (lead + this.cueLength + 150) < lead ? 'early' : 'late';
  }
  get totalRounds(): number {
    return this.rounds.length;
  }
  get target(): number {
    return this.rounds[this.round]?.length ?? 0;
  }
  get complete(): boolean {
    return this.round >= this.totalRounds;
  }
  get cueOpen(): boolean {
    const lead = this.rounds[this.round]?.[this.hits];
    if (lead === undefined) return false;
    const length = this.cueLength;
    const phase = this.elapsed % (lead + length + 150);
    return phase >= lead && phase < lead + length;
  }

  step(delta: number): void {
    this.elapsed += Math.min(delta, 100);
  }
  demonstrationLead(index: number): number {
    return this.rounds[this.round]?.[index] ?? 460;
  }
  resetClock(): void {
    this.elapsed = 0;
  }

  tap(untimed: boolean): boolean {
    if (this.complete) return false;
    if (!untimed && !this.cueOpen) {
      this.misses++;
      this.elapsed = 0;
      return false;
    }
    this.hits++;
    this.elapsed = 0;
    if (this.hits === this.target) {
      this.round++;
      if (!this.complete) this.hits = 0;
    }
    return true;
  }
}

const STREET_SAVE_KEY = 'khadok.street-checkpoint.v1';
let currentCheckpoint: StreetCheckpoint | null | undefined;
export function forgetStreetCheckpoint(): void {
  currentCheckpoint = undefined;
}

export function readStreetCheckpoint(): StreetCheckpoint | null {
  if (currentCheckpoint !== undefined) return currentCheckpoint;
  try {
    currentCheckpoint = validateStreetCheckpoint(
      JSON.parse(localStorage.getItem(STREET_SAVE_KEY) ?? 'null'),
    );
    return currentCheckpoint;
  } catch {
    return null;
  }
}

export function validateStreetCheckpoint(value: unknown): StreetCheckpoint | null {
  try {
    const raw = value as Partial<StreetCheckpoint> | null;
    if (!raw || typeof raw.solvedRhythm !== 'boolean' || typeof raw.helpedLocalCat !== 'boolean')
      return null;
    const candidates = raw.solvedRhythm
      ? [saifulTile, ...(raw.gateOpened ? yardCheckpoints : [])]
      : [firstChapter.playerStart, ...streetCheckpoints];
    const tile = candidates.find((point) => point.x === raw.tile?.x && point.y === raw.tile?.y);
    if (
      !tile ||
      !Array.isArray(raw.fish) ||
      raw.fish.some(
        (id) => !Number.isInteger(id) || id < 0 || id >= fishTrail.length + yardFish.length,
      )
    )
      return null;
    return {
      rhythm: raw.rhythm && typeof raw.rhythm === 'object' ? raw.rhythm : undefined,
      ...(raw.lives !== undefined ? { lives: Number.isInteger(raw.lives) && raw.lives >= 0 && raw.lives <= STREET_LIVES ? raw.lives : STREET_LIVES } : {}),
      tile,
      fish: [...new Set(raw.fish)],
      helpedLocalCat: raw.helpedLocalCat,
      solvedRhythm: raw.solvedRhythm,
      gateOpened: raw.solvedRhythm && raw.gateOpened === true,
      mastered: raw.solvedRhythm && raw.mastered === true,
      bells:
        raw.gateOpened &&
        typeof raw.bells === 'number' &&
        Number.isInteger(raw.bells) &&
        raw.bells >= 0 &&
        raw.bells <= 3
          ? raw.bells
          : 0,
    };
  } catch {
    return null;
  }
}

export function writeStreetCheckpoint(checkpoint: StreetCheckpoint | null): void {
  currentCheckpoint = checkpoint;
  try {
    if (checkpoint) localStorage.setItem(STREET_SAVE_KEY, JSON.stringify(checkpoint));
    else localStorage.removeItem(STREET_SAVE_KEY);
  } catch {
    // Browser storage can be unavailable. Continue remains available in this session.
  }
}
