/**
 * Merchant upgrades. Costs are in Souls. Each upgrade can be bought up to
 * `maxLevel` times; the cost rises with each level.
 */
export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  description: (level: number) => string;
  baseCost: number;
  maxLevel: number;
}

export type UpgradeId = 'blade' | 'heart' | 'boots' | 'collector' | 'flame';

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'blade',
    name: 'Sharpened Blade',
    description: (l) => `Sword damage +1  (now +${l})`,
    baseCost: 80,
    maxLevel: 3,
  },
  {
    id: 'heart',
    name: 'Vitality Heart',
    description: (l) => `Max health +1  (now +${l})`,
    baseCost: 100,
    maxLevel: 3,
  },
  {
    id: 'boots',
    name: 'Swift Boots',
    description: (l) => `Dash cooldown -150ms  (now -${l * 150}ms)`,
    baseCost: 70,
    maxLevel: 3,
  },
  {
    id: 'collector',
    name: 'Soul Collector',
    description: (l) => `Souls earned +25%  (now +${l * 25}%)`,
    baseCost: 120,
    maxLevel: 3,
  },
  {
    id: 'flame',
    name: 'Flame Mastery',
    description: (l) => `Fire projectile damage +1  (now +${l})`,
    baseCost: 90,
    maxLevel: 3,
  },
];

/** Cost of the NEXT level of an upgrade, or null when maxed. */
export function upgradeCost(def: UpgradeDef, currentLevel: number): number | null {
  if (currentLevel >= def.maxLevel) return null;
  return def.baseCost * (currentLevel + 1);
}

/**
 * Merchant supplies, paid in Coins. Unlike upgrades they can be bought again
 * and again: coins are the "everyday" money, Souls the permanent one.
 */
export type SupplyId = 'herb' | 'exchange';

export interface SupplyDef {
  id: SupplyId;
  name: string;
  description: string;
  cost: number;
}

export const SUPPLIES: SupplyDef[] = [
  { id: 'herb', name: 'Healing Herb', description: 'Restores 3 hearts right now.', cost: 6 },
  {
    id: 'exchange',
    name: 'Soul Exchange',
    description: 'Trade 10 coins for 30 Souls (Soul Collector adds its bonus).',
    cost: 10,
  },
];

/** Souls given by one Soul Exchange, before the Soul Collector bonus. */
export const EXCHANGE_SOULS = 30;
export const HERB_HEAL = 3;

export type AbilityId = 'nova' | 'flame' | 'unstoppable';

export interface AbilityDef {
  id: AbilityId;
  slot: 1 | 2 | 3;
  key: string;
  name: string;
  cooldownMs: number;
  durationMs: number;
  color: number;
  hint: string;
}

export const ABILITIES: AbilityDef[] = [
  {
    id: 'nova',
    slot: 1,
    key: 'F',
    name: 'Moon Nova',
    cooldownMs: 6000,
    durationMs: 0,
    color: 0xb9a3ff,
    hint: 'F: a burst of moonlight hits everything around you',
  },
  {
    id: 'flame',
    slot: 2,
    key: 'Q',
    name: 'Flame Soul',
    cooldownMs: 800,
    durationMs: 0,
    color: 0xff8a3d,
    hint: 'Q: shoot a fireball where you point',
  },
  {
    id: 'unstoppable',
    slot: 3,
    key: 'X',
    name: 'Unstoppable Form',
    cooldownMs: 14000,
    durationMs: 5000,
    color: 0xffd166,
    hint: 'X: 5 seconds of invincibility',
  },
];
