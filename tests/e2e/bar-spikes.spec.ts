import { expect, test, type Page } from '@playwright/test';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function startLevel(page: Page, levelId: string): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return Boolean(game?.isBooted && game.scene.isActive('Title'));
  });

  await page.evaluate((id) => {
    localStorage.setItem(
      'decodify.save.v1',
      JSON.stringify({ version: 1, unlocked: ['1-1', '1-2', '1-3', '1-4'], best: {} }),
    );
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    game.scene.getScene('Title').scene.start('Game', { levelId: id });
  }, levelId);

  await page.waitForFunction((id) => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game?.scene.getScene('Game');
    return Boolean(game?.scene.isActive('Game') && scene?.levelDef?.id === id && scene?.player);
  }, levelId);
}

test('player can stand on top of the bar and jump onto it from the side in 1-2', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await startLevel(page, '1-2');

  // Stand directly on top of the lower bar (x = 10..13, y = 12).
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.player.body.reset(11 * 32 + 16, 11 * 32);
  });

  await page.waitForTimeout(350);

  const standState = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      dead: scene.player.dead,
      dying: scene.dying,
      blockedDown: scene.player.body.blocked.down,
      bottom: Math.round(scene.player.body.bottom),
    };
  });

  expect(standState.dead).toBe(false);
  expect(standState.dying).toBe(false);
  expect(standState.blockedDown).toBe(true);
  // Plank surface is at tile row 12 top + 6px = 390.
  expect(standState.bottom).toBe(390);

  // Now jump onto the same bar from the floor to its left (x = 8, y = 14).
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    scene.player.body.reset(8 * 32 + 16, 14 * 32);
  });

  await page.waitForFunction(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return Boolean(scene?.player?.body?.blocked?.down);
  });

  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('Space');
  await page.waitForTimeout(380);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(200);
  await page.keyboard.up('Space');

  const sideJumpState = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      dead: scene.player.dead,
      dying: scene.dying,
      blockedDown: scene.player.body.blocked.down,
      bottom: Math.round(scene.player.body.bottom),
    };
  });

  expect(sideJumpState.dead).toBe(false);
  expect(sideJumpState.dying).toBe(false);
  expect(sideJumpState.blockedDown).toBe(true);
  expect(sideJumpState.bottom).toBe(390);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('jumping from directly underneath the bar hits underside spikes and triggers game over on last life', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await startLevel(page, '1-2');

  for (let hit = 0; hit < 3; hit++) {
    await page.waitForFunction(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game?.scene.getScene('Game');
      return Boolean(
        game?.scene.isActive('Game') && !scene?.dying && scene?.player && !scene.player.dead,
      );
    });

    // Place player directly beneath the 1-2 lower bar (x = 11, above floor y = 15).
    await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      scene.player.body.reset(11 * 32 + 16, 14 * 32);
    });

    await page.waitForFunction(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return Boolean(scene?.player?.body?.blocked?.down);
    });

    await page.keyboard.down('Space');
    await page.waitForFunction(
      () => {
        const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
        const scene = game.scene.getScene('Game');
        return Boolean(scene?.dying && scene?.player?.dead);
      },
      null,
      { timeout: 4000 },
    );
    await page.keyboard.up('Space');
  }

  await page.waitForFunction(
    () => (window as { __DECODIFY__?: any }).__DECODIFY__?.scene.isActive('Result'),
    null,
    { timeout: 4000 },
  );

  const outcome = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return game.scene.getScene('Result')?.result?.outcome ?? null;
  });

  expect(outcome).toBe('gameover');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('level 1-4 ending spring launches clear of the elevated bar', async ({ page }) => {
  const errors = collectErrors(page);
  await startLevel(page, '1-4');

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    // Drop directly onto the spring at (91, 14).
    scene.player.body.reset(91 * 32 + 16, 13 * 32);
  });

  await page.waitForTimeout(550);

  const state = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    return {
      dead: scene.player.dead,
      dying: scene.dying,
      y: scene.player.y,
    };
  });

  expect(state.dead).toBe(false);
  expect(state.dying).toBe(false);
  // Spring launches well above row 11 (11 * 32 = 352) without hitting underside spikes.
  expect(state.y).toBeLessThan(352);
  expect(errors, errors.join('\n')).toEqual([]);
});
