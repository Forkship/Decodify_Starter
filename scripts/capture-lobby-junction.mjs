import {chromium} from '@playwright/test';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.addInitScript(()=>{
  localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:4,story:{helpedLocalCat:true}}));
  localStorage.setItem('khadok.lobby-checkpoint.v1',JSON.stringify({version:1,paperwork:true,opened:true,sorted:[],position:{x:1580,y:432}}));
 });
 await page.goto('http://localhost:5210/?renderer=canvas&lang=en');
 await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Enter the lobby'}).click();
 await page.waitForTimeout(700);await page.screenshot({path:'docs/khadok/chapter-two-production-qa/bay-junction.png'});
 await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>{const s=window.__DECODIFY__.scene.getScene('KhadokLobby');if(s.player.x<1690)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;});await page.keyboard.up('ArrowRight');
 await page.waitForTimeout(200);await page.screenshot({path:'docs/khadok/chapter-two-production-qa/planter-occlusion.png'});
}finally{await browser.close();}
