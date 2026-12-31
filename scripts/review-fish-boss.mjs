import {chromium,devices} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.argv[2]??'http://localhost:5210',dir='docs/khadok/fish-boss-qa';
await fs.mkdir(dir+'/motion',{recursive:true});
const browser=await chromium.launch();const results=[];
try{for(const [layout,options] of [['desktop',{viewport:{width:1440,height:900}}],['portrait',devices['Pixel 7']],['landscape',{...devices['Pixel 7'],viewport:{width:915,height:412}}]]){
 if(process.argv[3]&&process.argv[3]!==layout)continue;
 const context=await browser.newContext({...options,recordVideo:{dir:dir+'/motion',size:{width:options.viewport.width,height:options.viewport.height}}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const strings=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
 const read=()=>page.evaluate(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokStairs'),p=s.player,b=s.encounter.model;return{hp:b.hp,x:p.x,y:p.y,ground:p.body.blocked.down,lives:s.health.remaining,learned:s.state.boss?.learned,modal:s.modal,fire:b.fireCooldown,shots:b.projectiles.map(p=>({x:p.x,fish:p.fish}))}});
 await page.addInitScript(()=>{if(sessionStorage.getItem('fish-visual'))return;localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,chapterTwoCleared:true,bestFish:5,story:{helpedLocalCat:true},stairs:{version:1,stage:7,slalom:7,bells:2,tokens:0,finalPounce:false,finalEcho:false,cooldown:0,lives:3,position:{x:1950,y:467}}}));sessionStorage.setItem('fish-visual','1')});
 await page.goto(base+'/?renderer=canvas&lang=bn');await page.getByRole('button',{name:strings.resumeGame,exact:true}).click();await page.locator('.khadok-boss-hud:not([hidden])').waitFor();
 await page.screenshot({path:`${dir}/${layout}-combat.png`});
 const bounds=await page.evaluate(()=>({width:innerWidth,rendererType:window.__DECODIFY__.renderer.type,overflow:document.documentElement.scrollWidth-innerWidth,controls:[...document.querySelectorAll('.khadok-hud button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent,x:r.x,y:r.y,right:r.right,bottom:r.bottom}})}));
 assert.equal(bounds.overflow,0);for(const b of bounds.controls)assert(b.x>=0&&b.right<=bounds.width+1);
 const samples=[];let captured=false;const start=Date.now();if(layout==='desktop')await page.keyboard.down('j');
 while(Date.now()-start<30000){const v=await read();if(v.hp===0)break;samples.push({...v,at:Date.now()-start});if(!captured&&v.shots.some(p=>p.fish)){await page.screenshot({path:dir+'/'+layout+'-fish-flight.png'});captured=true;}if(v.lives===0){await page.screenshot({path:dir+'/'+layout+'-failure.png'});await fs.writeFile(dir+'/'+layout+'-failure.json',JSON.stringify(samples,null,2));throw Error(layout+' lost all hearts')}
  if(layout!=='desktop'&&v.fire===0){const r=await page.getByRole('button',{name:strings.fishFire,exact:true}).boundingBox();const cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await page.waitForTimeout(60);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}
  if(v.ground&&v.shots.some(p=>!p.fish&&p.x>v.x-12&&p.x<v.x+90)){
   if(layout==='desktop')await page.keyboard.press('Space',{delay:70});
   else{const jump=page.getByRole('button',{name:strings.jump,exact:true});const r=await jump.boundingBox();const cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await page.waitForTimeout(80);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}
  }
  await page.waitForTimeout(40);
 }
 await page.keyboard.up('j');const final=await read();if(final.hp!==0)throw Error(layout+' timed out');
 await page.screenshot({path:`${dir}/${layout}-won.png`});await page.getByRole('button',{name:strings.chapterFourGo,exact:true}).click();await page.screenshot({path:`${dir}/${layout}-chapter-four-boundary.png`});
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('khadok.progress.v1')));assert.equal(saved.bestFish,5);assert(saved.slidePunch);assert.deepEqual(errors,[]);results.push({layout,bounds,final,saved,errors,samples});
 await context.close();await fs.copyFile(await page.video().path(),`${dir}/motion/${layout}-fish-fight.webm`);
 }const proof=await browser.newPage();await proof.goto(base+'/?lang=bn');await proof.waitForFunction(()=>window.__DECODIFY__?.renderer);const renderer=await proof.evaluate(()=>{const r=window.__DECODIFY__.renderer,gl=r.gl,info=gl?.getExtension('WEBGL_debug_renderer_info');return {requested:'AUTO',type:r.type,device:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):null}});await fs.writeFile(dir+'/auto-renderer.json',JSON.stringify(renderer,null,2));}finally{await browser.close();await fs.writeFile(dir+'/native-visual-review.json',JSON.stringify(results,null,2))}
