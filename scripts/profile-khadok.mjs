// Local, repeatable settled-scene measurements. Start npm run preview on port 4318 first.
// Run: node scripts/profile-khadok.mjs [http://localhost:4318] [output-directory]
import { chromium, devices } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const base = new URL(process.argv[2] ?? 'http://localhost:4318');
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) throw Error('Use a local preview.');
const directory = process.argv[3] ?? 'docs/khadok/recovery-qa';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  for (const renderer of ['canvas', 'auto']) {
    for (const mobile of [false, true]) {
      for (const campaign of ['chapter-one', 'chapter-two', ...(process.argv[4]==='include-stairs'?['chapter-three']:[])]) {
        const context = await browser.newContext(mobile ? devices['Pixel 7'] : { viewport: { width: 1440, height: 810 } });
        const page = await context.newPage();
        const errors = [];
        const external = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.route('**/*', route => {
          const url = new URL(route.request().url());
          if (url.origin !== base.origin && /^https?:$/.test(url.protocol)) {
            external.push(url.origin);
            return route.abort();
          }
          return route.continue();
        });
        await page.addInitScript(() => localStorage.setItem('khadok.progress.v1', JSON.stringify({
          version: 1, chapterOneCleared: true, chapterTwoCleared:true, bestFish: 0, story: { helpedLocalCat: false },
        })));
        const url = new URL(base);
        url.searchParams.set('lang', 'en');
        if (renderer === 'canvas') url.searchParams.set('renderer', 'canvas');
        await page.goto(url.href);
        await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Title'));
        const titleMs = await page.evaluate(() => performance.now());
        const key = campaign === 'chapter-one' ? 'Khadok' : campaign==='chapter-three'?'KhadokStairs':'KhadokLobby';
        const chapterStarted = Date.now();
        if (campaign === 'chapter-one') {
          await page.getByRole('button', { name: 'New Game', exact: true }).click();
          await page.getByRole('button', { name: 'Skip opening' }).click();
        } else {
          await page.getByRole('button', { name: 'Chapters', exact: true }).click();
          await page.getByRole('button', { name: campaign==='chapter-three'?'Play Chapter 3':'Play Chapter 2', exact: true }).click();
          await page.getByRole('button', { name: campaign==='chapter-three'?'Enter the stair hall':'Enter the lobby' }).click();
        }
        await page.waitForFunction(key => window.__DECODIFY__?.scene.getScene(key)?.player?.body.blocked.down, key);
        const chapterReadyMs = Date.now() - chapterStarted;
        await page.waitForTimeout(400);
        // Two separate 90-interval samples per profile, without a concurrent test suite.
        for (let trial = 1; trial <= 2; trial++) {
          const sample = await page.evaluate(async key => {
            const game = window.__DECODIFY__;
            const scene = game.scene.getScene(key);
            let steps = 0;
            const count = () => steps++;
            scene.physics.world.on('worldstep', count);
            const intervals = [];
            let previous = await new Promise(requestAnimationFrame);
            const start = previous;
            while (intervals.length < 90) {
              const now = await new Promise(requestAnimationFrame);
              intervals.push(now - previous);
              previous = now;
            }
            scene.physics.world.off('worldstep', count);
            intervals.sort((a, b) => a - b);
            const canvas = game.canvas.getBoundingClientRect();
            const initialX = scene.player.x;
            const pressedAt = performance.now();
            window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight' }));
            while (scene.player.x === initialX && performance.now() - pressedAt < 2000) await new Promise(requestAnimationFrame);
            const inputDispatchMs = performance.now() - pressedAt;
            window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', key: 'ArrowRight' }));
            const gl = game.renderer.gl;
            const debug = gl?.getExtension('WEBGL_debug_renderer_info');
            return {
              medianMs: intervals[45], p95Ms: intervals[85], stepsPerSecond: steps * 1000 / (previous - start),
              inputDispatchMs, observedMovement: scene.player.x !== initialX,
              gpu: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null,
              heapMiB: performance.memory?.usedJSHeapSize / 1048576,
              rendererType: game.renderer.type,
              canvasPixels: [game.canvas.width, game.canvas.height],
              cameraZoom: scene.cameras.main.zoom,
              logicalView: [scene.cameras.main.width / scene.cameras.main.zoom, scene.cameras.main.height / scene.cameras.main.zoom],
              overflowPx: document.documentElement.scrollWidth - innerWidth,
              canvasCenterOffsetPx: canvas.y + canvas.height / 2 - innerHeight / 2,
            };
          }, key);
          results.push({ campaign, renderer, mobile, trial, titleMs, chapterReadyMs, ...sample, errors: [...errors], external: [...external] });
          console.log(JSON.stringify(results.at(-1)));
        }
        await page.screenshot({ path: `${directory}/${campaign}-${mobile ? 'mobile' : 'desktop'}${renderer === 'auto' ? '-auto' : ''}.png` });
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  await writeFile(`${directory}/performance.json`, JSON.stringify({ measuredAt: new Date().toISOString(), results }, null, 2) + '\n');
}
