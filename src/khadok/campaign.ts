import type { LevelDef } from '@/types';
import levelOne from '@/levels/khadok/01.json';
import levelTwo from '@/levels/khadok/02.json';
import levelThree from '@/levels/khadok/03.json';
import levelFour from '@/levels/khadok/04.json';
import levelFive from '@/levels/khadok/05.json';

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
  { number: 3, title: 'Stairway to Khadok', mode: 'solo', level: levelThree as LevelDef },
  { number: 4, title: 'Lift of Confusion', mode: 'solo', level: levelFour as LevelDef },
  { number: 5, title: 'Lady Don’s Kitchen', mode: 'solo', level: levelFive as LevelDef },
];
export const partTwo = {
  id: 'part-two',
  mode: 'duo',
  title: 'Mission Impossible Murgi — Part II',
} as const;

export const firstChapter = chapters[0].level!;
export const secondChapter = chapters[1].level!;
export const thirdChapter = chapters[2].level!;
export const fourthChapter = chapters[3].level!;
export const fifthChapter = chapters[4].level!;
