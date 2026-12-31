import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://127.0.0.1:4318';
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const dir = process.env.KHADOK_QA_DIR ?? 'docs/khadok/part-two-qa',
  results = [];
const browser = await chromium.launch();
try {
  for (const renderer of ['canvas', 'auto'])
    for (const mobile of [false, true]) {
      for (const [stage, elapsed] of [
        ['chase', 70000],
        ['chase', 334000],
        ['chase', 450000],
        ['finale', 510000],
      ]) {
        const context = await browser.newContext(
          mobile
            ? { ...devices['Pixel 7'], deviceScaleFactor: 1 }
            : { viewport: { width: 1440, height: 900 } },
        );
        const page = await context.newPage(),
          errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.addInitScript(
          ({ stage, elapsed }) =>
            localStorage.setItem(
              'khadok.progress.v1',
              JSON.stringify({
                version: 1,
                chapterOneCleared: true,
                chapterTwoCleared: true,
                chapterFourCleared: true,
                chapterFiveCleared: true,
                shaonDefeated: true,
                slidePunch: true,
                vanish: true,
                bestFish: 11,
                story: { helpedLocalCat: true },
                partTwo: {
                  version: 1,
                  stage,
                  elapsed,
                  clock: 0,
                  seed: 63,
                  lane: 0,
                  fish: 37,
                  pressure: 25,
                  lastRow: Math.max(-1, Math.floor((elapsed - 10500) / 2850)),
                  bossPhase: stage === 'finale' ? 1 : 0,
                  bossTargets: 0,
                  meat: 'rumour',
                  montageSeen: true,
                },
              }),
            ),
          { stage, elapsed },
        );
        await page.goto(base + '/?lang=en' + (renderer === 'canvas' ? '&renderer=canvas' : ''));
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        await page.locator('.khadok-runner').waitFor();
        await page.waitForTimeout(300);
        // A render benchmark, not a completion run: suppress pressure failure only.
        await page.evaluate(() => {
          const s = window.__DECODIFY__.scene.getScene('KhadokPartTwo');
          s.model.graceMs = 60000;
          window.__runnerLatency = [];
          document.addEventListener(
            'keydown',
            (e) => {
              if (!['ArrowLeft', 'ArrowRight'].includes(e.code)) return;
              const at = performance.now();
              s.game.events.once('postrender', () =>
                window.__runnerLatency.push({
                  ms: performance.now() - at,
                  lane: s.model.state.lane,
                  x: s.model.x,
                }),
              );
            },
            { capture: true },
          );
        });
        const trials = [];
        for (let trial = 0; trial < 2; trial++)
          trials.push(
            await page.evaluate(async () => {
              const g = window.__DECODIFY__,
                s = g.scene.getScene('KhadokPartTwo'),
                intervals = [];
              let previous = await new Promise(requestAnimationFrame);
              while (intervals.length < 90) {
                const now = await new Promise(requestAnimationFrame);
                intervals.push(now - previous);
                previous = now;
              }
              intervals.sort((a, b) => a - b);
              const gl = g.renderer.gl,
                d = gl?.getExtension('WEBGL_debug_renderer_info');
              return {
                medianMs: intervals[45],
                p95Ms: intervals[85],
                renderer: g.renderer.type,
                gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : null,
                heapMiB: performance.memory?.usedJSHeapSize / 1048576,
                pool: s.pool.length,
                displayObjects: s.children.length,
                canvas: [g.canvas.width, g.canvas.height],
                overflow: document.documentElement.scrollWidth - innerWidth,
              };
            }),
          );
        for (let i = 0; i < 6; i++) {
          await page.keyboard.press(i % 2 ? 'ArrowRight' : 'ArrowLeft');
          await page.waitForTimeout(80);
        }
        const latency = await page.evaluate(() => window.__runnerLatency);
        for (const t of trials) {
          assert.equal(t.overflow, 0);
          assert(t.pool < 20);
        }
        assert.equal(latency.length, 6);
        assert.deepEqual(errors, []);
        results.push({
          renderer,
          mobile,
          stage,
          elapsed,
          trials,
          eventToRenderedFrame: latency,
          errors,
        });
        console.log(
          JSON.stringify({
            renderer,
            mobile,
            stage,
            elapsed,
            medianMs: trials[1].medianMs,
            p95Ms: trials[1].p95Ms,
          }),
        );
        await context.close();
      }
    }
} finally {
  await browser.close();
  await fs.writeFile(
    dir + '/performance.json',
    JSON.stringify(
      {
        at: new Date().toISOString(),
        productionPreview: base,
        renderFixtureGraceMs: 60000,
        framesPerTrial: 90,
        trialsPerScene: 2,
        results,
      },
      null,
      2,
    ),
  );
}
