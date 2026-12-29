import {chromium,devices} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir='docs/khadok/chapter-two-production-qa';await fs.mkdir(dir,{recursive:true});
const browser=await chromium.launch(),results=[];
try{for(const[name,options]of [['desktop',{viewport:{width:1666,height:940}}],['portrait',devices['Pixel 7']],['landscape',{...devices['Pixel 7'],viewport:{width:915,height:412}}]]){
 const context=await browser.newContext(options),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:4,story:{helpedLocalCat:true}})));
 await page.goto('http://localhost:5210/?renderer=canvas');
 const bn=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
 await page.getByRole('button',{name:bn.resumeGame,exact:true}).click();await page.getByRole('button',{name:bn.lobbyStart}).click();
 await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');if(s.player.x<310)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;});await page.keyboard.up('ArrowRight');
 await page.waitForTimeout(150);await page.screenshot({path:`${dir}/${name}-composition.png`});
 await page.keyboard.press('e',{delay:80});await page.screenshot({path:`${dir}/${name}-darwan-form.png`});
 await page.keyboard.press('p',{delay:80});assert(await page.getByRole('heading',{name:bn.paused,exact:true}).isVisible());
 await page.getByRole('button',{name:bn.resume,exact:true}).click();
 assert(await page.getByRole('heading',{name:bn.keeper,exact:true}).isVisible());
 await page.keyboard.press('Escape',{delay:80});assert(await page.locator('.khadok-panel').isHidden());
 const start=await page.evaluate(()=>window.__DECODIFY__.scene.getScene('KhadokLobby').player.x);
 await page.keyboard.down('ArrowLeft');await page.waitForFunction(x=>window.__DECODIFY__.scene.getScene('KhadokLobby').player.x<x-20,start);await page.keyboard.up('ArrowLeft');
 const data=await page.evaluate(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby'),c=document.querySelector('canvas'),cam=s.cameras.main;return {canvas:[c.width,c.height],zoom:cam.zoom,worldView:[cam.width/cam.zoom,cam.height/cam.zoom],humanHeight:s.npcs[0].displayHeight,catScale:s.cat.scaleX,chamberX:s.chamber.x,overflow:document.documentElement.scrollWidth-innerWidth,hud:[...document.querySelector('.khadok-hud').querySelectorAll('button,p')].filter(x=>x.checkVisibility()).map(x=>({text:x.textContent,rect:x.getBoundingClientRect().toJSON()}))};});
 assert.equal(data.overflow,0);assert.deepEqual(data.worldView,[960,540]);assert.equal(errors.length,0);results.push({name,...data,escapeRestoresMovement:true,errors});await context.close();
}}finally{await browser.close();}
await fs.writeFile(dir+'/composition.json',JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results));
