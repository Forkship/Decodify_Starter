export interface LiftQuizSave {
  version: 1;
  order: number[];
  choices: number[][];
  answered: number;
  phase: 'boarding' | 'closing' | 'travel' | 'question' | 'arrival' | 'done';
  elapsed: number;
  /** Stable per-ride surprises. Optional for existing version-1 saves. */
  events?: LiftEvent[];
  eventDone?: number[];
}
export const liftEvents = ['sway', 'signal', 'catcam', 'tea'] as const;
export type LiftEvent = (typeof liftEvents)[number];
export const liftPhaseDuration = {
  boarding: 1800,
  closing: 1250,
  travel: 3100,
  question: 0,
  arrival: 1600,
  done: 0,
} as const;
type Text = { bn: string; en: string };
export interface LiftQuestion {
  id: string;
  question: Text;
  answers: Text[];
  hint: Text;
}
const text = (bn: string, en: string): Text => ({ bn, en });
/** Authored short questions; answer zero is correct before per-run shuffling. */
export const liftQuestions: LiftQuestion[] = [
  {
    id: 'flower',
    question: text('বাংলাদেশের জাতীয় ফুল কোনটা?', 'What is Bangladesh’s national flower?'),
    answers: [text('শাপলা', 'Water lily'), text('গোলাপ', 'Rose'), text('গাঁদা', 'Marigold')],
    hint: text('বর্ষায় পুকুরে ফোটে, পানির ওপর ভাসে।', 'It floats on ponds during the rainy season.'),
  },
  {
    id: 'fruit',
    question: text('বাংলাদেশের জাতীয় ফল কোনটা?', 'What is Bangladesh’s national fruit?'),
    answers: [text('কাঁঠাল', 'Jackfruit'), text('আম', 'Mango'), text('লিচু', 'Lychee')],
    hint: text(
      'বাইরে কাঁটা কাঁটা, ভেতরে মিষ্টি কোয়া।',
      'A prickly outside with sweet golden bulbs inside.',
    ),
  },
  {
    id: 'game',
    question: text('বাংলাদেশের জাতীয় খেলা কোনটা?', 'What is Bangladesh’s national game?'),
    answers: [text('কাবাডি', 'Kabaddi'), text('ক্রিকেট', 'Cricket'), text('ফুটবল', 'Football')],
    hint: text(
      'দম ধরে প্রতিপক্ষের মাঠে ঢুকে ছুঁয়ে ফিরতে হয়।',
      'A raider tags opponents and returns in one breath.',
    ),
  },
  {
    id: 'newyear',
    question: text(
      'বাংলা বছরের প্রথম দিনকে কী বলি?',
      'What do we call the first day of the Bangla year?',
    ),
    answers: [
      text('পহেলা বৈশাখ', 'Pahela Baishakh'),
      text('পৌষ সংক্রান্তি', 'Poush Sankranti'),
      text('নবান্ন', 'Nabanna'),
    ],
    hint: text('নতুন বছর, মেলা আর শুভ নববর্ষ!', 'A new year, fairs and “Shubho Noboborsho!”'),
  },
  {
    id: 'kantha',
    question: text('নকশিকাঁথায় নকশা করা হয় কী দিয়ে?', 'What makes the patterns on a nakshi kantha?'),
    answers: [
      text('সুই-সুতো', 'Needle and thread'),
      text('ইট-বালু', 'Bricks and sand'),
      text('তালা-চাবি', 'Locks and keys'),
    ],
    hint: text('কাপড়ের ওপর ছোট ছোট সেলাই।', 'Tiny embroidered stitches on cloth.'),
  },
  {
    id: 'language',
    question: text('আন্তর্জাতিক মাতৃভাষা দিবস কবে?', 'When is International Mother Language Day?'),
    answers: [
      text('২১ ফেব্রুয়ারি', '21 February'),
      text('১৬ ডিসেম্বর', '16 December'),
      text('২৬ মার্চ', '26 March'),
    ],
    hint: text('ফেব্রুয়ারিতে ভাষাশহীদদের স্মরণ করি।', 'We remember the language martyrs in February.'),
  },
  {
    id: 'victory',
    question: text('বাংলাদেশের বিজয় দিবস কবে?', 'When is Bangladesh’s Victory Day?'),
    answers: [
      text('১৬ ডিসেম্বর', '16 December'),
      text('২১ ফেব্রুয়ারি', '21 February'),
      text('১৪ এপ্রিল', '14 April'),
    ],
    hint: text(
      'ডিসেম্বরের শীতের দিনে লাল-সবুজ পতাকা।',
      'Red and green flags in December’s cool weather.',
    ),
  },
  {
    id: 'independence',
    question: text('বাংলাদেশের স্বাধীনতা দিবস কবে?', 'When is Bangladesh’s Independence Day?'),
    answers: [
      text('২৬ মার্চ', '26 March'),
      text('১৬ ডিসেম্বর', '16 December'),
      text('১ জানুয়ারি', '1 January'),
    ],
    hint: text('মার্চ মাসের ছাব্বিশ তারিখ।', 'The twenty-sixth day of March.'),
  },
];
// Append-only IDs keep the original eight-question save indices stable.
export const metaQuestionStart = liftQuestions.length;
liftQuestions.push(
  {
    id: 'seen',
    question: text(
      'গ্রুপে সবাই “seen”, কেউ উত্তর দেয় না। মিমো কী পাঠাবে?',
      'Everyone has seen the group chat. What should Mimo send?',
    ),
    answers: [
      text('একটা ভদ্র “কেউ আছো?”', 'A polite “Anyone there?”'),
      text('একশোটা একই মেসেজ', 'The same message 100 times'),
      text('লিফটের পাসওয়ার্ড', 'The lift password'),
    ],
    hint: text('আড্ডা হবে, নোটিফিকেশনের বন্যা না।', 'An adda, not a notification flood.'),
  },
  {
    id: 'catvideo',
    question: text(
      'মিমোর ভিডিওর ক্যাপশন: “পড়তে বসেছিলাম...” তারপর?',
      'Mimo’s video says “I sat down to study…” Then?',
    ),
    answers: [
      text('বাক্সে ঘুমিয়ে পড়লাম', 'Fell asleep in a box'),
      text('লিফটের ভাড়া বাড়ালাম', 'Raised the lift fare'),
      text('চাঁদে বাস ধরলাম', 'Caught a bus to the moon'),
    ],
    hint: text(
      'এই বিড়ালের কাছে বাক্সটাই পাঁচতারা হোটেল।',
      'For this cat, a box is a five-star hotel.',
    ),
  },
  {
    id: 'fishscore',
    question: text(
      'মিমো মাছ ছুড়ল। আগের অধ্যায়ের মাছের স্কোরের কী হলো?',
      'Mimo throws a fish. What happens to the earlier fish score?',
    ),
    answers: [
      text('স্কোর থেকে যায়', 'The score stays'),
      text('সব মাছ উধাও', 'All fish disappear'),
      text('শাওন নিয়ে যায়', 'Shaon takes it'),
    ],
    hint: text(
      'মাছের আক্রমণ আবার ভরে, স্মৃতির স্কোর খরচ হয় না।',
      'Fish shots recharge; the collection score is not spent.',
    ),
  },
  {
    id: 'loading',
    question: text(
      'তানজো বলে “আর পাঁচ মিনিট।” গেমারের ভাষায় এটা কী?',
      'Tanjo says “Five more minutes.” In gamer language?',
    ),
    answers: [
      text('আরেকটা রাউন্ড!', 'One more round!'),
      text('একদম ঠিক পাঁচ মিনিট', 'Exactly five minutes'),
      text('লিফটের ওজন', 'The lift’s weight'),
    ],
    hint: text('শেষ রাউন্ড বলেই তো আরেকটা শুরু হয়!', 'The “last round” somehow starts another round!'),
  },
  {
    id: 'tea',
    question: text(
      'চায়ের ছবিতে বন্ধু লিখল “চা হবে?” মিমোর উত্তর?',
      'A friend posts tea: “Cha hobe?” Mimo replies?',
    ),
    answers: [
      text('চা তোমাদের, মাছ আমার!', 'Tea for you, fish for me!'),
      text('আমি চায়ের কেটলি', 'I am a teapot'),
      text('পাসওয়ার্ড দাও', 'Give me a password'),
    ],
    hint: text('মিমো বিড়াল, চায়ের চেয়ে মাছেই আগ্রহ।', 'Mimo is a cat; fish wins over tea.'),
  },
  {
    id: 'screenshot',
    question: text(
      'বস হারিয়ে স্ক্রিনশট নেবি। আগে কী করবি?',
      'You beat the boss and want a screenshot. First?',
    ),
    answers: [
      text('নিরাপদ জায়গায় থামব', 'Stop somewhere safe'),
      text('চলন্ত অবস্থায় চোখ বুজব', 'Close my eyes while moving'),
      text('সেভ মুছে দেব', 'Delete the save'),
    ],
    hint: text(
      'স্মৃতি রাখবি, আবার গর্তে পড়বি না!',
      'Keep the memory without falling into another hole!',
    ),
  },
  {
    id: 'spoiler',
    question: text(
      'বন্ধু এখনো শাওনকে হারায়নি। তুই কী বলবি?',
      'Your friend has not beaten Shaon. What do you say?',
    ),
    answers: [
      text('ইশারা দিই, স্পয়লার না', 'A hint, no spoiler'),
      text('পুরো শেষটা বলে দিই', 'Reveal the whole ending'),
      text('ওর সেভ মুছে দিই', 'Delete their save'),
    ],
    hint: text('চমকটা ওকেও উপভোগ করতে দে।', 'Let them enjoy the surprise too.'),
  },
  {
    id: 'offline',
    question: text(
      'নেট নেই। মিমোর লিফটের কুইজ চলবে?',
      'No internet. Can Mimo’s lift quiz still run?',
    ),
    answers: [
      text('হ্যাঁ, গেমের ভেতরেই আছে', 'Yes, it is inside the game'),
      text('শাওনের হটস্পট চাই', 'Need Shaon’s hotspot'),
      text('মাছের ডেটা প্যাক চাই', 'Need a fish data pack'),
    ],
    hint: text(
      'তানজোর প্রশ্নের জন্য লাইভ সার্ভার লাগে না।',
      'Tanjo’s questions do not need a live server.',
    ),
  },
);
// New rides are adda, not a school general-knowledge exam. Earlier IDs remain
// readable for checkpoints already in progress.
export const addaQuestionStart = liftQuestions.length;
liftQuestions.push(
  {
    id: 'onmyway',
    question: text(
      'বন্ধু বলে “এই তো নিচে!” ব্যাকগ্রাউন্ডে প্রেসার কুকার। আসলে কোথায়?',
      '“I’m downstairs!” says your friend. A pressure cooker whistles. Where are they?',
    ),
    answers: [
      text('এখনো বাসায়!', 'Still at home!'),
      text('লিফটের ছাদে', 'On the lift roof'),
      text('চাঁদের গলিতে', 'On Moon Lane'),
    ],
    hint: text(
      'বাসা থেকে বের হওয়ার আগেই “পৌঁছে গেছি” মোড।',
      'That “already there” mode before leaving home.',
    ),
  },
  {
    id: 'lastsingara',
    question: text(
      'প্লেটে শেষ সিঙাড়া। সবাই বলে “তুই খা।” মিমো কী বুঝল?',
      'One singara left. Everyone says “You have it.” Mimo knows…',
    ),
    answers: [
      text('সবাই তাকিয়েই আছে!', 'Everyone is watching it!'),
      text('সিঙাড়া অদৃশ্য', 'It is invisible'),
      text('প্লেটটাই খেতে হবে', 'Eat the plate'),
    ],
    hint: text('মুখে ভদ্রতা, চোখ কিন্তু প্লেটে।', 'Polite words, eyes on the plate.'),
  },
  {
    id: 'loadshedding',
    question: text(
      'কারেন্ট এসেই পাড়ায় “আসছে!” চিৎকার। মিমোর প্রথম কাজ?',
      'Power returns and the lane cheers. Mimo’s first move?',
    ),
    answers: [
      text('ফ্যানের নিচে জায়গা দখল', 'Claim the spot under the fan'),
      text('ফ্যানকে ফ্রেন্ড রিকোয়েস্ট', 'Friend-request the fan'),
      text('মিটারকে মাছ খাওয়ানো', 'Feed fish to the meter'),
    ],
    hint: text('গরমে এই সিটটাই আসল ভিআইপি।', 'In the heat, that is the real VIP seat.'),
  },
  {
    id: 'guestbiscuit',
    question: text(
      'মেহমানের জন্য বিস্কুট রাখা। কৌটা খুলে মিমো কী পেল?',
      'Mimo opens the special guest-biscuit tin. What is inside?',
    ),
    answers: [
      text('সুই-সুতো!', 'Needles and thread!'),
      text('একটা পুরো রিকশা', 'A whole rickshaw'),
      text('শাওনের হেলমেট', 'Shaon’s helmet'),
    ],
    hint: text('এই কৌটার চাকরি অনেক আগেই বদলেছে।', 'The tin changed careers long ago.'),
  },
  {
    id: 'rickshaw',
    question: text(
      'রিকশায় “এই সামনেই” বললি। গলি আর শেষ হয় না। মামা কী বলবে?',
      'You said “Just ahead” in a rickshaw. The lane keeps going. The driver says?',
    ),
    answers: [
      text('সামনেটা আর কত সামনে?', 'How far ahead is “ahead”?'),
      text('রিকশা এখন উড়বে', 'We take off now'),
      text('মাছ দিয়ে জিপিএস চালাও', 'Power the GPS with fish'),
    ],
    hint: text('“এই তো” দিয়ে দূরত্ব মাপা কঠিন।', '“Nearly there” is a tricky unit of distance.'),
  },
  {
    id: 'examgroup',
    question: text(
      'পরীক্ষার আগের রাত। গ্রুপে “কিছুই পড়ি নাই।” সকালে?',
      'Night before an exam: “Haven’t studied a thing.” Next morning?',
    ),
    answers: [
      text('সেই বন্ধুই এক্সট্রা পাতা নেয়', 'That friend asks for extra paper'),
      text('প্রশ্নপত্র ছুটি নেয়', 'The question paper takes leave'),
      text('বেঞ্চ পরীক্ষা দেয়', 'The bench sits the exam'),
    ],
    hint: text('গ্রুপের কথায় সিলেবাস মাপিস না!', 'Do not measure revision by group-chat claims!'),
  },
  {
    id: 'iftibag',
    question: text(
      'ইফতি বলে “একটু নাস্তা এনেছি।” ব্যাগ দেখে মিমো?',
      'Ifti brings “a little snack.” Mimo sees the bag and says…',
    ),
    answers: [
      text('এটা তো পুরো পিকনিক!', 'That is a whole picnic!'),
      text('ব্যাগটা ওয়াইফাই দেয়', 'The bag has Wi-Fi'),
      text('নাস্তাটা লিফট চালাবে', 'The snack runs the lift'),
    ],
    hint: text('আমাদের আড্ডায় “একটু” কথাটার আলাদা সাইজ।', '“A little” has its own size at an adda.'),
  },
  {
    id: 'liftbutton',
    question: text(
      'লিফট ডাকতে বোতাম দশবার চাপলি। স্পিড বাড়বে?',
      'Press the lift button ten times. Does it get faster?',
    ),
    answers: [
      text('না রে, আঙুলেরই ব্যায়াম!', 'Nope, just finger exercise!'),
      text('রকেট হয়ে যাবে', 'It becomes a rocket'),
      text('মাছের বৃষ্টি হবে', 'It rains fish'),
    ],
    hint: text(
      'একবার চাপলেই খবর গেছে। বাকিটা ধৈর্য।',
      'One press sent the message. The rest is patience.',
    ),
  },
);
export const currentHumorStart = liftQuestions.length;
liftQuestions.push(
  {
    id: 'travelmap',
    question: {
      bn: 'ছাদে সাত চক্কর দিয়ে মিমো ট্রাভেল ম্যাপ দিল। নতুন জেলা কয়টা?',
      en: 'Mimo laps the roof seven times for his travel map. New districts?',
    },
    answers: [
      { bn: 'একটাও না, ছাদ জেলা না!', en: 'None. The roof is not a district!' },
      { bn: 'সাত জেলা', en: 'Seven' },
      { bn: 'ছাদপুর বিভাগ', en: 'The state of Roofpur' },
    ],
    hint: {
      bn: 'একই ছাদে ঘুরলে ম্যাপে রং বাড়ে না।',
      en: 'Circling one roof does not colour more of the map.',
    },
  },
  {
    id: 'trafficgame',
    question: {
      bn: 'জ্যামের গেমে মিমো আটকা। বাস্তবে আম্মু ডাকছে। আসল হার্ড মোড কোনটা?',
      en: 'Mimo is stuck in a traffic game. Mum calls. The real hard mode?',
    },
    answers: [
      { bn: 'গেম রেখে আম্মুর কাছে যাওয়া', en: 'Putting it down and going to Mum' },
      { bn: 'আরেকটা বিজ্ঞাপন দেখা', en: 'Watching one more ad' },
      { bn: 'বাসটাকে লাইক দেওয়া', en: 'Liking the bus' },
    ],
    hint: { bn: 'মায়ের ডাকের স্কিপ বাটন নাই।', en: 'Mum’s call has no skip button.' },
  },
  {
    id: 'breakfastreel',
    question: {
      bn: 'নাস্তার রিল হচ্ছে। মিমোর মাছ ঠান্ডা। আগে কোন কাজটা?',
      en: 'Breakfast reel. Mimo’s fish is going cold. What comes first?',
    },
    answers: [
      { bn: 'রিল থামাও, মাছ খাও', en: 'Stop recording. Eat the fish' },
      { bn: 'মাছকে পোজ শেখাও', en: 'Teach the fish to pose' },
      { bn: 'প্লেটের ফলোয়ার গুনো', en: 'Count the plate’s followers' },
    ],
    hint: { bn: 'নাস্তা গরম থাকতে খাওয়ার জন্যই।', en: 'Breakfast is best while it is warm.' },
  },
  {
    id: 'aicat',
    question: {
      bn: 'এআই ছবিতে মিমোর ছয় থাবা। কয়টার জন্য বাড়তি বেতন চাইবে?',
      en: 'AI gave Mimo six paws. How many EXTRA paws need paying?',
    },
    answers: [
      { bn: 'দুইটার। মাছে দিলেও চলবে!', en: 'Two. Fish accepted!' },
      { bn: 'চারটার', en: 'Four' },
      { bn: 'ছয়টারই', en: 'All six' },
    ],
    hint: {
      bn: 'আসল চারটা তো বেতন পায়ই।',
      en: 'The original four are already on payroll.',
    },
  },
  {
    id: 'sponsoredfish',
    question: {
      bn: 'বিনামূল্যে মাছ পেয়ে মিমো রিভিউ দিল। পোস্টে কী লিখবে?',
      en: 'Mimo reviews a free fish delivery. What belongs on the post?',
    },
    answers: [
      { bn: 'মাছটা গিফট পেয়েছি', en: 'The fish was gifted' },
      { bn: 'সম্পূর্ণ নিজের টাকায়', en: 'Paid entirely myself' },
      { bn: 'মাছ নিজেই হেঁটে আসছে', en: 'The fish walked here' },
    ],
    hint: {
      bn: 'খাওয়ার মজা থাক, স্পনসরও খোলাসা থাক।',
      en: 'Enjoy it, and be clear about the gift.',
    },
  },
  {
    id: 'recipeinbox',
    question: {
      bn: 'মুরগির রেসিপি চাইলাম। উত্তর: ইনবক্স। মিমোর জবাব?',
      en: 'Ask for the chicken recipe. Reply says “Inbox.” Mimo says?',
    },
    answers: [
      { bn: 'রেসিপিটা এখানেই দেন ভাই', en: 'Post the recipe here, please' },
      { bn: 'পাসওয়ার্ড: মুরগি', en: 'Password: chicken' },
      { bn: 'ডাকবাক্স কিনতে হবে', en: 'Buy a letterbox' },
    ],
    hint: { bn: 'কমেন্টে চাইছি, কমেন্টেই পড়ি।', en: 'It was asked in the comments. Share it there.' },
  },
  {
    id: 'memereset',
    question: {
      bn: 'পুরানো মিম ফিরে আসছে। মিমো পুরানো মাছ আনল। খাওয়া যাবে?',
      en: 'Old memes are back. Mimo brings old fish. Good idea?',
    },
    answers: [
      { bn: 'মিম পুরানো চলবে, মাছ টাটকা চাই', en: 'Old memes, fresh fish please' },
      { bn: 'যত পুরানো তত ভাইরাল', en: 'Older means more viral' },
      { bn: 'লাইক দিলে টাটকা হয়', en: 'Likes make it fresh' },
    ],
    hint: {
      bn: 'নস্টালজিয়া আর রাতের খাবার এক জিনিস না।',
      en: 'Nostalgia is no substitute for a fresh dinner.',
    },
  },
  {
    id: 'catcv',
    question: {
      bn: 'মিমোর সিভিতে পাঁচ বছর ফ্রিজ পাহারা। ইন্টারভিউতে কী দেখাবে?',
      en: 'Five years guarding fridges on Mimo’s CV. His demonstration?',
    },
    answers: [
      { bn: 'দরজা খোলার আগেই হাজির', en: 'Arrive before the door opens' },
      { bn: 'পাওয়ারপয়েন্টে মাছ আঁকা', en: 'Draw fish in PowerPoint' },
      { bn: 'ফ্রিজের জন্মসনদ', en: 'The fridge’s birth certificate' },
    ],
    hint: { bn: 'ফ্রিজের শব্দ শুনলেই যার ঘুম ভাঙে।', en: 'He wakes at the sound of a fridge.' },
  },
  {
    id: 'reelcut',
    question: {
      bn: 'শাওন বলল, “স্পয়লার দিস না!” লড়াইয়ের রিলে কী ঢাকবি?',
      en: '“No spoilers!” says Shaon. What do you blur in the fight reel?',
    },
    answers: [
      { bn: 'কে জিতল', en: 'Who won' },
      { bn: 'সিঁড়ির রং', en: 'The stair colour' },
      { bn: 'শাওনের চশমা', en: 'Shaon’s glasses' },
    ],
    hint: {
      bn: 'শেষটা বলে দিলে আর মজা কই?',
      en: 'Keep the result a surprise.',
    },
  },
);
// Append only. Checkpoints store numeric indices, including the original decks.
liftQuestions.push(
  {
    id: 'liftselfie',
    question: text(
      'লিফটের সেলফিতে লেখা উল্টা। তানিশা কিসের ছবি তুলল?',
      'Backwards text in a lift selfie. What did Tanisha photograph?',
    ),
    answers: [
      text('আয়নায় নিজেদের', 'Their reflection'),
      text('লিফটের ছাদ', 'The ceiling'),
      text('মিমোর লেজ', 'Mimo’s tail'),
    ],
    hint: text(
      'বাঁ থাবা তুললে ওদিকে ডানটা ওঠে।',
      'Raise a left paw and the other cat raises its right.',
    ),
  },
  {
    id: 'patenga',
    question: text(
      'পতেঙ্গায় মিমোর ফুচকা হাওয়া! মুখে ঝাল, গোঁফে তেঁতুল। চোর কে?',
      'Fuchka gone at Patenga! Tamarind on Mimo’s whiskers. The culprit?',
    ),
    answers: [
      text('মিমো নিজেই', 'Mimo himself'),
      text('সমুদ্রের ঢেউ', 'A wave'),
      text('দারোয়ান মামা', 'Darwan Mama'),
    ],
    hint: text('চোর গোঁফ মুছতে ভুলে গেছে।', 'Someone forgot to wipe his whiskers.'),
  },
  {
    id: 'voiceclip',
    question: text(
      'মিমো লিখল “এক কথায় বলি।” এরপর ভয়েস নোট ৮ মিনিট। এটা কী?',
      '“Long story short,” says Mimo. Eight-minute voice note. What is this?',
    ),
    answers: [
      text('খাদকের পডকাস্ট', 'The Khadok podcast'),
      text('একটা হাঁচি', 'A sneeze'),
      text('এক সেকেন্ডের টিজার', 'A one-second teaser'),
    ],
    hint: text('হেডফোন লাগা, পুরো এক পর্ব বাকি।', 'Headphones on. A whole episode awaits.'),
  },
  {
    id: 'wrongchat',
    question: text(
      '“আম্মু ঘুমাইছে, ফ্রিজ খোল!” ভুলে ফ্যামিলি গ্রুপে গেল। এখন?',
      '“Mum’s asleep. Open the fridge!” Wrong family chat. Quick!',
    ),
    answers: [
      text('সবার জন্য ডিলিট', 'Delete for everyone'),
      text('পিন করে রাখি', 'Pin it'),
      text('আম্মুকে ট্যাগ দিই', 'Tag Mum'),
    ],
    hint: text('আম্মু দেখার আগেই মেসেজটা সরাইয়া ফেল!', 'Make it disappear before Mum sees it!'),
  },
  {
    id: 'parcelbell',
    question: text(
      'লবির পার্সেল হাতে ইফতি। “একটু ধর তো।” মিমোর কয়টা হাত খালি?',
      'Ifti needs help with a parcel. How many hands does a cat have?',
    ),
    answers: [
      text('হাত নাই, থাবা আছে!', 'Paws only!'),
      text('দুই হাত', 'Two hands'),
      text('চার হাত', 'Four hands'),
    ],
    hint: text('মামা ভুল প্রাণীর কাছে সাহায্য চাইল!', 'He asked the wrong species.'),
  },
  {
    id: 'saifulremix',
    question: text(
      'সাইফুলের টিং টক ধুম শুনে পাশের বাসা বলে “বেস কমান!” কী কমাবি?',
      'Saiful’s tin-can remix is too bassy next door. Turn down which beat?',
    ),
    answers: [text('ধুম', 'Boom'), text('টিং', 'Ting'), text('মিউ', 'Meow')],
    hint: text('যেটায় জানালার কাচ কাঁপে।', 'The one that rattles the windows.'),
  },
  {
    id: 'biryani',
    question: text(
      'বিরিয়ানিতে মুরগি ভেবে কামড় দিল মিমো। ভেতরটা হলুদ, হাড় নাই। কী এটা?',
      'Mimo bites the “chicken” in his biryani. Yellow, fluffy, no bones. What is it?',
    ),
    answers: [
      text('সেই বিখ্যাত আলু', 'The famous potato'),
      text('তেজপাতা', 'A bay leaf'),
      text('আস্ত মরিচ', 'A whole chilli'),
    ],
    hint: text('ভর্তা করেও খাস যেটা।', 'You can mash it for bhorta.'),
  },
  {
    id: 'mute',
    question: text(
      'লাইভে মিমো মিউ মিউ করছে। কমেন্টে “সাউন্ড নাই ভাই!” কী খুলবে?',
      'Mimo meows on live. Chat says “No sound, bhai!” What needs unmuting?',
    ),
    answers: [
      text('মাইক্রোফোন', 'The mic'),
      text('ক্যামেরা', 'The camera'),
      text('ফ্রিজের দরজা', 'The fridge door'),
    ],
    hint: text('লাল দাগটা মাইকের ওপর।', 'Look for the crossed-out microphone.'),
  },
  {
    id: 'mezban',
    question: text(
      'মেজবানে মিমো বলল “আর না!” মামা দিলেন আরেক চামচ। এটা কী?',
      '“I’m full!” says Mimo at a mezban. Another helping arrives. Why?',
    ),
    answers: [
      text('চাটগাঁর আদর', 'Chattogram hospitality'),
      text('প্লেটের জরিমানা', 'A plate fine'),
      text('লিফটের ভাড়া', 'Lift fare'),
    ],
    hint: text('অতিথি খাইলে মামার মন ভরে।', 'A full guest makes a happy host.'),
  },
);
function shuffled<T>(values: T[], random: () => number): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const sample = random();
    const j = Math.min(
      i,
      Math.max(0, Math.floor((Number.isFinite(sample) ? sample : 0) * (i + 1))),
    );
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function makeLiftQuiz(
  random: () => number = Math.random,
  previous?: number[],
): LiftQuizSave {
  const all = Array.from(
    { length: liftQuestions.length - currentHumorStart },
    (_, i) => i + currentHumorStart,
  );
  const unseen = Array.isArray(previous) ? all.filter((i) => !previous.includes(i)) : all;
  const order = shuffled(unseen.length >= 3 ? unseen : all, random).slice(0, 3);
  return {
    version: 1,
    order,
    choices: order.map(() => shuffled([0, 1, 2], random)),
    answered: 0,
    phase: 'boarding',
    elapsed: 0,
    events: shuffled([...liftEvents], random).slice(0, 3),
  };
}
export function validLiftQuiz(v: unknown): v is LiftQuizSave {
  const q = v as LiftQuizSave;
  return (
    !!q &&
    q.version === 1 &&
    (q.events === undefined ||
      (Array.isArray(q.events) &&
        q.events.length === 3 &&
        new Set(q.events).size === 3 &&
        q.events.every((e) => liftEvents.includes(e)))) &&
    (q.eventDone === undefined ||
      (Array.isArray(q.eventDone) &&
        new Set(q.eventDone).size === q.eventDone.length &&
        q.eventDone.every((n) => Number.isInteger(n) && n >= 0 && n < 3))) &&
    Array.isArray(q.order) &&
    q.order.length === 3 &&
    new Set(q.order).size === 3 &&
    q.order.every((i) => Number.isInteger(i) && i >= 0 && i < liftQuestions.length) &&
    Array.isArray(q.choices) &&
    q.choices.length === 3 &&
    q.choices.every(
      (a) =>
        Array.isArray(a) &&
        a.length === 3 &&
        a.every(Number.isInteger) &&
        [...a].sort().join(',') === '0,1,2',
    ) &&
    Number.isInteger(q.answered) &&
    q.answered >= 0 &&
    q.answered <= 3 &&
    ['boarding', 'closing', 'travel', 'question', 'arrival', 'done'].includes(q.phase) &&
    Number.isFinite(q.elapsed) &&
    q.elapsed >= 0 &&
    q.elapsed <= 4000 &&
    (!(q.phase === 'done' || q.phase === 'arrival') || q.answered === 3) &&
    (q.answered < 3 || q.phase === 'arrival' || q.phase === 'done') &&
    (q.phase !== 'question' || q.answered < 3)
  );
}
export function answerLiftQuiz(q: LiftQuizSave, slot: number): boolean {
  if (
    q.phase !== 'question' ||
    q.answered >= 3 ||
    !Number.isInteger(slot) ||
    q.choices[q.answered][slot] !== 0
  )
    return false;
  q.answered++;
  q.elapsed = 0;
  q.phase = q.answered === 3 ? 'arrival' : 'travel';
  return true;
}
export function stepLiftQuiz(q: LiftQuizSave, ms: number, reduced = false): boolean {
  if (!Number.isFinite(ms) || ms <= 0 || q.phase === 'question' || q.phase === 'done') return false;
  q.elapsed = Math.min(4000, q.elapsed + Math.min(ms, 100));
  const duration = liftPhaseDuration[q.phase];
  if (q.elapsed < (reduced ? Math.min(duration, 350) : duration)) return false;
  q.elapsed = 0;
  q.phase =
    q.phase === 'boarding'
      ? 'closing'
      : q.phase === 'closing'
        ? 'travel'
        : q.phase === 'arrival'
          ? 'done'
          : 'question';
  return true;
}
