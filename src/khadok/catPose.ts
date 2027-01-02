/** Drawn pose selection is independent of the fixed-step collision body. */
export function catPose(
  grounded: boolean,
  velocityX: number,
  velocityY: number,
  distance: number,
  time: number,
  pouncing: boolean,
): number {
  if (pouncing) return 8;
  if (!grounded) return velocityY > 50 ? 7 : 6;
  if (Math.abs(velocityX) > 12) return 2 + (Math.floor(Math.abs(distance) / 13) % 4);
  return time % 5200 > 5000 ? 1 : 0;
}
