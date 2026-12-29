import {test,expect} from '@playwright/test';
test('parcel pickup follows native movement; placement settles once and survives reload',async({page})=>{
 await page.addInitScript(()=>{if(!sessionStorage.getItem('parcel-seed')){localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:5,story:{helpedLocalCat:true}}));localStorage.setItem('khadok.lobby-checkpoint.v1',JSON.stringify({version:1,paperwork:true,opened:true,sorted:[],position:{x:940,y:432}}));sessionStorage.setItem('parcel-seed','1');}});
 await page.goto('/?renderer=canvas&lang=en');await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Enter the lobby'}).click();
 await page.keyboard.press('e',{delay:40});await page.keyboard.down('ArrowRight');
 await page.waitForFunction(()=>{const s=(window as any).__DECODIFY__.scene.getScene('KhadokLobby');return s.player.x>1050&&!s.settleParcel;});
 expect(await page.evaluate(()=>{const s=(window as any).__DECODIFY__.scene.getScene('KhadokLobby');return Math.abs(s.carriedArt.x-s.player.x-18*s.player.direction);})).toBeLessThan(2);
 await page.waitForFunction(()=>{const s=(window as any).__DECODIFY__.scene.getScene('KhadokLobby');if(s.player.x<1430)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;});await page.keyboard.up('ArrowRight');
 await page.keyboard.press('e',{delay:20});await page.keyboard.press('p',{delay:30});
 await expect(page.getByRole('heading',{name:'Paused',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('khadok.lobby-checkpoint.v1')!).sorted)).toEqual([0]);
 await page.getByRole('button',{name:'Resume',exact:true}).click();await page.keyboard.press('e');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('khadok.lobby-checkpoint.v1')!).sorted)).toEqual([0]);
 await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Enter the lobby'}).click();
 expect(await page.evaluate(()=>{const s=(window as any).__DECODIFY__.scene.getScene('KhadokLobby');return {sorted:[...s.sorted],carried:s.carried??null,art:s.packageArt[0].visible};})).toEqual({sorted:[0],carried:null,art:true});
});

test('reload during parcel placement retains inventory and permits one successful retry',async({page})=>{
 await page.addInitScript(()=>{if(!sessionStorage.getItem('placement-seed')){localStorage.setItem('khadok.progress.v1',JSON.stringify({version:1,chapterOneCleared:true,bestFish:2,story:{helpedLocalCat:false}}));localStorage.setItem('khadok.lobby-checkpoint.v1',JSON.stringify({version:1,paperwork:true,opened:true,sorted:[],carried:0,position:{x:1430,y:432}}));sessionStorage.setItem('placement-seed','1');}});
 await page.goto('/?renderer=canvas&lang=en');await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Enter the lobby'}).click();
 await page.keyboard.press('e',{delay:10});await page.reload();
 await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Enter the lobby'}).click();
 expect(await page.evaluate(()=>{const s=(window as any).__DECODIFY__.scene.getScene('KhadokLobby');return {carried:s.carried,sorted:[...s.sorted],visible:s.carriedArt?.visible};})).toEqual({carried:0,sorted:[],visible:true});
 await page.keyboard.press('e',{delay:40});await page.waitForFunction(()=>JSON.parse(localStorage.getItem('khadok.lobby-checkpoint.v1')!).sorted.length===1);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('khadok.lobby-checkpoint.v1')!).sorted)).toEqual([0]);
});
