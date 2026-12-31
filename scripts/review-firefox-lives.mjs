import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://localhost:5210', phase = process.argv[3] ?? 'after';
const language = process.argv[4] ?? 'bn', dir = process.argv[6] ?? (phase==='lobby'?'docs/khadok/homely-qa':'docs/khadok/firefox-lives-qa');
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
const scene = `window.__DECODIFY__.scene.getScene('${(phase==='stairs'||phase==='boss')?'KhadokStairs':phase==='lobby'?'KhadokLobby':'Khadok'}')`;
async function walk(target) {
  await key('\uE014', true); await wait(`${scene}.player.x>=${target}`); await key('\uE014', false);
}
const states = [];
try {
  await send('browsingContext.navigate', { context, url: `${base}/?renderer=canvas&lang=${language}`, wait: 'complete' });
  await wait(`document.querySelector('.khadok-menu nav button')`);
  if(phase==='boss'){

    await execute(`localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,chapterTwoCleared:true,bestFish:5,story:{helpedLocalCat:true},stairs:{version:1,stage:7,slalom:7,bells:2,tokens:0,finalPounce:false,finalEcho:false,cooldown:0,lives:3,position:{x:1950,y:467}}}))`);
    await send('browsingContext.reload',{context,wait:'complete'});await wait(`document.querySelector('.khadok-menu nav button')`);await click(strings.resumeGame);await wait(`document.querySelector('.khadok-boss-hud:not([hidden])')`);
    const status=()=>read(`(()=>{const s=${scene},p=s.player,b=s.encounter.model;return {hp:b.hp,x:p.x,y:p.y,ground:p.body.blocked.down,modal:s.modal,lives:s.health.remaining,shots:b.projectiles.map(p=>({x:p.x,fish:p.fish}))}})()`);
    await screenshot('start');await key('j',true);const start=Date.now();let midway=false;
    while(Date.now()-start<30000){const v=await status();assert(v.lives>0);if(v.hp===0)break;
      if(v.hp<=3&&!midway){assert.equal(await read(`JSON.parse(localStorage.getItem('khadok.progress.v1')).slidePunch??false`),false);midway=true;}
      if(v.ground&&v.shots.some(p=>!p.fish&&p.x>v.x-12&&p.x<v.x+90)){await key('\uE00D',true);await evaluate('new Promise(r=>setTimeout(()=>r(true),80))');await key('\uE00D',false)}
      await evaluate('new Promise(r=>setTimeout(()=>r(true),40))');
    }
    await key('j',false);const final=await status();assert.equal(final.hp,0);assert(midway);await screenshot('won');
    const saved=await read(`JSON.parse(localStorage.getItem('khadok.progress.v1'))`);assert(saved.slidePunch&&saved.chapterThreeCleared);assert.equal(saved.bestFish,5);
    await click(strings.chapterFourGo);const liftScene="window.__DECODIFY__.scene.getScene('KhadokLift')";await wait(`window.__DECODIFY__.scene.isActive('KhadokLift')&&${liftScene}.player`);await screenshot('lift-opening');await click(strings.liftEnter);await key('\uE014',true);await wait(`${liftScene}.player.x>=390`);await key('\uE014',false);await key('e',true);await key('e',false);await wait(`[...document.querySelectorAll('button')].some(b=>b.textContent===${JSON.stringify(strings.liftAnswer)})`);await click(strings.liftAnswer);for(const k of ['liftDiamond','liftCircle','liftStar'])await click(strings[k]);await click(strings.liftBoard);const liftStart=Date.now();while(Date.now()-liftStart<30000){const v=await read(`(()=>{const s=${liftScene};return {stage:s.state.stage,x:s.player.x,crate:s.ride.x,wait:s.ride.wait,ground:s.player.body.blocked.down,cool:s.player.slide.cooldownMs,lives:s.health.remaining}})()`);if(v.stage===3)break;assert(v.lives>0);if(v.wait===0&&Math.abs(v.x-v.crate)<150&&v.ground&&v.cool===0){await key('f',true);await evaluate('new Promise(r=>setTimeout(()=>r(true),80))');await key('f',false)}await evaluate('new Promise(r=>setTimeout(()=>r(true),40))')};await wait(`${liftScene}.state.stage===3`);await screenshot('lift-complete');const liftSaved=await read(`JSON.parse(localStorage.getItem('khadok.progress.v1'))`);assert(liftSaved.chapterFourCleared);assert.equal(liftSaved.bestFish,5);
    const errors=events.filter(e=>e.method==='log.entryAdded'&&e.params.level==='error');assert.deepEqual(errors,[]);
    await fs.writeFile(`${dir}/firefox-fish-boss-${language}.json`,JSON.stringify({capabilities:session.capabilities,final,saved,liftSaved,errors,automaticFight:true,nativeFishShooting:true,powerAfterVictory:true,priorObjectivesSeededOnly:true},null,2));
  } else if(phase==='stairs'){

    await execute(`localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,chapterTwoCleared:true,bestFish:5,story:{helpedLocalCat:true}}))`);
    await send('browsingContext.reload',{context,wait:'complete'});await wait(`document.querySelector('.khadok-menu nav button')`);await click(strings.chapters);await wait(`[...document.querySelectorAll('button')].some(b=>b.textContent===${JSON.stringify(strings.playChapterThree)})`);await click(strings.playChapterThree);await wait(`document.querySelector('.khadok-panel:not([hidden])')`);await click(strings.stairsEnter);
    const press=async value=>{await key(value,true);await evaluate('new Promise(r=>setTimeout(()=>r(true),70))');await key(value,false)};
    const move=async(target,jump=false,burst=false)=>{const right=(await read(`${scene}.player.x`))<target;const direction=right?'\uE014':'\uE012';await key(direction,true);if(jump)await key('\uE00D',true);if(burst){await evaluate('new Promise(r=>setTimeout(()=>r(true),120))');await press('\uE008')};await wait(`${scene}.player.x${right?'>=':'<='}${target}`);await key(direction,false);if(jump){await key('\uE00D',false);await wait(`${scene}.player.body.blocked.down`)}};
    await move(530);await press('\uE008');await evaluate('new Promise(r=>setTimeout(()=>r(true),250))');
    for(let f=0;f<5;f++){for(let i=0;i<6;i++){const target=f%2?1500-i*192:540+i*192;const at=await read(`${scene}.player.x`);if(Math.abs(at-target)>280)await move(f%2?target+190:target-190);await move(target,true,f===4&&i===3);if(f===3&&(i===0||i===4))await press('q')};await move(f%2?220:1740,true);await screenshot('landing-'+(f+1));if(f===0)await press('q');if(f===1){await press('e');await wait(`[...document.querySelectorAll('button')].some(b=>b.textContent===${JSON.stringify(strings.stairsStart)})`);await click(strings.stairsStart)}}
    await press('q');await press('e');await wait(`${scene}.state.stage===8`);await screenshot('ribbon');
    const saved=await read(`JSON.parse(localStorage.getItem('khadok.progress.v1'))`);assert(saved.chapterThreeCleared);const errors=events.filter(e=>e.method==='log.entryAdded'&&e.params.level==='error');assert.deepEqual(errors,[]);await fs.writeFile(`${dir}/firefox-stairs-${language}.json`,JSON.stringify({capabilities:session.capabilities,saved,errors,nativeFullCourse:true,seededPriorPrerequisitesOnly:true},null,2));
  } else if(phase==='lobby'){

    await execute(`localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:3,story:{helpedLocalCat:true}}))`);
    await send('browsingContext.reload',{context,wait:'complete'});
    await wait(`document.querySelector('.khadok-menu nav button')`);await click(strings.resumeGame);
    await wait(`document.querySelector('.khadok-panel:not([hidden])')`);await click(strings.lobbyStart);
    await key('\uE012',true);await evaluate('new Promise(r=>setTimeout(()=>r(true),2200))');await key('\uE012',false);
    assert((await read(`${scene}.player.body.left`))>=68);await screenshot('entrance-wall');
    await walk(318);await key('e',true);await key('e',false);
    const square=n=>strings.hopscotchSquare.replace('{square}',language==='bn'?new Intl.NumberFormat('bn-BD').format(n):String(n));
    await wait(`document.querySelector('.khadok-hopscotch')`);await screenshot('board');
    await click(square(4));await click(square(1));await click(strings.continue);
    await walk(662);await key('e',true);await key('e',false);await wait(`${scene}.opened`);
    const move=async target=>{const right=(await read(`${scene}.player.x`))<target;await key(right?'\uE014':'\uE012',true);await wait(`${scene}.player.x${right?'>=':'<='}${target}`);await key(right?'\uE014':'\uE012',false);};
    const press=async()=>{await key('e',true);await evaluate('new Promise(r=>setTimeout(()=>r(true),80))');await key('e',false);};
    await move(940);await press();await wait(`${scene}.carried===0`);await move(1460);await press();await wait(`${scene}.sorted.has(0)`);
    await move(1140);await press();await move(1680);await press();await wait(`document.querySelector('.khadok-panel:not([hidden])')`);await click(strings.teaUpright);
    await move(1310);await press();await move(1560);await press();await wait(`document.querySelector('.khadok-panel:not([hidden])')`);await click(strings.booksHeavyFirst);
    await move(2035);await press();await wait(`document.querySelector('.khadok-panel:not([hidden])')`);await screenshot('iftee');
    for(const label of [strings.stampDiamond,strings.stampCircle,strings.stampPaw])await click(label);
    await click(strings.stampAction);await screenshot('reward');await click(strings.practiceSkip);
    await wait(`${scene}.completed`);await screenshot('chapter-complete');
    const saved=await read(`JSON.parse(localStorage.getItem('khadok.progress.v1'))`);assert(saved.chapterTwoCleared);
    const errors=events.filter(e=>e.method==='log.entryAdded'&&e.params.level==='error');assert.deepEqual(errors,[]);
    await fs.writeFile(`${dir}/firefox-lobby-${language}.json`,JSON.stringify({capabilities:session.capabilities,entranceBound:true,board:true,bellViaE:true,allParcels:true,allStamps:true,pounceEarned:true,completed:true,saved,errors},null,2));
  } else {
  await click(strings.newGame);
  await wait(`document.querySelector('.khadok-panel:not([hidden])')`);
  await click(strings.skip);
  await wait(`${scene}.mode==='playing'&&${scene}.player.body.blocked.down`);
  await screenshot('fresh-game');
  if (phase === 'after') {
    assert.equal(await read(`document.querySelectorAll('.khadok-lives svg[data-filled="true"]').length`), 3);
    await execute(`document.addEventListener('click',event=>console.log('QA_CLICK',event.target.closest('button')?.textContent));window.addEventListener('keydown',event=>console.log('QA_KEY',event.code,event.key,event.keyCode));${scene}.events.on('shutdown',()=>console.log('QA_SHUTDOWN',new Error().stack))`);
    await key('p', true); await key('p', false); await wait(`${scene}.mode==='paused'`);
    await click(strings.resume); await wait(`${scene}.mode==='playing'`);
    console.log('AFTER_RESUME',await read(`({mode:${scene}.mode,active:${scene}.scene.isActive(),text:document.body.innerText})`));
  }
  // Start from an actual New Game. Cross the low block, earn the first checkpoint,
  // then walk into the first drain; no seeded save or artificial death.
  await key('\uE014', true); await wait(`${scene}.player.x>=273`);
  await key('\uE00D', true); await wait(`${scene}.player.x>=397`); await key('\uE00D', false);
  await wait(`${scene}.player.x>=1000`); await key('\uE014', false);
  await wait(`${scene}.player.body.blocked.down`);
  for (let death = 1; death <= 3; death++) {
    const epoch = await read(`${scene}.portalEpoch`);
    await key('\uE014', true);
    await wait(`${scene}.portalEpoch>${epoch}||${scene}.mode==='gameover'`);
    await key('\uE014', false);
    await evaluate('new Promise(resolve=>setTimeout(()=>resolve(true),350))');
    const state = await read(`(()=>{const s=${scene};return {death:${death},epoch:s.portalEpoch,mode:s.mode,lives:s.run.lives??null,x:s.player.x,y:s.player.y,catVisible:s.cat.visible&&s.cat.alpha===1,cameraContainsPlayer:s.cameras.main.worldView.contains(s.player.x,s.player.y),hearts:document.querySelectorAll('.khadok-lives svg[data-filled="true"]').length}})()`);
    states.push(state); console.log(JSON.stringify(state)); await screenshot(`death-${death}`);
    if (phase === 'after') {
      assert.equal(state.lives, 3 - death); assert.equal(state.hearts, 3 - death);
      assert(state.catVisible && state.cameraContainsPlayer);
      assert.equal(state.mode, death === 3 ? 'gameover' : 'playing');
    }
  }
  if (phase === 'after') {
    await send('browsingContext.reload', { context, wait: 'complete' });
    await wait(`document.querySelector('.khadok-menu nav button')`); await click(strings.resumeGame);
    await wait(`${scene}.mode==='gameover'`); await screenshot('zero-hearts-reload');
    await click(strings.retryCheckpoint); await wait(`${scene}.mode==='playing'&&${scene}.run.lives===3`);
    const x = await read(`${scene}.player.x`); await walk(x + 20);
    await key('\uE00D', true); await wait(`${scene}.player.body.velocity.y<0`); await key('\uE00D', false);
    await screenshot('retry-working');
  }
  const errors = events.filter(event => event.method === 'log.entryAdded' && event.params.level === 'error');
  assert.deepEqual(errors, []);
  const audioCancelAndHoldSupported = await read(`typeof AudioParam.prototype.cancelAndHoldAtTime==='function'`);
  await fs.writeFile(`${dir}/${phase}-firefox-${language}.json`, JSON.stringify({ capabilities: session.capabilities,
    audioCancelAndHoldSupported, states, errors, freshNewGame: true, seededCheckpoint: false, phase,
    ...(phase==='after'?{pauseResume:true,reloadedZeroHearts:true,retriedWithThreeHearts:true,freshMovementAndJump:true}:{}) }, null, 2));
  }
} catch (error) {
  const failedState = await read(`(()=>{const s=${scene};return {mode:s?.mode,x:s?.player?.x,y:s?.player?.y,velocity:{x:s?.player?.body?.velocity?.x,y:s?.player?.body?.velocity?.y},dead:s?.player?.dead,dying:s?.dying,pending:s?.checkpointRestartPending,epoch:s?.portalEpoch,worldPaused:s?.physics?.world?.isPaused,sceneActive:s?.scene?.isActive(),bodyEnabled:s?.player?.body?.enable,frame:window.__DECODIFY__?.loop?.frame,hidden:document.hidden,focus:document.hasFocus(),text:document.body.innerText}})()`).catch(() => null);
  await screenshot('failure').catch(() => {});
  await fs.writeFile(`${dir}/${phase}-failure.json`, JSON.stringify({error:String(error),failedState,events},null,2));
  console.log(JSON.stringify(failedState)); throw error;
} finally {
  await send('browsingContext.close', { context }).catch(() => {});
  await send('browser.removeUserContext', { userContext }).catch(() => {});
  const profile = String(session.capabilities?.['moz:profile'] ?? '').replaceAll('\\','/').toLowerCase();
  const ownProfile = profile.includes('/khadok-recovery/firefox-lives-20261229/') ||
    profile.includes('/khadok-recovery/chapter2-homely-20261229/') ||
    profile.includes('/khadok-recovery/chapter3-milestone-20261229/') || profile.includes('/khadok-recovery/shaon-boss-20261229/') || profile.includes('/khadok-recovery/fish-boss-20261229/') || profile.includes('/khadok-recovery/arena-lift-20261229/');
  if (process.env.FIREFOX_CLOSE_TEST_BROWSER === '1' && ownProfile)
    await send('browser.close').catch(() => {});
  else await send('session.end').catch(() => {});
  socket.close();
}
