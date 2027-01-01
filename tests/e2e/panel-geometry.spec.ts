import { test, expect, type Page } from '@playwright/test';
import { seedKitchen, openKitchen } from './kitchen-driver';
import { freshKitchen } from '../../src/khadok/kitchenState';

const phase = process.env.PANEL_PHASE ?? 'after';
const shot = (page: Page, name: string) =>
  page.screenshot({ path: `../panel-screenshots/${phase}-${name}.png` });

test('caption bubble is compact in kitchen fight (no giant cream panel)', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await seedKitchen(page, { ...freshKitchen(), phase: 'fight', position: { x: 340, y: 435 } });
  await openKitchen(page, true);
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const s = window.__DECODIFY__!.scene.getScene('KhadokKitchen') as any;
    s.ui.say('Mimo: Right where we left off. Let’s be careful this time.');
  });
  await page.waitForTimeout(400);
  const cap = page.locator('.khadok-caption');
  await expect(cap).toBeVisible();
  const box = await cap.boundingBox();
  console.log('KITCHEN caption box', JSON.stringify(box));
  await shot(page, 'kitchen');
  expect(box!.height).toBeLessThan(160);
  expect(box!.height / 900).toBeLessThan(0.2);

  // Lady Don attack visibility: force warning lane, wave and overhead column.
  for (const [name, setup] of [
    ['attack-warning', `s.state.cycle=0; s.state.attackClock=400; s.encounter.waves=[]; s.encounter.fired=true;`],
    ['attack-wave', `s.state.cycle=0; s.state.attackClock=1100; s.encounter.waves=[{x:620,previousX:640}]; s.encounter.fired=true;`],
    ['attack-overhead', `s.state.cycle=1; s.state.attackClock=1200; s.state.aimX=520; s.encounter.waves=[]; s.encounter.fired=true;`],
  ] as const) {
    await page.evaluate((code) => {
      const s = window.__DECODIFY__!.scene.getScene('KhadokKitchen') as any;
      s.player.body.reset(340, 435);
      const apply = () => { eval(code); s.paint(performance.now()); };
      apply();
      (window as any).__freeze = setInterval(apply, 16);
    }, setup);
    await page.waitForTimeout(250);
    await shot(page, name);
    await page.evaluate(() => clearInterval((window as any).__freeze));
  }

  // Pause + recap cards stay content-sized.
  await page.keyboard.press('p');
  await page.waitForTimeout(400);
  const card = await page.locator('.khadok-panel .khadok-card').boundingBox();
  console.log('PAUSE card box', JSON.stringify(card));
  await shot(page, 'pause');
  expect(card!.height).toBeLessThan(900 * 0.85);
});

test('caption bubble is compact in lift quiz ride', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    if (sessionStorage.getItem('quiz-seed')) return;
    localStorage.setItem('khadok.progress.v1', JSON.stringify({
      version: 1, chapterOneCleared: true, chapterTwoCleared: true, bestFish: 7,
      story: { helpedLocalCat: true },
      stairs: { version: 1, stage: 8, slalom: 7, bells: 2, tokens: 0, finalPounce: false,
        finalEcho: false, cooldown: 0, position: { x: 1450, y: 467 },
        boss: { hp: 0, started: true, learned: true, defeated: true } },
    }));
    sessionStorage.setItem('quiz-seed', '1');
  });
  await page.goto('/?' + (process.env.DECODIFY_E2E_CANVAS === '1' ? 'renderer=canvas&' : '') + 'lang=en');
  await page.getByRole('button', { name: 'New Game', exact: true }).click();
  await page.getByRole('button', { name: 'Play Chapter 4', exact: true }).click();
  await page.getByRole('button', { name: /Ride with Skeleton Tanisha/i }).first().click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const s = window.__DECODIFY__!.scene.getScene('KhadokLift') as any;
    s.ui?.say('Skeleton Tanisha: Come in, fish boss. I’ve got the door!');
  });
  await page.waitForTimeout(400);
  const cap = page.locator('.khadok-caption');
  if (await cap.isVisible().catch(() => false)) {
    const box = await cap.boundingBox();
    console.log('LIFT caption box', JSON.stringify(box));
    expect(box!.height).toBeLessThan(200);
  }
  await shot(page, 'lift');
});

for (const [lang, w, h, label] of [
  ['en', 390, 844, 'ch1-en-portrait'],
  ['bn', 390, 844, 'ch1-bn-portrait'],
  ['en', 915, 412, 'ch1-en-landscape'],
  ['bn', 915, 412, 'ch1-bn-landscape'],
] as const) {
  test(`chapter 1 dialogue card compact ${label}`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/?' + (process.env.DECODIFY_E2E_CANVAS === '1' ? 'renderer=canvas&' : '') + `lang=${lang}`);
    await page.locator('.khadok-menu nav button').first().click();
    await page.waitForTimeout(800);
    const play = page.locator('.khadok-menu nav button, .khadok-card button').first();
    await play.click().catch(() => {});
    await page.waitForTimeout(2500);
    const card = page.locator('.khadok-panel .khadok-card');
    if (await card.isVisible().catch(() => false)) {
      const box = await card.boundingBox();
      console.log(label, 'card box', JSON.stringify(box));
      expect(box!.height).toBeLessThan(h * 0.85);
    }
    const cap = page.locator('.khadok-caption');
    if (await cap.isVisible().catch(() => false)) {
      const box = await cap.boundingBox();
      console.log(label, 'caption box', JSON.stringify(box));
      expect(box!.height).toBeLessThan(h * 0.35);
    }
    await shot(page, label);
  });
}
