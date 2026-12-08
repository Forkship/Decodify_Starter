import Phaser from 'phaser';

export type FeedbackCue =
  'jump' | 'land' | 'collect' | 'stomp' | 'hurt' | 'death' | 'spring' | 'relay' | 'complete';

interface Tone {
  frequency: number;
  endFrequency?: number;
  delay: number;
  duration: number;
  volume: number;
  type: OscillatorType;
}

interface Cue {
  cooldown: number;
  interrupt?: boolean;
  tones: Tone[];
}

interface Voice {
  oscillator: OscillatorNode;
  gain: GainNode;
  stopped: boolean;
}

const CUES: Record<FeedbackCue, Cue> = {
  jump: {
    cooldown: 0.09,
    tones: [
      { frequency: 410, endFrequency: 620, delay: 0, duration: 0.12, volume: 0.07, type: 'sine' },
    ],
  },
  land: {
    cooldown: 0.11,
    tones: [
      {
        frequency: 155,
        endFrequency: 92,
        delay: 0,
        duration: 0.13,
        volume: 0.08,
        type: 'triangle',
      },
    ],
  },
  collect: {
    cooldown: 0.06,
    tones: [
      { frequency: 880, endFrequency: 1175, delay: 0, duration: 0.11, volume: 0.075, type: 'sine' },
    ],
  },
  stomp: {
    cooldown: 0.09,
    tones: [
      {
        frequency: 260,
        endFrequency: 520,
        delay: 0,
        duration: 0.13,
        volume: 0.09,
        type: 'triangle',
      },
    ],
  },
  hurt: {
    cooldown: 0.16,
    tones: [
      { frequency: 230, endFrequency: 145, delay: 0, duration: 0.2, volume: 0.1, type: 'triangle' },
    ],
  },
  death: {
    cooldown: 0.5,
    interrupt: true,
    tones: [
      {
        frequency: 196,
        endFrequency: 82,
        delay: 0,
        duration: 0.52,
        volume: 0.13,
        type: 'triangle',
      },
      { frequency: 98, endFrequency: 55, delay: 0.04, duration: 0.48, volume: 0.08, type: 'sine' },
    ],
  },
  spring: {
    cooldown: 0.14,
    tones: [
      { frequency: 330, endFrequency: 740, delay: 0, duration: 0.22, volume: 0.09, type: 'sine' },
    ],
  },
  relay: {
    cooldown: 0.2,
    tones: [
      { frequency: 523, delay: 0, duration: 0.18, volume: 0.08, type: 'sine' },
      { frequency: 659, delay: 0.07, duration: 0.2, volume: 0.085, type: 'sine' },
      { frequency: 784, delay: 0.14, duration: 0.25, volume: 0.09, type: 'sine' },
    ],
  },
  complete: {
    cooldown: 1,
    interrupt: true,
    tones: [
      { frequency: 523, delay: 0, duration: 0.28, volume: 0.09, type: 'sine' },
      { frequency: 659, delay: 0.08, duration: 0.32, volume: 0.09, type: 'sine' },
      { frequency: 784, delay: 0.16, duration: 0.38, volume: 0.1, type: 'sine' },
      { frequency: 523, delay: 0.24, duration: 0.68, volume: 0.07, type: 'triangle' },
      { frequency: 659, delay: 0.24, duration: 0.68, volume: 0.075, type: 'triangle' },
      { frequency: 784, delay: 0.24, duration: 0.68, volume: 0.08, type: 'triangle' },
      { frequency: 1047, delay: 0.24, duration: 0.68, volume: 0.065, type: 'sine' },
    ],
  },
};

const MAX_ACTIVE_VOICES = 12;

/** Synthesizes short effects through Phaser's shared, globally-muted audio context. */
export class AudioFeedback {
  private readonly voices = new Set<Voice>();
  private readonly lastPlayed = new Map<FeedbackCue, number>();

  constructor(private readonly sound: Phaser.Sound.BaseSoundManager) {}

  play(cue: FeedbackCue): void {
    if (
      !(this.sound instanceof Phaser.Sound.WebAudioSoundManager) ||
      this.sound.locked ||
      this.sound.mute
    ) {
      return;
    }

    const context = this.sound.context;
    if (context.state !== 'running') return;

    const definition = CUES[cue];
    const now = context.currentTime;
    const previous = this.lastPlayed.get(cue) ?? Number.NEGATIVE_INFINITY;
    if (now - previous < definition.cooldown) return;
    this.lastPlayed.set(cue, now);

    if (definition.interrupt) this.stopVoices(context.currentTime);
    while (this.voices.size + definition.tones.length > MAX_ACTIVE_VOICES) {
      const oldest = this.voices.values().next();
      if (oldest.done) break;
      this.stopVoice(oldest.value, context.currentTime);
    }

    for (const tone of definition.tones) this.playTone(context, this.sound.destination, tone);
  }

  destroy(): void {
    if (this.sound instanceof Phaser.Sound.WebAudioSoundManager) {
      this.stopVoices(this.sound.context.currentTime);
    }
    this.lastPlayed.clear();
  }

  private playTone(context: AudioContext, destination: AudioNode, tone: Tone): void {
    const start = context.currentTime + tone.delay;
    const end = start + tone.duration;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const voice: Voice = { oscillator, gain, stopped: false };

    oscillator.type = tone.type;
    oscillator.frequency.setValueAtTime(tone.frequency, start);
    if (tone.endFrequency)
      oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency, end);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(tone.volume, start + 0.018);
    gain.gain.setValueAtTime(tone.volume, end - 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.onended = () => {
      this.voices.delete(voice);
      oscillator.disconnect();
      gain.disconnect();
    };
    this.voices.add(voice);
    oscillator.start(start);
    oscillator.stop(end + 0.01);
  }

  private stopVoices(now: number): void {
    for (const voice of [...this.voices]) this.stopVoice(voice, now);
  }

  private stopVoice(voice: Voice, now: number): void {
    if (voice.stopped) return;
    voice.stopped = true;
    this.voices.delete(voice);
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(Math.max(voice.gain.gain.value, 0.0001), now);
    voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    voice.oscillator.stop(now + 0.03);
  }
}
