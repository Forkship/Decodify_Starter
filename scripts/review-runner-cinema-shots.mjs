import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import { cinemaShots } from '../src/khadok/runnerCamera.ts';
const dir = 'docs/khadok/runner-cinema-qa',
  base = process.argv[2] ?? 'http://localhost:5210';
const bn = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8'));
const b = await chromium.launch(),
  results = [];
try {
  for (const [name, options] of [
    ['desktop', { viewport: { width: 1280, height: 720 } }],
    ['portrait', { ...devices['Pixel 7'], deviceScaleFactor: 1 }],
  ]) {
    const context = await b.newContext(options),
      page = await context.newPage(),
      errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() =>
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
            stage: 'montage',
            clock: 0,
            elapsed: 0,
            seed: 43,
            lane: 0,
            fish: 27,
            pressure: 20,
            lastRow: -1,
            bossPhase: 0,
            bossTargets: 0,
            meat: 'rumour',
            montageSeen: false,
          },
        }),
      ),
    );
    await page.goto(base + '/?renderer=canvas&lang=bn');
    await page.getByRole('button', { name: bn.resumeGame, exact: true }).click();
    await page.locator('.khadok-runner').waitFor();
    await page.evaluate(() => window.__DECODIFY__.loop.sleep());
    for (const shot of cinemaShots) {
      const clock = shot.at + (shot.end - shot.at) * 0.55;
      const info = await page.evaluate((clock) => {
        const s = window.__DECODIFY__.scene.getScene('KhadokPartTwo');
        s.model.state.clock = clock;
        s.paint(16);
        s.game.renderer.render(s, s.children.list, s.cameras.main);
        return {
          shot: s.cinema.shot,
          actors: s.cinema.actors
            .filter((a) => a.visible)
            .map((a) => ({
              key: a.texture.key,
              frame: a.frame.name,
              x: a.x,
              y: a.y,
              w: a.displayWidth,
              h: a.displayHeight,
            })),
        };
      }, clock);
      // A normal render after one step, with model advancement held by the paused loop.
      await page.evaluate(() => {
        const g = window.__DECODIFY__;
        g.loop.wake();
        const s = g.scene.getScene('KhadokPartTwo');
        s.modal = true;
      });
      await page.waitForTimeout(80);
      await page.evaluate(() => window.__DECODIFY__.loop.sleep());
      await page.screenshot({ path: `${dir}/${name}-shot-${shot.id}.png` });
      results.push({ layout: name, clock, ...info, errors });
    }
    await context.close();
  }
  await fs.writeFile(dir + '/cinema-shots.json', JSON.stringify(results, null, 2));
} finally {
  await b.close();
}
