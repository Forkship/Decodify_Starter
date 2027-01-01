/**
 * One-text-surface policy (dialogue simplification Step 1).
 *
 * During modal dialogue the panel is the ONLY text surface: objective chip,
 * caption and interaction prompt are hidden. Outside dialogue the objective
 * chip may show plus at most one caption. Never panel+chip, never
 * caption+panel.
 */
export interface TextSurfaceState {
  panelOpen: boolean;
  captionActive: boolean;
}

export interface TextSurfaceVisibility {
  panel: boolean;
  objectiveChip: boolean;
  caption: boolean;
  prompt: boolean;
}

export function textSurfaceVisibility(state: TextSurfaceState): TextSurfaceVisibility {
  if (state.panelOpen) {
    return { panel: true, objectiveChip: false, caption: false, prompt: false };
  }
  return {
    panel: false,
    objectiveChip: true,
    caption: state.captionActive,
    prompt: true,
  };
}

/** A caption requested while dialogue is open is dropped, never queued stale. */
export function captionAllowed(panelOpen: boolean): boolean {
  return !panelOpen;
}

/** Short chip label: icon is added by the view; at most `maxWords` words. */
export function objectiveChipLabel(fullText: string, maxWords = 6): string {
  const words = fullText.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return fullText.trim();
  return words.slice(0, maxWords).join(' ') + '…';
}

export function objectiveNeedsExpand(fullText: string, maxWords = 6): boolean {
  return fullText.trim().split(/\s+/).filter(Boolean).length > maxWords;
}
