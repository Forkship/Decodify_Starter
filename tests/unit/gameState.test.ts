import { beforeEach, describe, expect, it } from 'vitest';
import { gameState } from '@/systems/GameState';

describe('GameState checkpoints and rollback', () => {
  beforeEach(() => {
    gameState.reset();
    gameState.startRun('1-3');
    gameState.enterLevel('1-3', 'fresh');
  });

  it('counts crystals and remembers their spawn ids', () => {
    gameState.addCrystal('1-3:4', false);
    gameState.addCrystal('1-3:5', true);
    expect(gameState.levelCrystals).toBe(2);
    expect(gameState.levelCores).toBe(1);
    expect(gameState.hasCollected('1-3:4')).toBe(true);
    expect(gameState.score).toBe(200);
  });

  it('R (restart) rolls coins, score and crystals back to level entry', () => {
    gameState.addCoin('1-3:1');
    gameState.addCrystal('1-3:2', false);
    gameState.enterLevel('1-3', 'restart');
    expect(gameState.coins).toBe(0);
    expect(gameState.score).toBe(0);
    expect(gameState.levelCrystals).toBe(0);
    expect(gameState.hasCollected('1-3:1')).toBe(false);
  });

  it('respawn restores the checkpoint snapshot, not the later pickups', () => {
    gameState.addCoin('1-3:1');
    gameState.setCheckpoint('1-3', 400, 300);
    gameState.addCoin('1-3:2');
    gameState.addCrystal('1-3:3', false);
    gameState.enterLevel('1-3', 'respawn');
    expect(gameState.coins).toBe(1);
    expect(gameState.hasCollected('1-3:1')).toBe(true);
    expect(gameState.hasCollected('1-3:2')).toBe(false);
    expect(gameState.levelCrystals).toBe(0);
    expect(gameState.checkpoint?.x).toBe(400);
  });

  it('respawn without a checkpoint returns to level entry', () => {
    gameState.addCoin('1-3:1');
    gameState.enterLevel('1-3', 'respawn');
    expect(gameState.coins).toBe(0);
  });

  it('a fresh entry clears any checkpoint from a previous attempt', () => {
    gameState.setCheckpoint('1-3', 10, 10);
    gameState.enterLevel('1-3', 'fresh');
    expect(gameState.checkpoint).toBeNull();
  });

  it('health is refilled on every (re)entry, so a respawn never starts at 0', () => {
    gameState.damage(gameState.hp);
    expect(gameState.hp).toBe(0);
    gameState.enterLevel('1-3', 'respawn');
    expect(gameState.hp).toBe(gameState.maxHp);
  });

  it('damage reports whether the player is still alive and never goes below 0', () => {
    expect(gameState.damage(1)).toBe(true);
    expect(gameState.damage(99)).toBe(false);
    expect(gameState.hp).toBe(0);
  });

  it('Souls gained after a checkpoint are lost on respawn (no farming)', () => {
    gameState.addSouls(50);
    gameState.setCheckpoint('1-3', 10, 10);
    gameState.addSouls(70);
    const atShrine = gameState.souls - 70;
    gameState.enterLevel('1-3', 'respawn');
    expect(gameState.souls).toBe(atShrine);
  });

  it('spending Souls cannot be undone by dying', () => {
    gameState.addSouls(200);
    gameState.setCheckpoint('1-3', 10, 10);
    expect(gameState.spendSouls(120)).toBe(true);
    gameState.enterLevel('1-3', 'respawn');
    expect(gameState.souls).toBe(80);
  });

  it('refuses to spend more Souls than the wallet holds', () => {
    gameState.addSouls(30);
    expect(gameState.spendSouls(31)).toBe(false);
    expect(gameState.souls).toBe(30);
  });
  it('coins are a spendable wallet; spending cannot be refunded by dying', () => {
    for (let i = 0; i < 8; i++) gameState.addCoin(`1-3:c${i}`);
    gameState.setCheckpoint('1-3', 10, 10);
    expect(gameState.spendCoins(99)).toBe(false);
    expect(gameState.spendCoins(6)).toBe(true);
    expect(gameState.coins).toBe(2);
    gameState.enterLevel('1-3', 'respawn');
    expect(gameState.coins).toBe(2);
  });

  it('exchanging coins for Souls survives a respawn', () => {
    for (let i = 0; i < 10; i++) gameState.addCoin(`1-3:c${i}`);
    gameState.setCheckpoint('1-3', 10, 10);
    const souls = gameState.souls;
    const gained = gameState.exchangeCoins(10, 30);
    expect(gained).toBeGreaterThanOrEqual(30);
    gameState.enterLevel('1-3', 'respawn');
    expect(gameState.coins).toBe(0);
    expect(gameState.souls).toBe(souls + gained);
    expect(gameState.exchangeCoins(10, 30)).toBe(0);
  });
});
