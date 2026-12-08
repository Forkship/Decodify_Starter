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

/** Normalize a raw channel value into a trimmed string (or '' if invalid). */
export function normalizeChannel(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Normalize a gate's required switch count to a positive safe integer (default 1). */
export function normalizeRequiredCount(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : 1;
}

/** Tracks per-attempt switch activations and notifies channel subscribers. */
export class RelayState {
  private readonly counts = new Map<string, number>();
  private readonly activatedSwitchIds = new Set<string>();
  private readonly listeners = new Map<string, Set<(count: number) => void>>();

  /**
   * Record an activation for `switchId` on `rawChannel`.
   * Each `switchId` counts at most once per attempt; empty channels are ignored.
   */
  activate(switchId: string, rawChannel: unknown): RelayActivationResult {
    const channel = normalizeChannel(rawChannel);
    if (!channel) {
      return { activated: false, channel: '', count: 0 };
    }

    const current = this.counts.get(channel) ?? 0;
    if (this.activatedSwitchIds.has(switchId)) {
      return { activated: false, channel, count: current };
    }

    this.activatedSwitchIds.add(switchId);
    const count = current + 1;
    this.counts.set(channel, count);

    const channelListeners = this.listeners.get(channel);
    if (channelListeners) {
      for (const listener of [...channelListeners]) {
        listener(count);
      }
    }

    return { activated: true, channel, count };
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

  /** Clear all counts and activated switch history for a fresh attempt. */
  reset(): void {
    this.counts.clear();
    this.activatedSwitchIds.clear();
  }
}
