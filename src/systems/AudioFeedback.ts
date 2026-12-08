import Phaser from 'phaser';

export type FeedbackCue =
  | 'jump'
  | 'land'
  | 'collect'
  | 'stomp'
  | 'hurt'
  | 'death'
  | 'spring'
  | 'relay'
  | 'complete'
  | 'gameOver'
  | 'jackpot';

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

interface AudioAssetCue {
  key: string;
  volume: number;
  cooldownMs: number;
}

interface Voice {
  oscillator: OscillatorNode;
  gain: GainNode;
  stopped: boolean;
}

const AUDIO_ASSETS = {
  success: 'feedback-success',
  lifeLost: 'feedback-life-lost',
  gameOver: 'feedback-game-over',
  victory: 'feedback-victory',
  jackpot: 'feedback-jackpot',
} as const;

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
  gameOver: {
    cooldown: 1,
    interrupt: true,
    tones: [
      {
        frequency: 165,
        endFrequency: 65,
        delay: 0,
        duration: 0.58,
        volume: 0.12,
        type: 'triangle',
      },
    ],
  },
  jackpot: {
    cooldown: 0.8,
    interrupt: true,
    tones: [
      { frequency: 784, delay: 0, duration: 0.16, volume: 0.1, type: 'sine' },
      { frequency: 1047, delay: 0.08, duration: 0.2, volume: 0.11, type: 'sine' },
      { frequency: 1318, delay: 0.16, duration: 0.34, volume: 0.12, type: 'sine' },
    ],
  },
};

const AUDIO_ASSET_CUES: Partial<Record<FeedbackCue, AudioAssetCue>> = {
  collect: { key: AUDIO_ASSETS.success, volume: 0.62, cooldownMs: 260 },
  stomp: { key: AUDIO_ASSETS.success, volume: 0.62, cooldownMs: 260 },
  spring: { key: AUDIO_ASSETS.success, volume: 0.62, cooldownMs: 260 },
  relay: { key: AUDIO_ASSETS.success, volume: 0.62, cooldownMs: 260 },
  hurt: { key: AUDIO_ASSETS.lifeLost, volume: 0.7, cooldownMs: 500 },
  death: { key: AUDIO_ASSETS.lifeLost, volume: 0.7, cooldownMs: 500 },
  complete: { key: AUDIO_ASSETS.victory, volume: 0.75, cooldownMs: 1000 },
  gameOver: { key: AUDIO_ASSETS.gameOver, volume: 0.75, cooldownMs: 1000 },
  jackpot: { key: AUDIO_ASSETS.jackpot, volume: 0.68, cooldownMs: 800 },
};

const MAX_ACTIVE_VOICES = 12;

/** Plays bundled sound effects with synthesized fallbacks through Phaser's audio system. */
export class AudioFeedback {
  private readonly voices = new Set<Voice>();
  private readonly lastPlayed = new Map<FeedbackCue, number>();
  private readonly lastAssetPlayed = new Map<string, number>();

  constructor(private readonly sound: Phaser.Sound.BaseSoundManager) {}

  play(cue: FeedbackCue): void {
    if (this.sound.locked || this.sound.mute) return;
    const definition = CUES[cue];
    const webAudio =
      this.sound instanceof Phaser.Sound.WebAudioSoundManager ? this.sound : undefined;
    const context = webAudio?.context;

    if (definition.interrupt && context) this.stopVoices(context.currentTime);

    const assetCue = AUDIO_ASSET_CUES[cue];
    if (assetCue && this.sound.game.cache.audio.exists(assetCue.key)) {
      const now = Date.now();
      const previous = this.lastAssetPlayed.get(assetCue.key) ?? Number.NEGATIVE_INFINITY;
      if (now - previous < assetCue.cooldownMs) return;
      this.lastAssetPlayed.set(assetCue.key, now);

      this.stopLowerPriorityAssets(cue);
      if (this.sound.isPlaying(assetCue.key)) this.sound.stopByKey(assetCue.key);
      if (this.sound.play(assetCue.key, { volume: assetCue.volume })) return;
    }

    if (!webAudio || !context || context.state !== 'running') return;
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

    for (const tone of definition.tones) this.playTone(context, webAudio.destination, tone);
  }

  destroy(): void {
    if (this.sound instanceof Phaser.Sound.WebAudioSoundManager) {
      this.stopVoices(this.sound.context.currentTime);
    }
    this.lastPlayed.clear();
    this.lastAssetPlayed.clear();
  }

  private stopLowerPriorityAssets(cue: FeedbackCue): void {
    if (cue === 'complete' || cue === 'gameOver') {
      this.sound.stopByKey(AUDIO_ASSETS.lifeLost);
      this.sound.stopByKey(AUDIO_ASSETS.success);
      this.sound.stopByKey(AUDIO_ASSETS.jackpot);
    } else if (cue === 'death' || cue === 'hurt' || cue === 'jackpot') {
      this.sound.stopByKey(AUDIO_ASSETS.success);
    }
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
