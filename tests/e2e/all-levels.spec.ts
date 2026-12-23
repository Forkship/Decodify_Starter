import { expect, test, type Page } from '@playwright/test';

/**
 * Boots every shipped level and finishes it by moving the player onto the
 * goal. This is the cheapest way to catch per-level runtime errors, missing
 * entities, and boss-goal wiring without brittle input sequences.
 */

const LEVELS = ['1-1', '1-2', '1-3', '1-4', '1-5', '2-1'];

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function boot(page: Page): Promise<void> {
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

async function dismissHintIfPresent(page: Page): Promise<void> {
  const hintActive = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return Boolean(game?.scene.isActive('Hint'));
  });
  if (hintActive) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  }
}

async function startLevel(page: Page, levelId: string): Promise<void> {
  await page.evaluate((id) => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    game.scene.stop('Title');
    game.scene.stop('Result');
    game.scene.stop('LevelSelect');
    game.scene.stop('Hud');
    game.scene.stop('Hint');
    game.scene.start('Game', { levelId: id });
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
  await dismissHintIfPresent(page);
}

test('judge unlock shows all cards, and World 2 is boss-only', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);

  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(200);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
        return (game?.scene.getScenes(true) ?? []).map((scene: any) => scene.scene.key as string);
      }),
    )
    .toContain('LevelSelect');
  await page.keyboard.press('u');
  await page.waitForTimeout(400);

  const unlocked = await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('decodify.save.v1') ?? 'null');
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return {
      ids: save?.unlocked ?? [],
      cards: game.scene.getScene('LevelSelect')?.cards?.length ?? 0,
    };
  });
  expect(unlocked.ids).toHaveLength(6);
  expect(unlocked.cards).toBe(5);

  const pagerLabels = () =>
    page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('LevelSelect');
      const labels: string[] = [];
      const visit = (objects: any[]): void => {
        for (const object of objects) {
          if (typeof object?.text === 'string' && object.text) labels.push(object.text);
          if (Array.isArray(object?.list)) visit(object.list);
        }
      };
      visit(scene?.children?.list ?? []);
      return labels.filter((label) => /prev|next/i.test(label));
    });
  expect(await pagerLabels()).toHaveLength(2);

  // World 2 only exposes The Error, never the internal test arenas.
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(300);
  const worldTwo = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('LevelSelect');
    return {
      cards: scene?.cards?.length ?? 0,
      names: (scene?.cards ?? []).map((card: any) => card.level.name),
      ids: (scene?.cards ?? []).map((card: any) => card.level.id),
    };
  });
  expect(worldTwo.cards).toBe(1);
  expect(worldTwo.ids).toEqual(['2-1']);
  expect(worldTwo.names).toEqual(['The Error']);
  // A single-level world has nothing to page through.
  expect(await pagerLabels()).toEqual([]);

  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(300);

  await startLevel(page, '1-2');
  await page.waitForTimeout(450);
  const before = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const hud = game.scene.getScene('Hud');
    const bottle = scene.groups.coins.getChildren().find((coin: any) => coin.drink === 'bottle');
    return {
      water: scene.seasonSystem.water,
      meterWidth: hud.meterFill.width,
      coins: scene.groups.coins.getChildren().length,
      hasBottle: Boolean(bottle),
    };
  });
  expect(before.hasBottle).toBe(true);
  // The water bar must actually shrink as the meter drains.
  expect(before.meterWidth).toBeLessThan(166);
  expect(Math.abs(before.meterWidth - 166 * before.water)).toBeLessThan(6);

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const bottle = scene.groups.coins.getChildren().find((coin: any) => coin.drink === 'bottle');
    scene.player.body.reset(bottle.x, bottle.y);
  });
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return { water: scene.seasonSystem.water, coins: scene.groups.coins.getChildren().length };
  });
  expect(after.water).toBeGreaterThan(before.water - 0.2);
  expect(after.coins).toBeLessThan(before.coins);

  const powerupBefore = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const powerup = scene.groups.powerups.getChildren()[0] as any;
    return {
      found: Boolean(powerup),
      kind: powerup?.kind ?? null,
      total: scene.groups.powerups.getChildren().length,
    };
  });
  expect(powerupBefore.found).toBe(true);
  expect(powerupBefore.total).toBeGreaterThan(0);

  await page.evaluate((kind: string) => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const powerup =
      scene.groups.powerups.getChildren().find((item: any) => item.kind === kind) ??
      scene.groups.powerups.getChildren()[0];
    scene.player.body.reset(powerup.x, powerup.y);
  }, powerupBefore.kind);
  await page.waitForTimeout(250);
  const powerupAfter = await page.evaluate((kind: string) => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      active: scene.activePowerUps.has(kind),
      immune: scene.seasonSystem.immune,
      shield: scene.shieldCharges > 0,
      remaining: scene.groups.powerups.getChildren().length,
    };
  }, powerupBefore.kind);
  // Powerup should have been collected (either active-timed, shielded, or consumed).
  expect(
    powerupAfter.active ||
      powerupAfter.immune ||
      powerupAfter.shield ||
      powerupAfter.remaining < powerupBefore.total,
  ).toBe(true);

  expect(errors, errors.join('\n')).toEqual([]);
});

test('the boss takes six stunned stomps and unlocks hardcore', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  await startLevel(page, '2-1');

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    for (let i = 0; i < 6; i++) {
      scene.boss.mode = 'stunned';
      scene.boss.tryStomp();
    }
  });

  // The defeat tween holds the mixed-weather finale before the exit opens.
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return Boolean(scene.level.goal?.body?.enable);
    },
    null,
    { timeout: 5000 },
  );
  const afterBoss = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      hp: scene.boss?.hp ?? null,
      goalEnabled: Boolean(scene.level.goal?.body?.enable),
    };
  });
  expect(afterBoss.hp === 0 || afterBoss.hp === null).toBe(true);
  expect(afterBoss.goalEnabled).toBe(true);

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

  const hardcore = await page.evaluate(() => {
    const raw = localStorage.getItem('decodify.hardcore.v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(hardcore?.unlocked).toBe(true);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('every level boots, and every goal completes', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);

  for (const levelId of LEVELS) {
    await startLevel(page, levelId);

    if (levelId === '2-1') {
      // The boss arena's goal is intentionally hidden until The Error dies.
      await page.evaluate(() => {
        const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
        game.scene.getScene('Game').onBossDefeated();
      });
    }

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

    const outcome = await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      return game.scene.getScene('Result')?.result?.outcome ?? null;
    });
    expect(outcome, levelId).toBe('complete');
  }

  expect(errors, errors.join('\n')).toEqual([]);
});
