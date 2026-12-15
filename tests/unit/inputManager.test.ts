import { describe, expect, it } from 'vitest';
import { InputManager } from '@/systems/InputManager';

describe('InputManager touch ownership', () => {
  it('tracks independent pointers for move and jump', () => {
    const input = new InputManager();

    input.setTouch('right', 1, true);
    input.setTouch('jump', 2, true);

    expect(input.right).toBe(true);
    expect(input.jumpHeld).toBe(true);
    expect(input.consumeJump()).toBe(true);
    expect(input.consumeJump()).toBe(false);

    input.releasePointer(1);

    expect(input.right).toBe(false);
    expect(input.jumpHeld).toBe(true);

    input.releasePointer(2);

    expect(input.jumpHeld).toBe(false);
  });

  it('moving one pointer between actions does not leak the old action', () => {
    const input = new InputManager();

    input.setTouch('left', 1, true);
    expect(input.left).toBe(true);

    input.setTouch('right', 1, true);

    expect(input.left).toBe(false);
    expect(input.right).toBe(true);
    expect(input.ownsPointer(1)).toBe(true);
  });

  it('clearTouch drops only touch state', () => {
    const input = new InputManager();
    input.setTouch('jump', 1, true);
    expect(input.jumpHeld).toBe(true);

    input.clearTouch();

    expect(input.jumpHeld).toBe(false);
    expect(input.ownsPointer(1)).toBe(false);
  });
});
