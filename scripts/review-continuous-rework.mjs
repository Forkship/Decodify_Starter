import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const b = await chromium.launch(),
  c = await b.newContext({ viewport: { width: 1280, height: 800 } }),
  p = await c.newPage(),
  errors = [],
  events = [],
  fps = [];
p.on('pageerror', (e) => errors.push(e.message));
await p.addInitScript(() =>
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
        elapsed: 0,
        seed: 73,
        lane: 0,
        fish: 0,
        pressure: 12,
        lastRow: -1,
        bossPhase: 0,
        bossTargets: 0,
        meat: 'rumour',
        montageSeen: true,
      },
    }),
  ),
);
try {
  await p.goto('http://localhost:5210/?renderer=canvas&lang=en');
  await p.getByRole('button', { name: 'Continue', exact: true }).click();
  await p.locator('.khadok-runner').waitFor();
  const started = Date.now();
  let prior = '',
    boarded = false,
    landed = false,
    helicopter = false;
  while (Date.now() - started < 150000) {
    const s = await p.evaluate(() => {
      const s = window.__DECODIFY__.scene.getScene('KhadokPartTwo'),
        m = s.model,
        row = m.upcoming().find((r) => r.at > m.state.elapsed);
      return {
        ...m.state,
        failed: m.failed,
        fp: s.game.loop.actualFps,
        target: row?.safe ?? 0,
        planeVisible: s.plane.visible,
        heliVisible: s.heli.visible,
        cover: !!document.querySelector('.khadok-handoff'),
      };
    });
    assert.equal(s.failed, false);
    assert.equal(s.cover, false);
    fps.push(s.fp);
    const state = s.stage + (s.takeoff ? '/plane' : s.heliVisible ? '/helicopter' : '/road');
    if (state !== prior) {
      events.push({ realMs: Date.now() - started, state, elapsed: s.elapsed, fish: s.fish });
      prior = state;
      await p.screenshot({ path: `docs/khadok/boli-qa/rework-journey-${events.length}.png` });
    }
    boarded ||= !!s.takeoff;
    if (boarded && !s.takeoff && s.elapsed < 141000) landed = true;
    helicopter ||= s.heliVisible;
    if (s.stage === 'finale') break;
    if (s.stage === 'chase' && !s.takeoff && s.lane !== s.target)
      await p.keyboard.press(s.target > s.lane ? 'ArrowRight' : 'ArrowLeft');
    await p.waitForTimeout(90);
  }
  const end = await p.evaluate(() => {
    const s = window.__DECODIFY__.scene.getScene('KhadokPartTwo');
    return {
      stage: s.model.state.stage,
      fish: s.model.state.fish,
      progress: JSON.parse(localStorage.getItem('khadok.progress.v1')),
      models: document.querySelectorAll('.khadok-runner').length,
    };
  });
  assert.equal(end.stage, 'finale');
  assert.equal(end.models, 1);
  assert(boarded && landed && helicopter);
  assert.equal(end.progress.bestFish, 11);
  assert.equal(end.progress.vanish, true);
  assert.deepEqual(errors, []);
  await p.keyboard.press('p');
  fps.sort((a, b) => a - b);
  await fs.writeFile(
    'docs/khadok/boli-qa/rework-continuous-journey.json',
    JSON.stringify(
      {
        durationMs: Date.now() - started,
        boarded,
        landed,
        helicopter,
        events,
        endStage: end.stage,
        fish: end.fish,
        fpsMedian: fps[Math.floor(fps.length * 0.5)],
        fpsP10: fps[Math.floor(fps.length * 0.1)],
        errors,
      },
      null,
      2,
    ),
  );
} finally {
  await b.close();
}
