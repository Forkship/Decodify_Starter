import fs from 'node:fs/promises';
// Migrate only assertions for the intentionally replaced rhythm interaction.
for (const name of ['khadok.spec.ts','khadok-identity.spec.ts','chapter-one-refinement.spec.ts']) {
  const path = `tests/e2e/${name}`;
  let text = await fs.readFile(path, 'utf8');
  for (const [before, after] of [
    ['Try Saiful’s rhythm', 'Try Saiful’s sound trail'],
    ['Saiful’s street rhythm', 'Saiful’s Sound Trail'],
    ['Find Saiful and learn the shutter rhythm.', 'Find Saiful and learn the shutter’s sound trail.'],
    ['Match my drum. I’ll show you first.', 'See the sounds on the shutter?'],
    ['/Round 2 \\/ 3/', '/Latch 2 \\/ 3/'],
    ['/Round 3 \\/ 3/', '/Latch 3 \\/ 3/'],
    ['সাইফুলের তালে খেলো', 'সাইফুলের শব্দের পথে খেলো'],
    ['সাইফুলের তালের খেলা', 'সাইফুলের শব্দের পথ'],
    ["await page.getByRole('button',{name:'তালটা দেখাও'}).click();", "await page.locator('.khadok-trail-next').click();"],
    ['Bangla timed rhythm survives pause and saves mastery without untimed assistance', 'Bangla sound trail survives pause and saves mastery without hints'],
  ]) text = text.replaceAll(before, after);
  if (name === 'chapter-one-refinement.spec.ts') {
    const start = text.indexOf("test('demonstration ignores input,");
    const end = text.indexOf("test('mobile credits", start);
    if (start >= 0 && end > start) text = text.slice(0, start) + `test('sound trail exits safely, wrong choices preserve progress, and pause/settings retain the step', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('khadok.street-checkpoint.v1')) localStorage.setItem('khadok.street-checkpoint.v1', JSON.stringify({tile:{x:78,y:13},fish:[],helpedLocalCat:false,solvedRhythm:false}));
  });
  await page.goto('/?renderer=canvas&lang=en');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.waitForFunction(() => Boolean((window.__DECODIFY__?.scene.getScene('Khadok') as any)?.player?.body.blocked.down));
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => {const s=window.__DECODIFY__!.scene.getScene('Khadok') as any;if(s.player.x<2650)return false;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));return true;});
  await page.keyboard.up('ArrowRight');await page.keyboard.press('e');
  await page.getByRole('button',{name:'Next line'}).click();
  await page.getByRole('button',{name:'Try Saiful’s sound trail'}).click();
  await page.getByRole('button',{name:'Start guided practice'}).click();
  await page.locator('button[data-sound="bell"]').click();
  await expect(page.locator('.khadok-trail-feedback')).toContainText('Your correct steps are safe');
  const state=()=>page.evaluate(()=>{const s=window.__DECODIFY__!.scene.getScene('Khadok') as any;return [s.trail.phase,s.trail.practice,s.rhythm.hits,s.rhythm.misses];});
  await page.keyboard.press('p');
  const frozen=await state();
  await page.getByRole('button',{name:'Settings',exact:true}).click();
  await page.waitForTimeout(350);expect(await state()).toEqual(frozen);
  await page.getByRole('button',{name:'Back to pause'}).click();
  await page.getByRole('button',{name:'Resume',exact:true}).click();
  await rhythmTap(page); // unscored practice
  await rhythmTap(page); // first scored step
  await page.locator('button[data-sound="bowl"]').click(); // next is bell
  expect(await state()).toEqual(['input',false,1,1]);
  await page.keyboard.press('Escape');
  await expect(page.locator('.khadok-panel')).toBeHidden();
  const before=await page.evaluate(()=>(window.__DECODIFY__!.scene.getScene('Khadok') as any).player.x);
  await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(x=>(window.__DECODIFY__!.scene.getScene('Khadok') as any).player.x<x-20,before);
  await page.keyboard.up('ArrowLeft');
  await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.waitForFunction(()=>Boolean((window.__DECODIFY__?.scene.getScene('Khadok') as any)?.player));
  expect(await page.evaluate(()=>{const s=window.__DECODIFY__!.scene.getScene('Khadok') as any;return [s.rhythm.hits,s.rhythm.misses];})).toEqual([1,1]);
});
` + text.slice(end);
  }
  await fs.writeFile(path, text);
}
