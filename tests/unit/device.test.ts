import { describe, expect, it } from 'vitest';
import { isCompactViewport, prefersMobileLayout } from '@/systems/device';

describe('device helpers', () => {
  it('treats short landscape viewports as compact phone layouts', () => {
    expect(isCompactViewport(844, 390)).toBe(true);
    expect(isCompactViewport(640, 360)).toBe(true);
    expect(isCompactViewport(568, 320)).toBe(true);
  });

  it('keeps desktop/tablet layouts non-compact', () => {
    expect(isCompactViewport(1280, 720)).toBe(false);
    expect(isCompactViewport(1024, 768)).toBe(false);
    expect(isCompactViewport(960, 540)).toBe(false);
  });

  it('treats compact viewport dimensions as mobile-layout candidates', () => {
    expect(isCompactViewport(667, 375)).toBe(true);
    expect(isCompactViewport(740, 360)).toBe(true);
    expect(isCompactViewport(960, 540)).toBe(false);
  });
});
