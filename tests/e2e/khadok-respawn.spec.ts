import { test, expect, devices, type Page, type BrowserContext } from '@playwright/test';
import fs from 'node:fs/promises';

async function enterYard(page: Page): Promise<void> {
  await page.addInitScript(() => {
    if (!localStorage.getItem('khadok.street-checkpoint.v1'))
      localStorage.setItem('khadok.street-checkpoint.v1', JSON.stringify({
        tile: { x: 139, y: 13 }, fish: [0, 1], helpedLocalCat: true,
        solvedRhythm: true, gateOpened: true, bells: 1,
      }));
  });
  await page.goto('/?renderer=' + (process.env.KHADOK_RESPAWN_RENDERER ?? 'canvas') + '&lang=en');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForFunction(() => Boolean((window.__DECODIFY__!.scene.getScene('Khadok') as any)?.player?.body.blocked.down));
}

async function verifyRepeatedFalls(page: Page, context: BrowserContext, touch: boolean): Promise<void> {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  const recoveries: unknown[] = [];
  await page.addInitScript(()=>{
    const play=HTMLMediaElement.prototype.play;(window as any).__fallCalls=[];
    HTMLMediaElement.prototype.play=function(){if(this.src.includes('mimo-fall'))(window as any).__fallCalls.push(this.volume);return play.call(this)};
  });
  await enterYard(page);
  const cdp = touch ? await context.newCDPSession(page) : undefined;
  const down = async (direction='right') => {
    if (!cdp) return page.keyboard.down(direction==='right'?'ArrowRight':'ArrowLeft');
    const box = (await page.locator('.khadok-touch button').nth(direction==='right'?1:0).boundingBox())!;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [
      { x: box.x + box.width / 2, y: box.y + box.height / 2 },
    ] });
  };
  const up = async (direction='right') => {
    if (!cdp) return page.keyboard.up(direction==='right'?'ArrowRight':'ArrowLeft');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  for (let fall = 1; fall <= 5; fall++) {
    const epoch = await page.evaluate(() => (window.__DECODIFY__!.scene.getScene('Khadok') as any).portalEpoch);
    await down(); // Walk into the real drain, without teleporting or killing the player.
    await page.waitForFunction(before => {
      const s=window.__DECODIFY__!.scene.getScene('Khadok') as any;
      return s.portalEpoch > before || s.mode === 'gameover';
    }, epoch);
    await page.waitForTimeout(1200); // Keep the physical key/finger held across the restart.
    await up();
    if(fall===3){
      await expect(page.getByRole('heading',{name:'Out of hearts',exact:true})).toBeVisible();
      await expect(page.locator('.khadok-lives svg[data-filled="true"]')).toHaveCount(0);
      // The third death has an explicit recovery, and reload must retain it.
      const fallCalls=await page.evaluate(()=>(window as any).__fallCalls as number[]);
  expect(fallCalls.length).toBeGreaterThan(0);expect(fallCalls.length).toBeLessThanOrEqual(5);
  expect(fallCalls.every(v=>v>0&&v<=1)).toBe(true);
  await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();
      await expect(page.getByRole('heading',{name:'Out of hearts',exact:true})).toBeVisible();
      await page.getByRole('button',{name:'Retry checkpoint',exact:true}).click();
      await page.waitForFunction(()=>(window.__DECODIFY__?.scene.getScene('Khadok') as any)?.mode==='playing');
    }
    const state = await page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Khadok') as any;
      return {
        epoch: scene.portalEpoch, mode: scene.mode, x: scene.player.x, y: scene.player.y,
        cat: scene.cat.active && scene.cat.visible && scene.cat.alpha === 1,
        dead: scene.player.dead, enabled: scene.player.body.enable,
        cameraContainsPlayer: scene.cameras.main.worldView.contains(scene.player.x, scene.player.y),
        fadeRunning: scene.cameras.main.fadeEffect.isRunning,
        interfaces: document.querySelectorAll('.khadok-interface').length,
        eHandlers: scene.input.keyboard.listenerCount('keydown-E'),
      };
    });
    if(fall!==3)expect(state.epoch, `fall ${fall} must not loop into another fall`).toBe(epoch + 1);
    await expect(page.locator('.khadok-lives svg[data-filled="true"]')).toHaveCount(fall===3?3:fall<3?3-fall:6-fall);
    expect(state.mode).toBe('playing'); expect(state.cat).toBe(true);
    expect(state.dead).toBe(false); expect(state.enabled).toBe(true);
    expect(state.cameraContainsPlayer).toBe(true); expect(state.fadeRunning).toBe(false);
    expect(state.interfaces).toBe(1); expect(state.eHandlers).toBe(1);
    expect(state.x).toBeLessThan(4530); expect(state.y).toBeLessThan(450);
    recoveries.push({ fall, previousEpoch: epoch, ...state });

    // Fresh controls must work after every recovery, including the third and fifth.
    const x = state.x; await down('left');
    await page.waitForFunction(before => (window.__DECODIFY__!.scene.getScene('Khadok') as any).player.x < before - 12, x);
    await up('left');
    if (touch) await page.getByRole('button', { name: 'Jump', exact: true }).tap();
    else await page.keyboard.press('Space');
    await page.waitForFunction(() => (window.__DECODIFY__!.scene.getScene('Khadok') as any).player.body.velocity.y < 0);
    await page.waitForFunction(() => (window.__DECODIFY__!.scene.getScene('Khadok') as any).player.body.blocked.down);
  }
  await fs.mkdir('docs/khadok/respawn-qa', { recursive: true });
  await page.screenshot({ path: `docs/khadok/respawn-qa/${touch ? 'mobile' : 'desktop'}-after-five-falls-${process.env.KHADOK_RESPAWN_RENDERER ?? 'canvas'}.png` });
  await page.reload(); await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForFunction(() => (window.__DECODIFY__?.scene.getScene('Khadok') as any)?.mode === 'playing');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('khadok.street-checkpoint.v1')!))).toMatchObject({
    tile: { x: 139, y: 13 }, fish: [0, 1], solvedRhythm: true, gateOpened: true, bells: 1, lives:1,
  });
  expect(errors).toEqual([]); await cdp?.detach();
  await fs.writeFile(`docs/khadok/respawn-qa/${touch ? 'mobile' : 'desktop'}-${process.env.KHADOK_RESPAWN_RENDERER ?? 'canvas'}.json`,
    JSON.stringify({ recoveries, errors, freshMovementAndJumpAfterEveryFall: true, progressRestoredAfterReload: true }, null, 2));
}

test('five keyboard falls restore a visible controllable checkpoint without held-input death loops', async ({ page, context }) => {
  test.setTimeout(120000); await verifyRepeatedFalls(page, context, false);
});

test('five mobile touch falls keep Mimo visible and restore fresh movement, jump and saved progress', async ({ browser }) => {
  test.setTimeout(120000);
  const context = await browser.newContext({ ...devices['Pixel 7'] }), page = await context.newPage();
  try { await verifyRepeatedFalls(page, context, true); } finally { await context.close(); }
});

test('missing Firefox audio automation cannot abort death recovery or third-heart retry', async ({page,context})=>{
  test.setTimeout(120000);
  await page.addInitScript(()=>Object.defineProperty(AudioParam.prototype,'cancelAndHoldAtTime',{
    configurable:true,value:undefined,
  }));
  await verifyRepeatedFalls(page,context,false);
});
