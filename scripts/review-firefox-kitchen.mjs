// Isolated installed-Firefox BiDi review. Requires the dedicated QA profile on port 9228.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir='docs/khadok/chapter-five-qa';await fs.mkdir(dir,{recursive:true});
const strings=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
const socket=new WebSocket('ws://127.0.0.1:9228/session'),pending=new Map(),events=[];let serial=0;
socket.onmessage=e=>{const v=JSON.parse(e.data);if(v.id!==undefined){const p=pending.get(v.id);if(!p)return;pending.delete(v.id);clearTimeout(p.timer);v.type==='error'?p.reject(Error(p.method+': '+v.message)):p.resolve(v.result);}else events.push(v);};
await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error('Timeout '+method));},60000);pending.set(id,{resolve,reject,timer,method});socket.send(JSON.stringify({id,method,params}));});
const session=await send('session.new',{capabilities:{}});await send('session.subscribe',{events:['log.entryAdded']});
const {userContext}=await send('browser.createUserContext');const {context}=await send('browsingContext.create',{type:'tab',userContext});await send('browsingContext.activate',{context});await send('browsingContext.setViewport',{context,viewport:{width:1440,height:900},devicePixelRatio:1});
async function evaluate(expression){const r=await send('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type!=='success')throw Error(JSON.stringify(r));return r.result.value;}
const read=async e=>JSON.parse(await evaluate(`JSON.stringify(${e})`));
const wait=condition=>evaluate(`new Promise((resolve,reject)=>{const start=Date.now();const tick=()=>{try{if(${condition})return resolve(true)}catch{}if(Date.now()-start>25000)return reject(Error('Condition timeout'));setTimeout(tick,25)};tick()})`);
const delay=ms=>evaluate(`new Promise(r=>setTimeout(()=>r(true),${ms}))`);
async function reload(){
 try{await send('browsingContext.navigate',{context,url:'http://localhost:5210/?renderer=canvas&lang=bn',wait:'interactive'});}
 catch(error){if(!String(error).includes('NS_BINDING_ABORTED'))throw error;await delay(250);await send('browsingContext.navigate',{context,url:'http://localhost:5210/?renderer=canvas&lang=bn',wait:'interactive'});}
 await wait("document.querySelector('.khadok-menu nav button')");
}
const key=(value,down)=>send('input.performActions',{context,actions:[{type:'key',id:'keyboard',actions:[{type:down?'keyDown':'keyUp',value}]}]});
const press=async(value,ms=35)=>{await key(value,true);await delay(ms);await key(value,false);};
async function click(label){const box=await read(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&!b.closest('[hidden]')&&b.textContent===${JSON.stringify(label)});if(!b)throw Error('Missing button');const r=b.getBoundingClientRect();return{x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()`);await send('input.performActions',{context,actions:[{type:'pointer',id:'mouse',parameters:{pointerType:'mouse'},actions:[{type:'pointerMove',origin:'viewport',...box},{type:'pointerDown',button:0},{type:'pointerUp',button:0}]}]});}
async function screenshot(name){const r=await send('browsingContext.captureScreenshot',{context,origin:'viewport',format:{type:'image/png'}});await fs.writeFile(`${dir}/firefox-${name}.png`,Buffer.from(r.data,'base64'));}
const scene="window.__DECODIFY__.scene.getScene('KhadokKitchen')",right='\uE014',left='\uE012',shift='\uE008';
try{
 await send('browsingContext.navigate',{context,url:'http://localhost:5210/?renderer=canvas&lang=bn',wait:'complete'});await wait("document.querySelector('.khadok-menu nav button')");
 await evaluate(`(()=>{localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,chapterTwoCleared:true,chapterFourCleared:true,shaonDefeated:true,slidePunch:true,bestFish:11,story:{helpedLocalCat:true}}));return true})()`);
 await delay(300);await reload();await click(strings.chapters);await click(strings.playChapterFive);await wait(`${scene}?.player`);await screenshot('arrival');
 await key(right,true);await wait(`${scene}.state.phase==='door'`);await key(right,false);await wait(`${scene}.state.phase==='fight'`);await screenshot('fight');
 await key('j',true);let jumps=0,sprints=0,punches=0;
 for(let i=0;i<750;i++){
  const d=await read(`(()=>{const s=${scene};return{phase:s.state.phase,lives:s.health.remaining,x:s.player.x,ground:s.player.body.blocked.down,aim:s.state.aimX,clock:s.state.attackClock,pattern:s.encounter.pattern,windup:s.encounter.windup,waves:s.encounter.waves.map(w=>w.x)}})()`);
  if(d.phase!=='fight')break;assert(d.lives>0,'Native Firefox route lost all hearts');
  if(d.pattern===1&&d.clock<d.windup+600&&Math.abs(d.x-d.aim)<140){const direction=d.aim<550?right:left;await key(direction,true);await press(shift);sprints++;await delay(260);await key(direction,false);}
  const distance=Math.min(...d.waves.map(x=>Math.abs(x-d.x)));if(distance<150&&d.ground){await press(' ',180);jumps++;}if(distance<100){await press('f');punches++;}await delay(55);
 }
 await key('j',false);await wait(`${scene}.state.phase==='rescue'`);await screenshot('rescue');await wait(`${scene}.state.phase==='practice'`);await screenshot('practice');
 await reload();await click(strings.resumeGame);await wait(`${scene}.state.phase==='practice'`);
 await press('v');await key(right,true);await wait(`${scene}.player.x>1000`);await key(right,false);await wait(`${scene}.player.vanish.cooldownMs===0`);await press('v');await key(right,true);await wait(`${scene}.state.phase==='roof'`);await key(right,false);await screenshot('roof');
 const saved=await read("JSON.parse(localStorage.getItem('khadok.progress.v1'))"),errors=events.filter(e=>e.method==='log.entryAdded'&&e.params.level==='error');assert(saved.vanish&&saved.chapterFiveCleared);assert.equal(saved.kitchen.hp,6);assert.equal(saved.bestFish,11);assert.deepEqual(errors,[]);
 await fs.writeFile(dir+'/firefox-kitchen.json',JSON.stringify({at:new Date().toISOString(),capabilities:session.capabilities,nativeInput:true,priorChaptersSeeded:true,chapterFivePlayedWithoutStateMutation:true,practiceReloadPreserved:true,jumps,sprints,punches,saved,errors},null,2));console.log('Installed Firefox: native kitchen fight, rescue, reload and rooftop passed.');
}catch(error){await screenshot('failure').catch(()=>{});throw error;}finally{
 await send('browsingContext.close',{context}).catch(()=>{});await send('browser.removeUserContext',{userContext}).catch(()=>{});const profile=String(session.capabilities?.['moz:profile']??'').replaceAll('\\','/').toLowerCase();
 if(profile.includes('/khadok-recovery/chapter-five-20261230/'))await send('browser.close').catch(()=>{});else await send('session.end').catch(()=>{});socket.close();
}
