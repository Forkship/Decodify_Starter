import { bus } from '@/core/EventBus';

export type SfxName =
  | 'jump'
  | 'coin'
  | 'stomp'
  | 'hurt'
  | 'dash'
  | 'win'
  | 'unlock'
  | 'portal'
  | 'crystal'
  | 'crumbleWarn'
  | 'crumbleFall';

const MUTE_KEY = 'decodify.muted.v1';

type AudioWindow = Window & {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
};

interface ToneSpec {
  type: OscillatorType;
  fromHz: number;
  toHz?: number;
  duration: number;
  gain: number;
  offset?: number;
}

let ctx: AudioContext | null = null;
let muted = loadMuted();

function loadMuted(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveMuted(value: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    // Ignore storage errors (private mode / quota / Node).
  }
}

function getContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    if (ctx && ctx.state !== 'closed') return ctx;
    const w = window as AudioWindow;
    const AudioCtor = w.AudioContext ?? w.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
    return ctx;
  } catch {
    return null;
  }
}

function unlockAudio(): void {
  try {
    const audio = getContext();
    if (!audio) return;
    if (audio.state === 'suspended') {
      void audio.resume().catch(() => {});
    }
  } catch {
    // Ignore if browser blocks audio.
  }
}

function tone(audio: AudioContext, spec: ToneSpec): void {
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const t0 = audio.currentTime + (spec.offset ?? 0);
  const t1 = t0 + spec.duration;
  const attack = Math.min(0.01, spec.duration * 0.25);

  osc.type = spec.type;
  osc.frequency.setValueAtTime(Math.max(1, spec.fromHz), t0);
  if (spec.toHz !== undefined && spec.toHz !== spec.fromHz) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, spec.toHz), t1);
  }

  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.linearRampToValueAtTime(spec.gain, t0 + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t1);

  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start(t0);
  osc.stop(t1 + 0.01);
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  saveMuted(muted);
  if (!muted) unlockAudio();
}

export function toggleMute(): boolean {
  setMuted(!muted);
  return muted;
}

export function playSfx(name: SfxName): void {
  if (muted) return;
  try {
    const audio = getContext();
    if (!audio || audio.state === 'closed') return;
    if (audio.state === 'suspended') {
      void audio.resume().catch(() => {});
    }

    switch (name) {
      case 'jump':
        tone(audio, { type: 'triangle', fromHz: 260, toHz: 560, duration: 0.11, gain: 0.16 });
        break;
      case 'coin':
        tone(audio, { type: 'square', fromHz: 987.77, duration: 0.055, gain: 0.09 });
        tone(audio, {
          type: 'square',
          fromHz: 1318.51,
          duration: 0.14,
          gain: 0.09,
          offset: 0.055,
        });
        break;
      case 'stomp':
        tone(audio, { type: 'triangle', fromHz: 280, toHz: 90, duration: 0.11, gain: 0.22 });
        break;
      case 'hurt':
        tone(audio, { type: 'sawtooth', fromHz: 220, toHz: 75, duration: 0.18, gain: 0.15 });
        break;
      case 'dash':
        tone(audio, { type: 'triangle', fromHz: 520, toHz: 160, duration: 0.09, gain: 0.14 });
        break;
      case 'win':
        tone(audio, { type: 'triangle', fromHz: 523.25, duration: 0.09, gain: 0.16, offset: 0 });
        tone(audio, { type: 'triangle', fromHz: 659.25, duration: 0.09, gain: 0.16, offset: 0.075 });
        tone(audio, { type: 'triangle', fromHz: 783.99, duration: 0.09, gain: 0.16, offset: 0.15 });
        tone(audio, { type: 'triangle', fromHz: 1046.5, duration: 0.22, gain: 0.18, offset: 0.225 });
        break;
      case 'unlock':
        tone(audio, { type: 'triangle', fromHz: 587.33, duration: 0.06, gain: 0.12, offset: 0 });
        tone(audio, { type: 'triangle', fromHz: 783.99, duration: 0.07, gain: 0.12, offset: 0.055 });
        tone(audio, { type: 'triangle', fromHz: 1174.66, duration: 0.14, gain: 0.13, offset: 0.115 });
        break;
      case 'portal':
        tone(audio, { type: 'sine', fromHz: 330, toHz: 880, duration: 0.18, gain: 0.14 });
        tone(audio, {
          type: 'triangle',
          fromHz: 660,
          toHz: 1320,
          duration: 0.16,
          gain: 0.09,
          offset: 0.035,
        });
        break;
      case 'crystal':
        tone(audio, { type: 'sine', fromHz: 783.99, toHz: 1567.98, duration: 0.12, gain: 0.13 });
        tone(audio, {
          type: 'triangle',
          fromHz: 1046.5,
          duration: 0.14,
          gain: 0.09,
          offset: 0.045,
        });
        break;
      case 'crumbleWarn':
        tone(audio, { type: 'triangle', fromHz: 190, toHz: 110, duration: 0.06, gain: 0.08 });
        tone(audio, {
          type: 'square',
          fromHz: 145,
          toHz: 95,
          duration: 0.05,
          gain: 0.05,
          offset: 0.055,
        });
        break;
      case 'crumbleFall':
        tone(audio, { type: 'sawtooth', fromHz: 170, toHz: 55, duration: 0.14, gain: 0.1 });
        break;
    }
  } catch {
    // Never throw if Web Audio fails or is unavailable.
  }
}

if (typeof window !== 'undefined') {
  const onFirstPointer = () => {
    unlockAudio();
  };

  window.addEventListener('pointerdown', onFirstPointer, { once: true, passive: true });
  window.addEventListener('keydown', (event: KeyboardEvent) => {
    unlockAudio();
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.code === 'KeyM') {
      const nowMuted = toggleMute();
      bus.emit('toast', { text: nowMuted ? 'Sound muted (M)' : 'Sound on (M)' });
    }
  });
}
