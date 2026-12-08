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

async function bootToLevel(page: Page): Promise<string[]> {
  await bootToTitle(page);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  expect(await activeScenes(page)).toContain('LevelSelect');
  const levelIds = (await levelCards(page)).map(({ id }) => id);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);

  const scenes = await activeScenes(page);
  expect(scenes).toContain('Game');
  expect(scenes).toContain('Hud');
  return levelIds;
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
      const { left, right, top, bottom } = frame.getBounds();
      const savedScore = frame.parentContainer.list.find(
        (child): child is Phaser.GameObjects.Text =>
          child.type === 'Text' && (child as Phaser.GameObjects.Text).text.startsWith('best'),
      );
      return {
        id: level.id,
        locked,
        focused: focusMarker.visible,
        top,
        insideCanvas: left >= 0 && right <= scene.scale.width && top >= 0 && bottom <= 460,
        savedScoreFits: savedScore ? savedScore.width <= frame.width : null,
      };
    });
  });
}

test('judge shortcut unlocks every card and opens the final stage on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.addInitScript(() => {
    localStorage.setItem(
      'decodify.save.v1',
      JSON.stringify({ version: 1, unlocked: ['1-1'], best: { '1-1': { coins: 16, score: 290 } } }),
    );
  });
  const errors = collectErrors(page);
  await bootToTitle(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toContain('LevelSelect');

  const cards = await levelCards(page);
  expect(cards.map(({ locked }) => locked)).toEqual([false, ...cards.slice(1).map(() => true)]);
  expect(cards.map(({ id }) => id)).toEqual(['1-1', '1-2', '1-3', '1-4', '1-5', '1-6']);
  expect(new Set(cards.map(({ top }) => top)).size).toBe(2);
  expect(cards[0].savedScoreFits).toBe(true);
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

test('game over shows the final run totals and makes Retry the default action', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await bootToLevel(page);

  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const scene = game.scene.getScene('Game');
    const coin = scene.groups.coins.getChildren()[0];
    scene.player.body.reset(coin.x, coin.y);
  });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
        return game.scene.getScene('Hud').coinsText.text;
      }),
    )
    .toBe('1');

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
  const scoreSheet = await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    const result = game.scene.getScene('Result');
    const fields = result.children.getAll().filter((item: any) => item.type === 'Text');
    return {
      heading: fields.some((item: any) => item.text === 'GAME OVER'),
      rows: ['Coins collected', 'Score'].map((label) => {
        const field = fields.find((item: any) => item.text === label);
        return fields.find((item: any) => item.y === field?.y && item.x > field?.x)?.text;
      }),
      labels: fields.map((item: any) => item.text),
    };
  });
  expect(scoreSheet.heading).toBe(true);
  expect(scoreSheet.rows).toEqual(['1', '10']);
  expect(scoreSheet.labels).not.toContain('Lives remaining');
  expect(scoreSheet.labels).not.toContain('Best on this level');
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

test('the Relay Yard ambush warns before contact and resets with the attempt', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toContain('LevelSelect');
  await page.keyboard.press('u');
  await expect.poll(async () => (await levelCards(page)).every(({ locked }) => !locked)).toBe(true);
  await page.keyboard.press('3');
  await expect.poll(() => activeScenes(page)).toContain('Game');

  const ambush = () =>
    page.evaluate(() => {
      const scene = window.__DECODIFY__?.scene.getScene('Game');
      const children = (scene as any)?.groups.enemies.getChildren();
      const guard = children?.find((enemy: object) => 'phase' in enemy);
      return guard && { phase: guard.phase, collides: guard.body.enable, visible: guard.visible };
    });

  await expect.poll(ambush).toEqual({ phase: 'hidden', collides: false, visible: false });
  await page.evaluate(() => {
    const scene = window.__DECODIFY__?.scene.getScene('Game') as any;
    const point = scene.level.tileToWorld(42, 14);
    scene.player.body.reset(point.x, point.y);
  });
  await expect
    .poll(ambush, { intervals: [20, 40, 50] })
    .toEqual({ phase: 'warning', collides: false, visible: true });
  await page.keyboard.press('Escape');
  await expect.poll(() => activeScenes(page)).toContain('Pause');
  await page.waitForTimeout(420);
  expect(await ambush()).toEqual({ phase: 'warning', collides: false, visible: true });

  await page.keyboard.press('Escape');
  await expect.poll(ambush).toEqual({ phase: 'landed', collides: true, visible: true });
  await page.keyboard.press('r');
  await expect.poll(ambush).toEqual({ phase: 'hidden', collides: false, visible: false });
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a fresh save can advance through every registered stage and return to Level Select', async ({
  page,
}) => {
  const errors = collectErrors(page);
  const levelIds = await bootToLevel(page);
  expect(levelIds.slice(0, 2)).toEqual(['1-1', '1-2']);

  for (const [index, id] of levelIds.entries()) {
    await page.waitForFunction((expectedId) => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      return game.scene.isActive('Game') && game.scene.getScene('Game').levelDef?.id === expectedId;
    }, id);
    expect(await activeScenes(page)).toContain('Hud');

    // Position the player at the goal to check saving and scene transitions.
    // Route completion with gameplay controls is verified separately.
    await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      scene.player.body.reset(scene.level.goal.x, scene.level.goal.y - 30);
    });
    await expect.poll(() => activeScenes(page)).toContain('Result');

    const result = await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const save = JSON.parse(localStorage.getItem('decodify.save.v1') ?? 'null');
      return { outcome: game.scene.getScene('Result').result.outcome, save };
    });
    expect(result.outcome).toBe('complete');
    expect(result.save.best[id]).toBeTruthy();
    const nextId = levelIds[index + 1];
    if (nextId) expect(result.save.unlocked).toContain(nextId);

    await page.keyboard.press(index % 2 === 0 ? 'Enter' : 'Space');
  }

  await expect.poll(() => activeScenes(page)).toContain('LevelSelect');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('plays the victory sound as level 1-1 unlocks level 1-2', async ({ page }) => {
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
