/** Presentation-only follower. Never moves the player's collision body. */
export class CompanionMotion {
  velocity = 0;
  distance = 0;
  facing = 1;
  side = -1;
  hop = 0;
  private hopVelocity = 0;
  private leaderAirborne = false;
  constructor(public x: number) {}
  step(ms: number, leaderX: number, leaderVelocity: number, leaderAirborne = false) {
    if (!Number.isFinite(ms) || ms <= 0) return;
    if (
      leaderAirborne &&
      !this.leaderAirborne &&
      this.hop === 0 &&
      Math.abs(leaderX - this.x) < 220
    )
      this.hopVelocity = 145;
    this.leaderAirborne = leaderAirborne;
    if (Math.abs(leaderVelocity) > 25) this.side = leaderVelocity > 0 ? -1 : 1;
    const target = Math.max(85, Math.min(1160, leaderX + this.side * 66));
    let remaining = Math.min(ms, 100);
    while (remaining > 0) {
      const dt = Math.min(remaining, 1000 / 60) / 1000;
      remaining -= dt * 1000;
      if (this.hopVelocity !== 0 || this.hop > 0) {
        this.hop = Math.max(0, this.hop + this.hopVelocity * dt);
        this.hopVelocity -= 650 * dt;
        if (this.hop === 0 && this.hopVelocity < 0) this.hopVelocity = 0;
      }
      const gap = target - this.x;
      const desired =
        Math.abs(gap) < 5 ? 0 : Math.sign(gap) * Math.min(310, Math.sqrt(2 * 760 * Math.abs(gap)));
      const acceleration = Math.abs(desired) < Math.abs(this.velocity) ? 1100 : 760;
      this.velocity += Math.max(
        -acceleration * dt,
        Math.min(acceleration * dt, desired - this.velocity),
      );
      const travel = this.velocity * dt;
      if (Math.abs(gap) < 5 && Math.abs(this.velocity) < 24) this.velocity = 0;
      else if (Math.sign(travel) === Math.sign(gap) && Math.abs(travel) > Math.abs(gap)) {
        this.x = target;
        this.velocity = 0;
      } else {
        this.x += travel;
        this.distance += Math.abs(travel);
      }
      if (Math.abs(this.velocity) > 18) this.facing = Math.sign(this.velocity);
    }
  }
  get frame() {
    // Distance, rather than wall-clock time, drives the grounded stride.
    if (this.hop > 2) return this.hopVelocity > 0 ? 2 : 3;
    if (Math.abs(this.velocity) < 12) return 0;
    return (Math.abs(this.velocity) > 220 ? [1, 2, 1, 0] : [0, 1, 0, 1])[
      Math.floor(this.distance / 13) % 4
    ];
  }
}

/** A short paw-step, crouch, spring and landing. Body physics stays untouched. */
export function celebrationPose(ms: number, reduced: boolean) {
  if (reduced) return { frame: 0, lift: 0, angle: 0 };
  const beat = Math.floor(ms / 180) % 8;
  const frames = [0, 9, 0, 9, 6, 7, 9, 0];
  const jump = ms % 1440;
  const lift = jump >= 720 && jump < 1080 ? Math.sin(((jump - 720) / 360) * Math.PI) * 16 : 0;
  return { frame: frames[beat], lift, angle: lift ? 0 : [0, -3, 0, 3, 0, 0, -2, 0][beat] };
}
