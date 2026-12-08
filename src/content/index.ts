import { registerEntity } from '@/core/Registry';
import { Coin } from '@/entities/Coin';
import { Goal } from '@/entities/Goal';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { Walker } from '@/entities/enemies/Walker';
import { Bat } from '@/entities/enemies/Bat';
import { Slime } from '@/entities/enemies/Slime';
import { FallingFloor } from '@/entities/hazards/FallingFloor';
import { FireVent } from '@/entities/hazards/FireVent';
import { Saw } from '@/entities/hazards/Saw';
import { Checkpoint } from '@/entities/pickups/Checkpoint';
import { HeartPickup } from '@/entities/pickups/HeartPickup';
import { SkyGem } from '@/entities/pickups/SkyGem';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR GAME LIVES HERE                                            │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Every object in a level JSON is created by a factory registered below.
 * `"type": "coin"` in JSON -> the coin factory -> `new Coin(...)`.
 *
 * The built-ins are registered first. Add your own in the PARTICIPANT ZONE.
 *
 * The factory receives pixel coordinates (the level loader has already
 * converted the tile position for you).
 */

/* ------------------------------------------------------------ built-ins */

registerEntity('coin', (scene, spec) => new Coin(scene, spec.x, spec.y));

registerEntity('enemy.walker', (scene, spec) => new Walker(scene, spec.x, spec.y));

registerEntity('goal', (scene, spec) => new Goal(scene, spec.x, spec.y));

registerEntity('platform.moving', (scene, spec) => {
  return new MovingPlatform(scene, spec.x, spec.y, {
    dx: Number(spec.dx ?? 0),
    dy: Number(spec.dy ?? 0),
    speed: Number(spec.speed ?? 80),
  });
});

registerEntity('npc.keeper', (scene, spec) => {
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Keeper'),
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    // Optional: `"texture": "npc-smith"` in level JSON after preloading
    // `assets/npc-smith.png`. See docs/CHARACTERS.md.
    texture: typeof spec.texture === 'string' ? spec.texture : undefined,
  });
});

/* ------------------------------------------------------ Decodify Quest */

/**
 * Original content for this build. Each type is plain level data:
 *
 *   enemy.slime      { range }            patrols `range` tiles, stompable
 *   enemy.bat        { range }            sine-wave flyer, stompable
 *   hazard.saw       { range, axis }      spinning blade on a rail (x or y)
 *   hazard.vent      { offset }           fire column: sleep, warn, blast
 *   platform.falling { width }            crumbles ~0.4s after you land
 *   checkpoint                            respawn point after a pit fall
 *   pickup.heart                          +1 heart when below full
 *   pickup.skygem                         unlocks the mid-air double jump
 */

registerEntity('enemy.slime', (scene, spec) => {
  return new Slime(scene, spec.x, spec.y, Number(spec.range ?? 4));
});

registerEntity('enemy.bat', (scene, spec) => {
  // Seed the sine phase from the tile position so bats in a row are out of sync.
  const phase = Number(spec.phase ?? spec.x / 32);
  return new Bat(scene, spec.x, spec.y, Number(spec.range ?? 3), phase);
});

registerEntity('hazard.saw', (scene, spec) => {
  return new Saw(scene, spec.x, spec.y, {
    range: Number(spec.range ?? 3),
    axis: spec.axis === 'y' ? 'y' : 'x',
    phase: Number(spec.phase ?? spec.x / 32),
  });
});

registerEntity('hazard.vent', (scene, spec) => {
  // `offset` is in 60 Hz frames in level data (ms = frames * 16.67).
  return new FireVent(scene, spec.x, spec.y, Number(spec.offset ?? 0) * (1000 / 60));
});

registerEntity('platform.falling', (scene, spec) => {
  return new FallingFloor(scene, spec.x, spec.y, Number(spec.width ?? 3));
});

registerEntity('checkpoint', (scene, spec) => new Checkpoint(scene, spec.x, spec.y));
registerEntity('pickup.heart', (scene, spec) => new HeartPickup(scene, spec.x, spec.y));
registerEntity('pickup.skygem', (scene, spec) => new SkyGem(scene, spec.x, spec.y));

/* ------------------------------------------------- PARTICIPANT ZONE ___ */

// TODO(workshop): register your NPC here (challenge 1).
// TODO(workshop): register your enemy here (challenge 2).
// TODO(workshop): register your collectible here (challenge 6).
//
// One line each. The walkthroughs are in docs/CHALLENGES.md.
//
// Pattern:
//   import { MyThing } from '@/entities/MyThing';
//   registerEntity('my.thing', (scene, spec) => new MyThing(scene, spec.x, spec.y));

/**
 * A second NPC type. Copy this pattern for your own characters.
 *
 *   import { Npc } from '@/entities/Npc';
 *
 *   registerEntity('npc.smith', (scene, spec) =>
 *     new Npc(scene, spec.x, spec.y, {
 *       name: 'Smith',
 *       lines: ['I fix things.', 'Mostly things I broke.'],
 *     }),
 *   );
 *
 * Then in any level JSON:
 *
 *   { "type": "npc.smith", "x": 12, "y": 13 }
 */

/**
 * Your first enemy. Copy `Walker` (src/entities/enemies/Walker.ts) to a new
 * file, change how it moves, then register it here.
 *
 *   import { MySlime } from '@/entities/enemies/MySlime';
 *   registerEntity('enemy.slime', (scene, spec) => new MySlime(scene, spec.x, spec.y));
 */

// Nothing else needed: importing this file runs the registrations.
