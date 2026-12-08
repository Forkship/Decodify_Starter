import { expect, test, type Page } from '@playwright/test';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  page.on('requestfailed', (request) => {
    errors.push(`requestfailed: ${request.url()} (${request.failure()?.errorText ?? 'unknown'})`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      errors.push(`http ${response.status()}: ${response.url()}`);
    }
  });
  return errors;
}

async function activeScenes(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return (game?.scene.getScenes(true) ?? []).map((scene: any) => scene.scene.key as string);
  });
}

async function bootToGame(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => {
    const game = (window as { __DECODIFY__?: { isBooted?: boolean } }).__DECODIFY__;
    return Boolean(game?.isBooted);
  });
  await page.waitForFunction(
    () => (window as { __DECODIFY__?: any }).__DECODIFY__?.scene.isActive('Title'),
    null,
    { timeout: 8000 },
  );

  await page.keyboard.press('Enter');
  await page.waitForFunction(
    () => (window as { __DECODIFY__?: any }).__DECODIFY__?.scene.isActive('LevelSelect'),
    null,
    { timeout: 8000 },
  );

  await page.keyboard.press('Enter');
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      return game?.scene.isActive('Game') && game?.scene.isActive('Hud');
    },
    null,
    { timeout: 8000 },
  );
}

/**
 * Inject an in-memory relay test arena into level 1-1's LevelDef and restart
 * GameScene cleanly so LevelManager, RelayState, colliders, Spring, and
 * MovingPlatform are all built through the real production lifecycle.
 *
 * Arena layout (44x15 tiles, tileSize = 32):
 * - Floor on rows 13-14, outer walls on cols 0 and 43.
 * - Col 12 rows 0-9 solid (#) above Gate A (col 12, row 12, height 3 tiles = rows 10-12).
 * - Col 25 rows 0-9 solid (#) above Gate T (col 25, row 12, height 3 tiles = rows 10-12).
 * - Switch T1 at (5, 12)  [x=176]
 * - Switch A  at (9, 12)  [x=304]
 * - Gate A    at (12, 12) [x=400, requiredCount=1]
 * - Switch T2 at (20, 12) [x=656]
 * - Gate T    at (25, 12) [x=816, requiredCount=2]
 * - Spring S  at (29, 12) [x=944]
 * - MovingPlatform at (32, 10) [x=1040, dx=4]
 * - Goal      at (41, 12) [x=1328]
 */
async function loadRelayArena(page: Page): Promise<void> {
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');

    const width = 44;
    const makeRow = (fill: string, overrides: Record<number, string> = {}) => {
      const chars = Array.from({ length: width }, () => fill);
      chars[0] = '#';
      chars[width - 1] = '#';
      for (const [col, ch] of Object.entries(overrides)) {
        chars[Number(col)] = ch;
      }
      return chars.join('');
    };

    const map: string[] = [];
    for (let r = 0; r < 15; r++) {
      if (r <= 9) {
        map.push(makeRow('.', { 12: '#', 25: '#' }));
      } else if (r === 12) {
        map.push(makeRow('.', { 29: 'S' }));
      } else if (r >= 13) {
        map.push(makeRow('#'));
      } else {
        map.push(makeRow('.'));
      }
    }

    Object.assign(scene.levelDef, {
      id: '1-1',
      world: 1,
      name: 'Relay E2E Arena',
      theme: 'meadow',
      playerStart: { x: 2, y: 12 },
      legend: { '#': 'solid', '=': 'oneway', '^': 'spike', S: 'spring' },
      map,
      objects: [
        { type: 'relay.switch', x: 5, y: 12, channel: 'T' },
        { type: 'relay.switch', x: 9, y: 12, channel: 'A' },
        { type: 'relay.gate', x: 12, y: 12, channel: 'A', requiredCount: 1 },
        { type: 'relay.switch', x: 20, y: 12, channel: 'T' },
        { type: 'relay.gate', x: 25, y: 12, channel: 'T', requiredCount: 2 },
        { type: 'platform.moving', x: 32, y: 10, dx: 4, dy: 0, speed: 90 },
        { type: 'goal', x: 41, y: 12 },
      ],
    });

    scene.scene.restart({ levelId: '1-1' });
  });

  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game?.scene.getScene('Game');
      return (
        game?.scene.isActive('Game') &&
        scene?.levelDef?.name === 'Relay E2E Arena' &&
        scene?.groups?.relayGates?.getChildren().length === 2 &&
        scene?.groups?.relaySwitches?.getChildren().length === 3 &&
        scene?.groups?.platforms?.getChildren().length === 1 &&
        Boolean(scene?.player?.body)
      );
    },
    null,
    { timeout: 8000 },
  );
  await page.waitForTimeout(150);
}

/**
 * Inject an arena covering Track B upgrades:
 * - Timed capacitor switches C1 (durationMs=1200) at (3,12) & C2 (durationMs=3000) at (6,12)
 * - Gate C (requiredCount=2) at (10,12)
 * - Walker at (12,12) penned between Gate C (col 10) and solid block at (13,12)
 * - Switch P at (15,12) & RelayPlatform (channel=P) at (17,10, dx=4)
 * - Switch B at (25,12) & RelayBarrier (channel=B) at (28,12)
 * - Goal at (33,12)
 */
async function loadUpgradeArena(page: Page): Promise<void> {
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');

    const width = 36;
    const makeRow = (fill: string, overrides: Record<number, string> = {}) => {
      const chars = Array.from({ length: width }, () => fill);
      chars[0] = '#';
      chars[width - 1] = '#';
      for (const [col, ch] of Object.entries(overrides)) {
        chars[Number(col)] = ch;
      }
      return chars.join('');
    };

    const map: string[] = [];
    for (let r = 0; r < 15; r++) {
      if (r <= 9) {
        map.push(makeRow('.', { 10: '#' }));
      } else if (r === 12) {
        map.push(makeRow('.', { 13: '#' }));
      } else if (r >= 13) {
        map.push(makeRow('#'));
      } else {
        map.push(makeRow('.'));
      }
    }

    Object.assign(scene.levelDef, {
      id: '1-1',
      world: 1,
      name: 'Relay Upgrades E2E Arena',
      theme: 'foundry',
      playerStart: { x: 1, y: 12 },
      legend: { '#': 'solid', '=': 'oneway', '^': 'spike', S: 'spring' },
      map,
      objects: [
        { type: 'relay.switch', x: 3, y: 12, channel: 'C', durationMs: 2000 },
        { type: 'relay.switch', x: 6, y: 12, channel: 'C', durationMs: 4000 },
        { type: 'relay.gate', x: 10, y: 12, channel: 'C', requiredCount: 2 },
        { type: 'enemy.walker', x: 12, y: 12 },
        { type: 'relay.switch', x: 15, y: 12, channel: 'P' },
        { type: 'platform.relay', x: 17, y: 10, channel: 'P', requiredCount: 1, dx: 4, dy: 0, speed: 100 },
        { type: 'relay.switch', x: 25, y: 12, channel: 'B' },
        { type: 'relay.barrier', x: 28, y: 12, channel: 'B', requiredCount: 1 },
        { type: 'goal', x: 33, y: 12 },
      ],
    });

    scene.scene.restart({ levelId: '1-1' });
  });

  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game?.scene.getScene('Game');
      return (
        game?.scene.isActive('Game') &&
        scene?.levelDef?.name === 'Relay Upgrades E2E Arena' &&
        scene?.groups?.relayGates?.getChildren().length === 1 &&
        scene?.groups?.relaySwitches?.getChildren().length === 4 &&
        scene?.groups?.platforms?.getChildren().length === 1 &&
        scene?.groups?.hazards?.getChildren().length === 1 &&
        scene?.groups?.enemies?.getChildren().length === 1 &&
        Boolean(scene?.player?.body)
      );
    },
    null,
    { timeout: 8000 },
  );
  await page.waitForTimeout(150);
}

interface GateSnapshot {
  x: number;
  y: number;
  left: number;
  right: number;
  alpha: number;
  textureKey: string;
  frameName: string;
  opened: boolean;
  enabled: boolean;
  checkCollisionNone: boolean;
  lastLockedTouchAt: number;
}

interface RelaySnapshot {
  playerX: number;
  playerY: number;
  playerRight: number;
  playerVy: number;
  playerDead: boolean;
  playerBlockedDown: boolean;
  countA: number;
  countT: number;
  switches: Array<{ x: number; channel: string; activated: boolean }>;
  gateA: GateSnapshot | null;
  gateT: GateSnapshot | null;
  platform: { x: number; y: number; top: number } | null;
}

async function getSnapshot(page: Page): Promise<RelaySnapshot> {
  return page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const switches = (scene.groups.relaySwitches.getChildren() as any[]).map((sw) => ({
      x: sw.x as number,
      channel: sw.channel as string,
      activated: Boolean(sw.activated),
    }));
    const gates = scene.groups.relayGates.getChildren() as any[];
    const snapGate = (g: any): GateSnapshot | null =>
      g
        ? {
            x: g.x,
            y: g.y,
            left: g.body.left,
            right: g.body.right,
            alpha: g.alpha,
            textureKey: String(g.texture?.key ?? ''),
            frameName: String(g.frame?.name ?? ''),
            opened: Boolean(g.opened),
            enabled: Boolean(g.body.enable),
            checkCollisionNone: Boolean(g.body.checkCollision?.none),
            lastLockedTouchAt: Number(g.lastLockedTouchAt),
          }
        : null;
    const gateAObj = gates.find((g) => g.channel === 'A');
    const gateTObj = gates.find((g) => g.channel === 'T');
    const plat = scene.groups.platforms.getChildren()[0] as any;

    return {
      playerX: scene.player.x,
      playerY: scene.player.y,
      playerRight: scene.player.body.right,
      playerVy: scene.player.body.velocity.y,
      playerDead: Boolean(scene.player.dead),
      playerBlockedDown: Boolean(scene.player.body.blocked.down),
      countA: scene.relayState.getCount('A'),
      countT: scene.relayState.getCount('T'),
      switches,
      gateA: snapGate(gateAObj),
      gateT: snapGate(gateTObj),
      platform: plat
        ? {
            x: plat.x,
            y: plat.y,
            top: plat.body.top,
          }
        : null,
    };
  });
}

async function placePlayer(page: Page, x: number, y: number): Promise<void> {
  await page.evaluate(
    ({ px, py }) => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      scene.player.body.setVelocity(0, 0);
      scene.player.body.reset(px, py);
    },
    { px: x, py: y },
  );
  await page.waitForFunction(
    () => Boolean((window as { __DECODIFY__?: any }).__DECODIFY__?.scene.getScene('Game')?.player?.body?.blocked?.down),
    null,
    { timeout: 8000 },
  );
}

async function placePlayerOnPlatform(page: Page): Promise<void> {
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const plat = scene.groups.platforms.getChildren()[0];
    scene.player.body.setVelocity(0, 0);
    scene.player.body.reset(plat.x, plat.body.top - 14);
  });
  await page.waitForFunction(
    () => {
      const scene = (window as any).__DECODIFY__?.scene.getScene('Game');
      const plat = scene?.groups?.platforms?.getChildren()[0];
      const body = scene?.player?.body;
      return Boolean(
        body &&
          plat &&
          body.blocked.down &&
          Math.abs(body.bottom - plat.body.top) <= 8 &&
          body.right > plat.body.left &&
          body.left < plat.body.right,
      );
    },
    null,
    { timeout: 8000 },
  );
}

async function holdKeyUntil<Arg = undefined>(
  page: Page,
  key: 'ArrowRight' | 'ArrowLeft',
  predicate: (arg: Arg) => boolean,
  arg?: Arg,
  timeoutMs = 15000,
): Promise<void> {
  await page.keyboard.down(key);
  try {
    await page.waitForFunction(predicate as (a: unknown) => boolean, arg, { timeout: timeoutMs });
  } finally {
    await page.keyboard.up(key);
  }
}

test.describe('Track B relay E2E', () => {
  test.setTimeout(120_000);

test('relay gates, switches, anchored open doorway, locked bump, pause/resume, restart, spring, and moving platform', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await bootToGame(page);
  await loadRelayArena(page);

  // 1. Closed gate A blocks player movement past its x and triggers throttled onLockedTouch feedback.
  await placePlayer(page, 344, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => {
      const s = (window as any).__DECODIFY__?.scene.getScene('Game');
      const gateA = s?.groups?.relayGates?.getChildren().find((g: any) => g.channel === 'A');
      return Boolean(gateA && Number.isFinite(gateA.lastLockedTouchAt) && s.player.body.blocked.right);
    },
  );

  let snap = await getSnapshot(page);
  const gateABeforeOpenY = snap.gateA!.y;
  expect(snap.gateA?.enabled).toBe(true);
  expect(snap.gateA?.textureKey).toBe('relay-gate');
  expect(snap.gateA?.frameName).toBe('0');
  expect(Number.isFinite(snap.gateA?.lastLockedTouchAt)).toBe(true);
  expect(snap.gateA!.lastLockedTouchAt).toBeGreaterThanOrEqual(0);
  expect(snap.playerX).toBeLessThan(snap.gateA!.x);
  expect(snap.playerRight).toBeLessThanOrEqual(snap.gateA!.left + 2);

  // 2. Touching switch T1 (walking left away from switch A) does not open gate A.
  await placePlayer(page, 216, 396);
  await holdKeyUntil(
    page,
    'ArrowLeft',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('T') === 1,
  );

  snap = await getSnapshot(page);
  expect(snap.countT).toBe(1);
  expect(snap.countA).toBe(0);
  expect(snap.gateA?.enabled).toBe(true);
  expect(snap.gateT?.enabled).toBe(true);

  await placePlayer(page, 344, 396);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  snap = await getSnapshot(page);
  expect(snap.gateA?.enabled).toBe(true);
  expect(snap.playerX).toBeLessThan(snap.gateA!.x);

  // 3. Touching switch A opens gate A (frame 1 anchored in doorway, alpha >= 0.8, y unchanged),
  // repeated contact stays at 1, and player walks past.
  await placePlayer(page, 264, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('A') === 1,
  );
  await page.waitForTimeout(260);

  snap = await getSnapshot(page);
  expect(snap.countA).toBe(1);
  expect(snap.gateA?.enabled).toBe(false);
  expect(snap.gateA?.opened).toBe(true);
  expect(snap.gateA?.frameName).toBe('1');
  expect(snap.gateA?.alpha).toBeGreaterThanOrEqual(0.8);
  expect(snap.gateA?.y).toBe(gateABeforeOpenY);

  // Touch switch A again from the right, then walk right past gate A.
  await placePlayer(page, 326, 396);
  await holdKeyUntil(
    page,
    'ArrowLeft',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.player?.x < 296,
  );
  await placePlayer(page, 368, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.player?.x > 420,
  );

  snap = await getSnapshot(page);
  expect(snap.countA).toBe(1);
  expect(snap.gateA?.enabled).toBe(false);
  expect(snap.playerX).toBeGreaterThan(snap.gateA!.x);

  // 5. Pause (P) and resume preserves switch/gate state (A open 1/1, T blocked 1/2).
  await page.keyboard.press('KeyP');
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      return game?.scene.isPaused('Game') && game?.scene.isActive('Pause');
    },
    null,
    { timeout: 5000 },
  );
  await page.waitForTimeout(150);

  await page.keyboard.press('KeyP');
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      return (
        game?.scene.isActive('Game') &&
        !game?.scene.isPaused('Game') &&
        !game?.scene.isActive('Pause')
      );
    },
    null,
    { timeout: 5000 },
  );

  snap = await getSnapshot(page);
  expect(snap.countA).toBe(1);
  expect(snap.countT).toBe(1);
  expect(snap.gateA?.enabled).toBe(false);
  expect(snap.gateT?.enabled).toBe(true);

  // 4a. Gate T (requiredCount: 2) stays blocked at 1/2 and opens at 2/2 (order: T1 then T2).
  await placePlayer(page, 740, 396);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');

  snap = await getSnapshot(page);
  expect(snap.countT).toBe(1);
  expect(snap.gateT?.enabled).toBe(true);
  expect(snap.playerX).toBeLessThan(snap.gateT!.x);

  await placePlayer(page, 608, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('T') === 2,
  );

  snap = await getSnapshot(page);
  expect(snap.countT).toBe(2);
  expect(snap.gateT?.enabled).toBe(false);

  await placePlayer(page, 750, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.player?.x > 850,
  );
  expect((await getSnapshot(page)).playerX).toBeGreaterThan(snap.gateT!.x);

  // 6. Restart (R) resets switches and re-closes gates.
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    (window as any).__PREV_RELAY_STATE__ = scene.relayState;
  });
  await page.keyboard.press('KeyR');
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game?.scene.getScene('Game');
      return (
        game?.scene.isActive('Game') &&
        scene?.relayState &&
        scene.relayState !== (window as any).__PREV_RELAY_STATE__ &&
        scene?.groups?.relayGates?.getChildren().length === 2
      );
    },
    null,
    { timeout: 8000 },
  );
  await page.waitForTimeout(150);

  snap = await getSnapshot(page);
  expect(snap.countA).toBe(0);
  expect(snap.countT).toBe(0);
  expect(snap.switches.every((sw) => !sw.activated)).toBe(true);
  expect(snap.gateA?.enabled).toBe(true);
  expect(snap.gateT?.enabled).toBe(true);

  // Gate A blocks again after restart.
  await placePlayer(page, 344, 396);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  snap = await getSnapshot(page);
  expect(snap.playerX).toBeLessThan(snap.gateA!.x);

  // 4b. Gate T (requiredCount: 2) stays blocked at 1/2 and opens at 2/2 in REVERSE order (T2 then T1).
  await placePlayer(page, 608, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('T') === 1,
  );

  snap = await getSnapshot(page);
  expect(snap.countT).toBe(1);
  expect(snap.gateT?.enabled).toBe(true);

  await placePlayer(page, 740, 396);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  snap = await getSnapshot(page);
  expect(snap.playerX).toBeLessThan(snap.gateT!.x);
  expect(snap.gateT?.enabled).toBe(true);

  await placePlayer(page, 216, 396);
  await holdKeyUntil(
    page,
    'ArrowLeft',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('T') === 2,
  );

  snap = await getSnapshot(page);
  expect(snap.countT).toBe(2);
  expect(snap.gateT?.enabled).toBe(false);

  await placePlayer(page, 750, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.player?.x > 850,
  );

  // 7. Spring and MovingPlatform work in the same scene.
  await placePlayer(page, 896, 396);
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    (window as any).__SPRING_MIN_Y__ = scene.player.y;
    (window as any).__SPRING_MIN_VY__ = scene.player.body.velocity.y;
    const listener = () => {
      (window as any).__SPRING_MIN_Y__ = Math.min((window as any).__SPRING_MIN_Y__, scene.player.y);
      (window as any).__SPRING_MIN_VY__ = Math.min(
        (window as any).__SPRING_MIN_VY__,
        scene.player.body.velocity.y,
      );
    };
    (window as any).__SPRING_TRACKER__ = listener;
    scene.events.on('postupdate', listener);
  });

  await holdKeyUntil(page, 'ArrowRight', () => (window as any).__SPRING_MIN_VY__ < -250);
  await page.waitForFunction(() => (window as any).__SPRING_MIN_Y__ < 370, null, { timeout: 5000 });

  const springResult = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.events.off('postupdate', (window as any).__SPRING_TRACKER__);
    return {
      minY: (window as any).__SPRING_MIN_Y__ as number,
      minVy: (window as any).__SPRING_MIN_VY__ as number,
    };
  });
  expect(springResult.minVy).toBeLessThan(-250);
  expect(springResult.minY).toBeLessThan(370);

  const platStart = (await getSnapshot(page)).platform!;
  expect(platStart).not.toBeNull();
  await placePlayerOnPlatform(page);

  const rideBefore = await getSnapshot(page);
  await page.waitForFunction(
    (startX) => {
      const plat = (window as any).__DECODIFY__?.scene.getScene('Game')?.groups?.platforms?.getChildren()[0];
      return Boolean(plat && Math.abs(plat.x - startX) > 10);
    },
    rideBefore.platform!.x,
    { timeout: 8000 },
  );
  const rideAfter = await getSnapshot(page);

  const platDx = rideAfter.platform!.x - rideBefore.platform!.x;
  const playerDx = rideAfter.playerX - rideBefore.playerX;
  expect(Math.abs(platDx)).toBeGreaterThan(10);
  expect(Math.abs(playerDx - platDx)).toBeLessThan(8);

  expect(errors, errors.join('\n')).toEqual([]);
});

test('capacitor switches, enemy gate collision, platform.relay, and relay.barrier', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await bootToGame(page);
  await loadUpgradeArena(page);

  // 1. Enemy (Walker) at (12,12) walks left into closed Gate C (col 10) and is blocked/reflected.
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const walker = scene.groups.enemies.getChildren()[0];
    (window as any).__MIN_WALKER_LEFT__ = walker.body.left;
    (window as any).__WALKER_TURNED_RIGHT__ = false;
    const listener = () => {
      (window as any).__MIN_WALKER_LEFT__ = Math.min(
        (window as any).__MIN_WALKER_LEFT__,
        walker.body.left,
      );
      if (walker.body.velocity.x > 0) (window as any).__WALKER_TURNED_RIGHT__ = true;
    };
    (window as any).__WALKER_TRACKER__ = listener;
    scene.events.on('postupdate', listener);
  });
  await page.waitForFunction(() => Boolean((window as any).__WALKER_TURNED_RIGHT__), null, {
    timeout: 5000,
  });
  const walkerCheck = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const gateC = scene.groups.relayGates.getChildren()[0];
    scene.events.off('postupdate', (window as any).__WALKER_TRACKER__);
    return {
      minWalkerLeft: (window as any).__MIN_WALKER_LEFT__ as number,
      gateRight: gateC.body.right as number,
      gateX: gateC.x as number,
    };
  });
  expect(walkerCheck.minWalkerLeft).toBeGreaterThanOrEqual(walkerCheck.gateRight - 2);
  expect(walkerCheck.minWalkerLeft).toBeGreaterThan(walkerCheck.gateX);

  // 2a. Timed capacitor switch C1 (2000ms) expires and resets when unlatched.
  await placePlayer(page, 68, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('C') === 1,
  );
  // Step off C1 before waiting for expiry so overlap does not immediately re-activate C1.
  await placePlayer(page, 164, 396);
  await page.waitForFunction(
    () => {
      const s = (window as any).__DECODIFY__?.scene.getScene('Game');
      const c1 = s?.groups?.relaySwitches?.getChildren().find((sw: any) => sw.channel === 'C' && sw.x < 160);
      return s?.relayState?.getCount('C') === 0 && c1?.activated === false;
    },
    null,
    { timeout: 12000 },
  );

  // 2b. Capacitor switches stay latched once Gate C (requiredCount: 2) opens.
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('C') === 1,
  );
  await holdKeyUntil(
    page,
    'ArrowLeft',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('C') === 2,
  );
  // Wait longer than C1's 2000ms duration and confirm channel C remains latched at 2/2.
  await page.waitForTimeout(2200);
  const latchedState = await page.evaluate(() => {
    const s = (window as any).__DECODIFY__.scene.getScene('Game');
    const gateC = s.groups.relayGates.getChildren()[0];
    const cSwitches = s.groups.relaySwitches
      .getChildren()
      .filter((sw: any) => sw.channel === 'C')
      .map((sw: any) => Boolean(sw.activated));
    return {
      count: s.relayState.getCount('C'),
      latched: s.relayState.isLatched('C'),
      gateOpened: Boolean(gateC.opened),
      gateEnabled: Boolean(gateC.body.enable),
      cSwitches,
    };
  });
  expect(latchedState).toEqual({
    count: 2,
    latched: true,
    gateOpened: true,
    gateEnabled: false,
    cSwitches: [true, true],
  });

  // 3. platform.relay stays docked until powered, then glides and carries player.
  const dockedBefore = await getSnapshot(page);
  await page.waitForTimeout(250);
  const dockedAfter = await page.evaluate(() => {
    const s = (window as any).__DECODIFY__.scene.getScene('Game');
    const plat = s.groups.platforms.getChildren()[0];
    return { x: plat.x as number, powered: Boolean(plat.powered) };
  });
  expect(dockedAfter.powered).toBe(false);
  expect(dockedAfter.x).toBe(dockedBefore.platform!.x);

  await placePlayer(page, 456, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('P') === 1,
  );
  const poweredPlat = await page.evaluate(() => {
    const s = (window as any).__DECODIFY__.scene.getScene('Game');
    const plat = s.groups.platforms.getChildren()[0];
    return { x: plat.x as number, top: plat.body.top as number, powered: Boolean(plat.powered) };
  });
  expect(poweredPlat.powered).toBe(true);

  await placePlayerOnPlatform(page);
  const relayRideBefore = await getSnapshot(page);
  await page.waitForFunction(
    (startX) => {
      const plat = (window as any).__DECODIFY__?.scene.getScene('Game')?.groups?.platforms?.getChildren()[0];
      return Boolean(plat && Math.abs(plat.x - startX) > 10);
    },
    relayRideBefore.platform!.x,
    { timeout: 8000 },
  );
  const relayRideAfter = await getSnapshot(page);
  const relayPlatDx = relayRideAfter.platform!.x - relayRideBefore.platform!.x;
  const relayPlayerDx = relayRideAfter.playerX - relayRideBefore.playerX;
  expect(Math.abs(relayPlayerDx - relayPlatDx)).toBeLessThan(8);

  // 4. relay.barrier is lethal while unpowered, then disables hazard body when powered.
  const preBarrier = await page.evaluate(() => {
    const s = (window as any).__DECODIFY__.scene.getScene('Game');
    const barrier = s.groups.hazards.getChildren()[0];
    (window as any).__BEFORE_BARRIER_STATE__ = s.relayState;
    return {
      x: barrier.x as number,
      disabled: Boolean(barrier.disabled),
      enabled: Boolean(barrier.body.enable),
    };
  });
  expect(preBarrier.disabled).toBe(false);
  expect(preBarrier.enabled).toBe(true);

  await placePlayer(page, preBarrier.x - 42, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => Boolean((window as any).__DECODIFY__?.scene.getScene('Game')?.player?.dead),
  );

  // Wait for death restart to complete cleanly with fresh RelayState.
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const s = game?.scene.getScene('Game');
      return (
        game?.scene.isActive('Game') &&
        s?.relayState &&
        s.relayState !== (window as any).__BEFORE_BARRIER_STATE__ &&
        s?.player &&
        !s.player.dead &&
        Boolean(s.player.body?.enable)
      );
    },
    null,
    { timeout: 8000 },
  );
  await page.waitForTimeout(150);

  // Power Switch B and walk safely through the disabled barrier.
  await placePlayer(page, 760, 396);
  await holdKeyUntil(
    page,
    'ArrowRight',
    () => (window as any).__DECODIFY__?.scene.getScene('Game')?.relayState?.getCount('B') === 1,
  );
  const postBarrier = await page.evaluate(() => {
    const s = (window as any).__DECODIFY__.scene.getScene('Game');
    const barrier = s.groups.hazards.getChildren()[0];
    return {
      x: barrier.x as number,
      disabled: Boolean(barrier.disabled),
      enabled: Boolean(barrier.body.enable),
      checkCollisionNone: Boolean(barrier.body.checkCollision?.none),
    };
  });
  expect(postBarrier.disabled).toBe(true);
  expect(postBarrier.enabled).toBe(false);
  expect(postBarrier.checkCollisionNone).toBe(true);

  await holdKeyUntil(
    page,
    'ArrowRight',
    (targetX) => (window as any).__DECODIFY__?.scene.getScene('Game')?.player?.x > targetX,
    postBarrier.x + 32,
  );
  const afterSafeWalk = await getSnapshot(page);
  expect(afterSafeWalk.playerDead).toBe(false);
  expect(afterSafeWalk.playerX).toBeGreaterThan(postBarrier.x + 32);

  expect(errors, errors.join('\n')).toEqual([]);
});
});
