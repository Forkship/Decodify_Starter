/** Elevated, tilted-down chase projection. Lane coordinates and collision time
 * stay in the model; this converts them into one consistent ground plane. */
export const CHASE_GROUND_SPEED = (44 * 0.91) / 7000;
export function chasePoint(
  width: number,
  height: number,
  lane: number,
  approach: number,
  cameraX = 0,
  renderScale = 1,
) {
  const z = Math.max(0, Math.min(1.04, approach));
  const distance = Math.max(4.2, 6 + (1 - z) * 44);
  const perspective = (1 / distance - 1 / 50) / (1 / 9.96 - 1 / 50);
  const portrait = height > width;
  // The native 1672×941 plates are cover-cropped at each viewport aspect.
  // Project into that same vanishing region instead of creating a second road.
  const coveredHeight = Math.max(height, (width * 941) / 1672);
  const horizon = Math.max(height * 0.08, height / 2 - coveredHeight * 0.355);
  const feet = Math.min(
    height * (portrait ? 0.72 : 0.78),
    height - (portrait || width <= 510 * renderScale ? 124 : 71) * renderScale,
  );
  return {
    x: width / 2 + (lane - cameraX) * width * (portrait ? 0.275 : 0.225) * perspective,
    y: horizon + (feet - horizon) * perspective,
    scale: Math.max(0.055, perspective * 0.852),
    distance,
  };
}

/** Both cats share one collision lane. Their complete silhouettes fit between
 * its dividers even in either outer lane; lane steering moves the pair. */
export function chasePair(width: number, height: number, lane: number, renderScale = 1) {
  const centre = chasePoint(width, height, lane, 0.91, 0, renderScale);
  const laneWidth = chasePoint(width, height, lane + 1, 0.91, 0, renderScale).x - centre.x;
  const catWidth = laneWidth * 0.41,
    gap = laneWidth * 0.46;
  return {
    laneWidth,
    catWidth,
    mimo: { x: centre.x + gap / 2, y: centre.y },
    tuki: { x: centre.x - gap / 2, y: centre.y - height * 0.018 },
  };
}

export const cinemaShots = [
  { at: 0, end: 1800, id: 'paw', place: 'market', title: '' },
  { at: 1800, end: 3800, id: 'saiful', place: 'market', title: '' },
  { at: 3800, end: 6000, id: 'lobby', place: 'lobby', title: '' },
  { at: 6000, end: 8000, id: 'pounce', place: 'stairs', title: '' },
  { at: 8000, end: 10200, id: 'shaon', place: 'stairs', title: '' },
  { at: 10200, end: 12500, id: 'lift', place: 'lift', title: '' },
  { at: 12500, end: 14900, id: 'fridge', place: 'kitchen', title: '' },
  { at: 14900, end: 16700, id: 'mother', place: 'kitchen', title: '' },
  { at: 16700, end: 19200, id: 'rescue', place: 'kitchen', title: '' },
  { at: 19200, end: 21000, id: 'together', place: 'roof', title: '' },
  { at: 21000, end: 22500, id: 'pursuit', place: 'roof', title: '' },
  { at: 22500, end: 24000, id: 'title', place: 'roof', title: 'partOneComplete' },
] as const;
export function cinemaShot(clock: number) {
  return cinemaShots.find((s) => clock >= s.at && clock < s.end) ?? cinemaShots.at(-1)!;
}
