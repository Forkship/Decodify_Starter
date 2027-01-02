/** Authored fictional course geometry; independent of the private stair layout. */
export const STAIR_SCENE = 'KhadokStairs';
export const stairLandings = Array.from({ length: 6 }, (_, i) => ({
  x: i % 2 ? 1740 : 220,
  y: 2400 - i * 384,
}));
export const stairPlatforms = [
  ...stairLandings.map((p, i) => ({ x: i===5?1248:i % 2 ? 1376 : 64, y: p.y, width: i===5?768:608 })),
  ...Array.from({ length: 5 }, (_, flight) =>
    Array.from({ length: 6 }, (_, i) => ({
      x: flight % 2 ? 1376 - i * 192 : 416 + i * 192,
      y: 2400 - flight * 384 - (i + 1) * 64,
      width: 256,
    })),
  ).flat(),
];
export const stairRings = [
  { x: 600, y: 2360 },
  { x: 1110, y: 584 },
];
export const stairSlalom = [
  { x: 540, y: 1544 },
  { x: 924, y: 1416 },
  { x: 1308, y: 1288 },
];
export const stairBells = [
  { x: 1460, y: 1142 },
  { x: 700, y: 886 },
];
export function stairSurface(x: number, y: number): boolean {
  return (
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    stairPlatforms.some(
      (p) => x >= p.x + 12 && x <= p.x + p.width - 12 && Math.abs(y - (p.y - 16)) <= 3,
    )
  );
}
export function stairAnchor(stage: number): { x: number; y: number } {
  const landing = stage < 2 ? 0 : stage < 5 ? 1 : stage < 6 ? 2 : stage < 7 ? 3 : stage < 8 ? 4 : 5;
  const p = stairLandings[landing];
  return { x: p.x, y: p.y - 16 };
}
