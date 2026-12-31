import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const bn = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8')),
  b = await chromium.launch(),
  results = [];
try {
  for (const [layout, opts] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    [
      'phone',
      { ...devices['Pixel 7'], viewport: { width: 915, height: 412 }, deviceScaleFactor: 1 },
    ],
  ]) {
    const c = await b.newContext(opts),
      p = await c.newPage(),
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      localStorage.setItem(
        'khadok.progress.v1',
        JSON.stringify({
          version: 1,
          chapterOneCleared: true,
          bestFish: 11,
          story: { helpedLocalCat: true },
        }),
      );
      localStorage.setItem(
        'khadok.lobby-checkpoint.v1',
        JSON.stringify({
          version: 1,
          paperwork: true,
          opened: true,
          sorted: [],
          position: { x: 1510, y: 432 },
          lives: 3,
        }),
      );
    });
    await p.goto('http://localhost:5210/?renderer=canvas&lang=bn');
    await p.getByRole('button', { name: bn.resumeGame, exact: true }).click();
    await p.getByRole('button', { name: bn.lobbyStart, exact: true }).click();
    await p.locator('.khadok-lobby').waitFor();
    await p.waitForTimeout(250);
    await p.evaluate(() => window.__DECODIFY__.loop.sleep());
    const info = await p.evaluate(() => {
      const s = window.__DECODIFY__.scene.getScene('KhadokLobby');
      return {
        signs: s.localizedSigns.map((o) => ({
          width: o.view.frame.width * o.view.scaleX,
          height: o.view.frame.height * o.view.scaleY,
        })),
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    assert.equal(info.overflow, 0);
    assert.deepEqual(errors, []);
    assert(info.signs.every((r) => r.height < 60));
    await p.screenshot({ path: `docs/khadok/boli-qa/rework-${layout}-shelves.png` });
    results.push({ layout, ...info, errors });
    await c.close();
  }
} finally {
  await b.close();
  await fs.writeFile('docs/khadok/boli-qa/rework-shelves.json', JSON.stringify(results, null, 2));
}
