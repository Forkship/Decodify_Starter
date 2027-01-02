import { test, expect, devices, type Page } from '@playwright/test';
import fs from 'node:fs/promises';

async function approachGate(page: Page, language = 'en'): Promise<void> {
  await page.addInitScript(() => {
    if (!localStorage.getItem('khadok.street-checkpoint.v1'))
      localStorage.setItem('khadok.street-checkpoint.v1', JSON.stringify({
        tile: { x: 83, y: 13 }, fish: [0, 1], helpedLocalCat: true, solvedRhythm: true,
      }));
  });
  await page.goto('/?renderer=canvas&lang=' + language);
  await page.locator('.khadok-menu nav button').nth(1).click();
  await page.waitForFunction(() => Boolean((window.__DECODIFY__?.scene.getScene('Khadok') as any)?.player?.body?.blocked.down));
  await walkTo(page, 3220);
}

async function walkTo(page: Page, target: number): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(x => {
    const scene = window.__DECODIFY__!.scene.getScene('Khadok') as any;
    if (scene.player.x < x) return false;
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' }));
    return true;
  }, target);
  await page.keyboard.up('ArrowRight');
}

test('Scent Gate explains E, visibly opens once, permits passage and stays open after reload', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await approachGate(page);
  await expect(page.getByRole('button', { name: /Call to open the gate/ })).toBeVisible();
  await page.keyboard.press('e');
  await expect(page.getByText('The brass plate answered. The Scent Gate is open.', { exact: false })).toBeVisible();
  await page.waitForFunction(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Khadok') as any;
    return scene.run.gateOpened && !scene.gate && !scene.gateLeaf && scene.gatePassage.visible;
  });
  await page.keyboard.press('e');
  await expect(page.getByRole('dialog')).toBeHidden();
  await walkTo(page, 3555);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('khadok.street-checkpoint.v1')!).tile.x === 111);
  await page.reload(); await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForFunction(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Khadok') as any;
    return scene.player?.x > 3500 && scene.run.gateOpened && !scene.gateLeaf && scene.gatePassage.visible;
  });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('khadok.street-checkpoint.v1')!));
  expect(saved.solvedRhythm).toBe(true); expect(saved.fish).toEqual([0, 1]);
  expect(errors).toEqual([]);
});

test('Bangla mobile gate uses the visible touch action and shows the open passage', async ({ browser }) => {
  const context = await browser.newContext({ ...devices['Pixel 7'] });
  const page = await context.newPage(), errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await approachGate(page, 'bn');
  const action = page.getByRole('button', { name: /ডাক দিয়ে ফটক খোলো/ });
  await expect(action).toBeVisible();
  await fs.mkdir('docs/khadok/scent-gate-qa', { recursive: true });
  await page.screenshot({ path: 'docs/khadok/scent-gate-qa/mobile-ready.png' });
  await action.tap();
  await page.waitForFunction(() => (window.__DECODIFY__!.scene.getScene('Khadok') as any).run.gateOpened);
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'docs/khadok/scent-gate-qa/mobile-open.png' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  expect(errors).toEqual([]); await context.close();
});

test('the courtyard continues with a contextual E action after jumping to the upper bell', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('khadok.street-checkpoint.v1', JSON.stringify({
    tile: { x: 111, y: 13 }, fish: [0, 1], helpedLocalCat: true,
    solvedRhythm: true, gateOpened: true, bells: 0,
  })));
  await approachGate(page);
  await walkTo(page, 3640);
  await page.keyboard.down('Space');
  await walkTo(page, 3785);
  await page.keyboard.up('Space');
  await walkTo(page, 4035);
  await expect(page.getByRole('button', { name: /Call to ring the bell/ })).toBeHidden();
  await page.keyboard.down('Space');
  await expect(page.getByRole('button', { name: /Call to ring the bell/ })).toBeVisible();
  await page.keyboard.press('e');
  await page.keyboard.up('Space');
  await expect(page.getByText('A bell answers · 1 / 2', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('khadok.street-checkpoint.v1')!).bells)).toBe(1);
});
