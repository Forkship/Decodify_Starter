/** Elevated, tilted-down chase projection. Lane coordinates and collision time
 * stay in the model; this converts them into one consistent ground plane. */
export const CHASE_GROUND_SPEED = (44 * 0.91) / 7000;
export function chasePoint(
  width: number,
  height: number,
  lane: number,
  approach: number,
  cameraX = 0,
) {
  const z = Math.max(0, Math.min(1.04, approach));
  const distance = Math.max(4.2, 6 + (1 - z) * 44);
  const perspective = (1 / distance - 1 / 50) / (1 / 9.96 - 1 / 50);
  const portrait = height > width;
  // The native 1672×941 plates are cover-cropped at each viewport aspect.
  // Project into that same vanishing region instead of creating a second road.
  const coveredHeight = Math.max(height, (width * 941) / 1672);
  const horizon = Math.max(height * 0.08, height / 2 - coveredHeight * 0.355);
  const feet = height * (portrait ? 0.72 : 0.78);
  return {
    x: width / 2 + (lane - cameraX) * width * (portrait ? 0.275 : 0.225) * perspective,
    y: horizon + (feet - horizon) * perspective,
    scale: Math.max(0.055, perspective * 0.852),
    distance,
  };
}

/** Both cats share one collision lane. Their complete silhouettes fit between
 * its dividers even in either outer lane; lane steering moves the pair. */
export function chasePair(width: number, height: number, lane: number) {
  const centre = chasePoint(width, height, lane, 0.91);
  const laneWidth = chasePoint(width, height, lane + 1, 0.91).x - centre.x;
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
  { at: 0, end: 1200, id: 'paw', place: 'market', title: '' },
  { at: 1200, end: 3000, id: 'saiful', place: 'market', title: '' },
  { at: 3000, end: 4200, id: 'echo', place: 'market', title: '' },
  { at: 4200, end: 5700, id: 'lobby', place: 'lobby', title: '' },
  { at: 5700, end: 6900, id: 'parcel', place: 'lobby', title: '' },
  { at: 6900, end: 8900, id: 'pounce', place: 'stairs', title: '' },
  { at: 8900, end: 10300, id: 'shaon', place: 'stairs', title: '' },
  { at: 10300, end: 11600, id: 'dodge', place: 'stairs', title: '' },
  { at: 11600, end: 13300, id: 'lift', place: 'lift', title: '' },
  { at: 13300, end: 14900, id: 'fridge', place: 'kitchen', title: '' },
  { at: 14900, end: 16200, id: 'mother', place: 'kitchen', title: '' },
  { at: 16200, end: 18200, id: 'rescue', place: 'kitchen', title: '' },
  { at: 18200, end: 20400, id: 'together', place: 'roof', title: '' },
  { at: 20400, end: 22000, id: 'pursuit', place: 'roof', title: '' },
  { at: 22000, end: 24000, id: 'title', place: 'roof', title: 'partOneComplete' },
] as const;
export function cinemaShot(clock: number) {
  return cinemaShots.find((s) => clock >= s.at && clock < s.end) ?? cinemaShots.at(-1)!;
}
