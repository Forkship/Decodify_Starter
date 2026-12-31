import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = 'docs/khadok/scent-gate-qa';
await fs.mkdir(dir, { recursive: true });
const browser = await chromium.launch(), results = [];
try {
  for (const [name, options] of [
    ['desktop', { viewport: { width: 1280, height: 720 } }],
    ['portrait', devices['Pixel 7']],
    ['landscape', { ...devices['Pixel 7'], viewport: { width: 915, height: 412 } }],
  ]) {
    const context = await browser.newContext(options), page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => localStorage.setItem('khadok.street-checkpoint.v1', JSON.stringify({
      tile: { x: 83, y: 13 }, fish: [0, 1], helpedLocalCat: true, solvedRhythm: true,
    })));
    await page.goto('http://localhost:5210/?renderer=canvas');
    await page.locator('.khadok-menu nav button').nth(1).click();
    await page.waitForFunction(() => Boolean(window.__DECODIFY__?.scene.getScene('Khadok')?.player?.body.blocked.down));
    const walk = async target => {
      await page.keyboard.down('ArrowRight');
      await page.waitForFunction(x => {
        const scene = window.__DECODIFY__.scene.getScene('Khadok');
        if (scene.player.x < x) return false;
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' })); return true;
      }, target);
      await page.keyboard.up('ArrowRight');
    };
    await walk(3220);
    const action = page.locator('.khadok-talk-prompt');
    await action.waitFor({ state: 'visible' });
    const prompt = await action.textContent();
    assert(!prompt.includes('?'));
    await page.screenshot({ path: `${dir}/${name}-ready.png` });
    if (name === 'desktop') await action.click(); else await action.tap();
    await page.waitForFunction(() => window.__DECODIFY__.scene.getScene('Khadok').run.gateOpened);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${dir}/${name}-open.png` });
    const state = await page.evaluate(() => {
      const scene = window.__DECODIFY__.scene.getScene('Khadok');
      const canvas = document.querySelector('canvas').getBoundingClientRect();
      const view = scene.cameras.main.worldView;
      const playerScreen = { x: canvas.x + (scene.player.x - view.x) * canvas.width / view.width,
        y: canvas.y + (scene.player.y - view.y) * canvas.height / view.height };
      const caption = document.querySelector('.khadok-caption').getBoundingClientRect();
      return {
        gateOpened: scene.run.gateOpened, closedLeaf: Boolean(scene.gateLeaf), collision: Boolean(scene.gate),
        passageVisible: scene.gatePassage.visible, horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
        visualScale: visualViewport.scale, visualOffset: visualViewport.offsetTop,
        captionCoversPlayer: playerScreen.x >= caption.left && playerScreen.x <= caption.right &&
          playerScreen.y >= caption.top && playerScreen.y <= caption.bottom,
        buttons: [...document.querySelectorAll('.khadok-touch button, .khadok-hud button')]
          .filter(button => button.getClientRects().length).map(button => {
            const r = button.getBoundingClientRect();
            return { text: button.textContent, inBounds: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight };
          }),
      };
    });
    assert(state.gateOpened && !state.closedLeaf && !state.collision && state.passageVisible);
    assert.equal(state.horizontalOverflow, 0); assert.equal(state.visualScale, 1);
    assert(state.buttons.every(button => button.inBounds));
    assert.equal(state.captionCoversPlayer, false);
    await walk(3555);
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('khadok.street-checkpoint.v1')).tile.x === 111);
    results.push({ name, prompt, ...state, reachedCourtyardCheckpoint: true, errors });
    assert.deepEqual(errors, []); await context.close();
  }
} finally { await browser.close(); }
await fs.writeFile(`${dir}/visual-review.json`, JSON.stringify({ results, ownerStorageCleared: false }, null, 2));
console.log(JSON.stringify(results));
