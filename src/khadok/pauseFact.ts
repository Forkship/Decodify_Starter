import { language } from './localization';
let previous = -1;
const facts = [
  [
    'মিমোর মাছ চুরি ধরা পড়ে। আত্মবিশ্বাস ধরা পড়ে না।',
    'Mimo gets caught stealing fish. His confidence escapes.',
  ],
  [
    'বিছানায় দুষ্টুমি করে মিমো। পরিষ্কার করার সময় সে ঘুমায়।',
    'Mimo makes a mess on the bed, then sleeps through cleanup.',
  ],
  [
    'ফ্রিজের দরজা খুললেই মিমোর ঘুম ভাঙে। অ্যালার্মে না।',
    'The fridge wakes Mimo. The alarm has no such power.',
  ],
  ['মিমো বলে, ওই মাছটা এমনিতেই আমার দিকে তাকাইছিল।', 'Mimo says the fish looked at him first.'],
  [
    'দুই খাদক, এক রান। ভাগের অঙ্কটা এখনও মেলে নাই।',
    'Two hungry cats, one drumstick. The maths is ongoing.',
  ],
  [
    'টুকটুকি পথ চেনে। মিমো চেনে কোন বাসায় রান্না হইছে।',
    'Tuktuki knows the way. Mimo knows who is cooking.',
  ],
  [
    'মিমোর নয় জীবন। আম্মুর কাছে অজুহাত একটাই: আমি করি নাই।',
    'Nine lives. One excuse for Mum: it wasn’t me.',
  ],
  [
    'এই বিরতিতে চা খেতে পারো। মাছটা মিমোর কাছে রাইখো না।',
    'A good time for tea. Leave the fish with someone else.',
  ],
];
export function pauseFact() {
  let i = Math.floor(Math.random() * facts.length);
  if (i === previous) i = (i + 1) % facts.length;
  previous = i;
  const box = document.createElement('aside');
  box.className = 'khadok-pause-fact';
  const label = document.createElement('small');
  label.textContent = language === 'bn' ? 'মিমোর গোপন খাতা' : 'Mimo’s secret notebook';
  const text = document.createElement('p');
  text.textContent = facts[i][language === 'bn' ? 0 : 1];
  box.append(label, text);
  return box;
}
