// Production-preview measurements, sequential (no concurrent browser suites).
import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://localhost:4318',
  dir = 'docs/khadok/lane-roof-qa';
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
await fs.mkdir(dir, { recursive: true });
const b = await chromium.launch(),
  results = [];
try {
  for (const renderer of ['canvas', 'auto'])
    for (const mobile of [false, true]) {
      const c = await b.newContext(
          mobile ? devices['Pixel 7'] : { viewport: { width: 1440, height: 900 } },
        ),
        p = await c.newPage(),
        errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.addInitScript(() =>
        localStorage.setItem(
          'khadok.progress.v1',
          JSON.stringify({
            version: 1,
            chapterOneCleared: true,
            chapterTwoCleared: true,
            chapterFourCleared: true,
            shaonDefeated: true,
            slidePunch: true,
            bestFish: 11,
            story: { helpedLocalCat: true },
            kitchen: {
              version: 1,
              phase: 'roof',
              clock: 0,
              lives: 3,
              hp: 6,
              hits: 0,
              fightMs: 0,
              cycle: 0,
              attackClock: 0,
              aimX: 340,
              position: { x: 340, y: 435 },
              pounceCooldown: 0,
              slideCooldown: 0,
              vanishCooldown: 0,
              vanishMs: 0,
            },
          }),
        ),
      );
      await p.goto(base + '/?lang=en' + (renderer === 'canvas' ? '&renderer=canvas' : ''));
      await p.getByRole('button', { name: 'Continue', exact: true }).click();
      await p.locator('.khadok-kitchen').waitFor();
      await p.getByRole('button', { name: 'Walk together on the rooftop', exact: true }).click();
      await p.waitForTimeout(300);
      // This fixture closes the rooftop menu so the actual rest-area animation runs.
      for (let trial = 1; trial <= 2; trial++) {
        const sample = await p.evaluate(async () => {
          const g = window.__DECODIFY__,
            s = g.scene.getScene('KhadokKitchen'),
            intervals = [];
          let steps = 0;
          const count = () => steps++;
          s.physics.world.on('worldstep', count);
          let previous = await new Promise(requestAnimationFrame),
            start = previous;
          while (intervals.length < 90) {
            const now = await new Promise(requestAnimationFrame);
            intervals.push(now - previous);
            previous = now;
          }
          s.physics.world.off('worldstep', count);
          intervals.sort((a, b) => a - b);
          const gl = g.renderer.gl,
            d = gl?.getExtension('WEBGL_debug_renderer_info');
          return {
            medianMs: intervals[45],
            p95Ms: intervals[85],
            stepsPerSecond: (steps * 1000) / (previous - start),
            rendererType: g.renderer.type,
            gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : null,
            heapMiB: performance.memory?.usedJSHeapSize / 1048576,
            canvas: [g.canvas.width, g.canvas.height],
            overflowPx: document.documentElement.scrollWidth - innerWidth,
            phase: s.state.phase,
          };
        });
        results.push({ renderer, mobile, trial, ...sample, errors: [...errors] });
        console.log(JSON.stringify(results.at(-1)));
        assert.equal(sample.overflowPx, 0);
        assert.deepEqual(errors, []);
      }
      await c.close();
    }
} finally {
  await b.close();
  await fs.writeFile(
    dir + '/roof-performance.json',
    JSON.stringify(
      {
        at: new Date().toISOString(),
        productionPreview: base,
        intervalsPerSample: 90,
        exploredRooftopRenderingFixture: true,
        results,
      },
      null,
      2,
    ),
  );
}
