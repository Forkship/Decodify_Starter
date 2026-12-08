/** Short synthesized cues: no downloaded assets, and failure never blocks play. */
let context: AudioContext | undefined;
let muted = false;
export function toggleSound(): boolean { muted = !muted; return !muted; }
export function cue(kind: 'coin' | 'jump' | 'hurt' | 'complete'): void {
  if (muted || typeof window === 'undefined') return;
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') void context.resume().catch(() => {});
    const osc = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    const freq = { coin: 760, jump: 410, hurt: 180, complete: 620 }[kind];
    osc.type = kind === 'hurt' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * (kind === 'hurt' ? 0.55 : 1.45), now + 0.12);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain); gain.connect(context.destination); osc.start(now); osc.stop(now + 0.17);
  } catch { /* Audio is optional; gameplay remains available. */ }
}
