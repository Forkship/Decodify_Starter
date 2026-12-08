import { expect, test, type Page } from '@playwright/test';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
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
  await page.waitForTimeout(700);
  await expect.poll(() => activeScenes(page)).toContain('Title');

  await page.keyboard.press('Enter');
  await page.waitForTimeout(350);
  expect(await activeScenes(page)).toContain('LevelSelect');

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
 * - Switch A  at (8, 12)  [x=272]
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
        { type: 'relay.switch', x: 8, y: 12, channel: 'A' },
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

interface RelaySnapshot {
  playerX: number;
  playerY: number;
  playerRight: number;
  playerVy: number;
  playerBlockedDown: boolean;
  countA: number;
  countT: number;
  switches: Array<{ x: number; channel: string; activated: boolean }>;
  gateA: { x: number; left: number; enabled: boolean; checkCollisionNone: boolean } | null;
  gateT: { x: number; left: number; enabled: boolean; checkCollisionNone: boolean } | null;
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
    const gateAObj = gates.find((g) => g.channel === 'A');
    const gateTObj = gates.find((g) => g.channel === 'T');
    const plat = scene.groups.platforms.getChildren()[0] as any;

    return {
      playerX: scene.player.x,
      playerY: scene.player.y,
      playerRight: scene.player.body.right,
      playerVy: scene.player.body.velocity.y,
      playerBlockedDown: Boolean(scene.player.body.blocked.down),
      countA: scene.relayState.getCount('A'),
      countT: scene.relayState.getCount('T'),
      switches,
      gateA: gateAObj
        ? {
            x: gateAObj.x,
            left: gateAObj.body.left,
            enabled: Boolean(gateAObj.body.enable),
            checkCollisionNone: Boolean(gateAObj.body.checkCollision?.none),
          }
        : null,
      gateT: gateTObj
        ? {
            x: gateTObj.x,
            left: gateTObj.body.left,
            enabled: Boolean(gateTObj.body.enable),
            checkCollisionNone: Boolean(gateTObj.body.checkCollision?.none),
          }
        : null,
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
  await expect
    .poll(async () => (await getSnapshot(page)).playerBlockedDown, { timeout: 2000 })
    .toBe(true);
}

async function holdKeyUntil(
  page: Page,
  key: 'ArrowRight' | 'ArrowLeft',
  check: () => Promise<boolean>,
  timeoutMs = 3000,
): Promise<void> {
  await page.keyboard.down(key);
  try {
    await expect.poll(check, { timeout: timeoutMs, intervals: [50] }).toBe(true);
  } finally {
    await page.keyboard.up(key);
  }
}

test('relay gates, switches, pause/resume, restart, spring, and moving platform', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await bootToGame(page);
  await loadRelayArena(page);

  // 1. Closed gate A blocks player movement past its x.
  await placePlayer(page, 330, 396);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');

  let snap = await getSnapshot(page);
  expect(snap.gateA?.enabled).toBe(true);
  expect(snap.playerX).toBeLessThan(snap.gateA!.x);
  expect(snap.playerRight).toBeLessThanOrEqual(snap.gateA!.left + 2);

  // 2. Touching switch T1 does not open gate A.
  await placePlayer(page, 130, 396);
  await holdKeyUntil(page, 'ArrowRight', async () => (await getSnapshot(page)).countT === 1);

  snap = await getSnapshot(page);
  expect(snap.countT).toBe(1);
  expect(snap.countA).toBe(0);
  expect(snap.gateA?.enabled).toBe(true);
  expect(snap.gateT?.enabled).toBe(true);

  await placePlayer(page, 330, 396);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  snap = await getSnapshot(page);
  expect(snap.gateA?.enabled).toBe(true);
  expect(snap.playerX).toBeLessThan(snap.gateA!.x);

  // 3. Touching switch A opens gate A (body.enable === false), repeated contact stays at 1, player walks past.
  await placePlayer(page, 224, 396);
  await holdKeyUntil(page, 'ArrowRight', async () => (await getSnapshot(page)).countA === 1);

  snap = await getSnapshot(page);
  expect(snap.countA).toBe(1);
  expect(snap.gateA?.enabled).toBe(false);

  // Touch switch A again from the right, then walk right past gate A.
  await holdKeyUntil(page, 'ArrowLeft', async () => (await getSnapshot(page)).playerX < 240);
  await holdKeyUntil(page, 'ArrowRight', async () => (await getSnapshot(page)).playerX > 430);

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
      return game?.scene.isActive('Game') && !game?.scene.isPaused('Game') && !game?.scene.isActive('Pause');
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
  await holdKeyUntil(page, 'ArrowRight', async () => (await getSnapshot(page)).countT === 2);

  snap = await getSnapshot(page);
  expect(snap.countT).toBe(2);
  expect(snap.gateT?.enabled).toBe(false);

  await placePlayer(page, 750, 396);
  await holdKeyUntil(page, 'ArrowRight', async () => (await getSnapshot(page)).playerX > 850);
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
  await placePlayer(page, 330, 396);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  snap = await getSnapshot(page);
  expect(snap.playerX).toBeLessThan(snap.gateA!.x);

  // 4b. Gate T (requiredCount: 2) stays blocked at 1/2 and opens at 2/2 in REVERSE order (T2 then T1).
  await placePlayer(page, 608, 396);
  await holdKeyUntil(page, 'ArrowRight', async () => (await getSnapshot(page)).countT === 1);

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

  await placePlayer(page, 130, 396);
  await holdKeyUntil(page, 'ArrowRight', async () => (await getSnapshot(page)).countT === 2);

  snap = await getSnapshot(page);
  expect(snap.countT).toBe(2);
  expect(snap.gateT?.enabled).toBe(false);

  await placePlayer(page, 750, 396);
  await holdKeyUntil(page, 'ArrowRight', async () => (await getSnapshot(page)).playerX > 850);

  // 7. Spring and MovingPlatform work in the same scene.
  // Spring test: walk onto Spring at col 29 (x=944) and verify upward launch velocity & height gain.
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

  await holdKeyUntil(
    page,
    'ArrowRight',
    async () => await page.evaluate(() => (window as any).__SPRING_MIN_VY__ < -400),
    3000,
  );
  await expect
    .poll(async () => await page.evaluate(() => (window as any).__SPRING_MIN_Y__ as number), {
      timeout: 3000,
    })
    .toBeLessThan(370);

  const springResult = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.events.off('postupdate', (window as any).__SPRING_TRACKER__);
    return {
      minY: (window as any).__SPRING_MIN_Y__ as number,
      minVy: (window as any).__SPRING_MIN_VY__ as number,
    };
  });
  expect(springResult.minVy).toBeLessThan(-400);
  expect(springResult.minY).toBeLessThan(370);

  // MovingPlatform test: place player on platform and verify both move together.
  const platStart = (await getSnapshot(page)).platform!;
  expect(platStart).not.toBeNull();
  await placePlayer(page, platStart.x, platStart.top - 16);

  const rideBefore = await getSnapshot(page);
  await expect
    .poll(
      async () => {
        const current = await getSnapshot(page);
        return Math.abs(current.platform!.x - rideBefore.platform!.x);
      },
      { timeout: 2000 },
    )
    .toBeGreaterThan(10);
  const rideAfter = await getSnapshot(page);

  const platDx = rideAfter.platform!.x - rideBefore.platform!.x;
  const playerDx = rideAfter.playerX - rideBefore.playerX;
  expect(Math.abs(platDx)).toBeGreaterThan(10);
  expect(Math.abs(playerDx - platDx)).toBeLessThan(8);

  expect(errors, errors.join('\n')).toEqual([]);
});
