import { test, expect } from 'vitest';
import {
  makeLiftQuiz,
  stepLiftQuiz,
  answerLiftQuiz,
  validLiftQuiz,
  liftQuestions,
  metaQuestionStart,
  addaQuestionStart,
  currentHumorStart,
} from '@/khadok/liftQuiz';
import { freshLift, validateLift } from '@/khadok/liftState';
import { KhadokProgress } from '@/khadok/progress';
import { exportSaveArchive, importSaveArchive } from '@/khadok/saveArchive';
import bn from '@/khadok/locales/bn.json';
import en from '@/khadok/locales/en.json';
test('1000 randomized rides have unique questions and shuffled valid options with replay variety', () => {
  const signatures = new Set<string>();
  let seed = 1743;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let previous: number[] | undefined;
  for (let n = 0; n < 1000; n++) {
    const q = makeLiftQuiz(random, previous);
    expect(validLiftQuiz(q)).toBe(true);
    expect(new Set(q.order).size).toBe(3);
    expect(q.order.every((i) => i >= metaQuestionStart)).toBe(true);
    expect(
      q.order.every(
        (i) => !['fishscore', 'screenshot', 'spoiler', 'offline'].includes(liftQuestions[i].id),
      ),
    ).toBe(true);
    expect(q.order.some((i) => i >= addaQuestionStart)).toBe(true);
    expect(q.order.every((i) => i >= currentHumorStart)).toBe(true);
    if (previous) expect(q.order.every((i) => !previous!.includes(i))).toBe(true);
    expect(q.events?.length).toBe(3);
    expect(new Set(q.events).size).toBe(3);
    if (previous) expect(q.order).not.toEqual(previous);
    q.choices.forEach((c) => expect([...c].sort()).toEqual([0, 1, 2]));
    signatures.add(q.order.join(','));
    previous = q.order;
  }
  expect(signatures.size).toBeGreaterThan(100);
});
test('optional event state is portable, bounded and older quiz decks remain valid', () => {
  const q = makeLiftQuiz();
  q.eventDone = [0, 2];
  expect(validLiftQuiz(JSON.parse(JSON.stringify(q)))).toBe(true);
  for (const bad of [
    { ...q, events: ['sway', 'sway', 'tea'] },
    { ...q, events: ['invalid', 'tea', 'signal'] },
    { ...q, eventDone: [0, 0] },
    { ...q, eventDone: [3] },
  ])
    expect(validLiftQuiz(bad)).toBe(false);
  delete q.events;
  delete q.eventDone;
  expect(validLiftQuiz(q)).toBe(true);
});
test('same random sequence still cannot repeat the preceding deck', () => {
  const a = makeLiftQuiz(() => 0.5),
    b = makeLiftQuiz(() => 0.5, a.order);
  expect(b.order).not.toEqual(a.order);
  expect(validLiftQuiz(b)).toBe(true);
});
test('Skeleton Tanisha is the displayed identity in both languages and old decks remain resumable', () => {
  expect(en.quizBoardTogether).toContain('Skeleton Tanisha');
  expect(bn.quizBoardTogether).toContain('স্কেলেটন তানিশা');
  expect(en.quizHintSpeaker).toBe('Skeleton Tanisha:');
  expect(bn.quizHintSpeaker).toBe('স্কেলেটন তানিশা:');
  for (const text of Object.values(en))
    if (text.includes('Tanisha')) expect(text).toMatch(/Skeleton Tanisha/);
  for (const text of Object.values(bn))
    if (text.includes('তানিশা')) expect(text).toMatch(/স্কেলেটন তানিশা/);
  const q = makeLiftQuiz();
  q.order = [0, 1, 7];
  q.phase = 'question';
  delete q.events;
  expect(validLiftQuiz(q)).toBe(true);
  expect(answerLiftQuiz(q, q.choices[0].indexOf(0))).toBe(true);
  expect(q.answered).toBe(1);
});
test('string-coerced option IDs cannot create an unwinnable imported quiz', () => {
  const q = makeLiftQuiz();
  expect(
    validLiftQuiz({
      ...q,
      choices: [
        ['0', '1', '2'],
        [0, 1, 2],
        [0, 1, 2],
      ],
    }),
  ).toBe(false);
});
test('portable archive restores the exact unfinished quiz deck and does not spend earlier fish', () => {
  const storage = () => {
    const m = new Map<string, string>();
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => {
        m.set(k, v);
      },
      removeItem: (k: string) => {
        m.delete(k);
      },
    };
  };
  const a = storage(),
    p = new KhadokProgress(a);
  p.completeChapterOne(9, true);
  p.completeChapterTwo();
  p.unlockSlidePunch();
  p.saveStairs({
    version: 1,
    stage: 8,
    slalom: 7,
    bells: 2,
    tokens: 0,
    finalPounce: false,
    finalEcho: false,
    cooldown: 0,
    position: { x: 1450, y: 467 },
    boss: { hp: 0, started: true, learned: true, defeated: true },
  });
  p.beginLift();
  const q = makeLiftQuiz();
  q.answered = 1;
  q.phase = 'question';
  const cp = { ...freshLift(), stage: 2, symbols: 3, waves: 1, quiz: q };
  expect(p.saveLift(cp)).toBe(true);
  const b = storage();
  importSaveArchive(b, exportSaveArchive(a));
  const restored = new KhadokProgress(b);
  expect(restored.lift?.quiz).toEqual(q);
  expect(restored.snapshot.bestFish).toBe(9);
  expect(restored.slidePunch).toBe(true);
});
test('quiz timers pause when not stepped; wrong answers cost no progress; duplicate answer cannot advance', () => {
  const q = makeLiftQuiz(() => 0.3);
  expect(answerLiftQuiz(q, 0)).toBe(false);
  for (let i = 0; i < 100 && q.phase !== 'question'; i++) stepLiftQuiz(q, 100);
  expect(q.phase).toBe('question');
  const saved = structuredClone(q);
  stepLiftQuiz(q, 99999);
  expect(q).toEqual(saved);
  const correct = q.choices[0].indexOf(0),
    wrong = q.choices[0].findIndex((x) => x !== 0);
  expect(answerLiftQuiz(q, wrong)).toBe(false);
  expect(q.answered).toBe(0);
  expect(answerLiftQuiz(q, correct)).toBe(true);
  expect(answerLiftQuiz(q, correct)).toBe(false);
  expect(q.answered).toBe(1);
});
test('complete ride survives JSON and lift checkpoint validation with a fixed deck until replay', () => {
  const q = makeLiftQuiz();
  for (let n = 0; n < 500 && q.phase !== 'done'; n++) {
    if (q.phase === 'question') answerLiftQuiz(q, q.choices[q.answered].indexOf(0));
    else stepLiftQuiz(q, 100);
  }
  expect(q.phase).toBe('done');
  expect(q.answered).toBe(3);
  expect(validLiftQuiz(JSON.parse(JSON.stringify(q)))).toBe(true);
  const cp = { ...freshLift(), stage: 3, symbols: 3, waves: 3, quiz: q };
  expect(validateLift(cp)?.quiz?.order).toEqual(q.order);
});
test('future, duplicate, out-of-range and impossible quiz payloads are rejected safely', () => {
  const q = makeLiftQuiz();
  for (const bad of [
    { ...q, version: 2 },
    { ...q, order: [0, 0, 1] },
    {
      ...q,
      choices: [
        [0, 0, 2],
        [0, 1, 2],
        [0, 1, 2],
      ],
    },
    { ...q, phase: 'done' },
    { ...q, elapsed: Infinity },
    { ...q, answered: 4 },
    { ...q, answered: 3, phase: 'boarding' },
    { ...q, order: [0, 1, 99] },
  ]) {
    expect(validLiftQuiz(bad)).toBe(false);
    expect(validateLift({ ...freshLift(), quiz: bad })).toBeUndefined();
  }
  expect(
    liftQuestions.every(
      (q) => q.answers.length === 3 && q.question.bn && q.question.en && q.hint.bn && q.hint.en,
    ),
  ).toBe(true);
});
