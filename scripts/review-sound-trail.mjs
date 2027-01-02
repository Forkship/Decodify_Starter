import { chromium, devices } from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=new URL(process.argv[2]??'http://localhost:5210');
assert(['localhost','127.0.0.1'].includes(base.hostname));
const dir='docs/khadok/sound-trail-qa';await fs.mkdir(dir,{recursive:true});
const bn=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
const browser=await chromium.launch(),results=[];
try {
 for(const [name,options] of [
   ['desktop',{viewport:{width:1440,height:900}}],
   ['mobile',devices['Pixel 7']],
   ['mobile-landscape',{...devices['Pixel 7'],viewport:{width:915,height:412}}],
 ]) {
  const context=await browser.newContext({...options,reducedMotion:'reduce'}),page=await context.newPage();
  const errors=[],failures=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failures.push(r.url());});
  await page.addInitScript(()=>localStorage.setItem('khadok.street-checkpoint.v1',JSON.stringify({tile:{x:78,y:13},fish:[0,1],helpedLocalCat:true,solvedRhythm:false})));
  await page.goto(new URL('/?renderer=canvas',base).href);
  await page.getByRole('button',{name:bn.resumeGame,exact:true}).click();
  await page.waitForFunction(()=>!!window.__DECODIFY__?.scene.getScene('Khadok')?.player?.body.blocked.down);
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>{const s=window.__DECODIFY__.scene.getScene('Khadok');if(s.player.x<2650)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;});
  await page.keyboard.up('ArrowRight');await page.keyboard.press('e');
  await page.getByRole('button',{name:bn.nextLine}).click();
  await page.getByRole('button',{name:bn.tryRhythm}).click();
  await page.screenshot({path:`${dir}/${name}-guide.png`});
  await page.locator('.khadok-trail-next').click();
  await page.locator('button[data-sound="bell"]').click();
  assert((await page.locator('.khadok-trail-feedback').textContent()).includes('আগের ঠিক'));
  await page.locator('button[data-sound="tin"]').click();
  await page.locator('.khadok-trail-next').click();
  await page.screenshot({path:`${dir}/${name}-objects.png`});
  const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,buttons:[...document.querySelectorAll('.khadok-sound-trail button')].filter(x=>x.checkVisibility()).map(x=>({label:x.textContent,height:x.getBoundingClientRect().height})),language:document.documentElement.lang}));
  assert.equal(layout.overflow,0);assert(layout.buttons.every(x=>x.height>=44));
  for(let i=0;i<12;i++){
    if(await page.locator('.khadok-trail-next').isVisible())await page.locator('.khadok-trail-next').click();
    const sound=await page.locator('[aria-current="step"]').getAttribute('data-sound');
    await page.locator(`button[data-sound="${sound}"]`).click();
  }
  await page.getByRole('button',{name:bn.nextLine}).waitFor();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('khadok.street-checkpoint.v1')));
  assert(saved.solvedRhythm);assert.deepEqual(saved.fish,[0,1]);
  await page.getByRole('button',{name:bn.nextLine}).click();
  await page.getByRole('button',{name:bn.returnStreet}).click();
  await page.screenshot({path:`${dir}/${name}-street-unlocked.png`});
  const x=await page.evaluate(()=>window.__DECODIFY__.scene.getScene('Khadok').player.x);
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(x=>window.__DECODIFY__.scene.getScene('Khadok').player.x>x+20,x);
  await page.keyboard.up('ArrowRight');
  assert.equal(errors.length,0);assert.equal(failures.length,0);
  results.push({name,layout,saved,walkingRestored:true,errors,failures});await context.close();
 }
}finally{await browser.close();}
await fs.writeFile(`${dir}/inspection.json`,JSON.stringify(results,null,2)+'\n');
console.log(JSON.stringify(results.map(x=>({name:x.name,overflow:x.layout.overflow,walkingRestored:x.walkingRestored,errors:x.errors,failures:x.failures}))));
