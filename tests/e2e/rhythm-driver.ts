import { expect, type Page } from '@playwright/test';
/** Follow the visible sound trail through real DOM input; never mutate puzzle state. */
export async function rhythmTap(page: Page, untimed = false): Promise<void> {
  const next = page.locator('.khadok-trail-next');
  if (await next.isVisible()) await next.click();
  const step = page.locator('.khadok-trail-sequence [aria-current="step"]');
  await expect(step).toBeVisible();
  if (untimed) await page.locator('.khadok-sound-trail > button').last().click();
  const sound = await step.getAttribute('data-sound');
  await page.locator(`button[data-sound="${sound}"]`).click();
}
export async function startRhythm(page: Page, untimed = false): Promise<void> {
  await page.locator('.khadok-trail-next').click();
  await rhythmTap(page, untimed); // one interactive practice beat, outside scored rounds
}
