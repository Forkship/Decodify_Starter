import {chromium,devices} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=new URL(process.argv[2]??'http://localhost:4318');assert(['localhost','127.0.0.1'].includes(base.hostname));
const dir=process.argv[3]??'docs/khadok/chapter-two-edition-qa';await fs.mkdir(dir,{recursive:true});
const browser=await chromium.launch(),results=[],errors=[];
const bn=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
async function shot(page,name){await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(120);await page.screenshot({path:`${dir}/${name}.png`});results.push({name,...await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,smallButtons:[...document.querySelectorAll('button')].filter(b=>b.checkVisibility()&&!b.closest('[hidden]')&&b.getBoundingClientRect().height<43.5).map(b=>b.textContent)}))});console.log(name);}
async function press(page,key){await page.keyboard.press(key,{delay:70});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));}
async function walk(page,x){await page.keyboard.down('ArrowRight');await page.waitForFunction(x=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');if(s.player.x<x)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;},x);await page.keyboard.up('ArrowRight');}
async function recording(page){await page.addInitScript(()=>{const connect=AudioNode.prototype.connect;window.__taps=new Map();AudioNode.prototype.connect=function(destination,...args){const result=connect.call(this,destination,...args);if(destination instanceof AudioDestinationNode&&this.context instanceof AudioContext){let tap=window.__taps.get(this.context);if(!tap){const output=this.context.createMediaStreamDestination(),chunks=[],rec=new MediaRecorder(output.stream);rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.start();tap={output,chunks,rec};window.__taps.set(this.context,tap);}connect.call(this,tap.output);}return result;};});}
async function saveAudio(page){const r=await page.evaluate(async()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby'),tap=window.__taps.get(s.streetAudio.context);await new Promise(resolve=>{tap.rec.onstop=resolve;tap.rec.stop();});const blob=new Blob(tap.chunks,{type:tap.rec.mimeType}),bytes=new Uint8Array(await blob.arrayBuffer()),ctx=new AudioContext(),pcm=await ctx.decodeAudioData(await blob.arrayBuffer());let peak=0,sum=0,clipped=0;for(let ch=0;ch<pcm.numberOfChannels;ch++)for(const v of pcm.getChannelData(ch)){peak=Math.max(peak,Math.abs(v));sum+=v*v;if(Math.abs(v)>=.999)clipped++;}let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));await ctx.close();return {data:btoa(binary),duration:pcm.duration,peakDb:20*Math.log10(peak),rmsDb:10*Math.log10(sum/(pcm.length*pcm.numberOfChannels)),clipped,walkingFootfallCues:window.__pawSteps,listening:'Captured/measured locally; subjective listening not performed.'};});assert(r.peakDb>-70&&r.clipped===0&&r.walkingFootfallCues>0);await fs.writeFile(`${dir}/actual-lobby-audio.webm`,Buffer.from(r.data,'base64'));delete r.data;await fs.writeFile(`${dir}/audio.json`,JSON.stringify(r,null,2)+'\n');}
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:`${dir}/motion`,size:{width:1440,height:900}}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await recording(page);
 await page.addInitScript(()=>localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:5,story:{helpedLocalCat:true}})));
 await page.goto(new URL('/?renderer=canvas&lang=en',base).href);await page.getByRole('button',{name:'Chapters',exact:true}).click();await shot(page,'01-chapter-selection');
 await page.getByRole('button',{name:'Play Chapter 2',exact:true}).click();await shot(page,'02-opening');await page.getByRole('button',{name:'Enter the lobby'}).click();await shot(page,'03-lobby-mimo');
 await page.evaluate(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby'),foot=s.streetAudio.foot.bind(s.streetAudio);window.__pawSteps=0;s.streetAudio.foot=landed=>{if(!landed)window.__pawSteps++;foot(landed);};});
 await walk(page,318);await press(page,'e');await shot(page,'04-darwan');
 await page.getByRole('button',{name:'Square 4'}).click();await page.getByRole('button',{name:'Square 1'}).click();await page.getByRole('button',{name:'Continue',exact:true}).click();
 await walk(page,662);await shot(page,'05-echo-practice');await press(page,'q');await shot(page,'06-echo-open');
 const deliver=async(pickup,shelf)=>{await walk(page,pickup);await press(page,'e');await walk(page,shelf);await press(page,'e');};
 await walk(page,950);await press(page,'e');await shot(page,'07-parcel-cloth');await walk(page,1460);await press(page,'e');
 // Backtracking is normal movement, including a key release on the arrival frame.
 async function left(x){await page.keyboard.down('ArrowLeft');await page.waitForFunction(x=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');if(s.player.x>x)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowLeft'}));return true;},x);await page.keyboard.up('ArrowLeft');}
 await left(1140);await press(page,'e');await walk(page,1680);await press(page,'e');await shot(page,'08-tea-handling');await page.getByRole('button',{name:'Cup upright · lid on top'}).click();
 await left(1310);await press(page,'e');await walk(page,1560);await press(page,'e');await shot(page,'09-books-handling');await page.getByRole('button',{name:'Big book below · small book above'}).click();
 await walk(page,2035);await press(page,'e');await shot(page,'10-ifti-inspection');
 for(const name of ['◆ Diamond · Cloth','● Circle · Tea','✦ Paw star · Books'])await page.getByRole('button',{name,exact:true}).click();
 await page.getByRole('button',{name:'Stamp the form'}).click();await shot(page,'11-pounce-reward');await page.getByRole('button',{name:'Try Pounce on the soft runner'}).click();
 for(const [i,x] of [2470,2750,3030].entries()){
  await walk(page,x-75);await page.getByRole('button',{name:'Pounce',exact:true}).waitFor();
  await page.waitForFunction(()=>!(window.__DECODIFY__.scene.getScene('KhadokLobby').player.pounce.cooldownMs));
  if(i===0){await page.evaluate(()=>{const g=window.__DECODIFY__,s=g.scene.getScene('KhadokLobby');s.input.keyboard.once('keydown-SHIFT',()=>s.events.once('postupdate',()=>g.loop.sleep()));});await page.keyboard.down('Shift');await shot(page,'12-pounce-active');await page.keyboard.up('Shift');await page.evaluate(()=>window.__DECODIFY__.loop.wake());}
  else await press(page,'Shift');
  if(i<2)await page.waitForFunction(mask=>JSON.parse(localStorage.getItem('khadok.lobby-checkpoint.v1')).practiceHits===mask,(1<<(i+1))-1);
 }
 await page.getByRole('dialog',{name:'Chapter clear'}).waitFor();await shot(page,'13-chapter-complete');await saveAudio(page);await context.close();await fs.copyFile(await page.video().path(),`${dir}/motion/desktop.webm`);
 const transition=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:`${dir}/motion`,size:{width:1440,height:900}}}),tp=await transition.newPage();
 await tp.addInitScript(()=>localStorage.setItem('khadok.street-checkpoint.v1',JSON.stringify({tile:{x:139,y:13},fish:[0,1,2,3,4],helpedLocalCat:true,solvedRhythm:true,gateOpened:true,bells:3,mastered:true})));
 await tp.goto(new URL('/?renderer=canvas',base).href);await tp.getByRole('button',{name:bn.resumeGame,exact:true}).click();
 await tp.waitForFunction(()=>window.__DECODIFY__?.scene.getScene('Khadok')?.player?.body.blocked.down);
 await tp.evaluate(()=>window.__DECODIFY__.scene.getScene('Khadok').player.body.reset(5290,432));
 await tp.keyboard.down('ArrowRight');await tp.locator('.khadok-panel[data-reward="true"]').waitFor();await tp.keyboard.up('ArrowRight');await shot(tp,'19-chapter-one-complete');
 await tp.getByRole('button',{name:bn.nextLine,exact:true}).waitFor();await shot(tp,'20-direct-transition');await transition.close();await fs.copyFile(await tp.video().path(),`${dir}/motion/portal.webm`);
 for(const landscape of [false,true]){
  const c=await browser.newContext({...devices['Pixel 7'],...(landscape?{viewport:{width:839,height:412}}:{}),reducedMotion:'reduce',recordVideo:{dir:`${dir}/motion`,size:landscape?{width:839,height:412}:{width:412,height:915}}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,chapterTwoCleared:true,bestFish:5,story:{helpedLocalCat:true}}));localStorage.setItem('khadok.lobby-checkpoint.v1',JSON.stringify({version:1,paperwork:true,opened:true,sorted:[0,1,2],inspection:3,practice:true,practiceHits:0}));});
  await p.goto(new URL('/?renderer=canvas',base).href);await p.getByRole('button',{name:bn.resumeGame,exact:true}).click();await p.getByRole('button',{name:bn.lobbyStart}).click();await shot(p,landscape?'16-landscape-gameplay':'14-mobile-gameplay');
  await p.getByRole('button',{name:bn.pause,exact:true}).click();await shot(p,landscape?'17-landscape-pause':'15-mobile-pause');await p.getByRole('button',{name:bn.pauseSettings,exact:true}).click();await shot(p,landscape?'18-landscape-settings':'16-mobile-settings');
  const bounds=await p.locator('.khadok-settings').evaluate(el=>({bottom:el.getBoundingClientRect().bottom,footer:el.nextElementSibling.getBoundingClientRect().top}));assert(bounds.bottom<=bounds.footer+.5);await c.close();await fs.copyFile(await p.video().path(),`${dir}/motion/${landscape?'mobile-landscape':'mobile'}.webm`);
 }
 assert.equal(errors.length,0);assert(results.every(s=>s.overflow===0&&!s.smallButtons.length));await fs.writeFile(`${dir}/inspection.json`,JSON.stringify({results,errors,route:'Chapter 2 completed using native controls; only Chapter 1 prerequisite seeded in isolated context. Mobile captures use earned practice fixtures.'},null,2)+'\n');
}finally{await browser.close();}
