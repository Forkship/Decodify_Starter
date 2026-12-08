import { expect, test, type Page } from '@playwright/test';
import type { RelaySwitch } from '@/entities/RelaySwitch';
import type { GameScene } from '@/scenes/GameScene';

async function enterLevel(page: Page, number: string): Promise<void> {
  await page.keyboard.press(number);
  await page.waitForFunction((id) => {
    const game = window.__DECODIFY__;
    const scene = game?.scene.getScene('Game') as GameScene | undefined;
    return game?.scene.isActive('Game') && scene?.levelDef.id === id;
  }, `1-${number}`);
}

async function touchRelay(page: Page, channel: string, index = 0): Promise<void> {
  const previousCount = await page.evaluate(
    ({ channel, index }) => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      const relays = (scene.groups.relaySwitches.getChildren() as RelaySwitch[])
        .filter((relay) => relay.channel === channel)
        .sort((a, b) => a.x - b.x);
      const relay = relays[index];
      const count = scene.relayState.getCount(channel);
      scene.player.body.reset(relay.x, relay.y);
      return count;
    },
    { channel, index },
  );
  await page.waitForFunction(
    ({ channel, previousCount }) => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      return scene.relayState.getCount(channel) === previousCount + 1;
    },
    { channel, previousCount },
  );
}

async function litObjects(page: Page, name: string): Promise<number> {
  return page.evaluate((name) => {
    const scene = window.__DECODIFY__!.scene.getScene('Game');
    return scene.children
      .getAll('name', name)
      .filter((object) => (object as Phaser.GameObjects.Graphics).alpha >= 0.95).length;
  }, name);
}

async function openUnlockedLevelSelect(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Title'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));
  await page.keyboard.press('u');
}

test('all four Foundry scenarios respond to relay contact and reset with the attempt', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openUnlockedLevelSelect(page);

  await enterLevel(page, '3');
  await touchRelay(page, 'A');
  await expect.poll(() => litObjects(page, 'Powered conduit')).toBe(1);
  await touchRelay(page, 'B');
  await expect.poll(() => litObjects(page, 'Powered conduit')).toBe(2);
  await page.keyboard.press('p');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Pause'));
  await page.keyboard.press('q');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));

  await enterLevel(page, '4');
  await touchRelay(page, 'T', 1);
  await expect.poll(() => litObjects(page, 'Tower beacon')).toBe(1);
  await touchRelay(page, 'T');
  await expect.poll(() => litObjects(page, 'Tower beacon')).toBe(2);
  await page.keyboard.press('p');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Pause'));
  await page.keyboard.press('q');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));

  await enterLevel(page, '5');
  const bridgeSegments = () =>
    page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      return scene.level.oneways.getChildren().filter((object) => object.name === 'Coolant bridge')
        .length;
    });
  await expect.poll(bridgeSegments).toBe(0);
  await touchRelay(page, 'S');
  await expect.poll(bridgeSegments).toBe(3);
  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    const { x, y } = scene.level.tileToWorld(24, 13);
    scene.player.body.reset(x, y);
  });
  // Column 24 is part of the basin and has no authored platforms below the player.
  await page.waitForFunction(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    const body = scene.player.body;
    return (
      body.blocked.down && Math.abs(body.bottom - scene.level.tileToWorld(24, 14.62).y + 5) < 2
    );
  });
  await page.keyboard.press('r');
  await expect.poll(bridgeSegments).toBe(0);
  await page.keyboard.press('p');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Pause'));
  await page.keyboard.press('q');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));

  await enterLevel(page, '6');
  const coreColor = () =>
    page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game');
      return (scene.children.getByName('Reactor core') as Phaser.GameObjects.Arc).fillColor;
    });
  await touchRelay(page, 'I');
  await touchRelay(page, 'C', 1);
  await expect.poll(coreColor).toBe(0x81bbff);
  await touchRelay(page, 'C');
  await expect.poll(coreColor).toBe(0xd9fff7);
  expect(errors).toEqual([]);
});

test('Keeper hints follow relay progress with a model reply or an unavailable gateway', async ({
  page,
}) => {
  const reply = 'Intake sealed! Follow the coins up to relay I.';
  let releaseReply!: () => void;
  const replyReady = new Promise<void>((resolve) => {
    releaseReply = resolve;
  });
  await page.route('**/llm/v1/chat/completions', async (route) => {
    const { messages } = route.request().postDataJSON();
    if (messages[1].content.includes('open the intake')) {
      await replyReady;
      await route.fulfill({ json: { choices: [{ message: { content: reply } }] } });
    } else {
      await route.fulfill({ status: 503 });
    }
  });
  await openUnlockedLevelSelect(page);
  await enterLevel(page, '6');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Hud'));

  const readHint = () =>
    page.evaluate(() => {
      const hud = window.__DECODIFY__!.scene.getScene('Hud') as unknown as {
        toast: { text: string };
      };
      return hud.toast.text;
    });

  await page.keyboard.press('h');
  await expect.poll(readHint).toBe('Keeper: Follow the coins up to relay I to open the intake.');
  releaseReply();
  await expect.poll(readHint).toBe(`Keeper: ${reply}`);

  await touchRelay(page, 'I');
  await touchRelay(page, 'C');
  const unavailable = page.waitForResponse(
    (response) => response.url().endsWith('/llm/v1/chat/completions') && response.status() === 503,
  );
  await page.keyboard.press('h');
  await unavailable;
  await expect
    .poll(readHint)
    .toBe('Keeper: Follow the coins down to relay C in the lower gallery.');
});
