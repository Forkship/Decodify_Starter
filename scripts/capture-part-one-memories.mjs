import{chromium}from'@playwright/test';import fs from'node:fs/promises';
const base={version:1,chapterOneCleared:true,chapterTwoCleared:true,shaonDefeated:true,slidePunch:true,chapterFourCleared:true,chapterFiveCleared:true,vanish:true,bestFish:11,story:{helpedLocalCat:true}};
const kitchen=phase=>({version:1,phase,clock:phase==='rescue'?2600:0,lives:3,hp:6,hits:6,fightMs:12000,cycle:4,attackClock:0,aimX:470,position:{x:470,y:435},pounceCooldown:0,slideCooldown:0,vanishCooldown:0,vanishMs:0});
const cases=[
 {name:'01',chapter:1,scene:'Khadok',save:base,x:2610,y:435},
 {name:'02',chapter:2,scene:'KhadokLobby',save:base,x:360,y:435},
 {name:'03',chapter:3,scene:'KhadokStairs',save:{...base,stairs:{version:1,stage:8,slalom:7,bells:2,tokens:0,finalPounce:false,finalEcho:false,cooldown:0,position:{x:1450,y:467},boss:{hp:6,started:true,learned:false,defeated:false}}}},
 {name:'04',chapter:4,scene:'KhadokLift',save:{...base,lift:{version:1,stage:2,symbols:3,waves:0,lives:3,keepsake:false,position:{x:780,y:435},pounceCooldown:0,slideCooldown:0,quiz:{version:1,order:[12,13,14],choices:[[0,1,2],[1,0,2],[2,1,0]],answered:0,phase:'question',elapsed:0,events:['sway','signal','tea'],eventDone:[]}}}},
 {name:'05',chapter:5,scene:'KhadokKitchen',save:{...base,kitchen:kitchen('rescue')}},
 {name:'06',chapter:5,scene:'KhadokKitchen',save:{...base,kitchen:kitchen('roof')}},
];
const browser=await chromium.launch();try{for(const item of cases){const c=await browser.newContext({viewport:{width:1440,height:810}}),p=await c.newPage();const en=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));await p.addInitScript(save=>localStorage.setItem('khadok.progress.v1',JSON.stringify(save)),item.save);await p.goto('http://localhost:5210/?renderer=canvas&lang=bn');await p.getByRole('button',{name:en.chapters,exact:true}).click();const label=item.chapter===1?en.playChapter:item.chapter===2?en.playChapterTwo:en[['','','','playChapterThree','playChapterFour','playChapterFive'][item.chapter]];await p.getByRole('button',{name:label,exact:true}).click();
 if(item.chapter===1)await p.getByRole('button',{name:en.skip,exact:true}).click();
 const optional=item.chapter===2?'Enter the lobby':item.chapter===3?'Enter the stair hall':null;
 await p.waitForTimeout(500);if(optional){const buttons=await p.locator('.khadok-panel button').all();if(buttons.length)await buttons[0].click();}
 await p.waitForFunction(key=>window.__DECODIFY__?.scene.getScene(key)?.player,item.scene);
 if(item.x!==undefined)await p.evaluate(({scene,x,y})=>{const s=window.__DECODIFY__.scene.getScene(scene);s.player.body.reset(x,y);s.cameras.main.centerOn(x+60,y-180);},item);
 await p.waitForTimeout(350);const frame=await p.evaluate(()=>window.__DECODIFY__.canvas.toDataURL('image/webp',.95).split(',')[1]);await fs.writeFile(`src/khadok/art/part-one-memory-${item.name}.webp`,Buffer.from(frame,'base64'));console.log('Captured actual game canvas',item.name,item.scene);await c.close();}
}finally{await browser.close();}
