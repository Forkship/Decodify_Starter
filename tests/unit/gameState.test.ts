import { describe, expect, it } from 'vitest';
import { gameState } from '@/systems/GameState';

describe('GameState credits', () => {
  it('useCredit returns true three times then false', () => {
    gameState.reset();
    expect(gameState.useCredit()).toBe(true);
    expect(gameState.useCredit()).toBe(true);
    expect(gameState.useCredit()).toBe(true);
    expect(gameState.useCredit()).toBe(false);
    expect(gameState.credits).toBe(0);
  });

  it('continueRun restores lives, halves score, and keeps coins', () => {
    gameState.reset();
    gameState.lives = 0;
    gameState.score = 151;
    gameState.coins = 12;

    gameState.continueRun();

    expect(gameState.lives).toBe(3);
    expect(gameState.score).toBe(75);
    expect(gameState.coins).toBe(12);
  });

  it('startRun refills credits to 3', () => {
    gameState.reset();
    gameState.credits = 0;
    gameState.startRun('1-1');
    expect(gameState.credits).toBe(3);
  });
});
