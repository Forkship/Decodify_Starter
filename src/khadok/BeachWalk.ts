import { chapterPreferences } from './preferences';
import reactions from './art/cox-reactions.png';
import pair from './art/cox-pair-v3.png';
import beach from './art/cox-sunset.png';
import { t } from './localization';

// A small software renderer keeps the same rig on Canvas and WebGL devices.
// World axes are right, up and away. Both inner arms end at the same world joint.
type Joint = [number, number, number];
type Part = { z: number; paint: () => void };
const gold = ['#ffc875', '#b96026', '#512613'];
const cream = ['#fff7df', '#e6cdae', '#89664c'];
const stripe = ['#be632e', '#85401e', '#401e14'];
const cards = () => [
  [t('coxLocation'), t('coxLine')],
  ['WeCantCode', t('credits')],
  ['Md. Iftee Raiyan', 'Developed by'],
  ['Mohd. Omor Faruk', 'Alongside'],
  ['Ahnaf Chowdhury', 'Alongside'],
  ['Apurbo Kumar Shill', 'Alongside'],
  ['East West University', 'Computer Science and Engineering · Bangladesh'],
  ['roni8090', 'Music · 342226'],
  [t('coxThanks'), t('coxTogether')],
];
export class BeachWalk {
  readonly el = document.createElement('section');
  private canvas = document.createElement('canvas');
  private pair = new Image();
  private reactions = new Image();
  private c = this.canvas.getContext('2d')!;
  private title = document.createElement('strong');
  private sub = document.createElement('span');
  private card = document.createElement('div');
  private aside = document.createElement('p');
  private bounds = new WeakMap<
    HTMLImageElement,
    Array<{ x: number; y: number; w: number; h: number }>
  >();
  private frameBounds(image: HTMLImageElement) {
    const cached = this.bounds.get(image);
    if (cached) return cached;
    const cw = image.naturalWidth / 2,
      ch = image.naturalHeight / 2,
      buffer = document.createElement('canvas');
    buffer.width = cw;
    buffer.height = ch;
    const ctx = buffer.getContext('2d', { willReadFrequently: true })!,
      frames = [];
    for (let f = 0; f < 4; f++) {
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(image, (f % 2) * cw, Math.floor(f / 2) * ch, cw, ch, 0, 0, cw, ch);
      const rgba = ctx.getImageData(0, 0, cw, ch).data;
      let left = cw,
        right = 0,
        top = ch,
        bottom = 0;
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++)
          if (rgba[(y * cw + x) * 4 + 3] > 20) {
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
      frames.push({
        x: (f % 2) * cw + left,
        y: Math.floor(f / 2) * ch + top,
        w: right - left + 1,
        h: bottom - top + 1,
      });
    }
    this.bounds.set(image, frames);
    return frames;
  }
  private lastMode = -1;
  private pose?: { image: HTMLImageElement; frame: number };
  private fromPose?: { image: HTMLImageElement; frame: number };
  private changedAt = 0;
  private last = -100;
  private index = -1;
  private lines = cards();
  constructor(root: HTMLElement, loaded?: { pair: HTMLImageElement; reactions: HTMLImageElement }) {
    if (loaded) {
      this.pair = loaded.pair;
      this.reactions = loaded.reactions;
    } else {
      this.pair.src = pair;
      this.reactions.src = reactions;
    }
    this.el.className = 'cox-film';
    this.el.style.backgroundImage = 'url(' + beach + ')';
    this.card.append(this.sub, this.title);
    this.aside.className = 'cox-aside';
    this.aside.setAttribute('role', 'status');
    this.el.append(this.canvas, this.card, this.aside);
    root.prepend(this.el);
  }
  draw(clock: number, reduced: boolean) {
    const w = this.el.clientWidth,
      h = this.el.clientHeight;
    if (!w || !h) return;
    const k = Math.min(1.6, devicePixelRatio, 1500 / w, 1150 / h);
    const cw = Math.round(w * k),
      ch = Math.round(h * k);
    if (cw !== this.canvas.width || ch !== this.canvas.height) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    } else if (Math.abs(clock - this.last) < 32) return;
    this.last = clock;
    const sec = Math.max(0, (clock - 8000) / 1000),
      p = Math.min(1, sec / 52);
    const walkingSec =
      sec -
      Math.max(0, Math.min(5, sec - 13)) -
      Math.max(0, Math.min(5, sec - 29)) -
      Math.max(0, sec - 42);
    const travel = Math.min(1, walkingSec / 32);
    const beat = p * 9,
      idx = Math.min(8, Math.floor(beat));
    if (idx !== this.index) {
      this.index = idx;
      this.title.textContent = this.lines[idx][0];
      this.sub.textContent = this.lines[idx][1];
    }
    this.card.style.opacity = String(
      Math.min(1, (beat - idx) * 6, idx === 8 ? 1 : (idx + 1 - beat) * 6),
    );
    this.el.style.opacity = String(Math.min(1, sec / 1.4));
    const c = this.c;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, w, h);
    const time = reduced ? 0 : sec,
      phase = time * 5.1;
    const yaw = reduced ? 0 : 0.35 * Math.sin(p * 7) - 0.22,
      cs = Math.cos(yaw),
      sn = Math.sin(yaw);
    const cx = w * 0.5,
      floor = h * (reduced ? 0.76 : 0.8 - 0.12 * travel);
    const scale = Math.min(h * 0.17, w * 0.163) * (reduced ? 0.8 : 1.05 - 0.51 * p);
    if (!this.pair.complete || !this.pair.naturalWidth) {
      const project = ([x, y, z]: Joint) => {
        const d = z * cs + x * sn,
          r = (scale * 10) / (10 + d);
        return { x: cx + (x * cs - z * sn) * r, y: floor - (y + d * 0.27) * r, r, z: d };
      };
      const parts: Part[] = [];
      function ball(at: Joint, rx: number, ry: number, palette: string[], angle = 0) {
        const { x, y, r, z } = project(at);
        parts.push({
          z,
          paint: () => {
            c.save();
            c.translate(x, y);
            c.rotate(angle);
            c.scale(rx * r, ry * r);
            const g = c.createRadialGradient(-0.45, -0.6, 0.04, 0.13, 0.2, 1.25);
            g.addColorStop(0, palette[0]);
            g.addColorStop(0.4, palette[1]);
            g.addColorStop(1, palette[2]);
            c.fillStyle = g;
            c.beginPath();
            c.arc(0, 0, 1, 0, Math.PI * 2);
            c.fill();
            c.restore();
          },
        });
      }
      function limb(a: Joint, b: Joint, width: number, color: string[]) {
        const u = project(a),
          v = project(b);
        ball(
          [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
          width,
          Math.hypot(u.x - v.x, u.y - v.y) / (u.r + v.r) + width * 0.76,
          color,
          Math.atan2(u.x - v.x, v.y - u.y),
        );
      }
      for (const side of [-1, 1]) {
        const x = side * 0.845,
          small = side === 1,
          fur = small ? cream : gold;
        const sway = 0.038 * Math.sin(phase) * side,
          body = x + sway,
          bob = 0.046 * Math.cos(phase * 2),
          head = (small ? 1.52 : 1.68) + bob;
        const foot = project([x, 0, 0]);
        c.fillStyle = '#311b1670';
        c.beginPath();
        c.ellipse(foot.x, foot.y, scale * 0.46, scale * 0.105, 0, 0, 7);
        c.fill();
        for (let i = 0; i < 12; i++) {
          const z = (i / 12 + time * 0.135) % 1;
          const trail = project([x + (i % 2 ? 0.17 : -0.17), 0, -z * 3]);
          c.fillStyle = 'rgba(54,28,18,' + 0.2 * (1 - z) + ')';
          c.beginPath();
          c.ellipse(trail.x, trail.y, scale * 0.074, scale * 0.039, 0, 0, 7);
          c.fill();
        }
        for (const dir of [-1, 1]) {
          const a = phase + (side === dir ? 0 : Math.PI),
            s = Math.sin(a);
          const paw: Joint = [x + dir * 0.17, 0.072 + 0.135 * Math.max(0, Math.cos(a)), s * 0.29];
          const knee: Joint = [body + dir * 0.16, 0.355 + bob, 0.07 + s * 0.17];
          limb([body + dir * 0.15, 0.72 + bob, 0], knee, 0.146, fur);
          limb(knee, paw, 0.109, fur);
          ball(paw, 0.128, 0.09, cream);
          const inner = dir !== side;
          const hand: Joint = inner
            ? [0, 0.835 + 0.043 * Math.sin(phase), 0.08]
            : [body + dir * 0.57, 0.78 + 0.11 * Math.cos(a), -s * 0.21];
          const elbow: Joint = [body + dir * 0.44, 0.95 + bob, hand[2] * 0.5];
          limb([body + dir * 0.19, 1.2 + bob, 0], elbow, 0.103, fur);
          limb(elbow, hand, 0.093, fur);
          ball(hand, 0.12, 0.116, cream);
          if (!small && !inner) {
            const [px, py, pz] = hand;
            limb(hand, [px - 0.19, py + 0.4, pz], 0.047, cream);
            ball(
              [px - 0.235, py + 0.44, pz],
              0.159,
              0.241,
              ['#ffcc61', '#b64912', '#481a08'],
              -0.54,
            );
            ball([px - 0.31, py + 0.535, pz - 0.06], 0.068, 0.04, gold);
          }
          const ear = project([body + dir * 0.292, head + 0.21, 0]);
          parts.push({
            z: ear.z + 0.04,
            paint: () => {
              c.fillStyle = '#9a4d22';
              c.beginPath();
              c.moveTo(ear.x - dir * scale * 0.24, ear.y);
              c.lineTo(ear.x + dir * scale * 0.126, ear.y - scale * 0.34);
              c.lineTo(ear.x + dir * scale * 0.132, ear.y + scale * 0.175);
              c.fill();
            },
          });
        }
        ball([body, 0.96 + bob, 0], 0.358, small ? 0.475 : 0.535, fur);
        ball([body, head, 0], 0.454, 0.409, gold);
        for (let i = -1; i <= 1; i++)
          ball([body + i * 0.139, head + 0.224, -0.235], 0.034, 0.142, stripe, i * 0.26);
        for (let j = 0; j < 3; j++)
          ball(
            [body, 1.17 + bob - j * 0.165, -0.29],
            0.24 - j * 0.014,
            0.033,
            small ? gold : stripe,
            0.09,
          );
        ball(
          [body, head - 0.355, -0.21],
          0.316,
          0.059,
          small ? ['#ff9882', '#aa3430', '#5d1e21'] : ['#b4ddb3', '#206454', '#12312d'],
        );
        let prev: Joint = [body, 0.68 + bob, -0.31];
        for (let j = 1; j <= 14; j++) {
          const q = j / 14;
          const next: Joint = [
            body + side * (0.6 * q + 0.11 * Math.sin(q * 4 + phase * 0.55) * q),
            0.65 + bob - 0.35 * Math.sin(q * Math.PI) + 0.15 * q,
            -0.32 - q * 0.46,
          ];
          limb(prev, next, 0.078 - q * 0.023, j > 12 ? cream : j % 4 < 2 ? stripe : gold);
          prev = next;
        }
      }
      parts.sort((a, b) => b.z - a.z);
      c.save();
      c.translate(0, floor * 1.65);
      c.scale(1, -0.65);
      c.globalAlpha = 0.17;
      for (const part of parts) part.paint();
      c.restore();
      for (const part of parts) part.paint();
      return;
    }
    {
      c.clearRect(0, 0, w, h);
      const reaction =
        sec >= 13 && sec < 18 ? 0 : sec >= 29 && sec < 34 ? 1 : sec >= 42 ? (sec < 47 ? 3 : 2) : -1;
      this.aside.hidden = reaction < 0 || !chapterPreferences().captions;
      const asideText = t(
        reaction === 0 ? 'coxAsideOne' : reaction === 1 ? 'coxAsideTwo' : 'coxAsideThree',
      );
      if (this.aside.textContent !== asideText) this.aside.textContent = asideText;
      const source =
        reaction >= 0 && this.reactions.complete && this.reactions.naturalWidth
          ? this.reactions
          : this.pair;
      const frame =
          source === this.reactions ? reaction : reduced ? 0 : Math.floor(walkingSec * 4.5) % 4,
        sw = source.naturalWidth / 2,
        sh = source.naturalHeight / 2;
      const size = Math.min(h * 0.49, w * 0.63) * (1 - 0.35 * travel),
        x = cx - size / 2,
        y = floor - size;
      // Soft contact shadows stay attached to the sand plane under both paws.
      c.fillStyle = '#21190c30';
      for (const lane of [0.31, 0.69]) {
        c.beginPath();
        c.ellipse(
          x + size * lane,
          floor - size * 0.045,
          size * 0.1,
          size * 0.018,
          0,
          0,
          Math.PI * 2,
        );
        c.fill();
      }
      for (let step = 0; step < 8; step++) {
        const distance = (step / 8 + walkingSec * 0.1) % 1;
        c.fillStyle = 'rgba(53,34,20,' + 0.12 * (1 - distance) + ')';
        for (const lane of [0.31, 0.69]) {
          c.beginPath();
          c.ellipse(
            x + size * lane + (step % 2 ? 1 : -1) * size * 0.018,
            floor + size * distance * 0.35,
            size * 0.019,
            size * 0.009,
            0,
            0,
            Math.PI * 2,
          );
          c.fill();
        }
      }
      if (this.lastMode !== reaction) {
        this.fromPose = this.pose;
        this.changedAt = clock;
        this.lastMode = reaction;
      }
      const mix = reduced ? 1 : Math.min(1, (clock - this.changedAt) / 200);
      const drawPose = (image: HTMLImageElement, poseFrame: number, alpha: number) => {
        if (alpha <= 0) return;
        const b = this.frameBounds(image)[poseFrame],
          width = size * 0.7,
          height = (width * b.h) / b.w;
        c.save();
        c.globalAlpha *= alpha;
        c.drawImage(image, b.x, b.y, b.w, b.h, cx - width / 2, floor - height, width, height);
        c.restore();
      };
      const paint = () => {
        if (this.fromPose && mix < 1) drawPose(this.fromPose.image, this.fromPose.frame, 1 - mix);
        drawPose(source, frame, this.fromPose ? mix : 1);
      };
      this.pose = { image: source, frame };
      c.save();
      c.globalAlpha = 0.11;
      c.translate(0, floor * 1.65);
      c.scale(1, -0.65);
      paint();
      c.restore();
      c.save();
      c.translate(cx, floor + size * 0.012);
      c.scale(size * 0.43, size * 0.065);
      const sand = c.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      sand.addColorStop(0, 'rgba(107,69,33,.24)');
      sand.addColorStop(0.65, 'rgba(136,97,52,.1)');
      sand.addColorStop(1, 'rgba(136,97,52,0)');
      c.fillStyle = sand;
      c.beginPath();
      c.arc(0, 0, 1, 0, Math.PI * 2);
      c.fill();
      c.restore();
      paint();
    }
  }
}
