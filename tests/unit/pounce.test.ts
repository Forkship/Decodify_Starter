import { expect, test } from 'vitest';
import { POUNCE, PounceState } from '@/khadok/pounce';
import { LobbyChallenges } from '@/khadok/lobbyChallenges';
import { readLobbyCheckpoint, writeLobbyCheckpoint } from '@/khadok/lobbyState';

test('Pounce requires the reward, starts immediately and rejects repeated activation', () => {
  const pounce = new PounceState();
  expect(pounce.activate(false, 1)).toBe(false);
  expect(pounce.activate(true, -1)).toBe(true);
  expect(pounce.active).toBe(true);
  expect(pounce.direction).toBe(-1);
  expect(pounce.activate(true, 1)).toBe(false);
  pounce.step(POUNCE.duration);
  expect(pounce.active).toBe(false);
  expect(pounce.activate(true, 1)).toBe(false);
  pounce.step(POUNCE.cooldown - POUNCE.duration);
  expect(pounce.activate(true, 1)).toBe(true);
});

test('cancel ends movement without refunding cooldown; restored state never starts moving', () => {
  const pounce = new PounceState();
  pounce.activate(true, 1);
  pounce.step(50);
  pounce.cancel();
  expect(pounce.active).toBe(false);
  const restored = new PounceState(pounce.cooldownMs);
  expect(restored.active).toBe(false);
  expect(restored.cooldownMs).toBe(900);
  expect(restored.activate(true, 1)).toBe(false);
});

test('fixed-step subdivision gives identical Pounce duration and cooldown', () => {
  const slow = new PounceState(), fast = new PounceState();
  slow.activate(true, 1); fast.activate(true, 1);
  for (let i = 0; i < 6; i++) slow.step(1000 / 12);
  for (let i = 0; i < 30; i++) fast.step(1000 / 60);
  expect(slow.cooldownMs).toBeCloseTo(fast.cooldownMs);
  expect(slow.active).toBe(false);
  expect(fast.active).toBe(false);
});

test('paperwork, handling and ledger progress retain successful answers after a mistake', () => {
  const run = new LobbyChallenges();
  expect(run.answerForm(2)).toBe(false);
  expect(run.answerForm(4)).toBe(true);
  expect(run.answerForm(0)).toBe(false);
  expect(run.formStep).toBe(1);
  expect(run.answerForm(1)).toBe(true);
  expect(run.prepare(1, 0)).toBe(false);
  expect(run.prepare(1, 1)).toBe(true);
  expect(run.prepare(2, 2)).toBe(true);
  expect(run.prepared).toBe(6);
  expect(run.inspect(0)).toBe(true);
  expect(run.inspect(2)).toBe(false);
  expect(run.inspection).toBe(1);
  expect(run.inspect(1)).toBe(true);
  expect(run.inspect(2)).toBe(true);
  expect(run.inspect(0)).toBe(false);
});

test('new practice checkpoints round-trip through storage alongside parcel and cooldown state', () => {
  let serialized: string | null = null;
  const storage = { getItem: () => serialized, setItem: (_: string, value: string) => { serialized = value; }, removeItem: () => { serialized = null; } };
  const checkpoint = { version: 1 as const, paperwork: true, opened: true, sorted: [0, 1, 2],
    formStep: 2, inspection: 3, prepared: 6, practice: true, practiceHits: 3, pounceCooldown: 500 };
  writeLobbyCheckpoint(storage, checkpoint);
  expect(readLobbyCheckpoint(storage)).toMatchObject(checkpoint);
  serialized = JSON.stringify({ ...checkpoint, pounceCooldown: 951 });
  expect(readLobbyCheckpoint(storage)).toBeUndefined();
  serialized = JSON.stringify({ ...checkpoint, sorted: [0] });
  expect(readLobbyCheckpoint(storage)).toBeUndefined();
});
