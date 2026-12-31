import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base=new URL(process.argv[2]??'http://localhost:5210');assert(['localhost','127.0.0.1'].includes(base.hostname));
const output=process.argv[3]??'docs/khadok/chapter-two-edition-qa';
const browser=await chromium.launch();
try{
 const context=await browser.newContext(),page=await context.newPage();
 const owner={version:1,chapterOneCleared:false,bestFish:7,story:{helpedLocalCat:true}};
 await page.addInitScript(owner=>{if(!localStorage.getItem('khadok.progress.v1'))localStorage.setItem('khadok.progress.v1',JSON.stringify(owner));},owner);
 await page.goto(new URL('/?renderer=canvas&lang=en',base).href);
 await page.getByRole('button',{name:'New Game',exact:true}).waitFor();
 assert.equal(await page.locator('.khadok-menu nav button').count(),5);
 assert.equal(await page.getByRole('button',{name:'Development only: preview Chapter 2'}).count(),0);
 await fs.mkdir(output,{recursive:true});await page.screenshot({path:output+'/home-menu.png'});
 await page.goto(new URL('/?renderer=canvas&lang=en&khadok-preview=chapter-two',base).href);
 await page.getByRole('button',{name:'Enter the lobby'}).click();
 await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');if(s.player.x<318)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;});await page.keyboard.up('ArrowRight');
 await page.keyboard.press('e',{delay:70});await page.getByRole('button',{name:'Square 4'}).click();
 await page.getByRole('button',{name:'Square 1'}).click();await page.getByRole('button',{name:'Continue',exact:true}).click();
 const saved=await page.evaluate(()=>({progress:JSON.parse(localStorage.getItem('khadok.progress.v1')),checkpoint:localStorage.getItem('khadok.lobby-checkpoint.v1')}));
 assert.deepEqual(saved,{progress:owner,checkpoint:null});
 assert(page.url().includes('khadok-preview=chapter-two'));
 await page.reload();await page.getByRole('button',{name:'Enter the lobby'}).click();
 await page.getByText('Speak with Darwan Mama at the desk.').waitFor();
 const result={url:page.url(),developmentPreview:true,ownerProgressUnchanged:true,ownerCheckpointUnchanged:true,reloadStartsFreshPreview:true};
 await fs.mkdir(output,{recursive:true});await fs.writeFile(output+'/development-preview.json',JSON.stringify(result,null,2)+'\n');console.log(result);
 await context.close();
}finally{await browser.close();}
