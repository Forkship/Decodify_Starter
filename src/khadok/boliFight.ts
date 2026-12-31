// Units are fractions of ring width. Only fixed simulation steps advance attacks.
export type Move = 'jab' | 'kick' | 'guard' | 'dash' | 'slide' | 'vanish';
const attacks = {
  jab: { wind: 90, end: 320, reach: 0.177, damage: 5 },
  kick: { wind: 220, end: 590, reach: 0.215, damage: 9 },
  slide: { wind: 180, end: 620, reach: 0.19, damage: 12 },
};
export class BoliFight {
  private queued?: Move;
  private buffered = 0;
  jumpMs = 0;
  get jumpHeight() {
    return this.jumpMs ? Math.sin((1 - this.jumpMs / 720) * Math.PI) : 0;
  }
  leap() {
    if (this.victory || !this.life || this.jumpMs || this.hurt || this.move === 'slide')
      return false;
    this.jumpMs = 720;
    return true;
  }
  perfectGuard = 0;
  assist = 0;
  helped = false;
  private previous: Move | '' = '';
  style: 'hook' | 'rising' | 'wheel' | 'cross' | 'normal' = 'normal';
  get rush() {
    return this.phase > 0 && this.turn % 3 === 1;
  }
  get feint() {
    return this.phase === 2 && this.turn % 3 === 0;
  }
  get guardWindow() {
    return this.heavy ? 320 : this.feint ? 400 : 600;
  }
  cat = 0.29;
  lady = 0.72;
  follower = 0.14;
  direction = 0;
  retreat = false;
  walk = 0;
  time = 0;
  next = 2200;
  turn = 0;
  recovery = 0;
  move: Move | '' = '';
  age = 0;
  hurt = 0;
  stagger = 0;
  counter = 0;
  cooldown = { dash: 0, slide: 0, vanish: 0 };
  hit: 'cat' | 'lady' | 'guard' | 'miss' | '' = '';
  impact = 0;
  serial = 0;
  combo = 0;
  chain = 0;
  victory = 0;
  constructor(
    public hp = 120,
    public life = 100,
  ) {
    if (hp === 0) this.victory = 1;
  }
  get phase() {
    return Math.min(2, Math.floor((120 - this.hp) / 40));
  }
  get gap() {
    return this.lady - this.cat;
  }
  get heavy() {
    return this.turn % 3 === 2;
  }
  get warning() {
    return this.next <= 850 && this.next > 0 && !this.victory;
  }
  get reach() {
    return this.heavy ? 0.31 : this.rush ? 0.29 : 0.24;
  }
  stepToward(sign: number) {
    this.direction = sign;
    this.walk = 235;
  }
  act(move: Move) {
    if (this.victory || !this.life) return false;
    if (move === 'slide' && this.jumpMs) return false;
    if (move === 'dash' || move === 'slide' || move === 'vanish')
      if (this.cooldown[move]) return false;
    if (this.hurt) {
      if (this.hurt <= 140) {
        this.queued = move;
        this.buffered = 160;
        return true;
      }
      return false;
    }
    if (this.move === 'guard' && this.counter && move !== 'guard') this.move = '';
    if (
      (this.move === 'jab' || this.move === 'kick') &&
      this.chain &&
      this.hit === 'lady' &&
      this.age >= attacks[this.move].wind + 90 &&
      (move === 'jab' || move === 'kick' || move === 'slide')
    ) {
      this.move = '';
    }
    // Allow defence during follow-through, never before the strike connects.
    if (
      this.move &&
      !(
        move === 'guard' &&
        (this.move === 'jab' || this.move === 'kick' || this.move === 'slide') &&
        this.age >= attacks[this.move].wind
      )
    ) {
      const duration = { jab: 320, kick: 590, slide: 620, guard: 600, dash: 220, vanish: 850 }[
        this.move
      ];
      if (duration - this.age <= 160 && move !== 'guard') {
        this.queued = move;
        this.buffered = 180;
        return true;
      }
      return false;
    }
    this.queued = undefined;
    this.style =
      move === 'jab' && this.counter
        ? 'cross'
        : this.chain && move === 'kick'
          ? this.previous === 'jab'
            ? 'rising'
            : 'wheel'
          : this.chain && move === 'jab'
            ? 'hook'
            : 'normal';
    if (move === 'dash' || move === 'slide' || move === 'vanish') {
      if (this.cooldown[move]) return false;
      this.cooldown[move] = move === 'dash' ? 1100 : move === 'slide' ? 1700 : 4200;
    }
    this.retreat = move === 'dash' && this.walk > 0 && this.direction < 0;
    this.move = move;
    this.age = 0;
    return true;
  }
  private mark(hit: BoliFight['hit']) {
    this.hit = hit;
    this.impact = 250;
    this.serial++;
  }
  step(ms: number) {
    if (!Number.isFinite(ms) || ms <= 0) return;
    // A finishing blow can land mid-jump. Gravity continues through the victory beat.
    this.jumpMs = Math.max(0, this.jumpMs - ms);
    if (this.victory) {
      this.victory += ms;
      return;
    }
    if (!this.life) return;
    this.time += ms;
    this.assist = Math.max(0, this.assist - ms);
    if (this.queued && this.buffered > 0 && !this.move && !this.hurt) {
      const q = this.queued;
      this.queued = undefined;
      this.act(q);
    }
    this.buffered = Math.max(0, this.buffered - ms);
    this.next -= ms;
    this.walk = Math.max(0, this.walk - ms);
    this.recovery = Math.max(0, this.recovery - ms);
    this.counter = Math.max(0, this.counter - ms);
    this.perfectGuard = Math.max(0, this.perfectGuard - ms);
    this.impact = Math.max(0, this.impact - ms);
    this.hurt = Math.max(0, this.hurt - ms);
    this.stagger = Math.max(0, this.stagger - ms);
    this.chain = Math.max(0, this.chain - ms);
    for (const key of ['dash', 'slide', 'vanish'] as const)
      this.cooldown[key] = Math.max(0, this.cooldown[key] - ms);
    const move = this.move,
      prev = this.age;
    this.age += ms;
    if (!this.hurt) {
      const speed =
        move === 'dash'
          ? this.retreat
            ? -1.06
            : 1.18
          : move === 'slide' && this.age <= 180
            ? 0.94
            : this.walk && !move
              ? this.direction * 0.52
              : 0;
      this.cat = Math.max(0.14, Math.min(this.lady - 0.15, this.cat + (speed * ms) / 1000));
    }
    this.follower +=
      (Math.max(0.064, Math.min(0.34, this.cat - 0.15)) - this.follower) *
      (1 - Math.exp(-ms / 220));
    if (
      !this.recovery &&
      !this.stagger &&
      this.gap > 0.173 &&
      (!this.warning || this.heavy || (this.rush && this.next < 380))
    )
      this.lady = Math.max(
        this.cat + 0.17,
        this.lady - ms * (this.rush && this.warning ? 0.00042 : 0.00013 + this.phase * 0.000035),
      );
    if (move === 'jab' || move === 'kick' || move === 'slide') {
      const a = attacks[move];
      if (prev < a.wind && this.age >= a.wind) {
        if (this.gap <= a.reach) {
          this.combo = this.chain ? this.combo + 1 : 1;
          this.chain = 940;
          this.previous = move;
          const damage =
            a.damage +
            (this.counter ? 6 : 0) +
            (this.style === 'rising' ? 5 : this.style === 'wheel' || this.style === 'hook' ? 2 : 0);
          this.hp = Math.max(0, this.hp - damage);
          this.counter = 0;
          this.lady = Math.min(0.9, this.lady + (move === 'jab' ? 0.012 : 0.048));
          this.stagger = 160;
          this.mark('lady');
          if (!this.hp) {
            this.victory = 1;
            this.recovery = this.walk = this.assist = 0;
            this.move = '';
            return;
          }
        } else this.mark('miss');
      }
      if (this.age >= a.end) this.move = '';
    } else if (this.age >= (move === 'dash' ? 220 : move === 'vanish' ? 850 : 600)) this.move = '';
    if (this.next <= 0) {
      const blocked = this.move === 'guard' && this.age <= this.guardWindow;
      const slipped = this.move === 'dash' && this.age >= 40 && this.age <= 170;
      if (
        this.gap > this.reach ||
        this.move === 'vanish' ||
        blocked ||
        slipped ||
        (this.jumpMs > 140 && this.jumpMs < 570 && !this.heavy)
      ) {
        const precise = blocked && this.age <= 180;
        this.perfectGuard = precise ? 750 : 0;
        this.counter = precise ? 1100 : 840;
        this.mark('guard');
      } else {
        this.life = Math.max(0, this.life - (this.heavy ? 30 : 16 + this.phase * 2));
        this.hurt = 310;
        this.move = '';
        this.cat = Math.max(0.14, this.cat - 0.085);
        this.chain = 0;
        this.mark('cat');
        if (this.life > 0 && this.life <= 48 && !this.helped) {
          this.helped = true;
          this.assist = 1800;
          this.life += 18;
          this.cooldown.vanish = 0;
        }
      }
      this.recovery = 540;
      this.turn++;
      this.next =
        2180 -
        this.phase * 310 +
        (this.assist === 1800 ? 800 : 0) +
        (this.turn % 4 === 1 ? 180 : 0);
    }
  }
}
