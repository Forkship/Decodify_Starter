/**
 * Audio: effects are synthesised with the Web Audio API, plus a few recorded
 * clips from public/audio. If a clip is missing the synth version plays, and if
 * audio is unavailable every call is a safe no-op.
 *
 *   audio.play('jump')      one-shot effect, rate-limited per name
 *   audio.music('forest')   quiet looping arpeggio per region
 *   M                       mute / unmute (remembered in localStorage)
 */

export type SfxName =
  | 'jump'
  | 'land'
  | 'coin'
  | 'crystal'
  | 'stomp'
  | 'hurt'
  | 'dash'
  | 'switch'
  | 'gate'
  | 'checkpoint'
  | 'rock'
  | 'laser'
  | 'complete'
  | 'hit'
  | 'slash'
  | 'heavy'
  | 'fire'
  | 'power'
  | 'buy'
  | 'deny'
  | 'roar'
  | 'shield'
  | 'souls'
  | 'flip'
  | 'gameover'
  | 'bossintro';

/** Recorded clips (public/audio) and the volume each plays at. */
const CLIPS: Record<string, { file: string; volume: number }> = {
  ambient: { file: 'ambient.mp3', volume: 0.5 },
  power: { file: 'power-up.mp3', volume: 0.8 },
  gameover: { file: 'game-over.mp3', volume: 0.8 },
  bossintro: { file: 'boss-intro.mp3', volume: 0.9 },
};

const MUTE_KEY = 'decodify.muted.v1';

/** Semitone patterns per music mood. */
const MUSIC: Record<string, { root: number; scale: number[]; bpm: number }> = {
  menu: { root: 57, scale: [0, 4, 7, 12, 7, 4], bpm: 92 },
  meadow: { root: 60, scale: [0, 4, 7, 9, 7, 4], bpm: 108 },
  dusk: { root: 57, scale: [0, 3, 7, 10, 7, 3], bpm: 100 },
  forest: { root: 55, scale: [0, 3, 7, 10, 12, 10, 7, 3], bpm: 96 },
  crystal: { root: 52, scale: [0, 7, 12, 15, 12, 7, 3, 7], bpm: 88 },
  sky: { root: 62, scale: [0, 4, 7, 11, 14, 11, 7, 4], bpm: 116 },
  garden: { root: 64, scale: [0, 4, 7, 11, 12, 11, 7, 4], bpm: 104 },
  mushroom: { root: 50, scale: [0, 3, 7, 10, 7, 3, 12, 10], bpm: 94 },
  boss: { root: 45, scale: [0, 1, 7, 8, 0, 3, 7, 10], bpm: 132 },
};

const midi = (n: number): number => 440 * Math.pow(2, (n - 69) / 12);

class AudioSystem {
  muted = false;

  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private last = new Map<string, number>();
  private clips = new Map<string, AudioBuffer>();
  private intro: AudioBufferSourceNode | null = null;
  private ambient: AudioBufferSourceNode | null = null;
  private mood = '';
  private step = 0;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    if (typeof window === 'undefined') return;
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
    const unlock = (): void => this.unlock();
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', (event) => {
      if (event.code === 'KeyM' && !event.repeat) this.toggleMute();
    });
  }

  /** Browsers only allow audio after a user gesture; create/resume lazily. */
  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.5;
        this.master.connect(this.ctx.destination);
        if (this.mood) this.startLoop();
        void this.loadClips();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute(): void {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // private mode: the choice just will not persist
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.5, this.ctx.currentTime, 0.02);
    }
  }

  /** Switch the background loop. Safe to call before audio is unlocked. */
  music(mood: string): void {
    const next = mood in MUSIC ? mood : 'meadow';
    if (next === this.mood && (this.timer || this.ambient)) return;
    this.mood = next;
    this.step = 0;
    if (this.ctx) this.startLoop();
  }

  play(name: SfxName): void {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const gap = name === 'laser' ? 0.4 : 0.05;
    if (now - (this.last.get(name) ?? -1) < gap) return;
    this.last.set(name, now);

    if (this.clips.has(name)) {
      const src = this.playClip(name);
      if (name === 'bossintro') this.intro = src;
      return;
    }

    switch (name) {
      case 'jump':
        this.tone(330, 0.13, 'square', 0.1, 560);
        break;
      case 'land':
        this.noise(0.05, 0.05, 900);
        break;
      case 'coin':
        this.tone(988, 0.07, 'square', 0.08);
        this.tone(1319, 0.14, 'square', 0.08, undefined, 0.06);
        break;
      case 'crystal':
        this.tone(880, 0.12, 'triangle', 0.14);
        this.tone(1175, 0.12, 'triangle', 0.12, undefined, 0.08);
        this.tone(1760, 0.3, 'triangle', 0.12, undefined, 0.16);
        break;
      case 'stomp':
        this.tone(220, 0.12, 'square', 0.12, 90);
        this.noise(0.08, 0.08, 1200);
        break;
      case 'hurt':
        this.tone(260, 0.3, 'sawtooth', 0.13, 70);
        break;
      case 'dash':
        this.noise(0.16, 0.1, 2400, 600);
        this.tone(180, 0.14, 'sawtooth', 0.05, 520);
        break;
      case 'switch':
        this.tone(440, 0.08, 'square', 0.1);
        this.tone(660, 0.08, 'square', 0.1, undefined, 0.07);
        this.tone(880, 0.2, 'triangle', 0.14, undefined, 0.14);
        break;
      case 'gate':
        this.tone(110, 0.5, 'sawtooth', 0.09, 220);
        this.noise(0.4, 0.06, 500);
        break;
      case 'checkpoint':
        this.tone(523, 0.1, 'triangle', 0.13);
        this.tone(784, 0.18, 'triangle', 0.13, undefined, 0.09);
        break;
      case 'rock':
        this.noise(0.22, 0.14, 350);
        this.tone(70, 0.2, 'square', 0.1, 40);
        break;
      case 'laser':
        this.tone(1200, 0.16, 'sawtooth', 0.05, 300);
        break;
      case 'hit':
        this.noise(0.07, 0.1, 2200);
        this.tone(300, 0.07, 'square', 0.09, 150);
        break;
      case 'slash':
        this.noise(0.1, 0.07, 3800, 900);
        break;
      case 'heavy':
        this.noise(0.22, 0.12, 1800, 300);
        this.tone(110, 0.2, 'sawtooth', 0.1, 55);
        break;
      case 'fire':
        this.noise(0.25, 0.08, 1500, 400);
        this.tone(440, 0.22, 'sawtooth', 0.06, 880);
        break;
      case 'power':
        [392, 523, 659, 784, 988].forEach((f, i) =>
          this.tone(f, 0.24, 'triangle', 0.12, undefined, i * 0.06),
        );
        break;
      case 'buy':
        this.tone(1047, 0.07, 'square', 0.08);
        this.tone(1568, 0.16, 'square', 0.08, undefined, 0.07);
        break;
      case 'deny':
        this.tone(160, 0.14, 'square', 0.1, 110);
        break;
      case 'roar':
        this.tone(90, 0.7, 'sawtooth', 0.14, 45);
        this.noise(0.6, 0.1, 700, 200);
        break;
      case 'shield':
        this.tone(880, 0.18, 'sine', 0.1, 1320);
        this.tone(1320, 0.3, 'sine', 0.08, undefined, 0.1);
        break;
      case 'souls':
        this.tone(1319, 0.05, 'sine', 0.06);
        break;
      case 'gameover':
        this.tone(330, 0.8, 'triangle', 0.14, 80);
        break;
      case 'bossintro':
        break;
      case 'flip':
        this.tone(500, 0.06, 'square', 0.06, 700);
        break;
      case 'complete':
        [523, 659, 784, 1047].forEach((f, i) =>
          this.tone(f, 0.22, 'triangle', 0.14, undefined, i * 0.11),
        );
        this.tone(1319, 0.6, 'triangle', 0.14, undefined, 0.5);
        break;
    }
  }

  /* ------------------------------------------------------------ internals */

  private async loadClips(): Promise<void> {
    const ctx = this.ctx;
    if (!ctx) return;
    await Promise.all(
      Object.entries(CLIPS).map(async ([name, clip]) => {
        try {
          const res = await fetch(`${import.meta.env.BASE_URL}audio/${clip.file}`);
          if (!res.ok) return;
          this.clips.set(name, await ctx.decodeAudioData(await res.arrayBuffer()));
        } catch {
          // Missing or undecodable clip: the synth version plays instead.
        }
      }),
    );
    if (this.mood) this.startLoop();
  }

  private playClip(name: string, loop = false): AudioBufferSourceNode | null {
    const buffer = this.clips.get(name);
    if (!buffer || !this.ctx || !this.master) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = loop;
    const gain = this.ctx.createGain();
    gain.gain.value = CLIPS[name]?.volume ?? 1;
    src.connect(gain).connect(this.master);
    src.start();
    return src;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    slideTo?: number,
    delay = 0,
  ): void {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private noise(duration: number, volume: number, cutoff: number, cutoffEnd?: number): void {
    if (!this.ctx || !this.master) return;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const t0 = this.ctx.currentTime;
    filter.frequency.setValueAtTime(cutoff, t0);
    if (cutoffEnd) filter.frequency.exponentialRampToValueAtTime(cutoffEnd, t0 + duration);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  private startLoop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    // The long boss intro must not outlive the fight.
    if (this.mood !== 'boss') {
      this.intro?.stop();
      this.intro = null;
    }
    // The recorded ambience plays everywhere except boss fights.
    if (this.mood !== 'boss' && this.clips.has('ambient')) {
      this.ambient ??= this.playClip('ambient', true);
      return;
    }
    this.ambient?.stop();
    this.ambient = null;
    const def = MUSIC[this.mood];
    if (!def) return;
    const stepMs = 60000 / def.bpm / 2;
    this.timer = setInterval(() => this.tick(), stepMs);
  }

  private tick(): void {
    if (!this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return;
    const def = MUSIC[this.mood];
    if (!def) return;
    const note = def.root + 12 + (def.scale[this.step % def.scale.length] ?? 0);
    this.tone(midi(note), 0.32, 'triangle', 0.035);
    if (this.step % 8 === 0) this.tone(midi(def.root - 12), 0.9, 'sine', 0.06);
    if (this.step % 8 === 4) this.tone(midi(def.root - 5), 0.6, 'sine', 0.045);
    this.step += 1;
  }
}

export const audio = new AudioSystem();
