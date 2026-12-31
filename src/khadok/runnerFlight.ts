import type Phaser from 'phaser';
type Ink = Phaser.GameObjects.Graphics;

// Fold lines converge at the nose. Bank the wing tips around the two seats.
export function paperPlane(g: Ink, x: number, y: number, width: number, bank: number) {
  const a = width / 2,
    nose = y - a * 0.98,
    tail = y + a * 0.23;
  for (const side of [-1, 1]) {
    const edge = x + a * side,
      tip = y + a * (0.08 + side * bank),
      crease = x + a * 0.18 * side;
    g.fillStyle(side < 0 ? 0xfff9dc : 0xd4e6ee)
      .fillTriangle(x, nose, edge, tip, crease, tail)
      .fillStyle(side < 0 ? 0x82a9be : 0x456581)
      .fillTriangle(x, nose, crease, tail, x, tail + a * 0.13)
      .lineStyle(Math.max(1, width * 0.006), 0xfffdf2)
      .lineBetween(x, nose, edge, tip)
      .lineStyle(width * 0.026, 0x168978)
      .lineBetween(edge, tip, crease, tail)
      .lineStyle(width * 0.012, 0xff9949)
      .lineBetween(edge - side * a * 0.13, tip - a * 0.105, crease, tail - a * 0.07);
  }
}

export function volley(
  g: Ink,
  hx: number,
  hy: number,
  size: number,
  x: number,
  y: number,
  laneWidth: number,
  remaining: number,
  side: number,
  reduced: boolean,
) {
  if (remaining > 2400 || remaining < -240) return;
  const r = laneWidth * 0.32;
  // An impact keeps its world position even while the helicopter banks away.
  if (remaining <= 0) {
    const p = -remaining / 240;
    if (!reduced) {
      g.lineStyle(2, 0xffdda1, 1 - p).strokeEllipse(x, y, r * (1 + p), r * (0.4 + p * 0.4));
      for (let i = 0; i < 7; i++) {
        const angle = i * 2.4;
        g.fillStyle(i % 2 ? 0xffc27c : 0xfff2d6, 1 - p).fillCircle(
          x + Math.cos(angle) * p * r,
          y + Math.sin(angle) * p * r * 0.4 - Math.sin(p * Math.PI) * r * 0.5,
          2 + r * 0.025,
        );
      }
    }
    return;
  }
  const t = Math.max(0, 1 - remaining / 1350);
  g.fillStyle(0x351c12, 0.32)
    .fillEllipse(x, y, r * 2, r * 0.8)
    .lineStyle(Math.max(2, r * 0.05), 0xffb15b, 0.96)
    .strokeEllipse(x, y, r * 2, r * 0.8)
    .lineStyle(Math.max(1, r * 0.025), 0xfff3d5, 0.85)
    .strokeEllipse(x, y, r * (1.8 - t), r * (0.72 - 0.4 * t));
  if (!t) return;
  const ox = hx + side * size * 0.43,
    oy = hy + size * 0.14;
  const arc = (y - oy) * 0.24;
  const px = ox + (x - ox) * t,
    py = oy + (y - oy) * t - 4 * arc * t * (1 - t);
  const radius = Math.max(4, laneWidth * (0.018 + 0.039 * t));
  if (!reduced) {
    if (t < 0.12) g.fillStyle(0xffdd99, 1 - t / 0.12).fillCircle(ox, oy, radius * 2.1);
    for (let i = 1; i <= 7; i++) {
      const v = Math.max(0, t - i * 0.014);
      g.fillStyle(0xffe9c1, 0.25 * (1 - i / 8)).fillCircle(
        ox + (x - ox) * v,
        oy + (y - oy) * v - 4 * arc * v * (1 - v),
        radius * (0.55 + i * 0.09),
      );
    }
  }
  g.fillStyle(0x542417)
    .fillCircle(px, py, radius)
    .fillStyle(0xcb521c)
    .fillCircle(px - radius * 0.04, py - radius * 0.09, radius * 0.88)
    .fillStyle(0xffae41)
    .fillCircle(px - radius * 0.12, py - radius * 0.22, radius * 0.67)
    .fillStyle(0xffefbf)
    .fillCircle(px - radius * 0.27, py - radius * 0.41, radius * 0.23);
}

// The pier starts below the port skyline. Project planks and lamps on the same
// vanishing point as the collision lanes, including portrait mode.
export function pier(g: Ink, w: number, h: number, lane: number, ms: number) {
  const horizon = h * 0.405,
    feet = h * (h > w ? 0.72 : 0.78);
  const pt = (l: number, d: number) => ({
    x: w * 0.5 + l * lane * d,
    y: horizon + (feet - horizon) * d,
  });
  const end = (h - horizon) / (feet - horizon) + 0.01;
  const left = pt(-1.6, end),
    right = pt(1.6, end);
  // Taper every board to the rail instead of letting wide line caps cross it.
  g.fillStyle(0x433831).fillTriangle(w * 0.5, horizon, left.x, left.y, right.x, right.y);
  for (let i = 0; i < 34; i++) {
    const v = ((i + ms / 230) % 34) - 1;
    const near = end / (1 + v * 0.24),
      far = end / (1 + (v + 0.965) * 0.24);
    const a = pt(-1.54, near),
      b = pt(1.54, near),
      c = pt(1.54, far),
      d = pt(-1.54, far);
    g.fillStyle([0x655242, 0x645042, 0x594a41, 0x6b5443, 0x5b4940][i % 5], 0.96).fillPoints(
      [a, b, c, d],
      true,
    );
    if (near > 0.33) {
      g.lineStyle(near * 1.5, 0xf2bf89, 0.38).lineBetween(d.x, d.y, c.x, c.y);
      for (let j = 0; j < 4; j++) {
        const depth = near - (near - far) * (0.16 + 0.21 * j);
        const offset = Math.sin(i * 5 + j * 42) * 0.88;
        const l = pt(offset - 0.49, depth),
          r = pt(offset + 0.49, depth);
        g.lineStyle(Math.max(1, near * 1.7), j % 2 ? 0xffb678 : 0x1b2430, 0.14).lineBetween(
          l.x,
          l.y,
          r.x,
          r.y,
        );
      }
    }
  }
  for (const side of [-1, 1]) {
    for (const l of [1.35, 1.42]) {
      const a = pt(side * l, end),
        b = pt(side * (l + 0.06), end);
      g.fillStyle(0xffbb65, 0.14).fillTriangle(w / 2, horizon, a.x, a.y, b.x, b.y);
    }
    const a = pt(side * 1.54, end),
      b = pt(side * 0.5, end);
    g.lineStyle(2, 0xe0b778, 0.65)
      .lineBetween(w / 2, horizon, b.x, b.y)
      .lineStyle(5, 0x211d1e)
      .lineBetween(w / 2, horizon, a.x, a.y)
      .lineStyle(2, 0xffdaa1)
      .lineBetween(w / 2, horizon, a.x, a.y - h * 0.105 * end);
    for (let i = 0; i < 11; i++) {
      const d = end / (1 + ((i + ms / 920) % 11) * 0.96),
        p = pt(side * 1.54, d);
      const y = p.y - h * 0.105 * d,
        r = Math.max(1, h * 0.007 * d);
      g.lineStyle(r * 1.6, 0x211d1e)
        .lineBetween(p.x, p.y, p.x, y)
        .fillStyle(0xffaa43, 0.15)
        .fillCircle(p.x, y, r * 3)
        .fillStyle(0xffe5ae)
        .fillCircle(p.x, y, r);
    }
  }
}
