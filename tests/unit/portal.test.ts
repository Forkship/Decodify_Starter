import { describe, expect, it } from 'vitest';
import {
  attemptPortalTeleport,
  createPortalState,
  isPortalReady,
  PORTAL_COOLDOWN_MS,
  stepPortal,
} from '@/utils/portal';

describe('portal state machine', () => {
  it('starts ready and available', () => {
    const a = createPortalState();
    expect(a).toEqual({ cooldownMs: 0, requireExit: false });
    expect(isPortalReady(a)).toBe(true);
  });

  it('activates teleport and puts both portals into 700ms cooldown', () => {
    const a = createPortalState();
    const b = createPortalState();

    const res = attemptPortalTeleport(a, b);
    expect(res.teleported).toBe(true);
    expect(res.source).toEqual({ cooldownMs: PORTAL_COOLDOWN_MS, requireExit: true });
    expect(res.dest).toEqual({ cooldownMs: PORTAL_COOLDOWN_MS, requireExit: true });
    expect(isPortalReady(res.source)).toBe(false);
    expect(isPortalReady(res.dest!)).toBe(false);
  });

  it('blocks teleportation on either portal during the 700ms cooldown', () => {
    const initial = attemptPortalTeleport(createPortalState(), createPortalState());
    const a1 = stepPortal(initial.source, { deltaMs: 400, overlapping: false });
    const b1 = stepPortal(initial.dest!, { deltaMs: 400, overlapping: true });

    expect(a1.ready).toBe(false);
    expect(b1.ready).toBe(false);
    expect(a1.state.cooldownMs).toBe(300);
    expect(b1.state.cooldownMs).toBe(300);

    // Neither A->B nor B->A may fire mid-cooldown
    expect(attemptPortalTeleport(b1.state, a1.state).teleported).toBe(false);
    expect(attemptPortalTeleport(a1.state, b1.state).teleported).toBe(false);
  });

  it('suppresses re-teleport while player stays overlapping even after cooldown expires', () => {
    const initial = attemptPortalTeleport(createPortalState(), createPortalState());

    // Player leaves Portal A immediately and lands on Portal B for 1000 ms without moving away
    const aReady = stepPortal(initial.source, { deltaMs: PORTAL_COOLDOWN_MS, overlapping: false });
    expect(aReady.justExpired).toBe(true);
    expect(aReady.ready).toBe(true);

    const bStillOverlapping = stepPortal(initial.dest!, {
      deltaMs: 1000,
      overlapping: true,
    });
    expect(bStillOverlapping.state.cooldownMs).toBe(0);
    expect(bStillOverlapping.state.requireExit).toBe(true);
    expect(bStillOverlapping.ready).toBe(false);
    expect(attemptPortalTeleport(bStillOverlapping.state, aReady.state).teleported).toBe(false);

    // Once player leaves Portal B, it becomes usable again immediately
    const bCleared = stepPortal(bStillOverlapping.state, {
      deltaMs: 16,
      overlapping: false,
    });
    expect(bCleared.state).toEqual({ cooldownMs: 0, requireExit: false });
    expect(bCleared.ready).toBe(true);

    const returnTrip = attemptPortalTeleport(bCleared.state, aReady.state);
    expect(returnTrip.teleported).toBe(true);
    expect(returnTrip.source.cooldownMs).toBe(PORTAL_COOLDOWN_MS);
    expect(returnTrip.dest!.cooldownMs).toBe(PORTAL_COOLDOWN_MS);
  });

  it('safely ignores missing targets, self-targets, and negative deltas', () => {
    const a = createPortalState();
    const missing = attemptPortalTeleport(a, undefined);
    expect(missing.teleported).toBe(false);
    expect(missing.source).toEqual(a);

    const selfLoop = attemptPortalTeleport(a, a, { samePortal: true });
    expect(selfLoop.teleported).toBe(false);

    const cooling = { cooldownMs: 500, requireExit: true };
    const negStep = stepPortal(cooling, { deltaMs: -120, overlapping: true });
    expect(negStep.state).toEqual(cooling);
    expect(negStep.ready).toBe(false);
    expect(negStep.justExpired).toBe(false);
  });

  it('keeps independent portal pairs unaffected by another pair cooldown', () => {
    const pair1 = attemptPortalTeleport(createPortalState(), createPortalState());
    expect(pair1.teleported).toBe(true);

    const c = createPortalState();
    const d = createPortalState();
    const pair2 = attemptPortalTeleport(c, d);
    expect(pair2.teleported).toBe(true);
    expect(isPortalReady(pair1.source)).toBe(false);
    expect(pair2.source.cooldownMs).toBe(PORTAL_COOLDOWN_MS);
  });
});
