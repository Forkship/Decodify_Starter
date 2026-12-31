import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://localhost:4318',
  layout = process.argv[3] ?? 'desktop',
  strategy = process.argv[4] ?? 'abilities',
  dir = process.env.KHADOK_QA_DIR ?? 'docs/khadok/part-two-qa';
await fs.mkdir(dir, { recursive: true });
const b = await chromium.launch(),
  c = await b.newContext({
    ...(layout === 'mobile'
      ? { ...devices['Pixel 7'], deviceScaleFactor: 1 }
      : {
          viewport:
            layout === 'desktop-release'
              ? { width: 1280, height: 720 }
              : { width: 1440, height: 900 },
        }),
    recordVideo: {
      dir: dir + '/journeys',
      size:
        layout === 'mobile'
          ? { width: 412, height: 839 }
          : layout === 'desktop-release'
            ? { width: 960, height: 540 }
            : { width: 960, height: 600 },
    },
  }),
  p = await c.newPage(),
  errors = [],
  events = [],
  inputs = [],
  used = new Set();
const videoPath = await p.video().path();
p.on('pageerror', (e) => errors.push(e.message));
const language = process.env.KHADOK_QA_LANGUAGE ?? 'en';
const renderer = process.env.KHADOK_QA_RENDERER ?? 'canvas';
const en = JSON.parse(await fs.readFile(`src/khadok/locales/${language}.json`, 'utf8'));
const read = () =>
  p.evaluate(() => {
    const s = window.__DECODIFY__.scene.getScene('KhadokPartTwo'),
      m = s.model;
    return {
      ...m.snapshot(),
      failed: m.failed,
      x: m.x,
      jump: m.jumpMs,
      duck: m.duckMs,
      next: m.upcoming().find((r) => r.at > m.state.elapsed),
      fight: {
        gap: m.fight.gap,
        next: m.fight.next,
        combo: m.fight.combo,
        move: m.fight.move,
        slide: m.fight.cooldown.slide,
        victory: m.fight.victory,
        heavy: m.fight.heavy,
      },
      cooldowns: {
        echo: m.echoCooldown,
        pounce: m.pounce.cooldownMs,
        punch: m.punch.cooldownMs,
        vanish: m.vanish.cooldownMs,
      },
      fps: s.game.loop.actualFps,
      heapMiB: performance.memory?.usedJSHeapSize / 1048576,
      renderer: s.game.renderer.type,
      pooledObjects: s.pool.length,
      displayObjects: s.children.length,
      companionX: m.companionX,
    };
  });
async function action(a) {
  inputs.push({ action: a, wallMs: Date.now() - started });
  if (layout === 'mobile') await p.locator(`[data-action="${a}"]`).tap();
  else
    await p.keyboard.press(
      {
        left: 'ArrowLeft',
        right: 'ArrowRight',
        jump: 'Space',
        duck: 'ArrowDown',
        echo: 'q',
        pounce: 'Shift',
        punch: 'f',
        vanish: 'v',
      }[a],
      a === 'jump' ? { delay: 120 } : {},
    );
}
async function move(current, target) {
  while (current !== target) {
    await action(current < target ? 'right' : 'left');
    current += current < target ? 1 : -1;
  }
}
async function shot(name) {
  await p.screenshot({ path: `${dir}/${layout}-${strategy}-${name}.png` });
}
const started = Date.now();
let lastSample = -1,
  fightTicks = 0;
try {
  await p.addInitScript(() => {
    if (sessionStorage.getItem('journey-seeded')) return;
    sessionStorage.setItem('journey-seeded', '1');
    localStorage.setItem(
      'khadok.progress.v1',
      JSON.stringify({
        version: 1,
        chapterOneCleared: true,
        chapterTwoCleared: true,
        shaonDefeated: true,
        slidePunch: true,
        chapterFourCleared: true,
        vanish: true,
        bestFish: 11,
        story: { helpedLocalCat: true },
        kitchen: {
          version: 1,
          phase: 'roof',
          clock: 0,
          lives: 3,
          hp: 6,
          hits: 6,
          fightMs: 12000,
          cycle: 4,
          attackClock: 0,
          aimX: 470,
          position: { x: 340, y: 435 },
          pounceCooldown: 0,
          slideCooldown: 0,
          vanishCooldown: 0,
          vanishMs: 0,
        },
      }),
    );
  });
  await p.goto(base + '/?lang=' + language + (renderer === 'auto' ? '' : '&renderer=' + renderer));
  await p.getByRole('button', { name: en.resumeGame, exact: true }).click();
  await p.getByRole('button', { name: en.partTwoContinue, exact: true }).click();
  await p.locator('.khadok-runner').waitFor();
  await shot('montage');
  await p.waitForTimeout(12000);
  await shot('memories');
  await p.waitForFunction(
    () => window.__DECODIFY__.scene.getScene('KhadokPartTwo').model.state.stage === 'chase',
    undefined,
    { timeout: 30000 },
  );
  await shot('start');
  while (Date.now() - started < 720000) {
    const s = await read();
    assert(!s.failed, 'Native route reached pursuit failure ' + JSON.stringify(s));
    const bucket = Math.floor(s.elapsed / 30000);
    if (bucket !== lastSample) {
      lastSample = bucket;
      events.push({ wallMs: Date.now() - started, ...s, next: undefined });
      console.log(
        JSON.stringify({
          layout,
          strategy,
          elapsed: s.elapsed,
          fish: s.fish,
          pressure: s.pressure,
          stage: s.stage,
          fps: s.fps,
        }),
      );
    }
    if (s.stage === 'rescue') {
      await shot('rescue-shield');
      await p.waitForTimeout(8200);
      await shot('rescue-separation');
      await p.waitForFunction(
        () => window.__DECODIFY__.scene.getScene('KhadokPartTwo').model.state.stage === 'finale',
      );
      continue;
    }
    if (s.stage === 'finale') {
      const f = s.fight;
      if (!f.victory && (!f.move || f.next <= (f.heavy ? 310 : 560))) {
        if (f.next < (f.heavy ? 310 : 560) || f.next > 590) {
          const a =
            f.next < (f.heavy ? 310 : 560)
              ? 'duck'
              : f.gap > 0.175
                ? f.slide
                  ? 'right'
                  : 'punch'
                : f.combo % 2
                  ? 'jump'
                  : 'echo';
          if (layout === 'mobile') await action(a);
          else
            await p.keyboard.press(
              { duck: 'l', right: 'ArrowRight', punch: 'f', jump: 'k', echo: 'j' }[a],
            );
        }
      }
      await p.waitForTimeout(90);
      if (++fightTicks > 400) throw Error('Duel timed out');
      continue;
    }
    if (s.stage === 'ending') {
      if (strategy === 'combined')
        for (const a of ['jump', 'duck', 'echo', 'pounce', 'punch', 'vanish'])
          assert(used.has(a), 'Combined journey missed ' + a);
      await shot('ending');
      const save = await p.evaluate(() => JSON.parse(localStorage.getItem('khadok.progress.v1')));
      assert(save.campaignCleared && save.partTwo.meat === 'shared');
      assert.deepEqual(errors, []);
      await fs.writeFile(
        `${dir}/${layout}-${strategy}-journey.json`,
        JSON.stringify(
          {
            at: new Date().toISOString(),
            durationMs: Date.now() - started,
            initialEarnedRoofFixture: true,
            modelStateMutatedAfterEntry: false,
            nativeInputs: layout === 'mobile' ? 'touch' : 'keyboard',
            language,
            requestedRenderer: renderer,
            videoPath,
            inputs,
            events,
            used: [...used],
            fightTicks,
            save,
            errors,
          },
          null,
          2,
        ),
      );
      console.log('COMPLETE', layout, strategy, Date.now() - started);
      break;
    }
    const row = s.next;
    if (row && row.at - s.elapsed < 2200) {
      let target = row.safe;
      let ability;
      if (
        strategy === 'combined' &&
        row.helicopter &&
        row.at > 195000 &&
        !used.has(row.id) &&
        s.cooldowns.pounce === 0
      ) {
        const tail = row.lanes.find((h) => h.kind === 'foam');
        if (tail) {
          target = tail.lane;
          await move(s.lane, target);
          await p.waitForTimeout(150);
          await action('pounce');
          used.add(row.id);
          used.add('pounce');
          used.add('heli-dash');
        }
      }
      if (['abilities', 'combined'].includes(strategy) && row.id % 4 === 1) {
        const hazard = row.lanes.find((h) => ['echo', 'magic', 'babushka'].includes(h.kind));
        if (hazard) {
          ability = hazard.kind === 'echo' ? 'echo' : hazard.kind === 'magic' ? 'punch' : 'pounce';
          if (s.cooldowns[ability] === 0 && !used.has(row.id)) {
            target = hazard.lane;
            await move(s.lane, target);
            await p.waitForTimeout(200);
            await action(ability);
            used.add(row.id);
            used.add(ability);
          }
        }
      }
      if (
        strategy === 'combined' &&
        row.id % 8 === 3 &&
        !used.has(row.id) &&
        s.cooldowns.vanish === 0
      ) {
        target = row.lanes[0].lane;
        await move(s.lane, target);
        await p.waitForTimeout(200);
        await action('vanish');
        used.add(row.id);
        used.add('vanish');
      }
      if (strategy === 'combined' && row.id % 4 === 0 && !used.has(row.id)) {
        const hazard = row.lanes.find((h) => ['box', 'foam', 'arch'].includes(h.kind));
        if (hazard) {
          target = hazard.lane;
          if (row.at - s.elapsed < 450) {
            await move(s.lane, target);
            const defense = hazard.kind === 'arch' ? 'duck' : 'jump';
            await action(defense);
            used.add(row.id);
            used.add(defense);
          }
        }
      }
      if (!used.has(row.id)) await move(s.lane, target);
      if (row.helicopter && !used.has('heli-shot') && s.elapsed > 149000) {
        await shot('helicopter');
        used.add('heli-shot');
      }
    }
    await p.waitForTimeout(130);
  }
  assert((await read()).stage === 'ending', 'Journey timed out');
} catch (error) {
  await shot('failure').catch(() => {});
  await fs.writeFile(
    `${dir}/${layout}-${strategy}-failure.json`,
    JSON.stringify({ error: String(error), events, errors }, null, 2),
  );
  throw error;
} finally {
  await c.close();
  await b.close();
}
