import { AUDIO_KEY } from '@/config/game';

/**
 * Procedural audio: every sound effect and the soundtrack are synthesised with
 * the Web Audio API at runtime.
 *
 * Why: the starter ships silent, audio files are a licensing/timing risk, and a
 * synth can never 404. There is nothing to preload and the game still boots if
 * `AudioContext` is missing (tests, old browsers, strict privacy modes).
 *
 * Browsers only allow audio after a user gesture, so `unlock()` is called from
 * the first key press / tap on the title screen.
 */

export type SfxName =
  | 'jump'
  | 'dash'
  | 'land'
  | 'coin'
  | 'shard'
  | 'stomp'
  | 'hurt'
  | 'pulse'
  | 'shoot'
  | 'bossHit'
  | 'explode'
  | 'ui'
  | 'portal'
  | 'locked'
  | 'clear'
  | 'gameover';

export type MusicMode = 'off' | 'menu' | 'sector' | 'boss';

const BPM: Record<Exclude<MusicMode, 'off'>, number> = {
  menu: 78,
  sector: 104,
  boss: 136,
};

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private mode: MusicMode = 'off';
  private timer: number | null = null;
  private step = 0;
  private nextStepTime = 0;
  private ducked = false;

  constructor() {
    try {
      if (typeof localStorage !== 'undefined') {
        this.muted = localStorage.getItem(AUDIO_KEY) === '1';
      }
    } catch {
      this.muted = false;
    }
  }

  /** Create the audio graph. Safe to call repeatedly. */
  unlock(): void {
    if (typeof window === 'undefined') return;

    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      try {
        this.ctx = new Ctor();
      } catch {
        return;
      }

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.5;
      this.sfxBus.connect(this.master);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.24;
      this.musicBus.connect(this.master);

      this.noiseBuffer = this.makeNoise(this.ctx);
    }

    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.mode !== 'off' && this.timer === null) this.startScheduler();
  }

  get isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
    }
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(AUDIO_KEY, muted ? '1' : '0');
      }
    } catch {
      // ignore
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) this.sfx('ui');
    return this.muted;
  }

  /** Lower the music while paused, without touching SFX. */
  setDucked(ducked: boolean): void {
    this.ducked = ducked;
    if (this.musicBus && this.ctx) {
      const target = ducked ? 0.07 : 0.24;
      this.musicBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
  }

  /* ------------------------------------------------------------- effects */

  sfx(name: SfxName): void {
    if (!this.ctx || !this.sfxBus || this.muted) return;
    const t = this.ctx.currentTime;
    const bus = this.sfxBus;

    switch (name) {
      case 'jump':
        this.tone(300, t, 0.11, { type: 'square', gain: 0.16, slideTo: 560 });
        break;
      case 'dash':
        this.noise(t, 0.16, { gain: 0.22, from: 1800, to: 260, q: 0.8 });
        this.tone(180, t, 0.12, { type: 'sawtooth', gain: 0.1, slideTo: 90 });
        break;
      case 'land':
        this.noise(t, 0.09, { gain: 0.12, from: 700, to: 180 });
        break;
      case 'coin':
        this.tone(900, t, 0.06, { type: 'triangle', gain: 0.15 });
        this.tone(1350, t + 0.055, 0.09, { type: 'triangle', gain: 0.12 });
        break;
      case 'shard':
        [660, 990, 1320, 1980].forEach((freq, index) => {
          this.tone(freq, t + index * 0.055, 0.14, { type: 'triangle', gain: 0.13 });
        });
        break;
      case 'stomp':
        this.noise(t, 0.12, { gain: 0.26, from: 1200, to: 140 });
        this.tone(160, t, 0.16, { type: 'sine', gain: 0.24, slideTo: 52 });
        break;
      case 'hurt':
        this.tone(240, t, 0.32, { type: 'sawtooth', gain: 0.22, slideTo: 70 });
        this.noise(t, 0.18, { gain: 0.12, from: 900, to: 200 });
        break;
      case 'pulse':
        this.tone(120, t, 0.5, { type: 'sine', gain: 0.16, slideTo: 620 });
        this.noise(t, 0.4, { gain: 0.1, from: 300, to: 3000, q: 1.2 });
        this.tone(880, t + 0.04, 0.3, { type: 'triangle', gain: 0.08, slideTo: 440 });
        break;
      case 'shoot':
        this.tone(760, t, 0.12, { type: 'square', gain: 0.09, slideTo: 240 });
        break;
      case 'bossHit':
        this.tone(90, t, 0.22, { type: 'square', gain: 0.24, slideTo: 44 });
        this.noise(t, 0.18, { gain: 0.2, from: 2200, to: 300 });
        break;
      case 'explode':
        this.noise(t, 0.7, { gain: 0.3, from: 1600, to: 60, q: 0.6 });
        this.tone(120, t, 0.5, { type: 'sine', gain: 0.2, slideTo: 30 });
        break;
      case 'ui':
        this.tone(680, t, 0.05, { type: 'square', gain: 0.08 });
        break;
      case 'portal':
        [392, 523, 659, 784, 1046].forEach((freq, index) => {
          this.tone(freq, t + index * 0.07, 0.3, { type: 'sine', gain: 0.12 });
        });
        break;
      case 'locked':
        this.tone(120, t, 0.1, { type: 'square', gain: 0.1 });
        this.tone(96, t + 0.12, 0.14, { type: 'square', gain: 0.09 });
        break;
      case 'clear':
        [523, 659, 784, 1046, 1318].forEach((freq, index) => {
          this.tone(freq, t + index * 0.09, 0.34, { type: 'triangle', gain: 0.13 });
        });
        break;
      case 'gameover':
        [392, 330, 262, 196].forEach((freq, index) => {
          this.tone(freq, t + index * 0.16, 0.36, { type: 'sawtooth', gain: 0.12 });
        });
        break;
    }

    bus.gain.setValueAtTime(0.5, t);
  }

  /* -------------------------------------------------------------- music */

  startMusic(mode: Exclude<MusicMode, 'off'>): void {
    if (this.mode === mode && this.timer !== null) return;
    this.stopMusic();
    this.mode = mode;
    if (!this.ctx) return;
    this.step = 0;
    this.nextStepTime = this.ctx.currentTime + 0.08;
    this.startScheduler();
  }

  stopMusic(): void {
    this.mode = 'off';
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private startScheduler(): void {
    if (this.timer !== null || !this.ctx) return;
    this.timer = window.setInterval(() => this.schedule(), 60);
  }

  private schedule(): void {
    if (!this.ctx || !this.musicBus || this.mode === 'off' || this.muted) return;
    const mode = this.mode;
    const stepDuration = 60 / BPM[mode] / 4;
    const lookahead = 0.2;

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(mode, this.step, this.nextStepTime, stepDuration);
      this.nextStepTime += stepDuration;
      this.step = (this.step + 1) % 64;
    }
  }

  private scheduleStep(
    mode: Exclude<MusicMode, 'off'>,
    step: number,
    time: number,
    stepDuration: number,
  ): void {
    const musicBus = this.musicBus;
    if (!musicBus) return;
    const bar = Math.floor(step / 16) % 4;

    // A minor-ish synth progression: Am / F / C / G, low and moody.
    const roots = mode === 'boss' ? [55, 58.27, 49, 61.74] : [55, 43.65, 65.41, 49];
    const root = roots[bar];

    // bass pulse on every 4th step
    if (step % 4 === 0) {
      this.tone(root, time, stepDuration * 2.4, {
        type: 'sawtooth',
        gain: mode === 'boss' ? 0.2 : 0.13,
        bus: musicBus,
        filter: 320,
      });
    }

    // pad every bar
    if (step % 16 === 0) {
      [0, 7, 12].forEach((semi, index) => {
        this.tone(root * Math.pow(2, semi / 12) * 2, time + index * 0.02, stepDuration * 14, {
          type: 'triangle',
          gain: 0.05,
          bus: musicBus,
          attack: 0.35,
          filter: 1400,
        });
      });
    }

    // arpeggio: sparse in menus, driving in the sector, relentless for the boss
    const arpChance = mode === 'menu' ? 0.3 : mode === 'boss' ? 0.85 : 0.62;
    if (step % 2 === 0 && hashUnit(step * 7 + bar) < arpChance) {
      const scale = [0, 3, 5, 7, 10, 12, 15];
      const semi = scale[Math.floor(hashUnit(step * 13 + bar * 5) * scale.length)] ?? 0;
      const freq = root * Math.pow(2, semi / 12) * (mode === 'boss' ? 2 : 4);
      this.tone(freq, time, stepDuration * 1.6, {
        type: mode === 'boss' ? 'square' : 'triangle',
        gain: mode === 'boss' ? 0.055 : 0.045,
        bus: musicBus,
        filter: 2600,
      });
    }

    // percussion
    if (step % 8 === 0 || (mode === 'boss' && step % 4 === 2)) {
      this.kick(time, musicBus, mode === 'boss' ? 0.3 : 0.18);
    }
    if (step % 8 === 4) {
      this.hat(time, musicBus, mode === 'boss' ? 0.08 : 0.05);
    }
  }

  /* ------------------------------------------------------------- helpers */

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private tone(
    frequency: number,
    when: number,
    duration: number,
    options: {
      type?: OscillatorType;
      gain?: number;
      slideTo?: number;
      bus?: AudioNode;
      attack?: number;
      filter?: number;
    } = {},
  ): void {
    if (!this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const destination = options.bus ?? this.sfxBus;
    const attack = options.attack ?? 0.006;
    const peak = options.gain ?? 0.12;

    oscillator.type = options.type ?? 'sine';
    oscillator.frequency.setValueAtTime(Math.max(20, frequency), when);
    if (options.slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(20, options.slideTo),
        when + duration,
      );
    }

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(peak, when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    if (options.filter) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = options.filter;
      oscillator.connect(filter);
      filter.connect(gain);
    } else {
      oscillator.connect(gain);
    }

    gain.connect(destination);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.05);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }

  private noise(
    when: number,
    duration: number,
    options: { gain?: number; from?: number; to?: number; q?: number; bus?: AudioNode } = {},
  ): void {
    if (!this.ctx || !this.noiseBuffer || !this.sfxBus) return;
    const ctx = this.ctx;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = options.q ?? 1;
    filter.frequency.setValueAtTime(options.from ?? 1200, when);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, options.to ?? 200), when + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.001, options.gain ?? 0.15), when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(options.bus ?? this.sfxBus);
    source.start(when);
    source.stop(when + duration + 0.02);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  private kick(when: number, bus: AudioNode, gainValue: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(150, when);
    oscillator.frequency.exponentialRampToValueAtTime(42, when + 0.16);
    gain.gain.setValueAtTime(gainValue, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.24);
    oscillator.connect(gain);
    gain.connect(bus);
    oscillator.start(when);
    oscillator.stop(when + 0.3);
  }

  private hat(when: number, bus: AudioNode, gainValue: number): void {
    this.noise(when, 0.05, { gain: gainValue, from: 9000, to: 6000, q: 0.7, bus });
  }
}

/** Cheap deterministic 0..1 hash for note choices. */
function hashUnit(value: number): number {
  const x = Math.sin(value * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export const audio = new AudioEngine();
