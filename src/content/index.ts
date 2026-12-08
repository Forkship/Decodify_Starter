import { registerEntity } from '@/core/Registry';
import { Checkpoint } from '@/entities/Checkpoint';
import { Coin } from '@/entities/Coin';
import { Crystal } from '@/entities/Crystal';
import { FallingRock } from '@/entities/FallingRock';
import { Goal } from '@/entities/Goal';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { Walker } from '@/entities/enemies/Walker';
import { AbilityOrb } from '@/entities/AbilityOrb';
import { BloomBoss } from '@/entities/bosses/BloomBoss';
import { MoonMoth } from '@/entities/bosses/MoonMoth';
import { MyceliumKing } from '@/entities/bosses/MyceliumKing';
import { CorruptedPlush } from '@/entities/enemies/CorruptedPlush';
import { FlowerWisp } from '@/entities/enemies/FlowerWisp';
import { MushroomGrunt } from '@/entities/enemies/MushroomGrunt';
import { PoisonSpore } from '@/entities/enemies/PoisonSpore';
import { ThornCrawler } from '@/entities/enemies/ThornCrawler';
import { Merchant } from '@/entities/Merchant';
import { PoisonPool } from '@/entities/PoisonPool';
import { Signpost } from '@/entities/Signpost';
import type { AbilityId } from '@/config/upgrades';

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

/* ------------------------------------------------ the Shattered Kingdom */

registerEntity('crystal', (scene, spec) => new Crystal(scene, spec.x, spec.y, false));
registerEntity('crystal.core', (scene, spec) => new Crystal(scene, spec.x, spec.y, true));
registerEntity('checkpoint', (scene, spec) => new Checkpoint(scene, spec.x, spec.y));
registerEntity('hazard.rock', (scene, spec) => {
  return new FallingRock(scene, spec.x, spec.y, { range: Number(spec.range ?? 1.5) });
});

/* ------------------------------------------- the Cute Soulslike additions */

registerEntity('enemy.mushroom', (scene, spec) => new MushroomGrunt(scene, spec.x, spec.y));
registerEntity('enemy.crawler', (scene, spec) => new ThornCrawler(scene, spec.x, spec.y));
registerEntity('enemy.wisp', (scene, spec) => new FlowerWisp(scene, spec.x, spec.y));
registerEntity('enemy.spore', (scene, spec) => new PoisonSpore(scene, spec.x, spec.y));
registerEntity('enemy.plush', (scene, spec) => new CorruptedPlush(scene, spec.x, spec.y));

registerEntity('boss.moth', (scene, spec) => new MoonMoth(scene, spec.x, spec.y));
registerEntity('boss.bloom', (scene, spec) => new BloomBoss(scene, spec.x, spec.y));
registerEntity('boss.king', (scene, spec) => new MyceliumKing(scene, spec.x, spec.y));

registerEntity('merchant', (scene, spec) => new Merchant(scene, spec.x, spec.y));
registerEntity('signpost', (scene, spec) => {
  return new Signpost(scene, spec.x, spec.y, Array.isArray(spec.lines) ? spec.lines.map(String) : ['...']);
});
registerEntity('pickup.ability', (scene, spec) => {
  return new AbilityOrb(scene, spec.x, spec.y, String(spec.ability ?? 'flame') as AbilityId);
});
registerEntity('hazard.poison', (scene, spec) => new PoisonPool(scene, spec.x, spec.y, Number(spec.width ?? 3)));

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
