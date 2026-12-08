import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'src/levels';

function grid(width, height = 17) {
  return Array.from({ length: height }, () => Array(width).fill('.'));
}

function solid(g, x0, x1, y0, y1) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = '#';
}

function ground(g, x0, x1) {
  solid(g, x0, x1, 15, 16);
}

function line(g, x0, x1, y, ch = '=') {
  for (let x = x0; x <= x1; x++) g[y][x] = ch;
}

function tile(g, x, y, ch) {
  g[y][x] = ch;
}

function coins(list, type, xs, y) {
  for (const x of xs) list.push({ type, x, y });
}

function level({ id, world, name, theme, season, hint, width, groundSegments, extras, objects, playerStart = { x: 2, y: 13 } }) {
  const g = grid(width);
  for (const [x0, x1] of groundSegments) ground(g, x0, x1);
  extras?.(g);
  return {
    id,
    world,
    name,
    theme,
    season,
    playerStart,
    legend: { '#': 'solid', '=': 'oneway', '^': 'spike', 'S': 'spring' },
    hint,
    map: g.map((row) => row.join('')),
    objects,
  };
}

const levels = [];

/* ------------------------------------------------------------------ 1-1 */
{
  const objects = [];
  objects.push({
    type: 'npc.keeper',
    x: 3,
    y: 14,
    name: 'Old Compiler',
    lines: [
      'Patch v2.0 broke the weather. Spring is the only season still compiling.',
      'Press H for a hint. The goal is to the right.',
      'The old spring still works. Use it to reach the coins.',
    ],
  });
  coins(objects, 'coin', [5, 6, 7, 9, 10], 14);
  coins(objects, 'coin', [26, 27, 28, 29, 30], 11);
  coins(objects, 'coin', [40, 41, 42, 43], 14);
  coins(objects, 'coin', [49, 50, 51, 52], 11);
  objects.push(
    { type: 'enemy.walker', x: 12, y: 14 },
    { type: 'enemy.walker', x: 28, y: 14 },
    { type: 'enemy.walker', x: 47, y: 14 },
    { type: 'goal', x: 61, y: 14 },
  );
  levels.push(
    level({
      id: '1-1',
      world: 1,
      name: 'Spring',
      theme: 'spring',
      season: 'spring',
      hint: 'Spring is the safe baseline. Move with A/D, jump with Space, stomp enemies. Press H for a hint.',
      width: 64,
      groundSegments: [
        [0, 19],
        [24, 39],
        [44, 63],
      ],
      extras: (g) => {
        line(g, 26, 30, 12);
        tile(g, 31, 14, '^');
        tile(g, 32, 14, '^');
        tile(g, 50, 14, 'S');
      },
      objects,
    }),
  );
}

/* ------------------------------------------------------------------ 1-2 */
{
  const objects = [];
  objects.push({
    type: 'npc.keeper',
    x: 5,
    y: 14,
    name: 'Sunny Daemon',
    lines: [
      'Summer is an infinite loop in the sun() function.',
      'Your water meter drains. Grab blue bottles to restore 50%.',
      'The heat also slows you down a little. Keep moving right.',
    ],
  });
  coins(objects, 'coin', [8, 9, 10], 14);
  coins(objects, 'coin', [9, 10, 11, 12], 10);
  coins(objects, 'coin', [15, 16, 17], 8);
  coins(objects, 'coin', [31, 32, 33, 34], 11);
  coins(objects, 'coin', [38, 39, 40], 10);
  coins(objects, 'coin', [54, 55, 56], 9);
  coins(objects, 'coin', [66, 67], 14);
  objects.push(
    { type: 'pickup.bottle', x: 10, y: 14 },
    { type: 'pickup.bottle', x: 33, y: 14 },
    { type: 'pickup.bottle', x: 57, y: 14 },
    { type: 'powerup', kind: 'pepper', x: 46, y: 14 },
    { type: 'enemy.walker', x: 15, y: 14 },
    { type: 'enemy.walker', x: 36, y: 14 },
    { type: 'platform.moving', x: 23, y: 13, dx: 5, dy: 0, speed: 90 },
    { type: 'goal', x: 73, y: 14 },
  );
  levels.push(
    level({
      id: '1-2',
      world: 1,
      name: 'Summer',
      theme: 'summer',
      season: 'summer',
      hint: 'Summer drains your water. Bottles restore 50%. Pepper makes you immune and twice as fast.',
      width: 76,
      groundSegments: [
        [0, 22],
        [27, 46],
        [51, 75],
      ],
      extras: (g) => {
        line(g, 8, 12, 11);
        line(g, 13, 17, 9);
        line(g, 30, 35, 12);
        line(g, 38, 42, 10);
        line(g, 53, 58, 12);
        line(g, 53, 58, 9);
        tile(g, 34, 14, '^');
        tile(g, 35, 14, '^');
      },
      objects,
    }),
  );
}

/* ------------------------------------------------------------------ 1-3 */
{
  const objects = [];
  objects.push({
    type: 'npc.keeper',
    x: 4,
    y: 14,
    name: 'Cloud Server',
    lines: [
      'The rain is a memory leak. The ground friction is undefined.',
      'Rainy ground is slippery: start braking early.',
      'Shields absorb one spike or enemy hit. Spend them wisely.',
    ],
  });
  coins(objects, 'coin', [7, 8, 9], 14);
  coins(objects, 'coin', [15, 16], 14);
  coins(objects, 'coin', [30, 31, 32], 12);
  coins(objects, 'coin', [38, 39, 40], 14);
  coins(objects, 'coin', [50, 51, 52], 14);
  coins(objects, 'coin', [60, 61], 14);
  objects.push(
    { type: 'powerup', kind: 'shield', x: 26, y: 14 },
    { type: 'enemy.walker', x: 12, y: 14 },
    { type: 'enemy.walker', x: 36, y: 14 },
    { type: 'enemy.walker', x: 57, y: 14 },
    { type: 'goal', x: 73, y: 14 },
  );
  levels.push(
    level({
      id: '1-3',
      world: 1,
      name: 'Rainy',
      theme: 'rainy',
      season: 'rainy',
      hint: 'Rainy ground is slippery. Brake early and use the shield before the spike hallway.',
      width: 76,
      groundSegments: [
        [0, 18],
        [23, 42],
        [47, 75],
      ],
      extras: (g) => {
        line(g, 19, 21, 12);
        line(g, 43, 45, 12);
        for (const x of [30, 31, 32, 33]) tile(g, x, 14, '^');
        for (const x of [55, 56]) tile(g, x, 14, '^');
      },
      objects,
    }),
  );
}

/* ------------------------------------------------------------------ 1-4 */
{
  const objects = [];
  objects.push({
    type: 'npc.keeper',
    x: 4,
    y: 14,
    name: 'Stack Leaf',
    lines: [
      'The wind is a pack of stray pointers. They push you over pits.',
      'A WIND warning appears before every gust. Commit your jump then.',
      'Pepper makes you immune to the season for 8 seconds.',
    ],
  });
  coins(objects, 'coin', [9, 10, 11], 14);
  coins(objects, 'coin', [19, 20], 10);
  coins(objects, 'coin', [28, 29, 30], 14);
  coins(objects, 'coin', [39, 40], 10);
  coins(objects, 'coin', [48, 49, 50], 14);
  coins(objects, 'coin', [59, 60], 10);
  coins(objects, 'coin', [69, 70, 71], 14);
  objects.push(
    { type: 'powerup', kind: 'pepper', x: 32, y: 14 },
    { type: 'powerup', kind: 'shield', x: 52, y: 14 },
    { type: 'powerup', kind: 'magnet', x: 45, y: 14 },
    { type: 'enemy.walker', x: 14, y: 14 },
    { type: 'enemy.walker', x: 34, y: 14 },
    { type: 'enemy.walker', x: 72, y: 14 },
    { type: 'goal', x: 77, y: 14 },
  );
  levels.push(
    level({
      id: '1-4',
      world: 1,
      name: 'Autumn',
      theme: 'autumn',
      season: 'autumn',
      hint: 'Autumn gusts push you sideways. Watch for the WIND warning and jump with the wind, not against it.',
      width: 80,
      groundSegments: [
        [0, 17],
        [23, 37],
        [43, 57],
        [63, 79],
      ],
      extras: (g) => {
        line(g, 19, 20, 12);
        line(g, 39, 40, 12);
        line(g, 59, 60, 12);
      },
      objects,
    }),
  );
}

/* ------------------------------------------------------------------ 1-5 */
{
  const objects = [];
  objects.push({
    type: 'npc.keeper',
    x: 4,
    y: 14,
    name: 'Frozen Thread',
    lines: [
      'Deadlock froze winter. Your freeze meter fills over time.',
      'Coffee resets the meter and gives a 1.35x speed burst for 6 seconds.',
      'Drink before the jump chain. The culprit is in Core.dll.',
    ],
  });
  coins(objects, 'coin', [7, 8, 9], 14);
  coins(objects, 'coin', [20, 21], 12);
  coins(objects, 'coin', [28, 29], 12);
  coins(objects, 'coin', [36, 37], 12);
  coins(objects, 'coin', [44, 45], 12);
  coins(objects, 'coin', [52, 53], 12);
  coins(objects, 'coin', [66, 67, 68], 14);
  objects.push(
    { type: 'pickup.coffee', x: 10, y: 14 },
    { type: 'pickup.coffee', x: 40, y: 14 },
    { type: 'powerup', kind: 'doublejump', x: 30, y: 14 },
    { type: 'enemy.walker', x: 12, y: 14 },
    { type: 'enemy.walker', x: 65, y: 14 },
    { type: 'goal', x: 81, y: 14 },
  );
  levels.push(
    level({
      id: '1-5',
      world: 1,
      name: 'Winter',
      theme: 'winter',
      season: 'winter',
      hint: 'Winter freezes you. Coffee resets the meter and speeds you up. Drink before the long jump chain.',
      width: 84,
      groundSegments: [
        [0, 14],
        [19, 22],
        [27, 30],
        [35, 38],
        [43, 46],
        [51, 54],
        [59, 83],
      ],
      objects,
    }),
  );
}

/* ------------------------------------------------------------------ 2-1 */
{
  const objects = [];
  objects.push({
    type: 'npc.keeper',
    x: 4,
    y: 14,
    name: 'Bug Hunter',
    lines: [
      'Core.dll remixes the broken seasons. Rain plus spikes in one room.',
      'It is not a regression. It is a resident process.',
      'The arena is past this sector. Do not merge its branch.',
    ],
  });
  coins(objects, 'coin', [8, 9, 10], 14);
  coins(objects, 'coin', [20, 21], 10);
  coins(objects, 'coin', [28, 29], 12);
  coins(objects, 'coin', [44, 45], 10);
  coins(objects, 'coin', [52, 53], 12);
  coins(objects, 'coin', [64, 65], 10);
  coins(objects, 'coin', [70, 71], 14);
  objects.push(
    { type: 'powerup', kind: 'shield', x: 33, y: 14 },
    { type: 'powerup', kind: 'pepper', x: 56, y: 14 },
    { type: 'enemy.walker', x: 12, y: 14 },
    { type: 'enemy.walker', x: 38, y: 14 },
    { type: 'enemy.walker', x: 60, y: 14 },
    { type: 'goal', x: 75, y: 14 },
  );
  levels.push(
    level({
      id: '2-1',
      world: 2,
      name: 'Static Rain',
      theme: 'rainy',
      season: 'rainy',
      hint: 'Remix room: slippery rain plus spike hallways. Use the shield before committing to a slide.',
      width: 78,
      groundSegments: [
        [0, 19],
        [24, 41],
        [46, 61],
        [66, 77],
      ],
      extras: (g) => {
        line(g, 20, 22, 11);
        line(g, 42, 44, 11);
        line(g, 62, 64, 11);
        for (const x of [29, 30, 31]) tile(g, x, 14, '^');
        for (const x of [50, 51, 52]) tile(g, x, 14, '^');
      },
      objects,
    }),
  );
}

/* ------------------------------------------------------------------ 2-2 */
{
  const objects = [];
  objects.push({
    type: 'npc.keeper',
    x: 4,
    y: 14,
    name: 'Bug Hunter',
    lines: [
      'Wind plus springs. Someone wired the physics constants to a random seed.',
      'Springs ignore the wind for a moment. Use them to reset your momentum.',
      'The Error is one room away. Bring a shield.',
    ],
  });
  coins(objects, 'coin', [8, 9], 14);
  coins(objects, 'coin', [17, 18, 19], 8);
  coins(objects, 'coin', [26, 27], 14);
  coins(objects, 'coin', [37, 38, 39], 7);
  coins(objects, 'coin', [47, 48], 14);
  coins(objects, 'coin', [58, 59, 60], 8);
  coins(objects, 'coin', [66, 67], 14);
  objects.push(
    { type: 'powerup', kind: 'doublejump', x: 30, y: 14 },
    { type: 'powerup', kind: 'shield', x: 50, y: 14 },
    { type: 'enemy.walker', x: 12, y: 14 },
    { type: 'enemy.walker', x: 45, y: 14 },
    { type: 'goal', x: 69, y: 14 },
  );
  levels.push(
    level({
      id: '2-2',
      world: 2,
      name: 'Signal Wind',
      theme: 'autumn',
      season: 'autumn',
      hint: 'Remix room: wind plus springs. Use springs to reset momentum and double jump to recover.',
      width: 72,
      groundSegments: [
        [0, 16],
        [22, 36],
        [43, 57],
        [62, 71],
      ],
      extras: (g) => {
        tile(g, 14, 14, 'S');
        tile(g, 34, 14, 'S');
        tile(g, 55, 14, 'S');
        line(g, 17, 20, 8);
        line(g, 37, 41, 7);
        line(g, 58, 60, 8);
      },
      objects,
    }),
  );
}

/* ------------------------------------------------------------------ 2-3 */
{
  const objects = [];
  objects.push(
    {
      type: 'npc.keeper',
      x: 4,
      y: 14,
      name: 'Garbage Collector',
      lines: [
        'It calls itself The Error. Stomp it only while it is stunned.',
        'Every lost HP flips the arena weather. Read the HUD.',
        'When it dies, the exit appears. Finish the job.',
      ],
    },
    { type: 'enemy.boss', x: 34, y: 13 },
    { type: 'pickup.bottle', x: 6, y: 14 },
    { type: 'pickup.bottle', x: 41, y: 14 },
    { type: 'powerup', kind: 'pepper', x: 10, y: 11 },
    { type: 'powerup', kind: 'shield', x: 20, y: 11 },
    { type: 'powerup', kind: 'health', x: 30, y: 11 },
    { type: 'goal', x: 44, y: 14, hidden: true },
  );
  coins(objects, 'coin', [8, 9, 10], 14);
  coins(objects, 'coin', [14, 15, 16], 8);
  coins(objects, 'coin', [24, 25, 26], 8);
  coins(objects, 'coin', [36, 37, 38], 14);
  levels.push(
    level({
      id: '2-3',
      world: 2,
      name: 'The Error',
      theme: 'dusk',
      season: 'summer',
      hint: 'Boss arena: stomp The Error while it is stunned. Each lost HP changes the weather.',
      width: 48,
      groundSegments: [[2, 45]],
      extras: (g) => {
        solid(g, 0, 1, 0, 16);
        solid(g, 46, 47, 0, 16);
        line(g, 8, 12, 12);
        line(g, 18, 22, 12);
        line(g, 28, 32, 12);
        line(g, 14, 16, 9);
        line(g, 34, 36, 9);
      },
      objects,
    }),
  );
}

for (const level of levels) {
  const dir = join(ROOT, `world${level.world}`);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${level.id} ${level.name}.json`);
  writeFileSync(file, `${JSON.stringify(level, null, 2)}\n`);
  console.log(`wrote ${file}`);
}
