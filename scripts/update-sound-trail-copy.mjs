import fs from 'node:fs/promises';
const updates = {
  en: {
    tryRhythm: 'Try Saiful’s sound trail',
    streetObjective: 'Find Saiful and learn the shutter’s sound trail.',
    settingsNote: 'Saiful’s Sound Trail has no timer. Step-by-step help is available inside the puzzle.',
    saifulExplains: 'Saiful · “See the sounds on the shutter? Match the objects from left to right. No need to hurry.”',
    rhythmTitle: 'Saiful’s Sound Trail',
    rhythmIntro: 'Follow the sound trail to open the shutter.',
  },
  bn: {
    tryRhythm: 'সাইফুলের শব্দের পথে খেলো',
    streetObjective: 'সাইফুলকে খুঁজে শাটারের শব্দের পথটা শেখো।',
    settingsNote: 'সাইফুলের শব্দের পথে সময়ের চাপ নেই। খেলার ভেতরেই ধাপে ধাপে সাহায্য পাবে।',
    saifulExplains: 'সাইফুল: শাটারের শব্দগুলো দেখছিস? বাঁ থেকে ডানে জিনিসগুলো মেলা। তাড়াহুড়ো নেই।',
    rhythmTitle: 'সাইফুলের শব্দের পথ',
    rhythmIntro: 'শব্দের পথটা মিলিয়ে শাটার খোলো।',
  },
};
for (const [lang, copy] of Object.entries(updates)) {
  const path = `src/khadok/locales/${lang}.json`;
  const value = JSON.parse(await fs.readFile(path, 'utf8'));
  await fs.writeFile(path, JSON.stringify({ ...value, ...copy }, null, 2) + '\n');
}
