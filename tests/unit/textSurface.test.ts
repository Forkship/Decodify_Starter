import { describe, expect, it } from 'vitest';
import {
  captionAllowed,
  objectiveChipLabel,
  objectiveNeedsExpand,
  textSurfaceVisibility,
} from '@/khadok/textSurface';

describe('one-text-surface policy', () => {
  it('dialogue open: panel is the only text surface', () => {
    expect(textSurfaceVisibility({ panelOpen: true, captionActive: true })).toEqual({
      panel: true,
      objectiveChip: false,
      caption: false,
      prompt: false,
    });
    expect(textSurfaceVisibility({ panelOpen: true, captionActive: false })).toEqual({
      panel: true,
      objectiveChip: false,
      caption: false,
      prompt: false,
    });
  });

  it('gameplay: chip plus at most one caption, prompt allowed', () => {
    expect(textSurfaceVisibility({ panelOpen: false, captionActive: true })).toEqual({
      panel: false,
      objectiveChip: true,
      caption: true,
      prompt: true,
    });
    expect(textSurfaceVisibility({ panelOpen: false, captionActive: false }).caption).toBe(false);
  });

  it('captions requested during dialogue are dropped, not queued', () => {
    expect(captionAllowed(true)).toBe(false);
    expect(captionAllowed(false)).toBe(true);
  });
});

describe('objective chip label', () => {
  it('keeps short objectives whole (Bangla and English)', () => {
    expect(objectiveChipLabel('Reach the next warm spot')).toBe('Reach the next warm spot');
    expect(objectiveChipLabel('সাইফুলের সঙ্গে কথা বলো')).toBe('সাইফুলের সঙ্গে কথা বলো');
    expect(objectiveNeedsExpand('সাইফুলের সঙ্গে কথা বলো')).toBe(false);
  });

  it('truncates long objectives to six words with ellipsis', () => {
    const full = 'Follow the shutter sounds and talk to Saiful near the market gate';
    expect(objectiveChipLabel(full)).toBe('Follow the shutter sounds and talk…');
    expect(objectiveNeedsExpand(full)).toBe(true);
  });

  it('handles empty/whitespace objectives', () => {
    expect(objectiveChipLabel('  ')).toBe('');
    expect(objectiveNeedsExpand('')).toBe(false);
  });
});
