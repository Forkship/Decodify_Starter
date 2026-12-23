import { expect, test, type Page } from '@playwright/test';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

test.describe('mobile touch support', () => {
  test.use({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });

  test('shows rotate gate in portrait and gameplay controls in landscape', async ({ page }) => {
    const errors = collectErrors(page);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForFunction(() => (window as { __DECODIFY__?: { isBooted?: boolean } }).__DECODIFY__?.isBooted);

    const gate = page.locator('#rotate-gate');
    await expect(gate).toBeVisible();
    await expect.poll(() =>
      page.evaluate(() => ({
        paused: (window as { __DECODIFY__?: { isPaused?: boolean } }).__DECODIFY__?.isPaused,
        blocked: document.documentElement.classList.contains('rotate-blocked'),
      })),
    ).toEqual({ paused: true, blocked: true });

    await page.setViewportSize({ width: 844, height: 390 });
    await expect(gate).toBeHidden();
    await expect.poll(() =>
      page.evaluate(() => ({
        paused: (window as { __DECODIFY__?: { isPaused?: boolean } }).__DECODIFY__?.isPaused,
        title: (window as { __DECODIFY__?: any }).__DECODIFY__?.scene.isActive('Title'),
        blocked: document.documentElement.classList.contains('rotate-blocked'),
      })),
    ).toEqual({ paused: false, title: true, blocked: false });

    await page.keyboard.press('Enter');
    await page.waitForFunction(() => (window as { __DECODIFY__?: any }).__DECODIFY__.scene.isActive('Hint'), null, {
      timeout: 15000,
    });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => (window as { __DECODIFY__?: any }).__DECODIFY__.scene.isActive('Game'), null, {
      timeout: 15000,
    });
    await page.waitForTimeout(400);

    const touchState = await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const hud = game.scene.getScene('Hud');
      const buttons = hud.touch?.buttons ?? [];
      return {
        hasTouch: Boolean(hud.touch),
        enabled: hud.touch?.isEnabled,
        actions: buttons.map((b: { action: string }) => b.action),
        sizes: buttons.map((b: { size: number }) => Math.round(b.size * hud.zoom)),
      };
    });

    expect(touchState).toEqual({
      hasTouch: true,
      enabled: true,
      actions: ['left', 'right', 'jump'],
      sizes: [55, 55, 59],
    });

    const jumpPos = await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const hud = game.scene.getScene('Hud');
      const jump = hud.touch.buttons.find((b: { action: string }) => b.action === 'jump');
      return { x: jump.container.x * hud.zoom, y: jump.container.y * hud.zoom };
    });
    await page.touchscreen.tap(jumpPos.x, jumpPos.y);
    await page.waitForTimeout(220);
    const afterJump = await page.evaluate(() => {
      const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
      const scene = game.scene.getScene('Game');
      return { y: Math.round(scene.player.y), onFloor: scene.player.body.blocked.down };
    });

    expect(afterJump.onFloor).toBe(false);
    expect(afterJump.y).toBeLessThan(460);

    expect(errors, errors.join('\n')).toEqual([]);
  });
});
