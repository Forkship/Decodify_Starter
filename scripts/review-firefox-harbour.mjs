// Installed Firefox, native WebDriver BiDi keys; isolated QA user context/profile.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = 'docs/khadok/harbour-qa',
  strings = JSON.parse(await fs.readFile('src/khadok/locales/bn.json', 'utf8'));
const socket = new WebSocket('ws://127.0.0.1:9228/session'),
  pending = new Map(),
  events = [];
let serial = 0;
socket.onmessage = (e) => {
  const v = JSON.parse(e.data);
  if (v.id !== undefined) {
    const p = pending.get(v.id);
    if (!p) return;
    pending.delete(v.id);
    clearTimeout(p.timer);
    v.type === 'error' ? p.reject(Error(p.method + ': ' + v.message)) : p.resolve(v.result);
  } else events.push(v);
};
await new Promise((r, j) => {
  socket.onopen = r;
  socket.onerror = j;
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++serial,
      timer = setTimeout(() => {
        pending.delete(id);
        reject(Error('Timeout ' + method));
      }, 60000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
const session = await send('session.new', { capabilities: {} });
await send('session.subscribe', { events: ['log.entryAdded'] });
const { userContext } = await send('browser.createUserContext'),
  { context } = await send('browsingContext.create', { type: 'tab', userContext });
await send('browsingContext.activate', { context });
await send('browsingContext.setViewport', {
  context,
  viewport: { width: 1440, height: 900 },
  devicePixelRatio: 1,
});
async function evaluate(expression) {
  const r = await send('script.evaluate', { expression, target: { context }, awaitPromise: true });
  if (r.type !== 'success') throw Error(JSON.stringify(r));
  return r.result.value;
}
const read = async (e) => JSON.parse(await evaluate(`JSON.stringify(${e})`));
const delay = (ms) => evaluate(`new Promise(r=>setTimeout(()=>r(true),${ms}))`);
const wait = (condition) =>
  evaluate(
    `new Promise((r,j)=>{const start=Date.now();function tick(){try{if(${condition})return r(true)}catch{}if(Date.now()-start>25000)return j(Error('Condition timeout: '+${JSON.stringify(condition)}));setTimeout(tick,25)}tick()})`,
  );
const key = (value, down) =>
  send('input.performActions', {
    context,
    actions: [
      { type: 'key', id: 'keyboard', actions: [{ type: down ? 'keyDown' : 'keyUp', value }] },
    ],
  });
async function press(value) {
  await key(value, true);
  await delay(40);
  await key(value, false);
}
async function click(label) {
  const box = await read(
    `(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&!b.closest('[hidden]')&&b.textContent===${JSON.stringify(label)});if(!b)throw Error('Missing button '+${JSON.stringify(label)});const r=b.getBoundingClientRect();return{x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()`,
  );
  await send('input.performActions', {
    context,
    actions: [
      {
        type: 'pointer',
        id: 'mouse',
        parameters: { pointerType: 'mouse' },
        actions: [
          { type: 'pointerMove', origin: 'viewport', ...box },
          { type: 'pointerDown', button: 0 },
          { type: 'pointerUp', button: 0 },
        ],
      },
    ],
  });
}
async function reload() {
  try {
    await send('browsingContext.navigate', {
      context,
      url: 'http://localhost:5210/?renderer=canvas&lang=bn',
      wait: 'complete',
    });
  } catch (e) {
    if (!String(e).includes('NS_BINDING_ABORTED')) throw e;
  }
  await wait("document.querySelector('.khadok-menu nav button')");
}
async function screenshot(name) {
  const r = await send('browsingContext.captureScreenshot', {
    context,
    origin: 'viewport',
    format: { type: 'image/png' },
  });
  await fs.writeFile(`${dir}/firefox-${name}.png`, Buffer.from(r.data, 'base64'));
}
const scene = "window.__DECODIFY__.scene.getScene('KhadokPartTwo')",
  left = '\uE012',
  right = '\uE014',
  shift = '\uE008';
const base = {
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
};
const checkpoint = {
  version: 1,
  stage: 'chase',
  clock: 0,
  routeMs: 270000,
  elapsed: 139500,
  seed: 29,
  lane: 0,
  fish: 81,
  pressure: 15,
  lastRow: 45,
  bossPhase: 0,
  bossTargets: 0,
  meat: 'rumour',
  montageSeen: true,
};
try {
  await reload();
  await evaluate(
    `localStorage.setItem('khadok.progress.v1',${JSON.stringify(JSON.stringify({ ...base, partTwo: checkpoint }))})`,
  );
  await reload();
  await click(strings.resumeGame);
  await wait(`${scene}?.model`);
  await wait(`${scene}.heli.visible`);
  await wait(`${scene}.model.state.elapsed>146200`);
  await press(right);
  await delay(250);
  assert.equal(await read(`${scene}.model.state.lane`), 1);
  await screenshot('volley');
  for (const k of ['q', shift, 'f', 'v', ' ', '\uE015']) await press(k);
  assert((await read(`${scene}.model.snapshot()`)).cooldowns.vanish > 0);
  await screenshot('helicopter');
  await press('p');
  const paused = await read(`${scene}.model.state.elapsed`);
  await delay(250);
  assert.equal(await read(`${scene}.model.state.elapsed`), paused);
  await reload();
  await click(strings.resumeGame);
  await wait(`${scene}?.model`);
  assert((await read(`${scene}.model.state.elapsed`)) >= paused);
  assert.equal(await read(`${scene}.model.state.fish`), 81);
  await press('p');
  await click(strings.menuReturn);
  await wait("document.querySelector('.khadok-menu nav button')");

  await evaluate(
    "localStorage.setItem('khadok.progress.v1'," +
      JSON.stringify(
        JSON.stringify({
          ...base,
          partTwo: { ...checkpoint, elapsed: 151000, lastRow: 49, pressure: 100 },
        }),
      ) +
      ')',
  );
  await reload();
  await click(strings.resumeGame);
  await wait("document.querySelector('.runner-retry')");
  await screenshot('retry');
  await click(strings.retryCheckpoint);
  await press(left);
  await wait(scene + '.model.state.lane===-1 && ' + scene + '.model.state.elapsed>150800');
  await press('p');
  await click(strings.menuReturn);
  await wait("document.querySelector('.khadok-menu nav button')");
  await evaluate(
    `localStorage.setItem('khadok.progress.v1',${JSON.stringify(JSON.stringify({ ...base, partTwo: { ...checkpoint, stage: 'finale', elapsed: 270000, lastRow: 91 } }))})`,
  );
  await reload();
  await click(strings.resumeGame);
  await wait(`${scene}?.model`);
  for (let i = 0; i < 350; i++) {
    const f = await read(
      '((f)=>({heavy:f.heavy,next:f.next,gap:f.gap,move:f.move,combo:f.combo,slide:f.cooldown.slide,victory:f.victory}))(' +
        scene +
        '.model.fight)',
    );
    if (f.victory) break;
    if (f.next < (f.heavy ? 310 : 560) || (!f.move && f.next > 630))
      await press(
        f.next < (f.heavy ? 310 : 560)
          ? 'l'
          : f.gap > 0.175
            ? f.slide
              ? right
              : 'f'
            : f.combo % 2
              ? 'k'
              : 'j',
      );
    await delay(90);
  }
  await wait(`${scene}.model.state.stage==='ending'`);
  await screenshot('shared-ending');
  await reload();
  await click(strings.resumeGame);
  await wait(`${scene}?.model?.state.stage==='ending'`);
  const saved = await read("JSON.parse(localStorage.getItem('khadok.progress.v1'))"),
    errors = events.filter((e) => e.method === 'log.entryAdded' && e.params.level === 'error');
  assert(saved.campaignCleared && saved.partTwo.meat === 'shared');
  assert.equal(saved.bestFish, 11);
  assert.deepEqual(errors, []);
  await fs.writeFile(
    dir + '/installed-firefox.json',
    JSON.stringify(
      {
        at: new Date().toISOString(),
        capabilities: session.capabilities,
        nativeKeyboardAndPointer: true,
        isolatedCheckpointFixtures: true,
        fullRunnerJourney: false,
        helicopterControlsPauseAndReload: true,
        nineCooperativeTargets: true,
        endingReload: true,
        saved,
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    'Installed Firefox: helicopter inputs, pause, reload, the midnight duel and durable ending passed.',
  );
} catch (error) {
  await screenshot('failure').catch(() => {});
  throw error;
} finally {
  await send('browsingContext.close', { context }).catch(() => {});
  await send('browser.removeUserContext', { userContext }).catch(() => {});
  const profile = String(session.capabilities?.['moz:profile'] ?? '')
    .replaceAll('\\', '/')
    .toLowerCase();
  if (profile.includes('/khadok-recovery/harbour-20261231/'))
    await send('browser.close').catch(() => {});
  else await send('session.end').catch(() => {});
  socket.close();
}
