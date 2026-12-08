/**
 * Decodify audio: every sound is synthesised with the Web Audio API.
 *
 * No audio files means no licensing questions and nothing to download. Sound
 * effects are tiny oscillator/noise recipes; the music is a looping chiptune
 * sequencer with a different mood per theme.
 *
 * Browsers block audio until the player interacts, so the context is created
 * lazily and resumed on the first key press or click. Everything here is
 * wrapped in try/catch: if audio is unavailable the game simply stays silent.
 *
 * Controls: `M` toggles mute (persisted in localStorage).
 */

export type Sfx =
  | 'jump'
  | 'doubleJump'
  | 'land'
  | 'coin'
  | 'stomp'
  | 'hurt'
  | 'spring'
  | 'checkpoint'
  | 'gem'
  | 'heart'
  | 'win'
  | 'lose'
  | 'fall'
  | 'whoosh'
  | 'rumble'
  | 'splash'
  | 'ui'
  | 'select'
  | 'talk'
  | 'star';

export type MusicMood = 'meadow' | 'dusk' | 'frost' | 'ember' | 'menu';

const MUTE_KEY = 'decodify.muted.v1';

/** Note name helper: semitones above A4 (440 Hz). */
const hz = (semitonesFromA4: number): number => 440 * Math.pow(2, semitonesFromA4 / 12);

interface MoodScore {
  /** Beats per minute (a "step" is a 16th note). */
  bpm: number;
  /** Root of each bar, semitones from A4. One entry per bar. */
  roots: number[];
  /** Chord intervals above the root used for the arpeggio. */
  chord: number[];
  /** Arpeggio step pattern (indices into `chord`, -1 = rest) for 16 steps. */
  arp: number[];
  lead: OscillatorType;
  bass: OscillatorType;
  /** Octave shift for the arpeggio. */
  octave: number;
}

const SCORES: Record<MusicMood, MoodScore> = {
  meadow: {
    bpm: 132,
    roots: [-9, -2, -12, -4], // C  G  A  F (low register)
    chord: [0, 4, 7, 12],
    arp: [0, 1, 2, 3, 2, 1, 2, 1, 0, 1, 2, 3, 2, 1, 3, 2],
    lead: 'square',
    bass: 'triangle',
    octave: 1,
  },
  dusk: {
    bpm: 112,
    roots: [-12, -10, -7, -10], // A  B  D  B
    chord: [0, 3, 7, 10],
    arp: [0, -1, 1, -1, 2, -1, 3, -1, 2, -1, 1, -1, 0, 1, 2, -1],
    lead: 'triangle',
    bass: 'sine',
    octave: 1,
  },
  frost: {
    bpm: 96,
    roots: [-12, -16, -9, -14],
    chord: [0, 4, 7, 11],
    arp: [0, -1, -1, 2, -1, -1, 3, -1, 1, -1, -1, 2, -1, 3, -1, -1],
    lead: 'sine',
    bass: 'sine',
    octave: 2,
  },
  ember: {
    bpm: 148,
    roots: [-19, -19, -16, -14], // D  D  F  G  (minor, driving)
    chord: [0, 3, 7, 12],
    arp: [0, 0, 2, 0, 1, 0, 3, 0, 0, 0, 2, 0, 1, 2, 3, 1],
    lead: 'sawtooth',
    bass: 'square',
    octave: 1,
  },
  menu: {
    bpm: 100,
    roots: [-9, -4, -12, -7],
    chord: [0, 4, 7, 12],
    arp: [0, -1, 1, -1, 2, -1, 1, -1, 0, -1, 1, -1, 3, -1, 2, -1],
    lead: 'triangle',
    bass: 'sine',
    octave: 1,
  },
};

class AudioManager {
  private ctx?: AudioContext;
  private master?: GainNode;
  private sfxBus?: GainNode;
  private musicBus?: GainNode;
  private noiseBuffer?: AudioBuffer;

  private _muted = false;
  private mood?: MusicMood;
  private timer?: ReturnType<typeof setInterval>;
  private nextStepTime = 0;
  private step = 0;
  private ducked = false;
  private bound = false;

  constructor() {
    try {
      this._muted = typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this._muted = false;
    }
  }

  get muted(): boolean {
    return this._muted;
  }

  /** Hook the first user gesture (to unlock audio) and the `M` mute key. */
  bind(): void {
    if (this.bound || typeof window === 'undefined') return;
    this.bound = true;
    const unlock = () => this.resume();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', (event) => {
      unlock();
      if (event.key === 'm' || event.key === 'M') this.toggleMute();
    });
  }

  resume(): void {
    try {
      if (!this.ctx) this.create();
      if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      // Audio is optional.
    }
  }

  private create(): void {
    const Ctor =
      typeof window !== 'undefined'
        ? (window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
        : undefined;
    if (!Ctor) return;

    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this._muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 0.55;
    this.sfxBus.connect(this.master);

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.28;
    this.musicBus.connect(this.master);

    // One second of white noise, reused for every whoosh / thud / splash.
    const length = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  }

  toggleMute(): boolean {
    this._muted = !this._muted;
    try {
      localStorage.setItem(MUTE_KEY, this._muted ? '1' : '0');
    } catch {
      // ignore
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this._muted ? 0 : 0.9, this.ctx.currentTime, 0.03);
    }
    return this._muted;
  }

  /** Lower the music while a menu/pause overlay is open. */
  duck(on: boolean): void {
    this.ducked = on;
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(on ? 0.09 : 0.28, this.ctx.currentTime, 0.08);
    }
  }

  /* ------------------------------------------------------------ SFX */

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.35,
    slideTo?: number,
    delay = 0,
    bus: GainNode | undefined = this.sfxBus,
  ): void {
    if (!this.ctx || !bus) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  private noise(
    duration: number,
    volume = 0.3,
    filterFrom = 2000,
    filterTo = 400,
    delay = 0,
    type: BiquadFilterType = 'lowpass',
  ): void {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const start = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(filterFrom, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, filterTo), start + duration);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    src.start(start);
    src.stop(start + duration + 0.02);
  }

  /** Play a named effect. `volume` scales it (0..1), handy for distant sounds. */
  play(name: Sfx, volume = 1): void {
    if (this._muted) return;
    try {
      if (!this.ctx) this.create();
      if (!this.ctx) return;
      const v = Math.max(0, Math.min(1, volume));
      if (v <= 0.01) return;
      switch (name) {
        case 'jump':
          this.tone(330, 0.14, 'square', 0.22 * v, 700);
          break;
        case 'doubleJump':
          this.tone(520, 0.18, 'triangle', 0.3 * v, 1250);
          this.tone(780, 0.14, 'sine', 0.18 * v, 1500, 0.04);
          break;
        case 'land':
          this.noise(0.08, 0.16 * v, 900, 200);
          break;
        case 'coin':
          this.tone(988, 0.07, 'square', 0.2 * v);
          this.tone(1319, 0.2, 'square', 0.2 * v, undefined, 0.06);
          break;
        case 'stomp':
          this.tone(320, 0.16, 'square', 0.3 * v, 90);
          this.noise(0.1, 0.25 * v, 1800, 300);
          break;
        case 'hurt':
          this.tone(260, 0.35, 'sawtooth', 0.34 * v, 60);
          this.noise(0.2, 0.22 * v, 1400, 150);
          break;
        case 'spring':
          this.tone(180, 0.28, 'triangle', 0.4 * v, 980);
          this.tone(360, 0.2, 'square', 0.12 * v, 1400, 0.05);
          break;
        case 'checkpoint':
          [523, 659, 784].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.3 * v, undefined, i * 0.09));
          break;
        case 'gem':
          [660, 880, 1109, 1319, 1760].forEach((f, i) =>
            this.tone(f, 0.18, 'triangle', 0.26 * v, undefined, i * 0.06),
          );
          break;
        case 'heart':
          this.tone(659, 0.12, 'triangle', 0.3 * v);
          this.tone(880, 0.12, 'triangle', 0.3 * v, undefined, 0.1);
          this.tone(1047, 0.3, 'triangle', 0.3 * v, undefined, 0.2);
          break;
        case 'win':
          [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
            this.tone(f, i === 6 ? 0.6 : 0.16, 'square', 0.22 * v, undefined, i * 0.12),
          );
          break;
        case 'lose':
          [392, 330, 262, 196].forEach((f, i) =>
            this.tone(f, 0.3, 'sawtooth', 0.22 * v, f * 0.9, i * 0.2),
          );
          break;
        case 'fall':
          this.tone(620, 0.55, 'sine', 0.3 * v, 50);
          break;
        case 'whoosh':
          this.noise(0.55, 0.3 * v, 300, 2600, 0, 'bandpass');
          break;
        case 'rumble':
          this.noise(0.4, 0.22 * v, 220, 90);
          break;
        case 'splash':
          this.noise(0.35, 0.3 * v, 3200, 500);
          break;
        case 'ui':
          this.tone(700, 0.05, 'square', 0.14 * v);
          break;
        case 'select':
          this.tone(880, 0.08, 'square', 0.18 * v);
          this.tone(1175, 0.1, 'square', 0.18 * v, undefined, 0.06);
          break;
        case 'talk':
          this.tone(420 + Math.random() * 120, 0.06, 'square', 0.12 * v);
          break;
        case 'star':
          this.tone(880, 0.25, 'triangle', 0.28 * v, 1760);
          break;
      }
    } catch {
      // Audio is a nicety, never a crash.
    }
  }

  /* ---------------------------------------------------------- Music */

  startMusic(mood: MusicMood): void {
    if (this.mood === mood && this.timer) return;
    this.stopMusic();
    this.mood = mood;
    try {
      if (!this.ctx) this.create();
      if (!this.ctx) return;
      this.step = 0;
      this.nextStepTime = this.ctx.currentTime + 0.12;
      this.timer = setInterval(() => this.schedule(), 40);
    } catch {
      // ignore
    }
  }

  stopMusic(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    this.mood = undefined;
  }

  private schedule(): void {
    if (!this.ctx || !this.mood) return;
    const score = SCORES[this.mood];
    const stepLength = 60 / score.bpm / 4;
    // Keep scheduling until ~0.25 s ahead; also recover if the tab was throttled.
    if (this.nextStepTime < this.ctx.currentTime - 0.5) this.nextStepTime = this.ctx.currentTime + 0.05;
    while (this.nextStepTime < this.ctx.currentTime + 0.25) {
      this.playStep(score, this.step, this.nextStepTime, stepLength);
      this.nextStepTime += stepLength;
      this.step += 1;
    }
  }

  private playStep(score: MoodScore, step: number, time: number, length: number): void {
    if (!this.ctx || !this.musicBus || this._muted) return;
    const bar = Math.floor(step / 16) % score.roots.length;
    const inBar = step % 16;
    const root = score.roots[bar] ?? 0;

    // Bass: root on the beat, octave pop on the off-beat.
    if (inBar % 4 === 0) this.note(hz(root - 12), length * 3.4, score.bass, 0.5, time);
    if (inBar % 8 === 6) this.note(hz(root), length * 1.5, score.bass, 0.3, time);

    // Arpeggio.
    const pick = score.arp[inBar] ?? -1;
    if (pick >= 0) {
      const interval = score.chord[pick % score.chord.length] ?? 0;
      this.note(hz(root + interval + 12 * score.octave), length * 1.6, score.lead, 0.22, time);
    }

    // Soft noise hat on every other 16th keeps it moving.
    if (inBar % 2 === 1 && this.mood !== 'frost' && this.mood !== 'dusk') {
      this.hat(time, 0.05);
    }
  }

  private note(freq: number, duration: number, type: OscillatorType, volume: number, time: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.05, duration));
    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  private hat(time: number, volume: number): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.05);
  }

  get isDucked(): boolean {
    return this.ducked;
  }
}

export const audio = new AudioManager();
