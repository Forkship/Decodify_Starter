import {chromium,devices} from '@playwright/test';
import fs from 'node:fs/promises';
const dir='docs/khadok/chapter-two-production-qa/before';await fs.mkdir(dir,{recursive:true});
const browser=await chromium.launch(),results=[];
try{for(const [name,options]of [['desktop',{viewport:{width:1666,height:940}}],['mobile',devices['Pixel 7']]]){
 const context=await browser.newContext({...options,recordVideo:{dir:dir+'/motion'}}),page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:4,story:{helpedLocalCat:true}})));
 await page.goto('http://localhost:5210/?renderer=canvas&lang=en');
 await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Enter the lobby'}).click();
 await page.keyboard.down('ArrowRight');
 await page.waitForFunction(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');if(s.player.x<310)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;});await page.keyboard.up('ArrowRight');
 await page.screenshot({path:`${dir}/${name}-composition.png`});
 const before=await page.evaluate(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby'),c=document.querySelector('canvas');return {playerX:s.player.x,npcHeight:s.npcs[0].displayHeight,catScale:s.cat.scaleX,canvas:{width:c.width,height:c.height,display:c.getBoundingClientRect().toJSON()},hud:document.querySelector('.khadok-hud').getBoundingClientRect().toJSON(),dpr:devicePixelRatio};});
 await page.keyboard.press('e',{delay:80});await page.getByRole('heading',{name:'Darwan Mama',exact:true}).waitFor();
 await page.keyboard.press('Escape',{delay:80});await page.keyboard.press('p',{delay:80});
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(550);await page.keyboard.up('ArrowRight');
 const trap=await page.evaluate(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');return {dialog:s.dialog,paused:s.paused,x:s.player.x,modalVisible:!document.querySelector('.khadok-panel').hidden,buttons:[...document.querySelectorAll('.khadok-panel button')].map(x=>x.textContent)};});
 await page.screenshot({path:`${dir}/${name}-escape-pause-ignored.png`});
 await page.getByRole('button',{name:'Leave for now'}).click();
 await page.keyboard.down('ArrowLeft');await page.waitForTimeout(400);await page.keyboard.up('ArrowLeft');
 const recovered=await page.evaluate(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');return {dialog:s.dialog,x:s.player.x};});
 results.push({name,before,trap,recovered,errors});await context.close();await fs.copyFile(await page.video().path(),`${dir}/${name}.webm`);
}}finally{await browser.close();}
await fs.writeFile(dir+'/reproduction.json',JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results));
