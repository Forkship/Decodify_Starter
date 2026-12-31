import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const out = 'docs/khadok/boli-qa';
const base = {
  version: 1,
  chapterOneCleared: true,
  chapterTwoCleared: true,
  shaonDefeated: true,
  slidePunch: true,
  chapterFourCleared: true,
  chapterFiveCleared: true,
  vanish: true,
  bestFish: 11,
  story: { helpedLocalCat: true },
};
const fresh = {
  version: 1,
  routeMs: 270000,
  stage: 'chase',
  clock: 0,
  elapsed: 0,
  seed: 73,
  lane: 0,
  fish: 22,
  pressure: 30,
  lastRow: -1,
  bossPhase: 0,
  bossTargets: 0,
  meat: 'rumour',
  montageSeen: true,
};
function hash(seed, n) {
  let x = (seed ^ Math.imul(n + 13, 0x45d9f3b)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}
const takeoff = 10500 + (27 + (hash(73, 321) % 6)) * 2850;
const browser = await chromium.launch();
const results = [];
try {
  for (const [layout, options] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    [
      'phone',
      { ...devices['Pixel 7'], viewport: { width: 915, height: 412 }, deviceScaleFactor: 1 },
    ],
  ]) {
    for (const [name, cp] of [
      ['chase', { ...fresh, elapsed: 42000, lastRow: 11 }],
      [
        'plane',
        {
          ...fresh,
          elapsed: takeoff + 1000,
          takeoff,
          lastRow: Math.floor((takeoff + 1000 - 10500) / 2850),
        },
      ],
      ['helicopter', { ...fresh, elapsed: 145000, lastRow: 47 }],
      ['montage-street', { ...fresh, stage: 'montage', clock: 700, elapsed: 0, lastRow: -1 }],
      ['montage-kitchen', { ...fresh, stage: 'montage', clock: 10300, elapsed: 0, lastRow: -1 }],
      ['montage-rescue', { ...fresh, stage: 'montage', clock: 11700, elapsed: 0, lastRow: -1 }],
    ]) {
      const context = await browser.newContext(options),
        page = await context.newPage(),
        errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript(
        (p) => localStorage.setItem('khadok.progress.v1', JSON.stringify(p)),
        { ...base, partTwo: cp },
      );
      await page.goto('http://localhost:5210/?renderer=canvas&lang=bn');
      const bn = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8'));
      await page.getByRole('button', { name: bn.resumeGame, exact: true }).click();
      await page.locator('.khadok-runner').waitFor();
      await page.waitForTimeout(130);
      await page.evaluate(() => window.__DECODIFY__.loop.sleep());
      const info = await page.evaluate(() => {
        const s = window.__DECODIFY__.scene.getScene('KhadokPartTwo');
        return {
          stage: s.model.state.stage,
          plane: !!s.model.state.takeoff,
          lady: {
            width: s.lady.displayWidth,
            height: s.lady.displayHeight,
            visible: s.lady.visible,
          },
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      assert.equal(info.overflow, 0);
      assert.deepEqual(errors, []);
      await page.screenshot({ path: `${out}/rework-${layout}-${name}.png` });
      results.push({ layout, name, ...info, errors });
      await context.close();
    }
  }
} finally {
  await browser.close();
  await fs.writeFile(`${out}/rework-visuals.json`, JSON.stringify(results, null, 2));
}
