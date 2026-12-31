import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = 'docs/khadok/harbour-qa/',
  tag = process.argv[2] || 'after';
await fs.mkdir(dir, { recursive: true });
const browser = await chromium.launch(),
  bn = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8'));
try {
  for (const [name, options] of [
    ['desktop', { viewport: { width: 1600, height: 900 } }],
    ['portrait', { ...devices['Pixel 7'], deviceScaleFactor: 2 }],
    [
      'landscape',
      { ...devices['Pixel 7'], deviceScaleFactor: 2, viewport: { width: 915, height: 412 } },
    ],
  ]) {
    if (tag === 'before' && name !== 'desktop') continue;
    const p = await browser.newPage(options),
      errors = [];
    p.on('pageerror', (e) => errors.push(String(e)));
    const open = async (pressure, elapsed) => {
      await p.goto('http://localhost:5210/?renderer=canvas&lang=bn');
      await p.evaluate(
        ({ pressure, elapsed }) =>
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
                stage: 'chase',
                clock: 0,
                elapsed,
                seed: 43,
                lane: 0,
                fish: 27,
                pressure,
                lastRow: Math.floor((elapsed - 10500) / 2850),
                bossPhase: 0,
                bossTargets: 0,
                meat: 'rumour',
                montageSeen: true,
              },
            }),
          ),
        { pressure, elapsed },
      );
      await p.reload();
      await p.getByRole('button', { name: bn.resumeGame, exact: true }).click();
      await p.locator('.khadok-runner').waitFor();
    };
    await open(12, 139800);
    const result = await p.evaluate(async () => {
      const s = window.__DECODIFY__.scene.getScene('KhadokPartTwo'),
        frames = [],
        start = s.model.state.elapsed;
      let t = performance.now();
      const begin = t;
      while (performance.now() - begin < 10000) {
        const now = await new Promise((resolve) => requestAnimationFrame(resolve));
        frames.push(now - t);
        t = now;
      }
      frames.sort((a, b) => a - b);
      return {
        start,
        end: s.model.state.elapsed,
        heli: s.heli.visible,
        frames: frames.length,
        p50: frames[Math.floor(frames.length / 2)],
        p95: frames[Math.floor(frames.length * 0.95)],
        max: frames.at(-1),
        long: frames.filter((t) => t > 100).length,
      };
    });
    console.log(name, result, errors);
    assert(result.end - result.start > 6000 && result.heli);
    await p.screenshot({ path: dir + tag + name + '.png' });
    await open(100, 151000);
    await p.locator('.runner-dialog').waitFor();
    await p.waitForTimeout(500);
    await p.screenshot({ path: dir + tag + name + '-retry.png' });
    await p.getByRole('button', { name: bn.retryCheckpoint, exact: true }).click();
    await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(500);
    const retry = await p.evaluate(() =>
      window.__DECODIFY__.scene.getScene('KhadokPartTwo').model.snapshot(),
    );
    assert.equal(retry.lane, 1);
    assert(retry.pressure < 25);
    assert.deepEqual(errors, []);
    await fs.writeFile(
      dir + tag + name + '.json',
      JSON.stringify({ result, retry, errors }, null, 2),
    );
    await p.close();
  }
} finally {
  await browser.close();
}
