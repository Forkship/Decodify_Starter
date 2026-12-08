import { describe, expect, it, vi } from 'vitest';
import {
  RelayState,
  normalizeChannel,
  normalizeRequiredCount,
} from '@/entities/RelayState';

describe('normalizeChannel', () => {
  it('trims valid channel strings and preserves non-empty values', () => {
    expect(normalizeChannel('A')).toBe('A');
    expect(normalizeChannel('  T  ')).toBe('T');
    expect(normalizeChannel('\tB\n')).toBe('B');
  });

  it('returns empty string for blank or non-string inputs', () => {
    expect(normalizeChannel('')).toBe('');
    expect(normalizeChannel('   ')).toBe('');
    expect(normalizeChannel(undefined)).toBe('');
    expect(normalizeChannel(null)).toBe('');
    expect(normalizeChannel(2)).toBe('');
    expect(normalizeChannel(true)).toBe('');
    expect(normalizeChannel({ channel: 'A' })).toBe('');
  });
});

describe('normalizeRequiredCount', () => {
  it('returns positive safe integers unchanged', () => {
    expect(normalizeRequiredCount(1)).toBe(1);
    expect(normalizeRequiredCount(2)).toBe(2);
    expect(normalizeRequiredCount(5)).toBe(5);
  });

  it('defaults invalid, non-positive, fractional, or non-number values to 1', () => {
    expect(normalizeRequiredCount(undefined)).toBe(1);
    expect(normalizeRequiredCount(null)).toBe(1);
    expect(normalizeRequiredCount(0)).toBe(1);
    expect(normalizeRequiredCount(-1)).toBe(1);
    expect(normalizeRequiredCount(1.5)).toBe(1);
    expect(normalizeRequiredCount('2')).toBe(1);
    expect(normalizeRequiredCount(Number.NaN)).toBe(1);
    expect(normalizeRequiredCount(Number.POSITIVE_INFINITY)).toBe(1);
    expect(normalizeRequiredCount(Number.MAX_SAFE_INTEGER + 1)).toBe(1);
  });
});

describe('RelayState', () => {
  it('counts a single switch once and rejects repeated contact on the same switchId', () => {
    const state = new RelayState();

    expect(state.getCount('A')).toBe(0);
    expect(state.activate('sw-a1', 'A')).toEqual({
      activated: true,
      channel: 'A',
      count: 1,
    });
    expect(state.getCount('A')).toBe(1);

    expect(state.activate('sw-a1', 'A')).toEqual({
      activated: false,
      channel: 'A',
      count: 1,
    });
    expect(state.activate('sw-a1', ' A ')).toEqual({
      activated: false,
      channel: 'A',
      count: 1,
    });
    expect(state.getCount('A')).toBe(1);
  });

  it('isolates counts across channels A, B, and T', () => {
    const state = new RelayState();

    expect(state.activate('sw-a', 'A')).toEqual({
      activated: true,
      channel: 'A',
      count: 1,
    });
    expect(state.getCount('A')).toBe(1);
    expect(state.getCount('B')).toBe(0);
    expect(state.getCount('T')).toBe(0);

    expect(state.activate('sw-b', 'B')).toEqual({
      activated: true,
      channel: 'B',
      count: 1,
    });
    expect(state.activate('sw-t1', 'T')).toEqual({
      activated: true,
      channel: 'T',
      count: 1,
    });

    expect(state.getCount('A')).toBe(1);
    expect(state.getCount('B')).toBe(1);
    expect(state.getCount('T')).toBe(1);
  });

  it('reaches multi-switch threshold (0 -> 1 -> 2) regardless of activation order', () => {
    const orderOne = new RelayState();
    const listenerOne = vi.fn();
    orderOne.subscribe('T', listenerOne);

    expect(orderOne.getCount('T')).toBe(0);
    expect(orderOne.activate('t1', 'T')).toEqual({ activated: true, channel: 'T', count: 1 });
    expect(orderOne.activate('t2', 'T')).toEqual({ activated: true, channel: 'T', count: 2 });
    expect(orderOne.getCount('T')).toBe(2);
    expect(listenerOne.mock.calls.map(([count]) => count)).toContain(1);
    expect(listenerOne.mock.calls.at(-1)).toEqual([2]);

    const orderTwo = new RelayState();
    const listenerTwo = vi.fn();
    orderTwo.subscribe('T', listenerTwo);

    expect(orderTwo.getCount('T')).toBe(0);
    expect(orderTwo.activate('t2', 'T')).toEqual({ activated: true, channel: 'T', count: 1 });
    expect(orderTwo.activate('t1', 'T')).toEqual({ activated: true, channel: 'T', count: 2 });
    expect(orderTwo.getCount('T')).toBe(2);
    expect(listenerTwo.mock.calls.map(([count]) => count)).toContain(1);
    expect(listenerTwo.mock.calls.at(-1)).toEqual([2]);
  });

  it('rejects empty or invalid channels', () => {
    const state = new RelayState();
    const listener = vi.fn();
    const unsub = state.subscribe('', listener);

    expect(state.activate('sw-empty', '')).toEqual({
      activated: false,
      channel: '',
      count: 0,
    });
    expect(state.activate('sw-spaces', '   ')).toEqual({
      activated: false,
      channel: '',
      count: 0,
    });
    expect(state.activate('sw-null', null)).toEqual({
      activated: false,
      channel: '',
      count: 0,
    });
    expect(state.activate('sw-undef', undefined)).toEqual({
      activated: false,
      channel: '',
      count: 0,
    });
    expect(state.getCount('')).toBe(0);
    expect(state.getCount('   ')).toBe(0);
    expect(listener).not.toHaveBeenCalled();

    unsub();
  });

  it('notifies only matching channel subscribers and supports unsubscribe', () => {
    const state = new RelayState();
    const onA = vi.fn();
    const onB = vi.fn();

    const unsubA = state.subscribe(' A ', onA);
    state.subscribe('B', onB);

    state.activate('sw-a1', 'A');
    expect(onA).toHaveBeenCalledWith(1);
    expect(onB).not.toHaveBeenCalled();

    unsubA();
    state.activate('sw-a2', 'A');
    expect(onA).toHaveBeenCalledTimes(1);

    state.activate('sw-b1', 'B');
    expect(onB).toHaveBeenCalledWith(1);
  });

  it('clears counts and activated switch history on reset()', () => {
    const state = new RelayState();

    expect(state.activate('sw-a1', 'A')).toEqual({
      activated: true,
      channel: 'A',
      count: 1,
    });
    expect(state.activate('sw-t1', 'T')).toEqual({
      activated: true,
      channel: 'T',
      count: 1,
    });

    state.reset();

    expect(state.getCount('A')).toBe(0);
    expect(state.getCount('T')).toBe(0);
    expect(state.activate('sw-a1', 'A')).toEqual({
      activated: true,
      channel: 'A',
      count: 1,
    });
  });
});
