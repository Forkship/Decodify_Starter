import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = 'docs/khadok/boli-qa';
await fs.mkdir(dir, { recursive: true });
const bn = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8')),
  b = await chromium.launch(),
  result = [];
const phases = [
  ['ending', 270000, Number(process.env.FILM_CLOCK ?? 18000)],
  ['rescue', 270000, 1000],
  ['finale', 270000, 0],
];
const selected = process.argv[2];
const continuous = process.env.FILM_RUN === '1';
try {
  for (const [layout, options] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    ['portrait', { ...devices['Pixel 7'], deviceScaleFactor: 2 }],
    [
      'landscape',
      { ...devices['Pixel 7'], viewport: { width: 915, height: 412 }, deviceScaleFactor: 2 },
    ],
  ]) {
    for (const [stage, elapsed, clock] of phases.filter(
      (p) => !selected || p[0] === selected || p[1] === Number(selected),
    )) {
      if (continuous && layout !== 'desktop') continue;
      const c = await b.newContext(options),
        p = await c.newPage(),
        errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.addInitScript(
        ({ stage, elapsed, clock }) =>
          localStorage.setItem(
            'khadok.progress.v1',
            JSON.stringify({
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
              partTwo: {
                version: 1,
                routeMs: 270000,

                stage,
                clock,
                elapsed,
                seed: 43,
                lane: 0,
                fish: 27,
                pressure: 20,
                lastRow: Math.max(-1, Math.floor((elapsed - 10500) / 2850)),
                bossPhase: stage === 'ending' ? 3 : stage === 'finale' ? 1 : 0,
                bossTargets: 0,
                meat: stage === 'ending' ? 'shared' : 'rumour',
                montageSeen: stage !== 'montage',
              },
            }),
          ),
        { stage, elapsed, clock },
      );
      await p.goto(
        (process.env.KHADOK_QA_BASE ?? 'http://localhost:5210') + '/?renderer=canvas&lang=bn',
      );
      await p.getByRole('button', { name: bn.resumeGame, exact: true }).click();
      await p.locator('.khadok-runner').waitFor();
      if (continuous && stage === 'ending') {
        const samples = [];
        for (const target of [3100, 11000, 17500, 31000, 47000, 56000, 60000]) {
          await p.waitForFunction(
            (ms) => window.__DECODIFY__.scene.getScene('KhadokPartTwo').model.state.clock >= ms,
            target,
            { timeout: 35000 },
          );
          samples.push(
            await p.evaluate(() => {
              const el = document.querySelector('audio[data-khadok-track="ending"]');
              return {
                clock: window.__DECODIFY__.scene.getScene('KhadokPartTwo').model.state.clock,
                song: el.currentTime,
                paused: el.paused,
                credit: document.querySelector('.cox-film strong')?.textContent,
              };
            }),
          );
          await p.screenshot({ path: dir + '/walk-' + target + '.png' });
        }
        await fs.writeFile(dir + '/continuous.json', JSON.stringify({ samples, errors }, null, 2));
        assert.deepEqual(errors, []);
        assert(samples.at(-1).clock === 60000);
        await c.close();
        continue;
      }
      await p.waitForTimeout(700);
      await p.evaluate(() => window.__DECODIFY__.loop.sleep());
      await p.screenshot({
        path: `${dir}/${layout}-${stage}-${stage === 'ending' ? clock : elapsed}.png`,
      });
      const info = await p.evaluate(() => ({
        width: innerWidth,
        height: innerHeight,
        overflow: document.documentElement.scrollWidth - innerWidth,
        buttons: [...document.querySelectorAll('.khadok-runner button')]
          .filter((b) => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden')
          .map((b) => {
            const r = b.getBoundingClientRect();
            return {
              text: b.textContent,
              x: r.x,
              y: r.y,
              right: r.right,
              bottom: r.bottom,
              h: r.height,
            };
          }),
      }));
      assert.equal(info.overflow, 0);
      for (const btn of info.buttons) {
        assert(
          btn.x >= -1 &&
            btn.right <= info.width + 1 &&
            btn.y >= -1 &&
            btn.bottom <= info.height + 1,
          JSON.stringify({ layout, stage, btn }),
        );
        assert(btn.h >= 43);
      }
      assert.deepEqual(errors, []);
      result.push({ layout, stage, elapsed, info, errors });
      await c.close();
    }
  }
} finally {
  await b.close();
  await fs.writeFile(
    dir +
      (continuous
        ? '/continuous-layout.json'
        : selected
          ? `/layout-review-${selected}.json`
          : '/layout-review.json'),
    JSON.stringify(result, null, 2),
  );
}
