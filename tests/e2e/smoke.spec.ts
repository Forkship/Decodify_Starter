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

async function levelCards(page: Page) {
  return page.evaluate(() => {
    const game = (window as { __DECODIFY__?: Phaser.Game }).__DECODIFY__;
    const scene = game?.scene.getScene('LevelSelect') as Phaser.Scene & {
      cards: {
        level: { id: string };
        locked: boolean;
        frame: Phaser.GameObjects.Rectangle;
        focusMarker: Phaser.GameObjects.Text;
      }[];
    };
    return scene.cards.map(({ level, locked, frame, focusMarker }) => {
      const { left, right } = frame.getBounds();
      return {
        id: level.id,
        locked,
        focused: focusMarker.visible,
        insideCanvas: left >= 0 && right <= scene.scale.width,
      };
    });
  });
}

test('judge shortcut unlocks every card and opens the final stage on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  const errors = collectErrors(page);
  await bootToTitle(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toContain('LevelSelect');

  const cards = await levelCards(page);
  expect(cards.map(({ locked }) => locked)).toEqual([false, ...cards.slice(1).map(() => true)]);
  expect(cards.length).toBeGreaterThan(1);
  expect(cards.every(({ insideCanvas }) => insideCanvas)).toBe(true);
  expect(cards.filter(({ focused }) => focused).map(({ id }) => id)).toEqual([cards[0].id]);

  await page.keyboard.press('ArrowLeft');
  const lastId = cards.at(-1)?.id;
  await expect
    .poll(async () => (await levelCards(page)).filter(({ focused }) => focused).map(({ id }) => id))
    .toEqual([lastId]);
  await page.keyboard.press('Enter');
  expect(await activeScenes(page)).toContain('LevelSelect');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const scene = window.__DECODIFY__?.scene.getScene('LevelSelect') as Phaser.Scene & {
          selectionStatus: Phaser.GameObjects.Text;
        };
        return scene.selectionStatus.text;
      }),
    )
    .toContain('Locked');

  await page.keyboard.press('u');
  await expect
    .poll(() => levelCards(page))
    .toEqual(cards.map((card) => ({ ...card, locked: false, focused: card.id === lastId })));

  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await levelCards(page))[0].focused).toBe(true);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(async () => (await levelCards(page)).at(-1)?.focused).toBe(true);
  await page.keyboard.press('Space');
  await expect.poll(() => activeScenes(page)).toContain('Game');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const game = (window as { __DECODIFY__?: Phaser.Game }).__DECODIFY__;
        const scene = game?.scene.getScene('Game') as Phaser.Scene & { levelDef?: { id: string } };
        return scene.levelDef?.id;
      }),
    )
    .toBe(cards.at(-1)?.id);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('boots, starts 1-1, and survives movement input', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);

  await expect
    .poll(() =>
      page.evaluate(() => {
        const scene = window.__DECODIFY__?.scene.getScene('Hud') as Phaser.Scene & {
          toast: Phaser.GameObjects.Text;
        };
        const bar = scene.children
          .getAll()
          .find((object) => object.type === 'Rectangle') as Phaser.GameObjects.Rectangle;
        return {
          belowBar: scene.toast.getBounds().top >= bar.getBounds().bottom,
          shown: Boolean(scene.toast.text) && scene.toast.alpha > 0,
        };
      }),
    )
    .toEqual({ belowBar: true, shown: true });

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(350);
  await page.keyboard.press('Space');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowRight');

  await page.keyboard.press('Escape');
  await expect.poll(() => activeScenes(page)).toContain('Pause');
  await page.keyboard.press('Escape');
  await expect.poll(() => activeScenes(page)).not.toContain('Pause');
  await expect.poll(() => activeScenes(page)).toContain('Game');

  expect(errors, errors.join('\n')).toEqual([]);
});

test('game over makes Retry the default keyboard action', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);

  for (const hearts of ['♥♥♡', '♥♡♡', '♡♡♡']) {
    await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      const spike = scene.groups.hazards.getChildren()[0];
      scene.player.body.reset(spike.x, spike.y);
    });
    if (hearts === '♡♡♡') break;
    await expect
      .poll(() =>
        page.evaluate(() => {
          const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
          const scene = game.scene.getScene('Game');
          return scene.dying ? null : game.scene.getScene('Hud').livesText.text;
        }),
      )
      .toBe(hearts);
  }

  await expect.poll(() => activeScenes(page)).toContain('Result');
  await page.keyboard.press('Enter');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
        return game.scene.isActive('Game') && game.scene.isActive('Hud')
          ? game.scene.getScene('Hud').livesText.text
          : null;
      }),
    )
    .toBe('♥♥♥');
  await expect.poll(() => activeScenes(page)).not.toContain('LevelSelect');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('completing 1-1 unlocks 1-2 and Enter starts the next level', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToLevel(page);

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
