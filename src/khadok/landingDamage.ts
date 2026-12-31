/** Track real landings. Teleports and scene entry never count as falls. */
export class LandingDamage {
  private peak = 0;
  private last = 0;
  private airborne = false;
  private ready = false;
  reset(y: number) {
    this.last = this.peak = y;
    this.airborne = false;
    this.ready = true;
  }
  step(y: number, grounded: boolean) {
    if (!this.ready || !Number.isFinite(y) || Math.abs(y - this.last) > 300) {
      this.reset(y);
      return false;
    }
    this.last = y;
    if (!grounded) {
      this.peak = this.airborne ? Math.min(this.peak, y) : y;
      this.airborne = true;
      return false;
    }
    const hurt = this.airborne && y - this.peak > 360;
    this.reset(y);
    return hurt;
  }
}
