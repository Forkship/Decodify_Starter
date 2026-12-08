import { describe, expect, it } from 'vitest';
import {
  attemptCollectDashCrystal,
  createDashCrystalState,
  DASH_CRYSTAL_RESPAWN_MS,
  stepDashCrystal,
} from '@/utils/dashCrystal';

describe('dashCrystal state machine', () => {
  it('starts available with zero cooldown', () => {
    const state = createDashCrystalState();
    expect(state).toEqual({ available: true, cooldownMs: 0 });

    const step = stepDashCrystal(state, 16);
    expect(step.available).toBe(true);
    expect(step.justRespawned).toBe(false);
    expect(step.state).toEqual(state);
  });

  it('collects and starts 2000ms cooldown only when dash charge is spent', () => {
    const initial = createDashCrystalState();

    // Full dash charge -> no wasted pickup
    const ignored = attemptCollectDashCrystal(initial, false);
    expect(ignored.collected).toBe(false);
    expect(ignored.state).toEqual({ available: true, cooldownMs: 0 });

    // Spent dash charge -> collected and hidden for 2000 ms
    const picked = attemptCollectDashCrystal(ignored.state, true);
    expect(picked.collected).toBe(true);
    expect(picked.state).toEqual({
      available: false,
      cooldownMs: DASH_CRYSTAL_RESPAWN_MS,
    });

    // Cannot be collected again while cooling down
    const blockedAgain = attemptCollectDashCrystal(picked.state, true);
    expect(blockedAgain.collected).toBe(false);
    expect(blockedAgain.state).toEqual(picked.state);
  });

  it('stays hidden until 2000ms elapses, then respawns and repeats cycles cleanly', () => {
    let crystal = attemptCollectDashCrystal(createDashCrystalState(), true).state;

    const mid = stepDashCrystal(crystal, 1999);
    crystal = mid.state;
    expect(mid.available).toBe(false);
    expect(mid.justRespawned).toBe(false);
    expect(crystal.cooldownMs).toBe(1);

    const respawned = stepDashCrystal(crystal, 1);
    crystal = respawned.state;
    expect(respawned.justRespawned).toBe(true);
    expect(respawned.available).toBe(true);
    expect(crystal).toEqual({ available: true, cooldownMs: 0 });

    // Second cycle after respawning
    const secondPickup = attemptCollectDashCrystal(crystal, true);
    expect(secondPickup.collected).toBe(true);
    expect(secondPickup.state.cooldownMs).toBe(DASH_CRYSTAL_RESPAWN_MS);

    const secondRespawn = stepDashCrystal(secondPickup.state, DASH_CRYSTAL_RESPAWN_MS);
    expect(secondRespawn.justRespawned).toBe(true);
    expect(secondRespawn.available).toBe(true);
  });

  it('keeps multiple crystal instances completely independent', () => {
    const crystalA = attemptCollectDashCrystal(createDashCrystalState(), true).state;
    const crystalB = createDashCrystalState();

    const stepA = stepDashCrystal(crystalA, 500);
    expect(stepA.available).toBe(false);
    expect(crystalB.available).toBe(true);

    const pickB = attemptCollectDashCrystal(crystalB, true);
    expect(pickB.collected).toBe(true);
    expect(stepA.state.cooldownMs).toBe(1500);
    expect(pickB.state.cooldownMs).toBe(DASH_CRYSTAL_RESPAWN_MS);
  });

  it('handles zero and negative deltas safely without premature respawn', () => {
    const cooling = { available: false, cooldownMs: 800 };

    const zeroStep = stepDashCrystal(cooling, 0);
    expect(zeroStep.state).toEqual(cooling);
    expect(zeroStep.justRespawned).toBe(false);

    const negStep = stepDashCrystal(cooling, -250);
    expect(negStep.state).toEqual(cooling);
    expect(negStep.available).toBe(false);
    expect(negStep.justRespawned).toBe(false);
  });
});
