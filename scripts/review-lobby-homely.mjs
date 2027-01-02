import {chromium,devices} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir='docs/khadok/homely-qa';await fs.mkdir(dir,{recursive:true});
const bn=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
const browser=await chromium.launch(),results=[];
try{for(const[name,options]of[['desktop',{viewport:{width:1666,height:940}}],['portrait',devices['Pixel 7']],['landscape',{...devices['Pixel 7'],viewport:{width:915,height:412}}]]){
 const context=await browser.newContext(options),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:3,story:{helpedLocalCat:true}})));
 await page.goto('http://localhost:5210/?renderer=canvas');await page.getByRole('button',{name:bn.resumeGame,exact:true}).click();await page.getByRole('button',{name:bn.lobbyStart,exact:true}).click();
 await page.keyboard.down('ArrowLeft');await page.waitForTimeout(1800);await page.keyboard.up('ArrowLeft');
 const left=await page.evaluate(()=>window.__DECODIFY__.scene.getScene('KhadokLobby').player.body.left);assert(left>=68);
 await page.screenshot({path:`${dir}/final-${name}-boundary.png`});
 await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');if(s.player.x<318)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;});await page.keyboard.up('ArrowRight');await page.keyboard.press('e',{delay:80});
 await page.locator('.khadok-hopscotch').waitFor();await page.screenshot({path:`${dir}/final-${name}-board.png`});
 const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,cells:[...document.querySelectorAll('.khadok-hopscotch-cells button')].map(b=>{const r=b.getBoundingClientRect();return{label:b.getAttribute('aria-label'),width:r.width,height:r.height,visible:r.top>=0&&r.bottom<=innerHeight};})}));
 assert.equal(state.overflow,0);assert.equal(state.cells.length,6);assert(state.cells.every(b=>b.height>=44));
 if(name==='landscape')assert(state.cells.every(b=>b.visible),'All six landscape cells must be visible without scrolling');
 assert.deepEqual(errors,[]);results.push({name,left,...state,errors});await context.close();
}}finally{await browser.close();}
await fs.writeFile(`${dir}/final-visual.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results));
