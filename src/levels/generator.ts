import { generationFor } from '@/config/generation';
import type { LevelDef, PowerUpKind, Season, SpawnSpec } from '@/types';

type Rng = () => number;

function mulberry32(seed: number): Rng {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function int(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}
function pick<T>(rng: Rng, items: T[]): T { return items[Math.floor(rng() * items.length)]; }
function chance(rng: Rng, p: number): boolean { return rng() < p; }

interface BuildCtx {
  rng: Rng; width: number; height: number; season: Season; levelId: string;
  grid: string[][]; objects: SpawnSpec[]; maxGap: number;
}

function setTile(ctx: BuildCtx, x: number, y: number, ch: string): void {
  if (x < 0 || x >= ctx.width || y < 0 || y >= ctx.height) return;
  ctx.grid[y][x] = ch;
}
function getTile(ctx: BuildCtx, x: number, y: number): string {
  if (x < 0 || x >= ctx.width || y < 0 || y >= ctx.height) return '#';
  return ctx.grid[y][x];
}
function fillSolid(ctx: BuildCtx, x0: number, x1: number, y0: number, y1: number): void {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setTile(ctx, x, y, '#');
}
function fillGround(ctx: BuildCtx, x0: number, x1: number): void { fillSolid(ctx, x0, x1, 15, 16); }
function clearColumn(ctx: BuildCtx, x: number): void { for (let y = 0; y < ctx.height; y++) setTile(ctx, x, y, '.'); }
function placePlatform(ctx: BuildCtx, x0: number, x1: number, y: number): void {
  for (let x = x0; x <= x1; x++) if (getTile(ctx, x, y) === '.') setTile(ctx, x, y, '=');
}
function solidAt(ctx: BuildCtx, x: number, y: number): boolean { return getTile(ctx, x, y) === '#'; }
function hasFloor(ctx: BuildCtx, x: number): boolean { return solidAt(ctx, x, 15); }
function occupied(ctx: BuildCtx, x: number, y: number): boolean {
  return ctx.objects.some((o) => Math.round(Number(o.x)) === x && Math.round(Number(o.y)) === y);
}
function placeCoinsLine(ctx: BuildCtx, xs: number[], y: number): void {
  for (const x of xs) {
    if (x <= 2 || x >= ctx.width - 3) continue;
    if (getTile(ctx, x, y) !== '.') continue;
    if (occupied(ctx, x, y)) continue;
    ctx.objects.push({ type: 'coin', x, y });
  }
}
function canPlaceEnemy(ctx: BuildCtx, x: number): boolean {
  if (x < 10 || x > ctx.width - 12) return false;
  if (!hasFloor(ctx, x) || !hasFloor(ctx, x - 1) || !hasFloor(ctx, x + 1) || !hasFloor(ctx, x + 2) || !hasFloor(ctx, x - 2)) return false;
  if (getTile(ctx, x, 14) !== '.') return false;
  if (occupied(ctx, x, 14)) return false;
  for (let dx = -3; dx <= 3; dx++) {
    const t = getTile(ctx, x + dx, 14);
    if (t === '^' || t === 'S') return false;
  }
  return !ctx.objects.some((o) => String(o.type).startsWith('enemy.') && Math.abs(Number(o.x) - x) < 6);
}
function enemyPoolFor(levelId: string): SpawnSpec[] {
  if (levelId === '1-1') return [{ type: 'enemy.chaser', x: 0, y: 0 }, { type: 'enemy.walker', x: 0, y: 0 }];
  if (levelId === '1-2') return [{ type: 'enemy.chaser', x: 0, y: 0 }, { type: 'enemy.jumper', x: 0, y: 0 }];
  if (levelId === '1-3') return [{ type: 'enemy.chaser', x: 0, y: 0 }, { type: 'enemy.jumper', x: 0, y: 0 }, { type: 'enemy.shooter', x: 0, y: 0 }];
  if (levelId === '1-4') return [{ type: 'enemy.chaser', x: 0, y: 0, speedMultiplier: 1.75 }, { type: 'enemy.jumper', x: 0, y: 0 }, { type: 'enemy.shooter', x: 0, y: 0 }];
  if (levelId === '1-5') return [{ type: 'enemy.chaser', x: 0, y: 0 }, { type: 'enemy.jumper', x: 0, y: 0 }, { type: 'enemy.shooter', x: 0, y: 0, mobile: true }];
  return [{ type: 'enemy.chaser', x: 0, y: 0 }, { type: 'enemy.jumper', x: 0, y: 0 }, { type: 'enemy.shooter', x: 0, y: 0, mobile: levelId === '2-2' }];
}
function placeEnemy(ctx: BuildCtx, x: number): void {
  if (!canPlaceEnemy(ctx, x)) return;
  const base = pick(ctx.rng, enemyPoolFor(ctx.levelId));
  ctx.objects.push({ ...base, x, y: 14 });
}
function placeSpikeStrip(ctx: BuildCtx, x0: number, x1: number): void {
  for (let x = x0; x <= x1; x++) if (hasFloor(ctx, x) && getTile(ctx, x, 14) === '.') setTile(ctx, x, 14, '^');
}
function makeGap(ctx: BuildCtx, start: number, gap: number): number {
  for (let x = start; x < start + gap && x < ctx.width - 10; x++) clearColumn(ctx, x);
  const y = 12;
  placePlatform(ctx, start - 1, start + gap, y);
  const mid = start + Math.floor(gap / 2);
  placeCoinsLine(ctx, [start, mid, start + gap - 1].filter((v, i, a) => a.indexOf(v) === i), 11);
  return start + gap;
}

function addFeature(ctx: BuildCtx, x: number): number {
  const roll = ctx.rng();
  const endSafe = ctx.width - 14;
  if (x > endSafe) return x;
  if (roll < 0.22) {
    const gap = int(ctx.rng, 2, ctx.maxGap);
    const nx = makeGap(ctx, x, gap);
    if (chance(ctx.rng, 0.7)) placeEnemy(ctx, nx + 2);
    return nx + int(ctx.rng, 3, 5);
  }
  if (roll < 0.38) {
    // raised platform run
    const len = int(ctx.rng, 3, 6);
    const py = pick(ctx.rng, [11, 12]);
    placePlatform(ctx, x, Math.min(x + len, endSafe), py);
    placeCoinsLine(ctx, Array.from({ length: len + 1 }, (_, i) => x + i), py - 1);
    if (chance(ctx.rng, 0.5)) placeEnemy(ctx, x + Math.max(1, Math.floor(len / 2)));
    return x + len + int(ctx.rng, 2, 4);
  }
  if (roll < 0.52) {
    // spike strip with platform above
    const len = int(ctx.rng, 2, 4);
    placeSpikeStrip(ctx, x, Math.min(x + len - 1, endSafe));
    placePlatform(ctx, x - 1, Math.min(x + len, endSafe), 11);
    placeCoinsLine(ctx, [x, x + 1, x + 2].slice(0, len), 10);
    return x + len + int(ctx.rng, 2, 4);
  }
  if (roll < 0.64) {
    // spring
    if (hasFloor(ctx, x) && getTile(ctx, x, 14) === '.') setTile(ctx, x, 14, 'S');
    placeCoinsLine(ctx, [x, x + 1, x + 2], 10);
    return x + int(ctx.rng, 3, 5);
  }
  if (roll < 0.76) {
    // moving platform over gap
    const gap = int(ctx.rng, 3, Math.max(3, ctx.maxGap));
    for (let i = x; i < x + gap && i < endSafe; i++) clearColumn(ctx, i);
    ctx.objects.push({ type: 'platform.moving', x, y: 13, dx: Math.max(2, gap - 1), dy: 0, speed: 90 });
    placeCoinsLine(ctx, [x + 1, x + 2], 10);
    return x + gap + int(ctx.rng, 3, 5);
  }
  // flat run with enemy/coins
  const len = int(ctx.rng, 4, 7);
  if (chance(ctx.rng, 0.7)) placeEnemy(ctx, x + Math.floor(len / 2));
  if (chance(ctx.rng, 0.8)) placeCoinsLine(ctx, [x, x + 1, x + 2, x + 3].slice(0, Math.max(2, len - 1)), 14);
  return x + len;
}

function placeSeasonPickups(ctx: BuildCtx): void {
  // Bottles only in summer, coffee only in winter. Spring/rainy/autumn get
  // no seasonal drinks — static pickups in level JSON are the authority.
  if (ctx.season === 'summer') {
    for (let i = 0; i < 3; i++) {
      const x = int(ctx.rng, 12 + i * 18, Math.min(ctx.width - 14, 30 + i * 24));
      const y = hasFloor(ctx, x) && getTile(ctx, x, 14) === '.' ? 14 : 11;
      if (!occupied(ctx, x, y)) ctx.objects.push({ type: 'pickup.bottle', x, y });
    }
    for (const x of [Math.floor(ctx.width * 0.33), Math.floor(ctx.width * 0.66)]) {
      if (!occupied(ctx, x, 14) && hasFloor(ctx, x)) ctx.objects.push({ type: 'pickup.bottle', x, y: 14 });
    }
  }
  if (ctx.season === 'winter') {
    for (let i = 0; i < 3; i++) {
      const x = int(ctx.rng, 12 + i * 18, Math.min(ctx.width - 14, 30 + i * 24));
      const y = hasFloor(ctx, x) && getTile(ctx, x, 14) === '.' ? 14 : 11;
      if (!occupied(ctx, x, y)) ctx.objects.push({ type: 'pickup.coffee', x, y });
    }
    for (const x of [Math.floor(ctx.width * 0.35), Math.floor(ctx.width * 0.7)]) {
      if (!occupied(ctx, x, 14) && hasFloor(ctx, x)) ctx.objects.push({ type: 'pickup.coffee', x, y: 14 });
    }
  }
}

function placePowerups(ctx: BuildCtx, count: number): void {
  const pool: PowerUpKind[] = ['pepper', 'shield', 'doublejump', 'magnet', 'health'];
  for (let i = 0; i < count; i++) {
    const x = int(ctx.rng, 20 + i * 30, ctx.width - 20);
    const kind = ctx.season === 'rainy' ? pick(ctx.rng, ['shield', 'pepper', 'health'] as PowerUpKind[])
      : ctx.season === 'autumn' ? pick(ctx.rng, ['pepper', 'shield', 'doublejump'] as PowerUpKind[])
      : ctx.season === 'winter' ? pick(ctx.rng, ['doublejump', 'shield', 'health'] as PowerUpKind[])
      : ctx.season === 'summer' ? pick(ctx.rng, ['pepper', 'shield', 'magnet'] as PowerUpKind[])
      : pick(ctx.rng, pool);
    const y = hasFloor(ctx, x) && getTile(ctx, x, 14) === '.' ? 14 : 11;
    if (!occupied(ctx, x, y)) ctx.objects.push({ type: 'powerup', kind, x, y });
  }
}

export function generateLevel(template: LevelDef, seed: number): LevelDef {
  // Keep handcrafted boss arena stable.
  if (template.id === '2-1' && template.world === 2) return structuredClone(template);

  const season = (template.season ?? 'spring') as Season;
  const cfg = generationFor(template.id, season);
  const rng = mulberry32(seed ^ hashString(template.id));
  const width = cfg.width;
  const height = cfg.height;
  const grid = Array.from({ length: height }, () => Array.from({ length: width }, () => '.'));
  const ctx: BuildCtx = { rng, width, height, season, levelId: template.id, grid, objects: [], maxGap: cfg.maxGap };

  // Base ground
  fillGround(ctx, 0, width - 1);
  // Start and end safe zones
  fillGround(ctx, 0, 12);
  fillGround(ctx, width - 14, width - 1);

  // Carve/features
  let x = 14;
  while (x < width - 16) {
    const nx = addFeature(ctx, x);
    x = Math.max(x + 1, nx);
    // occasional flat recovery
    if (chance(ctx.rng, 0.3)) {
      const len = int(ctx.rng, 3, 6);
      fillGround(ctx, x, Math.min(width - 15, x + len));
      x += len;
    }
  }

  // Ensure end runway
  for (let i = width - 16; i < width; i++) fillGround(ctx, i, i);
  for (let i = width - 16; i < width; i++) { setTile(ctx, i, 14, '.'); }

  // Remove spikes too close to start/end
  for (let i = 0; i < width; i++) {
    if ((i < 10 || i > width - 12) && getTile(ctx, i, 14) === '^') setTile(ctx, i, 14, '.');
  }

  // NPC from template (or default)
  const npc = (template.objects ?? []).find((o) => String(o.type).startsWith('npc.'));
  ctx.objects.push(
    npc
      ? { ...npc, x: 3, y: 14 }
      : { type: 'npc.keeper', x: 3, y: 14, name: 'Guide', lines: ['Keep moving.'] },
  );

  placeSeasonPickups(ctx);
  placePowerups(ctx, cfg.powerups);

  // Enemies
  const [emin, emax] = cfg.enemyCount;
  const targetEnemies = int(ctx.rng, emin, emax);
  let attempts = 0;
  while (ctx.objects.filter((o) => String(o.type).startsWith('enemy.')).length < targetEnemies && attempts < 300) {
    attempts++;
    placeEnemy(ctx, int(ctx.rng, 12, width - 14));
  }

  // Coins scatter on safe floors
  for (let i = 0; i < cfg.coinClusters; i++) {
    const cx = int(ctx.rng, 8, width - 10);
    if (hasFloor(ctx, cx) && getTile(ctx, cx, 14) === '.') {
      placeCoinsLine(ctx, [cx, cx + 1, cx + 2].filter((v) => hasFloor(ctx, v)), 14);
    } else {
      placeCoinsLine(ctx, [cx, cx + 1], 11);
    }
  }

  // Guarantee a landing after any gap: if a column is empty and neighbors also empty, fill below.
  for (let i = 10; i < width - 10; i++) {
    if (!hasFloor(ctx, i) && !hasFloor(ctx, i - 1) && !hasFloor(ctx, i + 1) && !hasFloor(ctx, i + 2) && !hasFloor(ctx, i - 2)) {
      // too-wide void; add bridge
      placePlatform(ctx, i - 1, i + 2, 12);
    }
  }

  // Goal
  const goalX = width - 4;
  for (let i = goalX - 2; i < width; i++) { fillGround(ctx, i, i); setTile(ctx, i, 14, '.'); }
  ctx.objects.push({ type: 'goal', x: goalX, y: 14 });

  // Player start safety
  for (let i = 0; i < 8; i++) { fillGround(ctx, i, i); setTile(ctx, i, 14, '.'); }

  // Final cleanup: remove objects in solid/spike tiles or off-floor enemies
  const cleaned = ctx.objects.filter((o) => {
    const ox = Math.round(Number(o.x));
    const oy = Math.round(Number(o.y));
    if (ox < 1 || ox >= width - 1 || oy < 1 || oy >= height - 1) return false;
    const t = getTile(ctx, ox, oy);
    if (t === '#' || t === '^') return String(o.type).startsWith('enemy.') ? false : false;
    if (String(o.type).startsWith('enemy.') && !hasFloor(ctx, ox)) return false;
    return true;
  });

  return {
    ...template,
    tileSize: template.tileSize,
    season,
    playerStart: { x: 2, y: 13 },
    legend: { '#': 'solid', '=': 'oneway', '^': 'spike', 'S': 'spring' },
    map: ctx.grid.map((row) => row.join('')),
    objects: cleaned,
  };
}

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
