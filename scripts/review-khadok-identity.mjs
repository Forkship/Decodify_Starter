// Local visual evidence. Isolated saves/waypoints are inspection fixtures, not route proof.
import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = new URL(process.argv[2] ?? 'http://localhost:4318');
assert(['localhost','127.0.0.1','[::1]'].includes(base.hostname));
const dir='docs/khadok/identity-review-qa';await fs.mkdir(dir,{recursive:true});
const bn=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
const browser=await chromium.launch();const results=[];
const progress={version:1,chapterOneCleared:true,chapterTwoCleared:true,bestFish:5,story:{helpedLocalCat:true}};
async function screenshot(page,name){await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(250);await page.screenshot({path:`${dir}/${name}.png`});results.push({name,...await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,language:document.documentElement.lang,undersizedVisibleButtons:[...document.querySelectorAll('button')].filter(b=>b.checkVisibility()&&!b.closest('[hidden]')).filter(b=>{const r=b.getBoundingClientRect();return r.height<43.5||r.width<43.5;}).map(b=>b.textContent)}))});}
async function ready(page,key){await page.waitForFunction(key=>window.__DECODIFY__?.scene.getScene(key)?.player?.body.blocked.down,key);}
async function waypoint(page,key,x){await page.evaluate(({key,x})=>{const s=window.__DECODIFY__.scene.getScene(key);s.player.body.reset(x,432);s.player.body.setVelocity(0,0);s.cameras.main.centerOn(x,270);},{key,x});await page.waitForTimeout(300);}
async function recorder(page){await page.addInitScript(()=>{
 const connect=AudioNode.prototype.connect; const taps=new Map(); window.__audioTaps=taps;
 AudioNode.prototype.connect=function(destination,...rest){const result=connect.call(this,destination,...rest);
  if(destination instanceof AudioDestinationNode && this.context instanceof AudioContext){
   let tap=taps.get(this.context);if(!tap){const dest=this.context.createMediaStreamDestination();const chunks=[];const rec=new MediaRecorder(dest.stream);rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.start();tap={dest,rec,chunks};taps.set(this.context,tap);}connect.call(this,tap.dest);
  } return result;};
 });}
async function saveAudio(page,name){const data=await page.evaluate(async()=>{
 const scene=window.__DECODIFY__.scene.getScenes(true).find(s=>s.streetAudio?.context);
 const tap=window.__audioTaps.get(scene?.streetAudio.context);if(!tap)return null;
 await new Promise(resolve=>{tap.rec.onstop=resolve;tap.rec.stop();});const blob=new Blob(tap.chunks,{type:tap.rec.mimeType});const bytes=new Uint8Array(await blob.arrayBuffer());
 let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const ctx=new AudioContext();const decoded=await ctx.decodeAudioData(await blob.arrayBuffer());let peak=0,sum=0,clipped=0;
 for(let ch=0;ch<decoded.numberOfChannels;ch++){for(const value of decoded.getChannelData(ch)){peak=Math.max(peak,Math.abs(value));sum+=value*value;if(Math.abs(value)>=.999)clipped++;}}
 await ctx.close();return {data:btoa(binary),duration:decoded.duration,peakDb:20*Math.log10(peak),rmsDb:10*Math.log10(sum/(decoded.length*decoded.numberOfChannels)),clipped};
 });if(data){assert(data.peakDb>-70,'Captured audio must contain actual chapter output');await fs.writeFile(`${dir}/${name}.webm`,Buffer.from(data.data,'base64'));delete data.data;results.push({name,audio:data,review:'Captured and measured locally; subjective listening requires owner review.'});}}
try {
 const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:`${dir}/motion`,size:{width:1440,height:900}}});
 const page=await context.newPage();await recorder(page);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('/?renderer=canvas',base).href);
 await page.getByRole('button',{name:bn.newGame,exact:true}).waitFor();
 await screenshot(page,'01-main-menu');
 await page.getByRole('button',{name:bn.credits,exact:true}).click();await screenshot(page,'03-credits');
 await page.getByRole('button',{name:bn.back,exact:true}).click();await page.getByRole('button',{name:bn.newGame,exact:true}).click();
 await page.getByRole('button',{name:bn.skip,exact:true}).waitFor();await screenshot(page,'04-opening');
 await page.getByRole('button',{name:bn.skip,exact:true}).click();await ready(page,'Khadok');await screenshot(page,'05-mimo-gameplay');
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(350);await page.keyboard.down('Space');await page.waitForTimeout(500);await page.keyboard.up('Space');await page.keyboard.up('ArrowRight');
 await waypoint(page,'Khadok',1400);await screenshot(page,'06-neighbourhood');
 await waypoint(page,'Khadok',690);await page.waitForTimeout(1800);await screenshot(page,'10a-nearby-dialogue');
 await waypoint(page,'Khadok',850);await screenshot(page,'10b-dialogue-dismissed');
 await waypoint(page,'Khadok',2640);await page.waitForTimeout(350);await screenshot(page,'07-saiful-gameplay');
 await page.keyboard.press('e');await page.getByRole('button',{name:bn.nextLine}).waitFor();await screenshot(page,'08-saiful-portrait');
 for(let i=0;i<3;i++)await page.getByRole('button',{name:bn.nextLine}).click();await page.getByRole('button',{name:bn.tryRhythm}).click();
 await screenshot(page,'09a-rhythm-intro');await page.getByRole('button',{name:bn.untimed}).click();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:bn.tap,exact:true}).click();await screenshot(page,'09b-rhythm-alternating');
 for(let i=0;i<4;i++)await page.getByRole('button',{name:bn.tap,exact:true}).click();await screenshot(page,'09c-rhythm-finale');
 for(let i=0;i<5;i++)await page.getByRole('button',{name:bn.tap,exact:true}).click();await screenshot(page,'09d-saiful-celebration');
 await page.waitForTimeout(1000);await saveAudio(page,'market-and-rhythm-audio');
 await page.evaluate(p=>localStorage.setItem('khadok.progress.v1',JSON.stringify(p)),progress);
 await page.goto(new URL('/?renderer=canvas',base).href);
 await page.getByRole('button',{name:bn.chapters,exact:true}).click();await page.getByRole('button',{name:bn.playChapterTwo}).click();
 await page.getByRole('button',{name:bn.lobbyStart}).click();await ready(page,'KhadokLobby');
 await screenshot(page,'11-lobby');await waypoint(page,'KhadokLobby',340);await screenshot(page,'12a-darwan-gameplay');await page.keyboard.press('e');await screenshot(page,'12b-darwan-portrait');
 await page.getByRole('button',{name:bn.exitChallenge}).click();await waypoint(page,'KhadokLobby',2030);await screenshot(page,'12c-ifti-gameplay');
 await page.keyboard.press('q');await page.waitForTimeout(350);await page.keyboard.press('Shift');await page.waitForTimeout(1000);await saveAudio(page,'lobby-and-pounce-audio');
 results.push({desktopErrors:errors});await context.close();await fs.copyFile(await page.video().path(),`${dir}/motion/desktop-inspection.webm`);
 for(const [name,viewport] of [['portrait',{width:412,height:839}],['landscape',{width:839,height:412}]]){
  const mobile=await browser.newContext({...devices['Pixel 7'],viewport,reducedMotion:'reduce',recordVideo:{dir:`${dir}/motion`,size:viewport}});
  await mobile.addInitScript(p=>{localStorage.setItem('khadok.progress.v1',JSON.stringify(p));localStorage.setItem('khadok.lobby-checkpoint.v1',JSON.stringify({version:1,paperwork:true,opened:true,sorted:[0,1,2],formStep:2,inspection:3,prepared:6,practice:true,practiceHits:0,pounceCooldown:0}));},progress);
  const p=await mobile.newPage();await p.goto(new URL('/?renderer=canvas',base).href);await p.getByRole('button',{name:bn.newGame,exact:true}).waitFor();await screenshot(p,`14-${name}-menu`);
  await p.getByRole('button',{name:bn.resumeGame,exact:true}).tap();await p.getByRole('button',{name:bn.lobbyStart}).tap();await ready(p,'KhadokLobby');
  await p.getByRole('button',{name:bn.pounceAction,exact:true}).tap();await p.waitForTimeout(250);await screenshot(p,`14-${name}-gameplay`);
  // Freeze the actual active pose for a readable still, after two native game frames.
  await p.waitForTimeout(1050);await p.evaluate(()=>new Promise(resolve=>{const game=window.__DECODIFY__,s=game.scene.getScene('KhadokLobby');s.pounce();game.events.once('poststep',()=>{game.loop.sleep();resolve();});}));
  await screenshot(p,`13-pounce-${name}`);await p.evaluate(()=>window.__DECODIFY__.loop.wake());
  await p.getByRole('button',{name:bn.pause,exact:true}).tap();await screenshot(p,`14-${name}-pause`);
  await mobile.close();await fs.copyFile(await p.video().path(),`${dir}/motion/mobile-${name}-inspection.webm`);
 }
 await fs.copyFile('src/khadok/art/mimo-genuine-cover.webp',`${dir}/02-photo-derived-cover.webp`);
 assert(results.filter(r=>r.overflow!==undefined).every(r=>r.overflow===0));
 await fs.writeFile(`${dir}/inspection.json`,JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results));
} finally {await browser.close();}
