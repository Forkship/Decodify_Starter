import { expect, test, type Page } from '@playwright/test';

/**
 * End-to-end smoke tests.
 *
 * They prove the built game boots, reaches a level, survives input, completes
 * a level, unlocks the next one, and starts it — all without a runtime error.
 *
 *   npx playwright install chromium
 *   npm run test:e2e
 */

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

async function bootToTitle(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => {
    const game = (window as { __DECODIFY__?: { isBooted?: boolean } }).__DECODIFY__;
    return Boolean(game?.isBooted);
  });
  await page.waitForTimeout(700);
  await expect.poll(() => activeScenes(page)).toContain('Title');
}

async function bootToLevel(page: Page): Promise<void> {
  await bootToTitle(page);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  expect(await activeScenes(page)).toContain('LevelSelect');

  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);

  const scenes = await activeScenes(page);
  expect(scenes).toContain('Game');
  expect(scenes).toContain('Hud');
}

async function observeAudioPlays(page: Page): Promise<void> {
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    if (!game?.sound) throw new Error('Phaser sound manager is unavailable');

    const browser = window as Window & { __DECODIFY_AUDIO_PLAYS__?: string[] };
    const play = game.sound.play.bind(game.sound);
    browser.__DECODIFY_AUDIO_PLAYS__ = [];
    game.sound.play = (key: string, config?: unknown) => {
      browser.__DECODIFY_AUDIO_PLAYS__?.push(key);
      return play(key, config);
    };
  });
}

test('boots, starts 1-1, and survives movement input', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(350);
  await page.keyboard.press('Space');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowRight');

  expect(errors, errors.join('\n')).toEqual([]);
});

test('completing 1-1 unlocks 1-2 and Enter starts the next level', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);
  await observeAudioPlays(page);

  // Move the player onto the goal instead of playing the whole level. This
  // tests the completion -> save -> next-level path without a long input
  // sequence that would be brittle.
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

  const result = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Result');
    const save = JSON.parse(localStorage.getItem('decodify.save.v1') ?? 'null');
    return {
      outcome: scene?.result?.outcome ?? null,
      unlocked: save?.unlocked ?? [],
      best: save?.best ?? {},
    };
  });

  expect(result.outcome).toBe('complete');
  expect(result.unlocked).toContain('1-2');
  expect(result.best['1-1']).toBeTruthy();
  const playedAudio = await page.evaluate(
    () =>
      (window as Window & { __DECODIFY_AUDIO_PLAYS__?: string[] }).__DECODIFY_AUDIO_PLAYS__ ?? [],
  );
  expect(playedAudio).toContain('feedback-victory');

  await page.keyboard.press('Enter');
  await page.waitForFunction(
    () => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return game.scene.isActive('Game') && scene?.levelDef?.id === '1-2';
    },
    null,
    { timeout: 8000 },
  );

  expect(await activeScenes(page)).toContain('Hud');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('plays life-lost and game-over sounds after repeated falls', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);
  await observeAudioPlays(page);

  for (let death = 0; death < 3; death += 1) {
    await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      scene.player.body.reset(scene.player.x, scene.level.heightPx + 180);
    });

    await page.waitForFunction(
      (isFinalDeath) => {
        const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
        if (isFinalDeath) return game.scene.isActive('Result');
        const scene = game.scene.getScene('Game');
        return scene?.player && !scene.player.dead && scene.player.y < scene.level.heightPx;
      },
      death === 2,
      { timeout: 8000 },
    );
  }

  const playedAudio = await page.evaluate(
    () =>
      (window as Window & { __DECODIFY_AUDIO_PLAYS__?: string[] }).__DECODIFY_AUDIO_PLAYS__ ?? [],
  );
  expect(playedAudio.filter((key) => key === 'feedback-life-lost')).toHaveLength(3);
  expect(playedAudio).toContain('feedback-game-over');
  expect(errors, errors.join('\n')).toEqual([]);
});
