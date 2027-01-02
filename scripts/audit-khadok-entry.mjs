import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=new URL(process.argv[2]??'http://localhost:4318');assert(['localhost','127.0.0.1','[::1]'].includes(base.hostname));
const bn=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));const browser=await chromium.launch();const results=[];
try{for(const query of ['renderer=canvas','renderer=canvas&campaign=decodify','renderer=canvas&regression=physics']){
 const context=await browser.newContext({reducedMotion:'reduce'});const page=await context.newPage();const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{const u=new URL(r.url());if(/^https?:$/.test(u.protocol)&&u.origin!==base.origin)external.push(u.origin);});
 await page.goto(new URL('/?'+query,base).href);await page.getByRole('button',{name:bn.newGame,exact:true}).waitFor();
 assert.equal(await page.title(),'Journey of Mimo Tuktuki Khadok');assert.equal(await page.locator('.khadok-menu nav button').count(),5);
 const keys=await page.evaluate(()=>Object.keys(window.__DECODIFY__.scene.keys));assert.deepEqual(keys.sort(),['Boot','Preload','Title']);
 await page.getByRole('button',{name:bn.newGame,exact:true}).focus();await page.keyboard.press('Enter');await page.getByRole('button',{name:bn.skip,exact:true}).waitFor();
 const buttons=page.locator('.khadok-panel button');await buttons.first().focus();await page.keyboard.press('Shift+Tab');
 assert(await buttons.last().evaluate(b=>document.activeElement===b));await page.keyboard.press('Tab');assert(await buttons.first().evaluate(b=>document.activeElement===b));
 const data=await page.evaluate(()=>({language:document.documentElement.lang,viewport:document.querySelector('meta[name="viewport"]').content,chapter:window.__DECODIFY__.scene.isActive('Khadok'),animation:getComputedStyle(document.querySelector('.khadok-card')).animationName,overflow:document.documentElement.scrollWidth-innerWidth}));
 assert.equal(data.language,'bn');assert.equal(data.chapter,true);assert.equal(data.animation,'none');assert.equal(data.overflow,0);assert(!data.viewport.includes('user-scalable=no'));
 assert.equal(errors.length,0);assert.equal(external.length,0);results.push({query,keys,...data,modalFocusWrap:true,errors,external});await context.close();
}}finally{await browser.close();}
await fs.writeFile((process.argv[3]??'docs/khadok/identity-review-qa')+'/production-entry.json',JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results));
