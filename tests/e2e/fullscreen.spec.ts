import { expect, test } from '@playwright/test';

test('fullscreen button is hidden on desktop PC mode', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => {
    const game = (window as { __DECODIFY__?: { isBooted?: boolean } }).__DECODIFY__;
    return Boolean(game?.isBooted);
  });

  await expect(page.locator('#fullscreen-toggle')).toBeHidden();
});

test('Space does not re-activate the fullscreen button after clicking it (touch-first)', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto('/');
  await page.waitForFunction(() => {
    const game = (window as { __DECODIFY__?: { isBooted?: boolean } }).__DECODIFY__;
    return Boolean(game?.isBooted);
  });

  await page.evaluate(() => {
    const button = document.getElementById('fullscreen-toggle') as HTMLButtonElement;
    const state = window as typeof window & { __fullscreenClicks?: number };
    state.__fullscreenClicks = 0;
    button.addEventListener('click', () => {
      state.__fullscreenClicks = (state.__fullscreenClicks ?? 0) + 1;
    });

    // Keep the test in-page: fullscreen needs a real user gesture and is not
    // guaranteed in headless browsers.
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      configurable: true,
      value: () => Promise.reject(new Error('fullscreen stubbed in test')),
    });
  });

  const button = page.locator('#fullscreen-toggle');
  await expect(button).toBeVisible();
  await button.click();

  await expect.poll(() =>
    page.evaluate(() => ({
      clicks: (window as typeof window & { __fullscreenClicks?: number }).__fullscreenClicks,
      focusedId: document.activeElement?.id || null,
    })),
  ).toEqual({ clicks: 1, focusedId: null });

  // Space is the jump key; it must not re-click the button on keyup.
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');

  await expect.poll(() =>
    page.evaluate(() => ({
      clicks: (window as typeof window & { __fullscreenClicks?: number }).__fullscreenClicks,
      focusedId: document.activeElement?.id || null,
    })),
  ).toEqual({ clicks: 1, focusedId: null });

  await context.close();
});
