/** Segment/slab test avoids both tunnelling and diagonal bounding-box false hits. */
export function segmentHitsBox(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  box: { left: number; right: number; top: number; bottom: number },
  radius = 0,
): boolean {
  let enter = 0,
    exit = 1;
  for (const [start, delta, min, max] of [
    [x0, x1 - x0, box.left - radius, box.right + radius],
    [y0, y1 - y0, box.top - radius, box.bottom + radius],
  ]) {
    if (Math.abs(delta) < 1e-8) {
      if (start < min || start > max) return false;
      continue;
    }
    const a = (min - start) / delta,
      b = (max - start) / delta;
    enter = Math.max(enter, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
    if (enter > exit) return false;
  }
  return true;
}
