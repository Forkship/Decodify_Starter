import type { LevelDef } from '@/types';
import levelOne from '@/levels/khadok/01.json';
import levelTwo from '@/levels/khadok/02.json';

export const KHADOK_TITLE = 'Journey of Mimo Tuktuki Khadok';
export const KHADOK_SCENE = 'Khadok';
export const LOBBY_SCENE = 'KhadokLobby';

export interface Chapter {
  number: number;
  title: string;
  mode: 'solo' | 'duo';
  level?: LevelDef;
}

export const chapters: readonly Chapter[] = [
  { number: 1, title: 'The Smell of Destiny', mode: 'solo', level: levelOne as LevelDef },
  { number: 2, title: 'Darwan Mama’s Department', mode: 'solo', level: levelTwo as LevelDef },
  { number: 3, title: 'Stairway to Khadok', mode: 'solo' },
  { number: 4, title: 'Lift of Confusion', mode: 'solo' },
  { number: 5, title: 'Queen Mother’s Kingdom', mode: 'solo' },
  { number: 6, title: 'Double Trouble', mode: 'duo' },
  { number: 7, title: 'The Roof of Destiny', mode: 'duo' },
  { number: 8, title: 'The Great Khadok Descent', mode: 'duo' },
  { number: 9, title: 'The Last Bus', mode: 'duo' },
  { number: 10, title: 'The Grand Khadok Finale', mode: 'duo' },
];

export const firstChapter = chapters[0].level!;
export const secondChapter = chapters[1].level!;
