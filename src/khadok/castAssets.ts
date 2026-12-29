import mimo from './art/mimo-identity-atlas.webp';
import saiful from './art/saiful-identity-body.webp';
import saifulPortrait from './art/saiful-identity-portrait-0.webp';
import localCat from './art/local-cat.webp';
import realMimo from './art/mimo-photo-portrait.webp';
import localCatPhoto from './art/local-cat-photo.webp';
import mimoHD from './art/mimo-chapter-one-hd.webp';
import saifulHD from './art/saiful-chapter-one-hd.webp';

export const castAssets = {
  mimo: { key: 'khadok.cast.mimo', url: mimo },
  saiful: { key: 'khadok.cast.saiful', url: saiful },
  localCat: { key: 'khadok.cast.local-cat', url: localCat },
};
export const castPortraits = { saiful: saifulPortrait, mimo: realMimo, localCat: localCatPhoto };
// Chapter 2 keeps its approved exports; Chapter 1's new sheets have independent keys.
export const chapterOneCast = {
  mimo: { key: 'khadok.cast.mimo.hd', url: mimoHD },
  saiful: { key: 'khadok.cast.saiful.hd', url: saifulHD },
  localCat: castAssets.localCat,
};

import saiful0 from './art/saiful-identity-portrait-0.webp';
import saiful1 from './art/saiful-identity-portrait-1.webp';
import saiful2 from './art/saiful-identity-portrait-2.webp';
import saiful3 from './art/saiful-identity-portrait-3.webp';
import saiful4 from './art/saiful-identity-portrait-4.webp';
import saiful5 from './art/saiful-identity-portrait-5.webp';
export const saifulExpressions = [saiful0, saiful1, saiful2, saiful3, saiful4, saiful5];
