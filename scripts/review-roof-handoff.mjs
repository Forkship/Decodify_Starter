import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = 'docs/khadok/boli-qa';
const bn = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8'));
const base = {
  version: 1,
  chapterOneCleared: true,
  chapterTwoCleared: true,
  chapterFourCleared: true,
  shaonDefeated: true,
  slidePunch: true,
  bestFish: 11,
  story: { helpedLocalCat: true },
};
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
    for (const phase of ['rescue', 'roof']) {
      const context = await browser.newContext(options);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const cp = {
        version: 1,
        phase,
        clock: phase === 'rescue' ? 3200 : 0,
        lives: 3,
        hp: 6,
        hits: 0,
        fightMs: 0,
        cycle: 0,
        attackClock: 0,
        aimX: 340,
        position: { x: 420, y: 435 },
        pounceCooldown: 0,
        slideCooldown: 0,
        vanishCooldown: 0,
        vanishMs: 0,
      };
      await page.addInitScript(
        (data) => localStorage.setItem('khadok.progress.v1', JSON.stringify(data)),
        { ...base, kitchen: cp },
      );
      await page.goto('http://localhost:5210/?renderer=canvas&lang=bn');
      await page.getByRole('button', { name: bn.resumeGame, exact: true }).click();
      await page.locator('.khadok-kitchen').waitFor();
      if (phase === 'roof')
        await page.getByRole('button', { name: bn.roofExplore, exact: true }).click();
      await page.waitForTimeout(300);
      await page.evaluate(() => window.__DECODIFY__.loop.sleep());
      const info = await page.evaluate(() => {
        const s = window.__DECODIFY__.scene.getScene('KhadokKitchen');
        return {
          phase: s.state.phase,
          mother: s.mother.texture.key,
          frame: s.mother.frame.name,
          roof: s.roofRest.root.visible,
          background: s.back.frame.name,
          labels: s.roofRest.root.list
            .filter((o) => o.type === 'Text')
            .map((o) => ({ width: o.frame.width * o.scaleX, height: o.frame.height * o.scaleY })),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      assert.equal(info.overflow, 0);
      assert.equal(info.background, '__BASE');
      assert.deepEqual(errors, []);
      if (phase === 'rescue') assert.equal(info.mother, 'khadok.kitchen.smoke');
      else {
        assert.equal(info.roof, true);
        for (const label of info.labels) {
          assert(label.width < 600);
          assert(label.height < 80);
        }
      }
      await page.screenshot({ path: `${dir}/handoff-${layout}-${phase}.png` });
      results.push({ layout, ...info, errors });
      await context.close();
    }
  }
} finally {
  await browser.close();
  await fs.writeFile(`${dir}/handoff-layout-review.json`, JSON.stringify(results, null, 2));
}
