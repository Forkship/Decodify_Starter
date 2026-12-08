/**
 * Procedural synth sound effects. No audio files, no licences: every sound is
 * a few oscillators and a noise burst built with the Web Audio API.
 *
 * Safety rules:
 *  - the AudioContext is created on the first key press or tap, never before,
 *    so browsers do not complain about autoplay;
 *  - every call is wrapped so a missing or broken audio stack can never throw
 *    into game code (and in Node/tests it is simply a no-op);
 *  - `M` toggles mute; the choice is saved in localStorage.
 */

export type SfxName =
  | 'jump'
  | 'coin'
  | 'stomp'
  | 'hurt'
  | 'death'
  | 'checkpoint'
  | 'goal'
  | 'spring'
  | 'select'
  | 'confirm'
  | 'deny'
  | 'dash'
  | 'phase'
  | 'shoot'
  | 'land'
  | 'refill'
  | 'charge'
  | 'zap';

export const MUTE_KEY = 'decodify.muted.v1';

type Wave = OscillatorType;

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function detectStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export class Synth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastPlayed = new Map<SfxName, number>();
  private _muted: boolean;
  private musicWanted = false;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicGain: GainNode | null = null;
  private musicStep = 0;
  private musicNext = 0;

  constructor(private storage: StorageLike | null = detectStorage()) {
    this._muted = this.readMuted();
  }

  get muted(): boolean {
    return this._muted;
  }

  get ready(): boolean {
    return this.ctx !== null;
  }

  /** Create or resume the audio context. Call from a user gesture. */
  unlock(): void {
    try {
      if (typeof window === 'undefined') return;
      if (!this.ctx) {
        const Ctor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this._muted ? 0 : 0.32;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined);
      if (this.musicWanted) this.startScheduler();
    } catch {
      this.ctx = null;
      this.master = null;
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this._muted);
    return this._muted;
  }

  setMuted(muted: boolean): void {
    this._muted = muted;
    try {
      this.storage?.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Private mode: the setting just will not persist.
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.32, this.ctx.currentTime, 0.02);
    }
  }

  /** Play a named effect. Never throws; does nothing when muted or locked. */
  play(name: SfxName, pitch = 1): void {
    if (this._muted || !this.ctx || !this.master) return;
    // Rate-limit identical sounds so a burst of pickups does not clip.
    const now = this.ctx.currentTime;
    const last = this.lastPlayed.get(name) ?? -1;
    if (now - last < 0.03) return;
    this.lastPlayed.set(name, now);

    try {
      this.render(name, pitch);
    } catch {
      // Audio is decoration; never let it break the game.
    }
  }

  get musicPlaying(): boolean {
    return this.musicTimer !== null;
  }

  /**
   * Start the background loop. Safe to call repeatedly; before the first
   * gesture it only remembers the wish and starts on unlock.
   */
  startMusic(): void {
    this.musicWanted = true;
    this.startScheduler();
  }

  stopMusic(): void {
    this.musicWanted = false;
    if (this.musicTimer !== null) clearInterval(this.musicTimer);
    this.musicTimer = null;
    try {
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
        const old = this.musicGain;
        setTimeout(() => old.disconnect(), 600);
      }
    } catch {
      // ignore
    }
    this.musicGain = null;
  }

  private startScheduler(): void {
    if (this.musicTimer !== null || !this.ctx || !this.master) return;
    try {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.55;
      this.musicGain.connect(this.master);
      this.musicStep = 0;
      this.musicNext = this.ctx.currentTime + 0.1;
      this.musicTimer = setInterval(() => this.scheduleMusic(), 90);
    } catch {
      this.musicTimer = null;
    }
  }

  /** Look-ahead scheduler: queue the notes of the next ~0.3 s. */
  private scheduleMusic(): void {
    const ctx = this.ctx;
    const out = this.musicGain;
    if (!ctx || !out) return;
    const stepLen = 60 / 112 / 4; // sixteenth notes at 112 BPM
    // A throttled background tab must not dump a burst of late notes.
    if (this.musicNext < ctx.currentTime) this.musicNext = ctx.currentTime + 0.05;
    try {
      while (this.musicNext < ctx.currentTime + 0.3) {
        this.musicNote(this.musicStep, this.musicNext, stepLen, out);
        this.musicNext += stepLen;
        this.musicStep = (this.musicStep + 1) % 64;
      }
    } catch {
      // Audio is decoration; never let it break the game.
    }
  }

  private musicNote(step: number, time: number, len: number, out: GainNode): void {
    // Am - F - C - G, one bar each.
    const roots = [110, 87.31, 130.81, 98];
    const root = roots[Math.floor(step / 16)];
    const s = step % 16;
    if ([0, 3, 6, 8, 11, 14].includes(s)) {
      this.voice(root / 2, time, len * 1.6, 'square', 0.05, out, 600);
    }
    const arp = [1, 1.5, 2, 2.4, 2, 1.5];
    if (s % 2 === 0) {
      const ratio = arp[(s / 2) % arp.length];
      this.voice(root * 2 * ratio, time, len * 0.9, 'triangle', 0.035, out, 2600);
    }
    if (s === 4 || s === 12) this.hat(time, out);
  }

  private voice(
    freq: number,
    time: number,
    dur: number,
    type: Wave,
    vol: number,
    out: GainNode,
    cutoff: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(filter).connect(gain).connect(out);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private hat(time: number, out: GainNode): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (!this.noiseBuffer) this.noise(0.001, 0.0001, 100);
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.03, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    src.connect(filter).connect(gain).connect(out);
    src.start(time);
    src.stop(time + 0.07);
  }

  private render(name: SfxName, p: number): void {
    switch (name) {
      case 'jump':
        this.tone(330 * p, 620 * p, 0.12, 'square', 0.16);
        break;
      case 'land':
        this.noise(0.05, 0.12, 900);
        break;
      case 'coin':
        this.tone(988 * p, 988 * p, 0.06, 'square', 0.13);
        this.tone(1480 * p, 1480 * p, 0.14, 'square', 0.13, 0.055);
        break;
      case 'stomp':
        this.tone(420, 90, 0.14, 'square', 0.22);
        this.noise(0.08, 0.18, 1800);
        break;
      case 'hurt':
        this.tone(300, 120, 0.22, 'sawtooth', 0.2);
        break;
      case 'death':
        this.tone(520, 60, 0.55, 'sawtooth', 0.22);
        this.noise(0.35, 0.16, 1200);
        break;
      case 'checkpoint':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.12, 'triangle', 0.2, i * 0.07));
        break;
      case 'goal':
        [523, 659, 784, 1047, 1319].forEach((f, i) =>
          this.tone(f, f, 0.2, 'square', 0.13, i * 0.09),
        );
        this.tone(1047, 1047, 0.5, 'triangle', 0.18, 0.45);
        break;
      case 'spring':
        this.tone(180, 900, 0.22, 'triangle', 0.24);
        break;
      case 'select':
        this.tone(660, 660, 0.04, 'square', 0.1);
        break;
      case 'confirm':
        this.tone(660, 660, 0.06, 'square', 0.12);
        this.tone(990, 990, 0.1, 'square', 0.12, 0.06);
        break;
      case 'deny':
        this.tone(160, 120, 0.16, 'square', 0.16);
        break;
      case 'dash':
        this.noise(0.16, 0.2, 3200);
        this.tone(900, 300, 0.14, 'sawtooth', 0.1);
        break;
      case 'phase':
        this.tone(240 * p, 480 * p, 0.08, 'square', 0.12);
        this.tone(480 * p, 240 * p, 0.08, 'square', 0.08, 0.06);
        break;
      case 'refill':
        this.tone(1320, 1320, 0.05, 'triangle', 0.16);
        this.tone(1760, 1760, 0.09, 'triangle', 0.16, 0.05);
        break;
      case 'charge':
        this.tone(220, 880, 0.5, 'sawtooth', 0.06);
        break;
      case 'zap':
        this.noise(0.12, 0.08, 5000);
        this.tone(1800, 1400, 0.08, 'square', 0.05);
        break;
      case 'shoot':
        this.tone(1200, 200, 0.18, 'square', 0.12);
        break;
    }
  }

  private tone(
    from: number,
    to: number,
    duration: number,
    type: Wave,
    volume: number,
    delay = 0,
  ): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, from), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  private noise(duration: number, volume: number, cutoff: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    if (!this.noiseBuffer) {
      const length = Math.floor(ctx.sampleRate * 0.6);
      this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    }
    const start = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter).connect(gain).connect(master);
    source.start(start);
    source.stop(start + duration + 0.02);
  }

  private readMuted(): boolean {
    try {
      return this.storage?.getItem(MUTE_KEY) === '1';
    } catch {
      return false;
    }
  }
}

export const sfx = new Synth();

/**
 * Install the global audio hooks once: unlock on the first gesture, `M` to
 * mute. `onMuteChange` lets the HUD show a toast.
 */
export function installAudioHooks(onMuteChange: (muted: boolean) => void): void {
  if (typeof window === 'undefined') return;
  const unlock = () => sfx.unlock();
  window.addEventListener('keydown', unlock);
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', (event) => {
    if (event.code !== 'KeyM' || event.repeat) return;
    onMuteChange(sfx.toggleMute());
  });
}
