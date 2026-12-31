import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://localhost:5210', phase = process.argv[3] ?? 'after';
const language = process.argv[4] ?? 'bn', dir = process.argv[6] ?? (phase==='lobby'?'docs/khadok/homely-qa':'docs/khadok/lift-polish-qa');
await fs.mkdir(dir, { recursive: true });
const strings = JSON.parse(await fs.readFile(`src/khadok/locales/${language}.json`, 'utf8'));
const socket = new WebSocket(`ws://127.0.0.1:${process.argv[5] ?? '9228'}/session`), pending = new Map(), events = [];
let serial = 0;
socket.onmessage = event => {
  const value = JSON.parse(event.data);
  if (value.id !== undefined) {
    const item = pending.get(value.id); if (!item) return;
    pending.delete(value.id); clearTimeout(item.timer);
    if (value.type === 'error') item.reject(Error(item.method + ': ' + value.message)); else item.resolve(value.result);
  } else events.push(value);
};
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
socket.onclose = () => {
  for (const item of pending.values()) { clearTimeout(item.timer); item.reject(Error('Firefox test connection closed')); }
  pending.clear();
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  if (socket.readyState !== WebSocket.OPEN) { reject(Error('Firefox test connection closed')); return; }
  const id = ++serial, timer = setTimeout(() => { pending.delete(id); reject(Error(`Timed out: ${method}`)); }, 60000);
  pending.set(id, { resolve, reject, timer, method }); socket.send(JSON.stringify({ id, method, params }));
});
let session;
try { session = await send('session.new', { capabilities: {} }); }
catch (error) { throw error; }
await send('session.subscribe', { events: ['log.entryAdded'] });
const { userContext } = await send('browser.createUserContext');
const { context } = await send('browsingContext.create', { type: 'tab', userContext });
await send('browsingContext.activate', { context });
await send('browsingContext.setViewport', { context, viewport: { width: 1918, height: 920 }, devicePixelRatio: 1 });
async function evaluate(expression) {
  const result = await send('script.evaluate', { expression, target: { context }, awaitPromise: true });
  if (result.type !== 'success') throw Error(JSON.stringify(result));
  return result.result.value;
}
const read = async expression => JSON.parse(await evaluate(`JSON.stringify(${expression})`));
const execute = body => evaluate(`(()=>{${body};return true})()`);
const wait = condition => evaluate(`new Promise((resolve,reject)=>{const start=Date.now();const tick=()=>{try{if(${condition})return resolve(true)}catch{}if(Date.now()-start>20000)return reject(Error(${JSON.stringify('Condition timeout: ')}+${JSON.stringify(condition)}));setTimeout(tick,25)};tick()})`);
const click = async label => {
  const box = await read(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>!b.closest('[hidden]')&&b.getClientRects().length&&(b.textContent===${JSON.stringify(label)}||b.getAttribute('aria-label')===${JSON.stringify(label)}));if(!b)throw Error('Missing button: '+${JSON.stringify(label)});const r=b.getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()`);
  await send('input.performActions', { context, actions: [{ type:'pointer', id:'mouse', parameters:{pointerType:'mouse'}, actions:[
    {type:'pointerMove',origin:'viewport',x:box.x,y:box.y}, {type:'pointerDown',button:0}, {type:'pointerUp',button:0},
  ] }] });
};
const key = (value, down) => send('input.performActions', { context, actions: [{ type: 'key', id: 'keyboard', actions: [{ type: down ? 'keyDown' : 'keyUp', value }] }] });
async function screenshot(name) {
  const result = await send('browsingContext.captureScreenshot', { context, origin: 'viewport', format: { type: 'image/png' } });
  await fs.writeFile(`${dir}/${phase}-${name}.png`, Buffer.from(result.data, 'base64'));
}

const scene="window.__DECODIFY__.scene.getScene('KhadokLift')";
try{
 await send('browsingContext.navigate',{context,url:base+'/?renderer=canvas&lang='+language,wait:'complete'});await wait("document.querySelector('.khadok-menu nav button')");
 await execute("localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,chapterTwoCleared:true,bestFish:7,story:{helpedLocalCat:true},stairs:{version:1,stage:8,slalom:7,bells:2,tokens:0,finalPounce:false,finalEcho:false,cooldown:0,position:{x:1450,y:467},boss:{hp:0,started:true,learned:true,defeated:true}}}))");
 await send('browsingContext.reload',{context,wait:'complete'});await wait("document.querySelector('.khadok-menu nav button')");await click(strings.resumeGame);await wait("document.querySelector('[data-boss-ko=\"true\"]')");await screenshot('ko');await click(strings.chapterFourGo);await wait(`[...document.querySelectorAll('button')].some(b=>b.textContent===${JSON.stringify(strings.quizBoardTogether)})`);await click(strings.quizBoardTogether);
 const initial=await read(`${scene}.state.quiz.order`);
 for(let i=0;i<3;i++){
  await wait("document.querySelector('.khadok-lift-quiz')");if(i===0){await screenshot('quiz');await click(strings.quizTanishaHint);await screenshot('hint');}
  const label=await read(`(()=>{const q=${scene}.state.quiz,slot=q.choices[q.answered].indexOf(0);return document.querySelector('[data-quiz-slot="'+slot+'"]').textContent})()`);await click(label);
  if(i===0){await send('browsingContext.reload',{context,wait:'complete'});await wait("document.querySelector('.khadok-menu nav button')");await click(strings.resumeGame);await wait("document.querySelector('.khadok-lift-quiz')");assert.deepEqual(await read(`${scene}.state.quiz.order`),initial);}
 }
 await wait(`${scene}.state.stage===3`);await screenshot('arrival');const saved=await read("JSON.parse(localStorage.getItem('khadok.progress.v1'))");assert.equal(saved.bestFish,7);assert.equal(saved.lift.quiz.answered,3);assert(saved.chapterFourCleared);const errors=events.filter(e=>e.method==='log.entryAdded'&&e.params.level==='error');assert.deepEqual(errors,[]);await fs.writeFile(dir+'/firefox-lift-polish.json',JSON.stringify({capabilities:session.capabilities,saved,errors,nativeInput:true,reloadedDeckPreserved:true},null,2));
}catch(error){await screenshot('failure').catch(()=>{});throw error;
} finally {
  await send('browsingContext.close', { context }).catch(() => {});
  await send('browser.removeUserContext', { userContext }).catch(() => {});
  const profile = String(session.capabilities?.['moz:profile'] ?? '').replaceAll('\\','/').toLowerCase();
  const ownProfile = profile.includes('/khadok-recovery/firefox-lives-20261229/') ||
    profile.includes('/khadok-recovery/chapter2-homely-20261229/') ||
    profile.includes('/khadok-recovery/chapter3-milestone-20261229/') || profile.includes('/khadok-recovery/shaon-boss-20261229/') || profile.includes('/khadok-recovery/fish-boss-20261229/') || profile.includes('/khadok-recovery/arena-lift-20261229/') || profile.includes('/khadok-recovery/tanisha-quiz-20261229/') || profile.includes('/khadok-recovery/lift-polish-20261230/');
  if (process.env.FIREFOX_CLOSE_TEST_BROWSER === '1' && ownProfile)
    await send('browser.close').catch(() => {});
  else await send('session.end').catch(() => {});
  socket.close();
}
