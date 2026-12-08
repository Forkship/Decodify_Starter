import { bus } from '@/core/EventBus';
import type { Phase } from '@/types';

/**
 * Zero-dependency Web Audio synthesizer for crisp procedural SFX and a subtle
 * toggleable cyber-platformer background pulse.
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmTimer: ReturnType<typeof setInterval> | null = null;
  private bgmStep = 0;

  get isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    bus.emit('audio:muted', { muted: this.muted });
    return this.muted;
  }

  startBgm(): void {
    if (typeof window === 'undefined' || this.bgmTimer) return;
    // Gentle 8-step pentatonic synth pulse (very low volume so SFX stays crisp).
    const bassNotes = [110, 110, 130.8, 146.8, 110, 110, 164.8, 146.8];
    const arpNotes = [440, 523.2, 659.2, 523.2, 440, 587.3, 659.2, 784];
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const idx = this.bgmStep % bassNotes.length;
      this.tone(bassNotes[idx], bassNotes[idx], 0.18, 'triangle', 0.022);
      if (this.bgmStep % 2 === 0) {
        this.tone(arpNotes[idx], arpNotes[idx], 0.12, 'sine', 0.014, 0.04);
      }
      this.bgmStep += 1;
    }, 260);
  }

  stopBgm(): void {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.12,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  jump(): void {
    this.tone(260, 520, 0.11, 'triangle', 0.11);
  }

  dash(): void {
    this.tone(420, 140, 0.12, 'sawtooth', 0.08);
    this.tone(680, 280, 0.09, 'sine', 0.06, 0.02);
  }

  phase(next: Phase): void {
    if (next === 'alpha') {
      this.tone(360, 620, 0.09, 'sine', 0.1);
      this.tone(540, 820, 0.08, 'triangle', 0.07, 0.03);
    } else {
      this.tone(620, 360, 0.09, 'sine', 0.1);
      this.tone(460, 290, 0.08, 'triangle', 0.07, 0.03);
    }
  }

  phaseBlocked(): void {
    this.tone(140, 105, 0.11, 'square', 0.09);
  }

  coin(): void {
    this.tone(880, 1175, 0.08, 'sine', 0.09);
  }

  shard(): void {
    this.tone(523, 659, 0.09, 'triangle', 0.11, 0);
    this.tone(659, 784, 0.09, 'triangle', 0.11, 0.07);
    this.tone(784, 1046, 0.16, 'sine', 0.12, 0.14);
  }

  stomp(): void {
    this.tone(240, 95, 0.1, 'square', 0.1);
    this.tone(320, 480, 0.08, 'triangle', 0.07, 0.04);
  }

  spring(): void {
    this.tone(240, 740, 0.16, 'sine', 0.11);
  }

  checkpoint(): void {
    this.tone(440, 660, 0.1, 'sine', 0.1, 0);
    this.tone(660, 880, 0.14, 'triangle', 0.1, 0.08);
  }

  hurt(): void {
    this.tone(210, 85, 0.18, 'sawtooth', 0.11);
  }

  win(): void {
    this.tone(523, 523, 0.1, 'triangle', 0.1, 0);
    this.tone(659, 659, 0.1, 'triangle', 0.1, 0.09);
    this.tone(784, 784, 0.12, 'triangle', 0.1, 0.18);
    this.tone(1046, 1046, 0.24, 'sine', 0.12, 0.28);
  }
}

export const audio = new AudioManager();
