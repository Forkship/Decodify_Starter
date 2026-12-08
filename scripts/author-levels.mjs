/**
 * Level authoring helper.
 *
 *   node scripts/author-levels.mjs
 *
 * Level JSON is the runtime format; this script is how the five sectors were
 * laid out. It builds a rectangular character grid from rectangles and places
 * objects by tile coordinate, then writes `src/levels/world1/*.json`.
 *
 * Keeping the authoring step in the repo means the maps can be regenerated,
 * diffed and audited — and it makes ragged rows impossible.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'levels', 'world1');

class Builder {
  constructor(w, h, floorRows) {
    this.w = w;
    this.h = h;
    this.floorRows = floorRows;
    this.grid = Array.from({ length: h }, () => Array(w).fill('.'));
    this.objects = [];
  }

  set(x, y, char) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.grid[y][x] = char;
  }

  fill(x, y, w, h, char) {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) this.set(col, row, char);
    }
  }

  solid(x, y, w = 1, h = 1) {
    this.fill(x, y, w, h, '#');
  }

  oneway(x, y, w = 1) {
    this.fill(x, y, w, 1, '=');
  }

  spikes(x, y, w = 1) {
    this.fill(x, y, w, 1, '^');
  }

  spring(x, y) {
    this.set(x, y, 'S');
  }

  latent(x, y, w = 1, h = 1) {
    this.fill(x, y, w, h, 'L');
  }

  ground(x0, x1) {
    for (const row of this.floorRows) this.fill(x0, row, x1 - x0 + 1, 1, '#');
  }

  coin(x, y) {
    this.objects.push({ type: 'coin', x, y });
  }

  coins(x, y, count, step = 1) {
    for (let i = 0; i < count; i++) this.coin(x + i * step, y);
  }

  shard(x, y, hidden = false) {
    this.objects.push(hidden ? { type: 'shard', x, y, hidden: true } : { type: 'shard', x, y });
  }

  enemy(type, x, y, extra = {}) {
    this.objects.push({ type, x, y, ...extra });
  }

  npc(type, x, y, name, lines, role) {
    this.objects.push({ type, x, y, name, role, lines });
  }

  decor(kind, x, y, extra = {}) {
    this.objects.push({ type: `decor.${kind}`, x, y, ...extra });
  }

  moving(x, y, dx, dy, speed = 80) {
    this.objects.push({ type: 'platform.moving', x, y, dx, dy, speed });
  }

  goal(x, y, locked = false) {
    this.objects.push(locked ? { type: 'goal', x, y, locked: true } : { type: 'goal', x, y });
  }

  toLevel({ id, world = 1, name, theme, hint, start }) {
    return {
      id,
      world,
      name,
      theme,
      playerStart: start,
      legend: { '#': 'solid', '=': 'oneway', '^': 'spike', S: 'spring', L: 'latent' },
      hint,
      map: this.grid.map((row) => row.join('')),
      objects: this.objects,
    };
  }
}

const write = (file, level) => {
  const shards = level.objects.filter((object) => object.type === 'shard').length;
  const coins = level.objects.filter((object) => object.type === 'coin').length;
  const enemies = level.objects.filter((object) => object.type.startsWith('enemy.')).length;
  writeFileSync(join(OUT, file), `${JSON.stringify(level, null, 2)}\n`);
  console.log(
    `${file.padEnd(8)} ${level.map[0].length}x${level.map.length}  ` +
      `${shards} shards  ${coins} coins  ${enemies} enemies  ${level.objects.length} objects`,
  );
};

/* ======================================================================== */
/* SECTOR 01 — COLD BOOT                                                    */
/* ======================================================================== */

function level11() {
  const b = new Builder(112, 18, [16, 17]);
  b.solid(0, 0, 1, 16);
  b.ground(0, 19);
  b.ground(24, 44);
  b.ground(49, 70);
  b.ground(76, 95);
  b.ground(100, 111);

  b.oneway(10, 13, 4);
  b.oneway(26, 13, 5);
  b.oneway(38, 14, 2);
  b.oneway(58, 11, 5);
  b.oneway(73, 14, 2);
  b.oneway(82, 13, 5);
  b.oneway(89, 13, 3);
  b.spring(56, 15);

  b.coins(10, 12, 4);
  b.coins(20, 13, 4);
  b.coins(26, 12, 5);
  b.coins(40, 14, 4);
  b.coins(50, 15, 4);
  b.coins(73, 13, 2);
  b.coins(82, 12, 5);
  b.coins(96, 13, 4);
  b.coins(101, 15, 4);
  b.coins(58, 10, 5);

  b.shard(12, 11);
  b.shard(60, 10);
  b.shard(97, 12);

  b.enemy('enemy.scrapper', 30, 15);
  b.enemy('enemy.scrapper', 52, 15);
  b.enemy('enemy.scrapper', 66, 15);
  b.enemy('enemy.bug', 86, 15);
  b.enemy('enemy.scrapper', 90, 15);

  b.npc(
    'npc.oracle',
    6,
    15,
    'ORACLE',
    [
      'You are inside the NEXUS now. Try not to notice.',
      'A / D to move. SPACE to jump. Heads are weak points.',
      'Sector 01 is only the boot sequence.',
    ],
    'fragment 01',
  );

  b.decor('sign', 4, 9, { text: 'SECTOR 01', color: 0x3df5d8, w: 120 });
  b.decor('neon', 18, 12, { w: 5, h: 58, color: 0xff2f7d });
  b.decor('cable', 35, 8, { w: 90, h: 26, color: 0x3df5d8 });
  b.decor('beacon', 44, 13, { color: 0xffc24a });
  b.decor('holo', 69, 9, { color: 0x9a6cff });
  b.decor('vent', 88, 15, {});
  b.decor('sign', 103, 11, { text: 'EXIT NODE', color: 0xffc24a, w: 130 });

  b.goal(108, 15);

  return b.toLevel({
    id: '1-1',
    name: 'Cold Boot',
    theme: 'meadow',
    start: { x: 2, y: 14 },
    hint: 'A / D move  ·  SPACE jump  ·  land on a Scrapper to delete it.',
  });
}

/* ======================================================================== */
/* SECTOR 02 — TRACE ROUTE                                                  */
/* ======================================================================== */

function level12() {
  const b = new Builder(124, 18, [16, 17]);
  b.solid(0, 0, 1, 16);
  b.ground(0, 14);
  b.ground(23, 40);
  b.ground(49, 66);
  b.ground(75, 92);
  b.ground(101, 123);

  b.oneway(18, 13, 3);
  b.oneway(36, 10, 5);
  b.spring(34, 15);
  b.moving(42, 13, 5, 0, 90);
  b.oneway(44, 14, 2);
  b.oneway(70, 13, 3);
  b.oneway(95, 13, 2);
  b.oneway(98, 11, 2);

  // wall-jump chimney: two pillars with a shard at the top
  b.solid(54, 8, 2, 6);
  b.solid(58, 8, 2, 6);
  b.coin(56, 12);
  b.coin(57, 10);

  b.spikes(64, 15, 1);

  b.coins(15, 13, 3);
  b.coins(18, 12, 3);
  b.coins(30, 15, 4);
  b.coins(36, 9, 5);
  b.coins(43, 12, 5);
  b.coins(44, 13, 2);
  b.coins(50, 15, 4);
  b.coins(70, 12, 3);
  b.coins(76, 15, 4);
  b.coins(95, 12, 2);
  b.coins(98, 10, 2);
  b.coins(104, 15, 6);
  b.shard(19, 11, true);
  b.shard(38, 9);
  b.shard(56, 7);
  b.shard(72, 10, true);
  b.shard(97, 9);

  b.enemy('enemy.scrapper', 30, 15);
  b.enemy('enemy.bug', 38, 15);
  b.enemy('enemy.scrapper', 52, 15);
  b.enemy('enemy.sentry', 62, 15);
  b.enemy('enemy.wraith', 84, 13);
  b.enemy('enemy.bug', 89, 15);
  b.enemy('enemy.sentry', 108, 15);
  b.enemy('enemy.scrapper', 114, 15);

  b.npc(
    'npc.oracle',
    5,
    15,
    'ORACLE',
    [
      'SHIFT is a dash. It deletes whatever it touches.',
      'The pulse is E. It decodes what the sector hides.',
      'Walls are suggestions. Hold a direction into one and jump.',
    ],
    'fragment 02',
  );
  b.npc(
    'npc.archivist',
    104,
    15,
    'WREN',
    [
      'The Kernel keeps the last sector sealed.',
      'It has eight plates. Dash through them all.',
      'I am not getting paid enough for this.',
    ],
    'scavenger',
  );

  b.decor('sign', 4, 9, { text: 'TRACE//02', color: 0x6ef7c0, w: 130 });
  b.decor('neon', 22, 11, { w: 6, h: 74, color: 0xffc24a });
  b.decor('cable', 46, 7, { w: 110, h: 30, color: 0x6ef7c0 });
  b.decor('holo', 68, 8, { color: 0x6ef7c0 });
  b.decor('beacon', 80, 13, { color: 0xff2f7d });
  b.decor('sign', 112, 10, { text: 'KERNEL AHEAD', color: 0xff2f7d, w: 140 });
  b.decor('vent', 118, 15, {});

  b.goal(118, 15);

  return b.toLevel({
    id: '1-2',
    name: 'Trace Route',
    theme: 'uplink',
    start: { x: 2, y: 14 },
    hint: 'SHIFT dash deletes enemies and phases hazards  ·  E decode reveals what is hidden.',
  });
}

/* ======================================================================== */
/* SECTOR 03 — LATENT SPACE                                                 */
/* ======================================================================== */

function level13() {
  const b = new Builder(124, 18, [16, 17]);
  b.solid(0, 0, 1, 16);
  b.ground(0, 14);
  b.ground(35, 50);
  b.ground(71, 90);
  b.ground(111, 123);

  // First latent crossing
  b.latent(16, 14, 4);
  b.latent(22, 12, 4);
  b.latent(27, 14, 4);
  b.latent(31, 13, 3);
  // Second crossing
  b.latent(52, 13, 4);
  b.latent(58, 11, 4);
  b.latent(63, 13, 4);
  b.latent(67, 11, 3);
  // Third crossing
  b.latent(92, 14, 5);
  b.latent(98, 12, 5);
  b.latent(104, 14, 4);

  b.coins(16, 13, 4);
  b.coins(22, 11, 4);
  b.coins(27, 13, 4);
  b.coins(36, 15, 5);
  b.coins(52, 12, 4);
  b.coins(58, 10, 4);
  b.coins(63, 12, 4);
  b.coins(72, 15, 5);
  b.coins(92, 13, 5);
  b.coins(98, 11, 5);
  b.coins(104, 13, 4);
  b.coins(112, 15, 5);

  b.shard(12, 14);
  b.shard(24, 10, true);
  b.shard(60, 9, true);
  b.shard(68, 10, true);
  b.shard(100, 10, true);
  b.shard(105, 13, true);

  b.enemy('enemy.wraith', 20, 11);
  b.enemy('enemy.bug', 40, 15);
  b.enemy('enemy.scrapper', 46, 15);
  b.enemy('enemy.wraith', 60, 7);
  b.enemy('enemy.bug', 78, 15);
  b.enemy('enemy.scrapper', 84, 15);
  b.enemy('enemy.wraith', 96, 8);
  b.enemy('enemy.bug', 106, 15);
  b.enemy('enemy.scrapper', 116, 15);

  b.npc(
    'npc.oracle',
    5,
    15,
    'ORACLE',
    [
      'This sector is mostly potential. Press E to make it real.',
      'Latent geometry holds for six seconds. Do not stop to admire it.',
      'Wraiths hate the pulse. Everything hates the pulse.',
    ],
    'fragment 03',
  );
  b.npc(
    'npc.archivist',
    37,
    15,
    'WREN',
    [
      'The dark is scaffolding. I checked.',
      'Hidden shards only exist while you are looking. Classic.',
      'If you fall, try falling with more confidence.',
    ],
    'scavenger',
  );

  b.decor('sign', 4, 9, { text: 'LATENT//03', color: 0x9a6cff, w: 140 });
  b.decor('holo', 20, 7, { color: 0x9a6cff });
  b.decor('neon', 45, 10, { w: 6, h: 84, color: 0x3df5d8 });
  b.decor('cable', 66, 6, { w: 120, h: 30, color: 0x9a6cff });
  b.decor('beacon', 86, 13, { color: 0x3df5d8 });
  b.decor('sign', 114, 9, { text: 'EXIT NODE', color: 0x9a6cff, w: 130 });

  b.goal(118, 15);

  return b.toLevel({
    id: '1-3',
    name: 'Latent Space',
    theme: 'void',
    start: { x: 2, y: 14 },
    hint: 'E decodes latent geometry for six seconds. Hidden shards only exist while revealed.',
  });
}

/* ======================================================================== */
/* SECTOR 04 — FIREWALL                                                     */
/* ======================================================================== */

function level14() {
  const b = new Builder(100, 26, [24, 25]);
  b.solid(0, 0, 1, 24);
  b.ground(0, 30);

  b.spikes(16, 23, 2);
  b.spikes(22, 23, 1);
  b.oneway(8, 22, 4);
  b.coin(8, 21);
  b.coin(9, 21);

  // The climb: each step is 2 tiles up and 4 tiles of air.
  b.oneway(33, 22, 5);
  b.oneway(41, 20, 5);
  b.oneway(49, 18, 5);
  b.oneway(57, 16, 5);
  b.oneway(65, 14, 5);
  b.oneway(73, 12, 5);
  b.oneway(81, 10, 5);
  b.solid(86, 9, 13, 1);
  b.moving(31, 21, 3, 0, 70);
  b.spring(35, 21);
  b.spring(75, 11);

  b.coins(33, 21, 5);
  b.coins(41, 19, 5);
  b.coins(49, 17, 5);
  b.coins(57, 15, 5);
  b.coins(65, 13, 5);
  b.coins(73, 11, 5);
  b.coins(81, 9, 5);
  b.coins(88, 8, 6);

  b.shard(35, 19);
  b.shard(67, 12);
  b.shard(83, 8, true);
  b.shard(51, 15, true);

  b.enemy('enemy.sentry', 44, 19);
  b.enemy('enemy.sentry', 60, 15);
  b.enemy('enemy.sentry', 76, 11);
  b.enemy('enemy.bug', 53, 17);
  b.enemy('enemy.bug', 69, 13);
  b.enemy('enemy.wraith', 62, 20);
  b.enemy('enemy.scrapper', 24, 23);

  b.npc(
    'npc.oracle',
    5,
    23,
    'ORACLE',
    [
      'The firewall is vertical. Deal with it.',
      'Dash through a Sentry before it finishes charging.',
      'The pulse stuns turrets. The dark is not your enemy here.',
    ],
    'fragment 04',
  );
  b.npc(
    'npc.archivist',
    27,
    23,
    'WREN',
    [
      'I mapped this wall once. It mapped me back.',
      'Two tiles of air is a staircase if you believe hard enough.',
      'Mind the turrets. They are not paid to miss.',
    ],
    'scavenger',
  );

  b.decor('sign', 4, 18, { text: 'FIREWALL//04', color: 0xff8a3d, w: 160 });
  b.decor('neon', 12, 20, { w: 6, h: 70, color: 0xff8a3d });
  b.decor('cable', 28, 16, { w: 90, h: 26, color: 0xff2f7d });
  b.decor('beacon', 47, 16, { color: 0xffc24a });
  b.decor('holo', 58, 10, { color: 0xff8a3d });
  b.decor('beacon', 72, 8, { color: 0xff2f7d });
  b.decor('sign', 90, 6, { text: 'KERNEL', color: 0xff2f7d, w: 120 });

  b.goal(94, 8);

  return b.toLevel({
    id: '1-4',
    name: 'Firewall',
    theme: 'firewall',
    start: { x: 2, y: 22 },
    hint: 'Climb the firewall. Sentries charge before they fire — dash through them.',
  });
}

/* ======================================================================== */
/* SECTOR 05 — THE KERNEL                                                   */
/* ======================================================================== */

function level15() {
  const b = new Builder(64, 20, [18, 19]);
  b.solid(0, 0, 1, 18);
  b.ground(0, 16);
  b.ground(20, 62);

  // entrance: a low bridge over the broken gate
  b.oneway(17, 15, 3);

  // arena footing
  b.oneway(24, 14, 6);
  b.oneway(52, 14, 6);
  b.oneway(36, 11, 8);
  b.spring(21, 17);
  b.spring(39, 17);
  b.spring(59, 17);

  b.coins(8, 17, 4);
  b.coins(24, 13, 6);
  b.coins(52, 13, 6);
  b.coins(36, 10, 8);

  b.shard(25, 13, true);
  b.shard(57, 13, true);
  b.shard(40, 9, true);

  b.enemy('enemy.boss', 40, 13, { name: 'THE KERNEL' });

  b.npc(
    'npc.oracle',
    7,
    17,
    'ORACLE',
    [
      'This is the Kernel. It is the thing I am a fragment of.',
      'It has eight plates. Dash through the core, or land on it.',
      'When it slams, it is stunned. That is your window.',
    ],
    'fragment 05',
  );
  b.npc(
    'npc.archivist',
    12,
    17,
    'WREN',
    [
      'I will wait here. Someone has to tell the story.',
      'The exit is sealed until the Kernel is gone.',
      'Do not miss. I am rooting for you, quietly.',
    ],
    'scavenger',
  );

  b.decor('sign', 4, 11, { text: 'KERNEL//05', color: 0xff2f7d, w: 150 });
  b.decor('neon', 17, 10, { w: 8, h: 100, color: 0xff2f7d });
  b.decor('cable', 30, 7, { w: 110, h: 30, color: 0xff2f7d });
  b.decor('holo', 40, 6, { color: 0x3df5d8 });
  b.decor('beacon', 48, 12, { color: 0xff2f7d });
  b.decor('sign', 58, 10, { text: 'EXIT SEALED', color: 0xff2f7d, w: 140 });

  b.goal(61, 17, true);

  return b.toLevel({
    id: '1-5',
    name: 'The Kernel',
    theme: 'kernel',
    start: { x: 2, y: 16 },
    hint: 'THE KERNEL // eight plates. Dash or stomp the core. Punish every slam.',
  });
}

console.log('Writing sector JSON…');
write('1-1.json', level11());
write('1-2.json', level12());
write('1-3.json', level13());
write('1-4.json', level14());
write('1-5.json', level15());
console.log(`\nDone. Run "npm run validate" to check the maps.`);
