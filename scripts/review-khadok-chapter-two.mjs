// Local Bangla orientation review using an isolated earned-ability checkpoint.
import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = new URL(process.argv[2] ?? 'http://localhost:4318');
assert(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const bn = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8'));
const directory = 'docs/khadok/chapter-02-definitive-qa';
await fs.mkdir(directory, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  for (const [name, viewport] of [['portrait', { width: 412, height: 839 }], ['landscape', { width: 839, height: 412 }]]) {
    const context = await browser.newContext({ ...devices['Pixel 7'], viewport });
    await context.addInitScript(() => {
      localStorage.setItem('khadok.progress.v1', JSON.stringify({ version: 1, chapterOneCleared: true,
        chapterTwoCleared: true, bestFish: 4, story: { helpedLocalCat: true } }));
      localStorage.setItem('khadok.lobby-checkpoint.v1', JSON.stringify({ version: 1, paperwork: true,
        opened: true, sorted: [0, 1, 2], formStep: 2, inspection: 3, prepared: 6,
        practice: true, practiceHits: 0, pounceCooldown: 0 }));
    });
    const page = await context.newPage();
    await page.goto(new URL('/?renderer=canvas', base).href);
    await page.getByRole('button', { name: bn.chapters, exact: true }).tap();
    await page.getByRole('button', { name: bn.playChapterTwo }).tap();
    await page.getByRole('button', { name: bn.lobbyStart }).tap();
    await page.waitForFunction(() => window.__DECODIFY__.scene.getScene('KhadokLobby').player.body.blocked.down);
    await page.getByRole('button', { name: bn.pounceAction, exact: true }).tap();
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${directory}/bangla-practice-${name}.png` });
    const result = await page.evaluate(name => {
      const scene = window.__DECODIFY__.scene.getScene('KhadokLobby');
      const canvas = window.__DECODIFY__.canvas.getBoundingClientRect();
      const scale = canvas.width / 960;
      const cat = scene.cat.getBounds();
      const actor = { left: canvas.x + (cat.left - scene.cameras.main.scrollX) * scale,
        right: canvas.x + (cat.right - scene.cameras.main.scrollX) * scale,
        top: canvas.y + (cat.top - scene.cameras.main.scrollY) * scale,
        bottom: canvas.y + (cat.bottom - scene.cameras.main.scrollY) * scale };
      const caption = document.querySelector('.khadok-caption').getBoundingClientRect();
      return { name, width: innerWidth, height: innerHeight,
        overflow: document.documentElement.scrollWidth - innerWidth,
        captionOverlapsCat: caption.left < actor.right && caption.right > actor.left && caption.top < actor.bottom && caption.bottom > actor.top };
    }, name);
    assert.equal(result.overflow, 0);
    assert.equal(result.captionOverlapsCat, false);
    results.push(result);
    await page.getByRole('button', { name: bn.pause, exact: true }).tap();
    await page.screenshot({ path: `${directory}/bangla-pause-${name}.png` });
    await context.close();
  }
} finally { await browser.close(); }
await fs.writeFile(`${directory}/orientation.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results));
