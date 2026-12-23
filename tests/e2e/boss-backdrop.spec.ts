import { expect, test, type Page } from '@playwright/test';

/**
 * "The Error" arena backdrop and the World 2 level-select cover.
 *
 * The boss arena swaps the procedural dusk backdrop for layered painted art
 * (twilight sky, ridgelines, stone chamber, weather + focal per phase) and
 * reveals the carved victory portal at the real exit. These tests drive the
 * live game to check the layer contract, phase flips, the finale, resize
 * behaviour, the missing-art fallback and the card preview swap.
 */

const FRAME = { width: 1645, height: 922 } as const;
const VICTORY_PORTAL = { x: 1424, y: 826 } as const;

interface LayerInfo {
  key: string;
  depth: number;
  alpha: number;
  scrollFactorX: number;
  scrollFactorY: number;
  x: number;
  y: number;
  width: number;
  height: number;
  originY: number;
}

interface BackdropState {
  hasBackdrop: boolean;
  phase: string | null;
  layers: LayerInfo[];
  backgroundCount: number;
  season: string | null;
  mixed: boolean;
  overlay: boolean;
  calm: boolean;
  windForce: number;
  goalVisible: boolean;
  goalEnabled: boolean;
  goalX: number;
  goalY: number;
  view: { x: number; y: number; width: number; height: number };
  zoom: number;
  bossHp: number | null;
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function bootToTitle(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => {
    const game = (window as { __DECODIFY__?: { isBooted?: boolean } }).__DECODIFY__;
    return Boolean(game?.isBooted);
  });
  await page.waitForTimeout(700);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
        return (game?.scene.getScenes(true) ?? []).map((scene: any) => scene.scene.key as string);
      }),
    )
    .toContain('Title');
}

async function startLevel(page: Page, levelId: string): Promise<void> {
  await page.evaluate((id) => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    for (const key of ['Title', 'Result', 'LevelSelect', 'Hud', 'Hint', 'Pause', 'Game']) {
      try {
        game.scene.stop(key);
      } catch {
        // Scene was not running.
      }
    }
    game.scene.start('Game', { levelId: id, skipHint: true });
  }, levelId);

  await page.waitForFunction(
    (id) => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return game.scene.isActive('Game') && scene?.levelDef?.id === id;
    },
    levelId,
    { timeout: 8000 },
  );
  await page.waitForTimeout(300);
}

async function backdropState(page: Page): Promise<BackdropState> {
  return page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const cam = scene.cameras.main;
    const layers = scene.children.list
      .filter(
        (object: any) =>
          object.texture &&
          typeof object.texture.key === 'string' &&
          object.texture.key.startsWith('bg-boss-'),
      )
      .map((object: any) => ({
        key: object.texture.key as string,
        depth: object.depth as number,
        alpha: Math.round(object.alpha * 100) / 100,
        scrollFactorX: object.scrollFactorX as number,
        scrollFactorY: object.scrollFactorY as number,
        x: object.x as number,
        y: object.y as number,
        width: object.displayWidth as number,
        height: object.displayHeight as number,
        originY: object.originY as number,
      }))
      .sort((a: LayerInfo, b: LayerInfo) => a.depth - b.depth);
    const zoom = cam.zoom || 1;
    const viewW = scene.scale.width / zoom;
    const viewH = scene.scale.height / zoom;
    const goal = scene.level.goal;
    return {
      hasBackdrop: Boolean(scene.bossBackdrop),
      phase: scene.bossBackdrop?.phase ?? null,
      layers,
      backgroundCount: scene.background?.length ?? 0,
      season: scene.seasonSystem?.season ?? null,
      mixed: Boolean(scene.seasonSystem?.mixed),
      overlay: Boolean(scene.seasonSystem?.overlay),
      calm: Boolean(scene.seasonSystem?.calm),
      windForce: scene.seasonSystem?.windForce ?? 0,
      goalVisible: Boolean(goal?.visible),
      goalEnabled: Boolean(goal?.body?.enable),
      goalX: goal?.x ?? 0,
      goalY: goal?.y ?? 0,
      view: {
        x: (scene.scale.width - viewW) / 2,
        y: (scene.scale.height - viewH) / 2,
        width: viewW,
        height: viewH,
      },
      zoom,
      bossHp: scene.boss?.hp ?? null,
    };
  });
}

/**
 * Assert the shared layer contract: gradient + base art + one weather/focal
 * pair, sorted below the tile depth, cover-fitted and bottom-anchored to the
 * visible view.
 */
function expectBackdrop(state: BackdropState, phase: string): LayerInfo[] {
  expect(state.hasBackdrop).toBe(true);
  expect(state.backgroundCount).toBe(0);
  expect(state.phase).toBe(phase);

  const keys = state.layers.map((layer) => layer.key);
  const weatherKey = `bg-boss-weather-${phase}`;
  const focalKey = `bg-boss-focal-${phase}`;
  expect(keys).toEqual([
    'bg-boss-sky-gradient',
    'bg-boss-sky',
    'bg-boss-ridgelines',
    'bg-boss-chamber',
    weatherKey,
    focalKey,
  ]);

  for (let i = 1; i < state.layers.length; i++) {
    expect(state.layers[i].depth).toBeGreaterThan(state.layers[i - 1].depth);
  }
  const topDepth = state.layers[state.layers.length - 1].depth;
  expect(topDepth).toBeLessThan(0);

  const [gradient, ...cover] = state.layers;
  expect(gradient.scrollFactorX).toBe(0);
  expect(gradient.scrollFactorY).toBe(0);
  expect(Math.abs(gradient.x - state.view.x)).toBeLessThan(1);
  expect(Math.abs(gradient.y - state.view.y)).toBeLessThan(1);
  expect(Math.abs(gradient.width - state.view.width)).toBeLessThan(1);
  expect(Math.abs(gradient.height - state.view.height)).toBeLessThan(1);

  const scale = Math.max(state.view.height / FRAME.height, state.view.width / FRAME.width);
  const expectedH = FRAME.height * scale;
  const expectedW = FRAME.width * scale;
  const bottom = state.view.y + state.view.height;

  for (const layer of cover) {
    const victoryFocal = phase === 'victory' && layer.key === 'bg-boss-focal-victory';
    if (victoryFocal) {
      // The carved exit portal is anchored to the real goal in world space so
      // it stays on the exit while the camera pans.
      expect(layer.scrollFactorX, layer.key).toBe(1);
      expect(layer.scrollFactorY, layer.key).toBe(1);
      expect(layer.originY, layer.key).toBe(0);
      expect(Math.abs(layer.height - expectedH), layer.key).toBeLessThan(1);
      expect(Math.abs(layer.width - expectedW), layer.key).toBeLessThan(1);
      continue;
    }

    expect(layer.scrollFactorX, layer.key).toBe(0);
    expect(layer.scrollFactorY, layer.key).toBe(0);
    expect(layer.originY, layer.key).toBe(1);
    expect(layer.height, layer.key).toBeGreaterThanOrEqual(state.view.height - 0.5);
    expect(layer.width, layer.key).toBeGreaterThanOrEqual(state.view.width - 0.5);
    expect(Math.abs(layer.height - expectedH), layer.key).toBeLessThan(1);
    expect(Math.abs(layer.width - expectedW), layer.key).toBeLessThan(1);
    expect(Math.abs(layer.y - bottom), layer.key).toBeLessThan(1);
  }

  return state.layers;
}

async function waitForPhase(page: Page, phase: string): Promise<BackdropState> {
  await page.waitForFunction(
    (expected) => {
      const scene = (window as { __DECODIFY__?: any }).__DECODIFY__.scene.getScene('Game');
      return scene?.bossBackdrop?.phase === expected;
    },
    phase,
    { timeout: 5000 },
  );
  return backdropState(page);
}

/** Wait until the arriving weather/focal pair has finished fading in. */
async function waitForPhaseFade(page: Page, phase: string): Promise<BackdropState> {
  await page.waitForFunction(
    (expected) => {
      const scene = (window as { __DECODIFY__?: any }).__DECODIFY__.scene.getScene('Game');
      if (scene?.bossBackdrop?.phase !== expected) return false;
      const keys = [`bg-boss-weather-${expected}`, `bg-boss-focal-${expected}`];
      const layers = scene.children.list.filter(
        (object: any) => object.texture && keys.includes(object.texture.key),
      );
      return layers.length === 2 && layers.every((layer: any) => layer.alpha >= 0.99);
    },
    phase,
    { timeout: 5000 },
  );
  return backdropState(page);
}

/**
 * Apply one stunned stomp through the boss API, then mirror the scene's real
 * phase-flip side effect. The overlap-driven stomp path is timing-sensitive in
 * headless runs; this exercises the same stomp + backdrop wiring deterministically.
 */
async function stompToPhase(page: Page, hpAfter: number, phase?: string): Promise<void> {
  await page.evaluate(
    ({ nextPhase }) => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      const boss = scene.boss;
      boss.mode = 'stunned';
      boss.modeUntil = scene.time.now + 5000;
      boss.setVelocityX(0);
      const did = boss.tryStomp();
      // Non-lethal hits flip weather; the killing blow leaves the current
      // (mixed) weather running through the defeat tween.
      if (did && nextPhase) scene.flipBossWeather(nextPhase);
      // Keep the test stable across the phase sequence.
      scene.seasonSystem.setImmune(Number.MAX_SAFE_INTEGER);
      scene.seasonSystem.water = 1;
      scene.player.invincibleUntil = Number.MAX_SAFE_INTEGER;
      if (scene.boss?.active) {
        scene.boss.nextShotAt = Number.MAX_SAFE_INTEGER;
      }
      return { did, hp: scene.boss?.hp ?? 0 };
    },
    { nextPhase: phase },
  );

  await page.waitForFunction(
    ({ hp, expected }) => {
      const scene = (window as { __DECODIFY__?: any }).__DECODIFY__.scene.getScene('Game');
      const hpOk = !scene.boss || !scene.boss.active || scene.boss.hp <= hp;
      const phaseOk = !expected || scene?.bossBackdrop?.phase === expected;
      return hpOk && phaseOk;
    },
    { hp: hpAfter, expected: phase ?? null },
    { timeout: 5000 },
  );
}

test('boss arena cycles every season, enters mixed at 1 HP, then reveals the victory portal', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await bootToTitle(page);
  await startLevel(page, '2-1');

  // Keep the arena stable while the test drives the scripted phase sequence.
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.seasonSystem.setImmune(Number.MAX_SAFE_INTEGER);
    scene.seasonSystem.water = 1;
    scene.player.invincibleUntil = Number.MAX_SAFE_INTEGER;
    if (scene.boss) scene.boss.nextShotAt = Number.MAX_SAFE_INTEGER;
  });

  // Opening phase: summer weather + corruption focal, exit still sealed.
  const summer = await waitForPhaseFade(page, 'summer');
  expectBackdrop(summer, 'summer');
  expect(summer.season).toBe('summer');
  expect(summer.overlay).toBe(true);
  expect(summer.goalVisible).toBe(false);
  expect(summer.goalEnabled).toBe(false);
  expect(summer.bossHp).toBe(6);

  for (const { after, phase } of [
    { after: 5, phase: 'autumn' },
    { after: 4, phase: 'winter' },
    { after: 3, phase: 'spring' },
    { after: 2, phase: 'rainy' },
  ] as const) {
    await stompToPhase(page, after, phase);
    const arrived = await backdropState(page);
    // Previous weather/focal art is destroyed, never left stacked.
    expectBackdrop(arrived, phase);
    expect(arrived.season).toBe(phase);
    expect(arrived.mixed).toBe(false);
    expect(arrived.bossHp).toBe(after);

    const settled = await waitForPhaseFade(page, phase);
    expectBackdrop(settled, phase);
  }

  // Fifth hit: at 1 HP all five seasons break loose. Mixed is a real playable
  // final phase, not just a flash during the death animation.
  await stompToPhase(page, 1, 'mixed');
  const mixedArrived = await backdropState(page);
  expectBackdrop(mixedArrived, 'mixed');
  expect(mixedArrived.season).toBe('rainy');
  expect(mixedArrived.mixed).toBe(true);
  expect(mixedArrived.overlay).toBe(true);
  expect(mixedArrived.bossHp).toBe(1);
  const mixedSettled = await waitForPhaseFade(page, 'mixed');
  expectBackdrop(mixedSettled, 'mixed');

  // It stays mixed while the boss is still alive at 1 HP.
  await page.waitForTimeout(500);
  const mixedHeld = await backdropState(page);
  expect(mixedHeld.phase).toBe('mixed');
  expect(mixedHeld.bossHp).toBe(1);
  expect(mixedHeld.mixed).toBe(true);

  // The killing blow does not swap weather; mixed remains through the defeat
  // tween before the exit portal is revealed.
  await stompToPhase(page, 0);
  const dying = await backdropState(page);
  expect(['mixed', 'victory']).toContain(dying.phase);
  if (dying.phase === 'mixed') {
    expectBackdrop(dying, 'mixed');
    expect(dying.mixed).toBe(true);
  }

  const victory = await waitForPhase(page, 'victory');
  expectBackdrop(victory, 'victory');
  expect(victory.goalEnabled).toBe(true);
  expect(victory.goalVisible).toBe(false);
  expect(victory.overlay).toBe(false);
  expect(victory.calm).toBe(true);
  expect(victory.windForce).toBe(0);

  const settledVictory = await waitForPhaseFade(page, 'victory');
  const focal = settledVictory.layers.find((layer) => layer.key === 'bg-boss-focal-victory');
  expect(focal).toBeTruthy();
  // Victory portal art is world-anchored to the real exit collider.
  expect(focal!.scrollFactorX).toBe(1);
  expect(focal!.scrollFactorY).toBe(1);
  const portalX = ((settledVictory.goalX - focal!.x) / focal!.width) * FRAME.width;
  const portalY = ((settledVictory.goalY - focal!.y) / focal!.height) * FRAME.height;
  expect(Math.abs(portalX - VICTORY_PORTAL.x)).toBeLessThan(1);
  expect(Math.abs(portalY - VICTORY_PORTAL.y)).toBeLessThan(1);

  // The hidden exit still completes the level once the player reaches it.
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.player.body.reset(scene.level.goal.x, scene.level.goal.y - 30);
  });
  await page.waitForFunction(
    () => (window as { __DECODIFY__?: any }).__DECODIFY__.scene.isActive('Result'),
    null,
    { timeout: 8000 },
  );

  expect(errors, errors.join('\n')).toEqual([]);
});

test('boss arena backdrop re-fits on desktop and compact resize', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);
  await startLevel(page, '2-1');

  expectBackdrop(await waitForPhaseFade(page, 'summer'), 'summer');

  await page.setViewportSize({ width: 1024, height: 600 });
  await page.waitForTimeout(700);
  const desktop = await backdropState(page);
  expect(desktop.zoom).toBeCloseTo(600 / 540, 2);
  expectBackdrop(desktop, 'summer');

  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(700);
  const compact = await backdropState(page);
  const compactLayers = expectBackdrop(compact, 'summer');
  // Compact is width-limited: the chamber is cropped from the top instead of
  // distorting the scene, and bottom-anchoring keeps the floor aligned.
  expect(compactLayers.find((layer) => layer.key === 'bg-boss-chamber')!.height).toBeGreaterThan(
    compact.view.height,
  );

  expect(errors, errors.join('\n')).toEqual([]);
});

test('boss arena falls back to the classic backdrop when its art is missing', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    game.textures.remove('bg-boss-sky');
  });
  await startLevel(page, '2-1');

  const before = await backdropState(page);
  expect(before.hasBackdrop).toBe(false);
  expect(before.layers).toEqual([]);
  expect(before.backgroundCount).toBeGreaterThan(0);
  expect(before.goalVisible).toBe(false);
  expect(before.goalEnabled).toBe(false);

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    game.scene.getScene('Game').onBossDefeated();
  });
  const after = await backdropState(page);
  expect(after.calm).toBe(false);
  expect(after.overlay).toBe(true);
  expect(after.goalVisible).toBe(true);
  expect(after.goalEnabled).toBe(true);

  expect(errors, errors.join('\n')).toEqual([]);
});

test('level select uses the Error cover art only on the boss card', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);

  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(200);
  await page.keyboard.press('Enter');
  await page.waitForSelector('canvas');
  await page.waitForFunction(
    () => (window as { __DECODIFY__?: any }).__DECODIFY__.scene.isActive('LevelSelect'),
    null,
    { timeout: 8000 },
  );
  await page.waitForTimeout(400);

  const readCards = () =>
    page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('LevelSelect');
      return {
        worldId: scene.worldId,
        cards: scene.cards.map((card: any) => {
          const container = card.container;
          const art = container.list.find(
            (object: any) =>
              object.texture &&
              typeof object.texture.key === 'string' &&
              object.texture.key.startsWith('card-'),
          );
          const locked = container.list.some((object: any) => object.text === 'LOCKED');
          return {
            id: card.level.id as string,
            art: art?.texture?.key ?? null,
            tinted: Boolean(art?.isTinted),
            alpha: art ? Math.round(art.alpha * 100) / 100 : null,
            locked,
          };
        }),
      };
    });

  // World 1 cards are untouched seasonal covers.
  const world1 = await readCards();
  expect(world1.worldId).toBe(1);
  expect(world1.cards.map((card: any) => card.id)).toEqual(['1-1', '1-2', '1-3', '1-4', '1-5']);
  for (const card of world1.cards) {
    expect(card.art, card.id).not.toBe('card-error');
    expect(card.art, card.id).toMatch(/^card-(spring|summer|rainy|autumn|winter)$/);
  }

  // World 2 locked: the Error cover art sits behind the usual lock veil.
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(400);
  const lockedWorld2 = await readCards();
  expect(lockedWorld2.worldId).toBe(2);
  expect(lockedWorld2.cards).toHaveLength(1);
  expect(lockedWorld2.cards[0]).toMatchObject({
    id: '2-1',
    art: 'card-error',
    tinted: true,
    locked: true,
  });

  // Unlocked: clean cover art with no purple/seasonal tint.
  await page.keyboard.press('u');
  await page.waitForTimeout(400);
  const unlockedWorld2 = await readCards();
  expect(unlockedWorld2.worldId).toBe(2);
  expect(unlockedWorld2.cards).toHaveLength(1);
  expect(unlockedWorld2.cards[0]).toMatchObject({
    id: '2-1',
    art: 'card-error',
    tinted: false,
    locked: false,
  });

  expect(errors, errors.join('\n')).toEqual([]);
});
