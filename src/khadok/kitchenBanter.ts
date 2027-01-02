import { language } from './localization';
const lines = {
  approach: [
    [
      'মিমো: গন্ধটা তো পুরো ফুড ব্লগারের রিভিউ ছাড়াই ফাইভ স্টার!',
      'Mimo: Five stars. I reviewed it with my nose.',
    ],
    ['মিমো: ফ্রিজে ঢুকব না। শুধু একটু… মান যাচাই করব।', 'Mimo: I’m just here for quality control.'],
    [
      'মিমো: বাসার সবাই ডায়েটে। মুরগির দায়িত্বটা আমিই নিই।',
      'Mimo: Everyone’s on a diet. I’ll handle the chicken.',
    ],
  ],
  fight: [
    [
      'লেডি ডন: এত মাছ ছুড়িস কেন? বাজারের ব্যাগটা ধরলেই তো পারতি!',
      'Lady Don: All these fish! You could have helped carry the groceries.',
    ],
    [
      'মিমো: ঝাড়ুরও কম্বো আছে নাকি! টিউটোরিয়ালে তো বলেনি!',
      'Mimo: The broom has combos? Nobody mentioned that!',
    ],
    [
      'লেডি ডন: ফ্রিজের সামনে তোর প্রতিদিনই ফটোশুট দেখি!',
      'Lady Don: Another photoshoot in front of my fridge?',
    ],
    [
      'মিমো: আমি চোর না, আন্টি। ফুড টেস্টার। বেতনও নিই না!',
      'Mimo: Food tester, aunty. I don’t even charge!',
    ],
  ],
  escape: [
    [
      'টুকটুকি: আগে চুপচাপ বের হই। নাচানাচি ছাদে গিয়ে করিস।',
      'Tuktuki: Quiet exit first. Save the dancing for the roof.',
    ],
    [
      'মিমো: ধোঁয়াটা কতক্ষণ থাকবে? টুকটুকি: যতক্ষণ আছে, পা চালা।',
      'Mimo: How long does the mist last? Tuktuki: Long enough. Move.',
    ],
    [
      'টুকটুকি: V চাপ, তারপর সিঁড়ির দরজা ধর। আমি পেছনেই আছি।',
      'Tuktuki: V, then the stair door. I’m right behind you.',
    ],
  ],
  together: [
    [
      'টুকটুকি: তোর প্ল্যান কী ছিল? মিমো: খাওয়া। বাকিটা পরে ভাবতাম।',
      'Tuktuki: What was the plan? Mimo: Eat. Improvise the rest.',
    ],
    [
      'টুকটুকি: হিরো সাজার আগে একবার ইনবক্সটা দেখিস!',
      'Tuktuki: Check your messages before playing the hero!',
    ],
    [
      'মিমো: কেউ জিজ্ঞেস করলে বলবি, আমরা ছাদে হাওয়া খেতে এসেছি।',
      'Mimo: If anyone asks, we came up for fresh air.',
    ],
    [
      'টুকটুকি: হাঁট আস্তে। তোর সঙ্গে পালিয়েও আমারই ব্যায়াম হচ্ছে!',
      'Tuktuki: Slow down. Rescuing you is my daily workout.',
    ],
  ],
};
export type BanterGroup = keyof typeof lines;
export class KitchenBanter {
  private last = new Map<BanterGroup, number>();
  next(group: BanterGroup, random = Math.random) {
    const pool = lines[group],
      previous = this.last.get(group);
    const choices = pool.map((_, i) => i).filter((i) => i !== previous);
    const index =
      choices[Math.min(choices.length - 1, Math.floor(Math.max(0, random()) * choices.length))];
    this.last.set(group, index);
    return pool[index][language === 'bn' ? 0 : 1];
  }
}
