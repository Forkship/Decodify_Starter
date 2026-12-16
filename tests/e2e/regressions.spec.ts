import { expect, test, type Page } from '@playwright/test';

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

async function startLevel(page: Page, levelId: string, opts?: { skipHint?: boolean }): Promise<void> {
  await page.evaluate(
    ({ id, skipHint }) => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      for (const key of ['Title', 'Result', 'LevelSelect', 'Hud', 'Hint', 'Pause', 'Game']) {
        try {
          game.scene.stop(key);
        } catch {
          // ignore
        }
      }
      game.scene.start('Game', { levelId: id, skipHint: Boolean(skipHint) });
    },
    { id: levelId, skipHint: opts?.skipHint ?? false },
  );

  await page.waitForFunction(
    (id) => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return game.scene.isActive('Game') && scene?.levelDef?.id === id;
    },
    levelId,
    { timeout: 8000 },
  );
  if (!opts?.skipHint) await dismissHintIfPresent(page);
}

test('boss HUD leaves room for toast and boss powerups/row-9 coins are collectable', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);
  await startLevel(page, '2-1', { skipHint: true });

  const layout = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const hud = game.scene.getScene('Hud');
    const powerups = scene.groups.powerups.getChildren().map((p: any) => ({
      kind: p.kind,
      x: p.x,
      y: p.y,
      r: p.body.radius,
      cx: p.body.center.x,
      cy: p.body.center.y,
    }));
    const row9Coins = scene.groups.coins
      .getChildren()
      .filter((c: any) => c.y < 300)
      .map((c: any) => ({ id: c.id, x: c.x, y: c.y }));
    return {
      isBossHud: hud.isBoss,
      bossBottom: hud.bossBar.y + hud.bossBar.displayHeight / 2,
      toastY: hud.toastText.y,
      platform24_9: scene.level.kindAt(25, 9),
      powerups,
      row9Coins,
    };
  });

  expect(layout.isBossHud).toBe(true);
  expect(layout.toastY).toBeGreaterThan(layout.bossBottom + 10);
  expect(layout.platform24_9).toBe('oneway');
  expect(layout.powerups).toHaveLength(3);
  expect(layout.row9Coins.some((c: any) => c.id === '2-1:coin:15')).toBe(true);

  const pickup = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.seasonSystem.water = 1;
    const target = scene.groups.powerups.getChildren().find((p: any) => p.kind === 'pepper');
    scene.player.body.reset(target.x, target.y);
    scene.player.body.setVelocity(0, 0);
    return { before: scene.groups.powerups.getChildren().length };
  });
  await page.waitForTimeout(300);
  const afterPickup = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      remaining: scene.groups.powerups.getChildren().length,
      toast: game.scene.getScene('Hud').toastText.text,
    };
  });
  expect(afterPickup.remaining).toBe(pickup.before - 1);
  expect(afterPickup.toast).toContain('PEPPER');

  const coin = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.seasonSystem.water = 1;
    const target = scene.groups.coins.getChildren().find((c: any) => c.id === '2-1:coin:15');
    scene.player.body.reset(target.x, target.y);
    scene.player.body.setVelocity(0, 0);
    return { before: scene.groups.coins.getChildren().length, id: target.id };
  });
  await page.waitForTimeout(300);
  const afterCoin = await page.evaluate((id) => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      remaining: scene.groups.coins.getChildren().length,
      exists: scene.groups.coins.getChildren().some((c: any) => c.id === id),
    };
  }, coin.id);
  expect(afterCoin.remaining).toBe(coin.before - 1);
  expect(afterCoin.exists).toBe(false);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('collected coins do not reappear after death and are not counted again', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);
  await startLevel(page, '2-1', { skipHint: true });

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.seasonSystem.water = 1;
    const coin = scene.groups.coins.getChildren().find((c: any) => c.id === '2-1:coin:8');
    scene.player.body.reset(coin.x, coin.y);
    scene.player.body.setVelocity(0, 0);
  });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
        return game.scene.getScene('Hud').coinsText.text;
      }),
    )
    .toBe('1');

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.seasonSystem.water = 1;
    scene.killPlayer();
  });
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return game.scene.isActive('Game') && scene?.levelDef?.id === '2-1' && !scene?.dying;
    },
    null,
    { timeout: 8000 },
  );

  const afterDeath = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const hud = game.scene.getScene('Hud');
    const ids = scene.groups.coins.getChildren().map((c: any) => c.id);
    return {
      hudCoins: hud.coinsText.text,
      lives: hud.livesText.text,
      hasCollected: ids.includes('2-1:coin:8'),
      count: ids.length,
    };
  });

  expect(afterDeath.hudCoins).toBe('1');
  expect(afterDeath.lives).toBe('♥♥♡');
  expect(afterDeath.hasCollected).toBe(false);
  expect(afterDeath.count).toBe(13);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('result screen uses the finished level theme backdrop', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);

  for (const [levelId, expectedSky] of [
    ['1-2', 'f0b45e'],
    ['2-1', '3b2b57'],
  ] as const) {
    await startLevel(page, levelId, { skipHint: true });
    await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      if (scene.levelDef.id === '2-1') scene.onBossDefeated();
      scene.player.body.reset(scene.level.goal.x, scene.level.goal.y - 30);
    });
    await page.waitForFunction(
      () => (window as { __DECODIFY__?: any }).__DECODIFY__.scene.isActive('Result'),
      null,
      { timeout: 8000 },
    );
    const palette = await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const result = game.scene.getScene('Result');
      return {
        levelId: result?.result?.levelId,
        outcome: result?.result?.outcome,
        skyTop: result?.backdrop?.palette?.skyTop?.toString(16),
      };
    });
    expect(palette.levelId).toBe(levelId);
    expect(palette.outcome).toBe('complete');
    expect(palette.skyTop).toBe(expectedSky);
  }

  expect(errors, errors.join('\n')).toEqual([]);
});

test('held key repeat does not auto-navigate title menu', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);

  const before = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return game.scene.getScene('Title').selectedMenuIndex;
  });

  await page.evaluate(() => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', { code: 'ArrowDown', key: 'ArrowDown', repeat: true, bubbles: true }),
    );
  });
  await page.waitForTimeout(200);

  const after = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return game.scene.getScene('Title').selectedMenuIndex;
  });

  expect(before).toBe(0);
  expect(after).toBe(0);
  expect(errors, errors.join('\n')).toEqual([]);
});
