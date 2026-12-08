import { registerEntity } from '@/core/Registry';
import { Coin } from '@/entities/Coin';
import { CrumblePlatform } from '@/entities/CrumblePlatform';
import { DashCrystal } from '@/entities/DashCrystal';
import { FirewallGate } from '@/entities/FirewallGate';
import { Goal } from '@/entities/Goal';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { Portal } from '@/entities/Portal';
import { TerminalSwitch } from '@/entities/TerminalSwitch';
import { ZoneStream } from '@/entities/ZoneStream';
import { Glitch } from '@/entities/enemies/Glitch';
import { Walker } from '@/entities/enemies/Walker';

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

registerEntity('enemy.glitch', (scene, spec) => new Glitch(scene, spec.x, spec.y));

registerEntity('platform.crumble', (scene, spec) => {
  return new CrumblePlatform(scene, spec.x, spec.y, {
    triggerMs: typeof spec.triggerMs === 'number' ? spec.triggerMs : undefined,
    warningMs: typeof spec.warningMs === 'number' ? spec.warningMs : undefined,
    fallMs: typeof spec.fallMs === 'number' ? spec.fallMs : undefined,
    respawnMs: typeof spec.respawnMs === 'number' ? spec.respawnMs : undefined,
    emergeMs: typeof spec.emergeMs === 'number' ? spec.emergeMs : undefined,
  });
});

registerEntity('switch.terminal', (scene, spec) => {
  return new TerminalSwitch(scene, spec.x, spec.y, {
    target: typeof spec.target === 'string' ? spec.target : undefined,
    timeMs: typeof spec.timeMs === 'number' ? spec.timeMs : undefined,
  });
});

registerEntity('gate.firewall', (scene, spec) => {
  return new FirewallGate(scene, spec.x, spec.y, {
    id: typeof spec.id === 'string' ? spec.id : undefined,
    h: typeof spec.h === 'number' ? spec.h : undefined,
  });
});

registerEntity('portal', (scene, spec) => {
  return new Portal(scene, spec.x, spec.y, {
    id: typeof spec.id === 'string' ? spec.id : undefined,
    target: typeof spec.target === 'string' ? spec.target : undefined,
  });
});

registerEntity('pickup.dashcrystal', (scene, spec) => new DashCrystal(scene, spec.x, spec.y));

registerEntity('zone.stream', (scene, spec) => {
  return new ZoneStream(scene, spec.x, spec.y, {
    w: spec.w,
    h: spec.h,
    dx: spec.dx,
    dy: spec.dy,
    force: spec.force,
  });
});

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
