/**
 * Framework-free relay channel state for a single level attempt.
 *
 * Intentionally has zero Phaser imports so unit tests can run in plain Node.
 */

export interface RelayActivationResult {
  activated: boolean;
  channel: string;
  count: number;
}

export interface RelayDeactivationResult {
  deactivated: boolean;
  channel: string;
  count: number;
}

/** Normalize a raw channel value into a trimmed string (or '' if invalid). */
export function normalizeChannel(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Normalize a gate's required switch count to a positive safe integer (default 1). */
export function normalizeRequiredCount(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : 1;
}

/** Normalize an optional capacitor duration in milliseconds to a positive safe integer or null. */
export function normalizeDurationMs(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : null;
}

/** Tracks per-attempt switch activations, latches, and channel subscribers. */
export class RelayState {
  private readonly counts = new Map<string, number>();
  private readonly activatedSwitches = new Map<string, string>();
  private readonly latchedChannels = new Set<string>();
  private readonly listeners = new Map<string, Set<(count: number) => void>>();

  /**
   * Record an activation for `switchId` on `rawChannel`.
   * Each `switchId` counts at most once while active; empty channels are ignored.
   */
  activate(
    switchId: string,
    rawChannel: unknown,
    _durationMs?: number | null,
  ): RelayActivationResult {
    const channel = normalizeChannel(rawChannel);
    if (!channel) {
      return { activated: false, channel: '', count: 0 };
    }

    const current = this.counts.get(channel) ?? 0;
    if (this.activatedSwitches.has(switchId)) {
      return { activated: false, channel, count: current };
    }

    this.activatedSwitches.set(switchId, channel);
    const count = current + 1;
    this.counts.set(channel, count);
    this.notify(channel, count);

    return { activated: true, channel, count };
  }

  /**
   * Expire or deactivate `switchId` on `rawChannel` (if provided, else its recorded channel).
   * Ignored when the channel is already latched.
   */
  deactivate(switchId: string, rawChannel?: unknown): RelayDeactivationResult {
    const channel =
      rawChannel !== undefined
        ? normalizeChannel(rawChannel)
        : (this.activatedSwitches.get(switchId) ?? '');

    if (!channel) {
      return { deactivated: false, channel: '', count: 0 };
    }

    const current = this.counts.get(channel) ?? 0;
    const recordedChannel = this.activatedSwitches.get(switchId);
    if (!recordedChannel || recordedChannel !== channel || this.latchedChannels.has(channel)) {
      return { deactivated: false, channel, count: current };
    }

    this.activatedSwitches.delete(switchId);
    const count = Math.max(0, current - 1);
    if (count === 0) {
      this.counts.delete(channel);
    } else {
      this.counts.set(channel, count);
    }
    this.notify(channel, count);

    return { deactivated: true, channel, count };
  }

  /** Latch `rawChannel` so active switches on it can no longer expire or deactivate. */
  latchChannel(rawChannel: unknown): void {
    const channel = normalizeChannel(rawChannel);
    if (channel) {
      this.latchedChannels.add(channel);
    }
  }

  /** Whether `rawChannel` has been latched open during this attempt. */
  isLatched(rawChannel: unknown): boolean {
    const channel = normalizeChannel(rawChannel);
    return channel ? this.latchedChannels.has(channel) : false;
  }

  /** Return the current active switch count for `rawChannel`. */
  getCount(rawChannel: unknown): number {
    const channel = normalizeChannel(rawChannel);
    if (!channel) return 0;
    return this.counts.get(channel) ?? 0;
  }

  /** Subscribe to count updates on `rawChannel`. Returns an unsubscribe callback. */
  subscribe(rawChannel: unknown, listener: (count: number) => void): () => void {
    const channel = normalizeChannel(rawChannel);
    if (!channel) return () => {};

    let channelListeners = this.listeners.get(channel);
    if (!channelListeners) {
      channelListeners = new Set();
      this.listeners.set(channel, channelListeners);
    }
    channelListeners.add(listener);

    return () => {
      channelListeners.delete(listener);
      if (channelListeners.size === 0) {
        this.listeners.delete(channel);
      }
    };
  }

  /** Clear all counts, latches, and activated switch history for a fresh attempt. */
  reset(): void {
    this.counts.clear();
    this.activatedSwitches.clear();
    this.latchedChannels.clear();
  }

  private notify(channel: string, count: number): void {
    const channelListeners = this.listeners.get(channel);
    if (!channelListeners) return;
    for (const listener of [...channelListeners]) {
      listener(count);
    }
  }
}
