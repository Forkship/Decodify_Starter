import { registerEntity } from '@/core/Registry';
import { Coin } from '@/entities/Coin';
import { Boss } from '@/entities/enemies/Boss';
import { Chaser } from '@/entities/enemies/Chaser';
import { Jumper } from '@/entities/enemies/Jumper';
import { Shooter } from '@/entities/enemies/Shooter';
import { Goal } from '@/entities/Goal';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { PowerUp } from '@/entities/PowerUp';
import { SeasonPickup } from '@/entities/SeasonPickup';
import { Walker } from '@/entities/enemies/Walker';
import type { PowerUpKind, Season } from '@/types';

const POWERUP_KINDS: PowerUpKind[] = ['pepper', 'doublejump', 'shield', 'magnet', 'health'];
const SEASON_DRINKS = ['bottle', 'coffee'] as const;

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

registerEntity('coin', (scene, spec) => {
  const coin = new Coin(scene, spec.x, spec.y);
  // Stable ID from level object index so collected coins stay collected
  // across death restarts.
  const index = typeof spec.index === 'number' ? spec.index : 0;
  coin.id = `${scene.levelDef.id}:coin:${index}`;
  return coin;
});

registerEntity('enemy.walker', (scene, spec) => new Walker(scene, spec.x, spec.y));

registerEntity('goal', (scene, spec) => new Goal(scene, spec.x, spec.y, spec.hidden === true));

registerEntity('platform.moving', (scene, spec) => {
  return new MovingPlatform(scene, spec.x, spec.y, {
    dx: Number(spec.dx ?? 0),
    dy: Number(spec.dy ?? 0),
    speed: Number(spec.speed ?? 80),
  });
});

registerEntity('npc.keeper', (scene, spec) => {
  const season = scene.levelDef?.season;
  const seasonTexture = season ? `npc-${season}` : undefined;
  const texture =
    typeof spec.texture === 'string'
      ? spec.texture
      : seasonTexture && scene.textures.exists(seasonTexture)
        ? seasonTexture
        : undefined;
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Keeper'),
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    texture,
  });
});

/* ------------------------------------------------- PARTICIPANT ZONE ___ */

registerEntity('pickup.bottle', (scene, spec) => {
  const pickup = new SeasonPickup(scene, spec.x, spec.y, 'bottle');
  const index = typeof spec.index === 'number' ? spec.index : 0;
  pickup.id = `${scene.levelDef.id}:pickup:${index}`;
  return pickup;
});

registerEntity('pickup.coffee', (scene, spec) => {
  const pickup = new SeasonPickup(scene, spec.x, spec.y, 'coffee');
  const index = typeof spec.index === 'number' ? spec.index : 0;
  pickup.id = `${scene.levelDef.id}:pickup:${index}`;
  return pickup;
});

registerEntity('powerup', (scene, spec) => {
  const kind = String(spec.kind ?? 'health') as PowerUpKind;
  return new PowerUp(
    scene,
    spec.x,
    spec.y,
    POWERUP_KINDS.includes(kind) ? kind : 'health',
  );
});

/** JSON values arrive as `unknown`; keep only real numbers. */
function numberOption(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function textureOption(spec: Record<string, unknown>): string | undefined {
  return typeof spec.texture === 'string' ? spec.texture : undefined;
}

/* Type 1: chases the player, refuses walls and ledges. */
registerEntity('enemy.chaser', (scene, spec) => {
  const data = spec as Record<string, unknown>;
  return new Chaser(scene, spec.x, spec.y, {
    tint: numberOption(data.tint),
    speed: numberOption(data.speed),
    speedMultiplier: numberOption(data.speedMultiplier),
    texture: textureOption(data),
  });
});

/* Type 2: stationary hopper that jumps toward the player (yellow). */
registerEntity('enemy.jumper', (scene, spec) => {
  const data = spec as Record<string, unknown>;
  return new Jumper(scene, spec.x, spec.y, {
    tint: numberOption(data.tint),
    speed: numberOption(data.speed),
    jumpVelocity: numberOption(data.jumpVelocity),
    cooldownMs: numberOption(data.cooldownMs),
    texture: textureOption(data),
  });
});

/* Type 3: fires aimed projectiles; `mobile: true` shoots while patrolling (bluish). */
registerEntity('enemy.shooter', (scene, spec) => {
  const data = spec as Record<string, unknown>;
  return new Shooter(scene, spec.x, spec.y, {
    tint: numberOption(data.tint),
    mobile: data.mobile === true,
    speed: numberOption(data.speed),
    fireCooldownMs: numberOption(data.fireCooldownMs),
    range: numberOption(data.range),
    projectileSpeed: numberOption(data.projectileSpeed),
    texture: textureOption(data),
  });
});

/* The Error: seasonal boss with three phases. */
registerEntity('enemy.boss', (scene, spec) => {
  const data = spec as Record<string, unknown>;
  return new Boss(scene, spec.x, spec.y, {
    tint: numberOption(data.tint),
    texture: textureOption(data),
  });
});

// Keep the seasonal typing explicit so a typo in a level file is caught by the
// validator instead of silently becoming spring.
export const SEASONS: Season[] = ['spring', 'summer', 'rainy', 'autumn', 'winter'];
export const DRINKS = SEASON_DRINKS;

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
