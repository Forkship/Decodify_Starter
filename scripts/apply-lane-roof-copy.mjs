import fs from 'node:fs/promises';
const copy = {
  bn: {
    roofRestSpot: 'ছাদের আড্ডা · B চাপলে একটু নাচ',
    roofOnwardSign: 'দৌড়ের পথ → · E',
    roofGoal: 'ছাদে একটু জিরিয়ে নাও। প্রস্তুত হলে E চাপো।',
    vanishLesson:
      'টুকটুকি: V চাপলে একটুক্ষণ উধাও থাকতে পারবি। তারপর ডানের সিঁড়ির দরজায় চল। নাচ ছাদে গিয়ে হবে!',
    roofArrival:
      'টুকটুকি: এই তো, ছাদে চলে আসছি। একটু দম নে। মিমো: মুরগির জন্য এত সিঁড়ি—পায়ের ব্যায়াম ফ্রি!',
    roofBoundary:
      'নিচে লেডি ডন এখনো খুঁজছেন। এখানে একটু ঘুরে দেখো, চাইলে নাচো। তৈরি হলে দুজন মিলে সামনে দৌড় দেবে।',
  },
  en: {
    roofRestSpot: 'Rooftop adda · B to dance',
    roofOnwardSign: 'Chase route → · E',
    roofGoal: 'Take a rooftop breather. Press E when ready.',
    vanishLesson:
      'Tuktuki: V makes you vanish briefly. Then take the stair door on the right. Save the dancing for the roof!',
    roofArrival:
      'Tuktuki: Rooftop. Catch your breath. Mimo: All those stairs for chicken. Free leg day!',
    roofBoundary:
      'Lady Don is still looking downstairs. Look around or have a little dance. When you’re ready, the next run starts together.',
  },
};
for (const lang of ['bn', 'en']) {
  const file = `src/khadok/locales/${lang}.json`,
    old = JSON.parse(await fs.readFile(file, 'utf8'));
  await fs.writeFile(file, JSON.stringify({ ...old, ...copy[lang] }, null, 2) + '\n');
}
