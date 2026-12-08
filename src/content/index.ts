import { registerEntity } from '@/core/Registry';
import { Coin } from '@/entities/Coin';
import { Datashard } from '@/entities/Datashard';
import { createDecor } from '@/entities/Decor';
import { Goal } from '@/entities/Goal';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { Boss } from '@/entities/enemies/Boss';
import { Bug } from '@/entities/enemies/Bug';
import { Sentry } from '@/entities/enemies/Sentry';
import { Walker } from '@/entities/enemies/Walker';
import { Wraith } from '@/entities/enemies/Wraith';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR GAME LIVES HERE                                            │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Every object in a level JSON is created by a factory registered below.
 * `"type": "enemy.bug"` in JSON -> the factory -> `new Bug(...)`.
 *
 * The factory receives pixel coordinates (the level loader has already
 * converted the tile position for you).
 */

/* ------------------------------------------------------------ collectibles */

registerEntity('coin', (scene, spec) => new Coin(scene, spec.x, spec.y));

registerEntity(
  'shard',
  (scene, spec) => new Datashard(scene, spec.x, spec.y, { hidden: spec.hidden === true }),
);

/* ------------------------------------------------------------------ exits */

registerEntity(
  'goal',
  (scene, spec) => new Goal(scene, spec.x, spec.y, { locked: spec.locked === true }),
);

/* -------------------------------------------------------------- platforms */

registerEntity('platform.moving', (scene, spec) => {
  return new MovingPlatform(scene, spec.x, spec.y, {
    dx: Number(spec.dx ?? 0),
    dy: Number(spec.dy ?? 0),
    speed: Number(spec.speed ?? 80),
  });
});

/* -------------------------------------------------------------------- NPCs */

registerEntity('npc.archivist', (scene, spec) => {
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Archivist'),
    role: typeof spec.role === 'string' ? spec.role : 'system guide',
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    texture: typeof spec.texture === 'string' ? spec.texture : undefined,
  });
});

/**
 * ORACLE — the AI seam's in-world avatar.
 *
 * Its authored lines are the offline fallback; `src/ai/oracle.ts` may replace
 * them at runtime with generated lines. The game never waits for that.
 */
registerEntity('npc.oracle', (scene, spec) => {
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'ORACLE'),
    role: typeof spec.role === 'string' ? spec.role : 'fragment 07',
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    texture: typeof spec.texture === 'string' ? spec.texture : undefined,
  });
});

/* ----------------------------------------------------------------- enemies */

registerEntity('enemy.walker', (scene, spec) => new Walker(scene, spec.x, spec.y));
registerEntity('enemy.scrapper', (scene, spec) => new Walker(scene, spec.x, spec.y));
registerEntity('enemy.bug', (scene, spec) => new Bug(scene, spec.x, spec.y));
registerEntity('enemy.sentry', (scene, spec) => new Sentry(scene, spec.x, spec.y));
registerEntity('enemy.wraith', (scene, spec) => new Wraith(scene, spec.x, spec.y));

registerEntity(
  'enemy.boss',
  (scene, spec) => new Boss(scene, spec.x, spec.y, String(spec.name ?? 'THE KERNEL')),
);

/* ------------------------------------------------------------------- decor */

registerEntity('decor.neon', (scene, spec) => createDecor(scene, spec));
registerEntity('decor.sign', (scene, spec) => createDecor(scene, spec));
registerEntity('decor.cable', (scene, spec) => createDecor(scene, spec));
registerEntity('decor.beacon', (scene, spec) => createDecor(scene, spec));
registerEntity('decor.holo', (scene, spec) => createDecor(scene, spec));
registerEntity('decor.vent', (scene, spec) => createDecor(scene, spec));

// Nothing else needed: importing this file runs the registrations.
