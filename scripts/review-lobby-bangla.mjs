import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.argv[2]??'http://localhost:4318',dir='docs/khadok/chapter-two-production-qa';
const bn=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
const browser=await chromium.launch();try{
 const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:5,story:{helpedLocalCat:true}}));
  localStorage.setItem('khadok.lobby-checkpoint.v1',JSON.stringify({version:1,paperwork:true,opened:true,sorted:[0,1,2],prepared:6,inspection:0,position:{x:2035,y:432}}));
 });
 await page.goto(base+'/?renderer=canvas');await page.getByRole('button',{name:bn.resumeGame,exact:true}).click();await page.getByRole('button',{name:bn.lobbyStart}).click();
 await page.keyboard.press('e',{delay:80});await page.getByRole('heading',{name:bn.ifti,exact:true}).waitFor();
 await page.screenshot({path:dir+'/ifti-bangla.png'});
 const lines=await page.locator('.khadok-card p').allTextContents();
 for(const key of ['stampDiamond','stampCircle','stampPaw'])await page.getByRole('button',{name:bn[key],exact:true}).click();
 await page.getByRole('button',{name:bn.stampAction}).click();await page.screenshot({path:dir+'/reward-bangla.png'});
 await page.getByRole('button',{name:bn.practiceSkip}).click();await page.screenshot({path:dir+'/ending-bangla.png'});
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('khadok.progress.v1')));
 assert(saved.chapterTwoCleared);assert.equal(errors.length,0);
 await fs.writeFile(dir+'/bangla-review.json',JSON.stringify({language:await page.locator('html').getAttribute('lang'),lines,saved,errors,scope:'Earned final-checkpoint fixture, native inspector/stamp/reward/ending controls; no owner browser storage.'},null,2)+'\n');
 await context.close();
}finally{await browser.close();}
