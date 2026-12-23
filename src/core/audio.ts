import Phaser from 'phaser';
import { save } from '@/systems/SaveManager';

export type SfxKey =
  | 'jump'
  | 'click'
  | 'hit'
  | 'stomp'
  | 'boss-attack'
  | 'boss-hit'
  | 'pickup'
  | 'level-clear'
  | 'defeat';

type Tone = {
  freq: number;
  endFreq?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  attack?: number;
  release?: number;
  delay?: number;
};

const SFX: Record<SfxKey, Tone | Tone[]> = {
  jump: { freq: 420, endFreq: 760, duration: 0.12, type: 'square', gain: 0.06 },
  click: { freq: 880, endFreq: 660, duration: 0.045, type: 'square', gain: 0.03 },
  hit: [
    { freq: 180, endFreq: 70, duration: 0.16, type: 'sawtooth', gain: 0.07 },
    { freq: 90, endFreq: 40, duration: 0.12, type: 'square', gain: 0.03, delay: 0.01 },
  ],
  stomp: { freq: 220, endFreq: 90, duration: 0.1, type: 'square', gain: 0.06 },
  'boss-attack': [
    { freq: 140, endFreq: 520, duration: 0.18, type: 'sawtooth', gain: 0.05 },
    { freq: 520, endFreq: 120, duration: 0.12, type: 'triangle', gain: 0.03, delay: 0.08 },
  ],
  'boss-hit': [
    { freq: 120, endFreq: 55, duration: 0.2, type: 'square', gain: 0.07 },
    { freq: 260, endFreq: 120, duration: 0.08, type: 'sawtooth', gain: 0.04 },
  ],
  pickup: [
    { freq: 660, endFreq: 990, duration: 0.07, type: 'square', gain: 0.04 },
    { freq: 990, endFreq: 1320, duration: 0.09, type: 'square', gain: 0.035, delay: 0.05 },
  ],
  'level-clear': [
    { freq: 523, endFreq: 659, duration: 0.12, type: 'square', gain: 0.045 },
    { freq: 659, endFreq: 784, duration: 0.12, type: 'square', gain: 0.045, delay: 0.1 },
    { freq: 784, endFreq: 1046, duration: 0.22, type: 'square', gain: 0.05, delay: 0.2 },
  ],
  defeat: [
    { freq: 392, endFreq: 220, duration: 0.18, type: 'sawtooth', gain: 0.05 },
    { freq: 220, endFreq: 110, duration: 0.28, type: 'sawtooth', gain: 0.05, delay: 0.14 },
  ],
};

export const MUSIC = {
  level: 'music-level',
  boss: 'music-boss',
} as const;

let currentMusicKey: string | null = null;
let currentMusic: Phaser.Sound.BaseSound | null = null;
let desiredMusicKey: string | null = null;
let desiredMusicVolume = 0.35;

function getContext(scene: Phaser.Scene): AudioContext | null {
  const sound = scene.sound as unknown as { context?: AudioContext };
  const ctx = sound?.context;
  return ctx && typeof ctx.createOscillator === 'function' ? ctx : null;
}

export function unlockAudio(scene: Phaser.Scene): void {
  const sound = scene.sound as unknown as { unlock?: () => void; locked?: boolean; context?: AudioContext };
  if (sound?.locked) sound.unlock?.();
  const ctx = getContext(scene);
  if (ctx?.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }
  // If music was requested while locked/disabled, retry.
  if (desiredMusicKey && save.settings.music) {
    playMusic(scene, desiredMusicKey, desiredMusicVolume);
  }
}

function playTone(ctx: AudioContext, tone: Tone): void {
  const startAt = ctx.currentTime + (tone.delay ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const volume = tone.gain ?? 0.05;
  const attack = tone.attack ?? 0.005;
  const release = tone.release ?? 0.04;
  const duration = Math.max(0.02, tone.duration);

  osc.type = tone.type ?? 'square';
  osc.frequency.setValueAtTime(Math.max(40, tone.freq), startAt);
  if (tone.endFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, tone.endFreq), startAt + duration);
  }

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + release);
}

export function playSfx(scene: Phaser.Scene, key: SfxKey): void {
  if (!save.settings.sfx) return;
  const ctx = getContext(scene);
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }
  const def = SFX[key];
  const tones = Array.isArray(def) ? def : [def];
  for (const tone of tones) playTone(ctx, tone);
}

export function stopMusic(): void {
  if (currentMusic) {
    try { currentMusic.stop(); } catch { /* ignore */ }
    try { currentMusic.destroy(); } catch { /* ignore */ }
    currentMusic = null;
  }
  currentMusicKey = null;
}

export function playMusic(scene: Phaser.Scene, key: string, volume = 0.35): void {
  desiredMusicKey = key;
  desiredMusicVolume = volume;

  if (!save.settings.music) {
    if (currentMusic?.isPlaying) {
      try { currentMusic.pause(); } catch { /* ignore */ }
    }
    return;
  }

  if (currentMusicKey === key && currentMusic) {
    const m = currentMusic as unknown as { setMute?: (v: boolean) => void; isPaused?: boolean; resume?: () => void; isPlaying?: boolean };
    m.setMute?.(false);
    if (!currentMusic.isPlaying) {
      try {
        if (m.isPaused) m.resume?.();
        else currentMusic.play({ loop: true, volume });
      } catch {
        // ignore; unlockAudio will retry
      }
    }
    return;
  }

  if (currentMusic && currentMusicKey !== key) {
    stopMusic();
  }

  if (!scene.cache.audio.exists(key)) return;

  try {
    const music = scene.sound.add(key, { loop: true, volume });
    currentMusic = music;
    currentMusicKey = key;
    (music as unknown as { setMute?: (v: boolean) => void }).setMute?.(false);
    music.play({ loop: true, volume });
  } catch {
    // Autoplay lock; retry on next gesture.
  }
}

export function applyMusicSetting(scene: Phaser.Scene): void {
  if (!desiredMusicKey) return;
  if (!save.settings.music) {
    if (currentMusic?.isPlaying) {
      try { currentMusic.pause(); } catch { /* ignore */ }
    }
    return;
  }
  playMusic(scene, desiredMusicKey, desiredMusicVolume);
}
