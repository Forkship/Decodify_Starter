import { StreetRhythm } from './streetState';
export type RhythmPhase = 'ready' | 'demonstration' | 'preparation' | 'input' | 'retry' | 'success';
/** Presentation clock advances only while the challenge is active, never during pause. */
export class RhythmLesson {
  phase: RhythmPhase = 'ready';
  elapsed = 0;
  demoBeat = 0;
  practice = true;
  private priorPulse = false;
  constructor(readonly rhythm: StreetRhythm) {
    if (rhythm.round || rhythm.hits) this.practice = false;
  }
  get demoTotal(): number {
    return this.practice ? 1 : this.rhythm.target;
  }
  get demoOpen(): boolean {
    return (
      this.phase === 'demonstration' && this.elapsed >= this.rhythm.demonstrationLead(this.demoBeat)
    );
  }
  get accepting(): boolean {
    return this.phase === 'input';
  }
  start(): void {
    this.phase = 'demonstration';
    this.elapsed = 0;
    this.demoBeat = 0;
    this.priorPulse = false;
  }
  step(delta: number): boolean {
    const dt = Math.min(Math.max(delta, 0), 100);
    this.elapsed += dt;
    if (this.phase === 'input') this.rhythm.step(dt);
    else if (
      this.phase === 'demonstration' &&
      this.elapsed >= this.rhythm.demonstrationLead(this.demoBeat) + 220
    ) {
      this.demoBeat++;
      this.elapsed = 0;
      if (this.demoBeat >= this.demoTotal) {
        this.phase = 'preparation';
        this.demoBeat = 0;
      }
    } else if (this.phase === 'preparation' && this.elapsed >= 650) {
      this.phase = 'input';
      this.elapsed = 0;
      this.rhythm.resetClock();
    } else if (this.phase === 'retry' && this.elapsed >= 650) {
      this.phase = 'preparation';
      this.elapsed = 0;
    } else if (this.phase === 'success' && this.elapsed >= 900 && !this.rhythm.complete) {
      this.start();
    }
    const pulse = this.demoOpen || (this.accepting && this.rhythm.cueOpen);
    const rising = pulse && !this.priorPulse;
    this.priorPulse = pulse;
    return rising;
  }
  tap(untimed: boolean): 'ignored' | 'practice' | 'hit' | 'miss' {
    if (!this.accepting) return 'ignored';
    if (this.practice) {
      if (!untimed && !this.rhythm.cueOpen) {
        this.phase = 'retry';
        this.elapsed = 0;
        return 'miss';
      }
      this.practice = false;
      this.phase = 'success';
      this.elapsed = 0;
      this.rhythm.resetClock();
      return 'practice';
    }
    const round = this.rhythm.round;
    if (!this.rhythm.tap(untimed)) {
      this.phase = 'retry';
      this.elapsed = 0;
      return 'miss';
    }
    if (this.rhythm.round !== round) {
      this.phase = 'success';
      this.elapsed = 0;
    }
    return 'hit';
  }
}
