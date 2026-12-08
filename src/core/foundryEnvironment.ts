import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { FoundryEnvironment, Theme } from '@/types';
import { seededRandom } from '@/utils/math';

const WEATHER = {
  snow: { count: 92, color: 0xe9f8ff, alpha: 0.65, wind: -21, speed: 35 },
  storm: { count: 110, color: 0xa7d3fb, alpha: 0.48, wind: -140, speed: 410 },
  embers: { count: 58, color: 0xffbb68, alpha: 0.71, wind: 17, speed: -39 },
  reactor: { count: 46, color: 0xd3a6ff, alpha: 0.55, wind: 12, speed: -17 },
} satisfies Record<
  FoundryEnvironment,
  {
    count: number;
    color: number;
    alpha: number;
    wind: number;
    speed: number;
  }
>;

export function createFoundryEnvironment(
  scene: Phaser.Scene,
  theme: Theme,
  environment: FoundryEnvironment,
): void {
  const skyline = scene.add
    .graphics()
    .setScrollFactor(0.12)
    .setDepth(DEPTH.hills - 1);
  const foreground = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.effects + 1);
  const { WIDTH, HEIGHT } = GAME;
  const { count, color, alpha, wind, speed } = WEATHER[environment];

  switch (environment) {
    case 'snow': {
      const ridges = [-100, 85, 278, 495, 663, 870, 1080, 1300];
      ridges.forEach((x, index) => {
        const y = 148 + ((index * 69) % 139);
        const base = 402 + ((index * 31) % 33);
        skyline.fillStyle(theme.hillFar, 0.95).fillTriangle(x - 230, base, x, y, x + 220, base);
        skyline.fillStyle(theme.cloud, 0.86).fillPoints(
          [
            { x: x - 61, y: y + 68 },
            { x, y },
            { x: x + 74, y: y + 79 },
            { x: x + 30, y: y + 62 },
            { x: x + 6, y: y + 72 },
            { x: x - 25, y: y + 56 },
          ],
          true,
        );
      });
      break;
    }
    case 'storm': {
      for (let x = -80, index = 0; x < WIDTH + 460; x += 182, index += 1) {
        const y = 44 + ((index * 37) % 132);
        skyline.fillStyle(0x425773, 0.36).fillEllipse(x, y, 330, 106);
        skyline.fillStyle(0x293b55, 0.74).fillEllipse(x + 54, y + 33, 305, 91);
      }
      const lightning = scene.add
        .graphics({ x: 703, y: 70 })
        .setScrollFactor(0.06)
        .setDepth(DEPTH.hills - 0.5)
        .setAlpha(0);
      const bolt = [
        { x: 0, y: 0 },
        { x: -66, y: 100 },
        { x: -18, y: 89 },
        { x: -104, y: 225 },
      ];
      lightning.lineStyle(12, 0x91beff, 0.2).strokePoints(bolt);
      lightning.lineStyle(3, 0xdfedff, 0.9).strokePoints(bolt);
      scene.tweens.add({
        targets: lightning,
        alpha: 0.75,
        duration: 180,
        yoyo: true,
        repeat: -1,
        repeatDelay: 6500,
        delay: 2300,
      });
      break;
    }
    case 'embers': {
      for (let i = 0; i < 7; i += 1) {
        skyline
          .fillStyle(0xff6d37, 0.085)
          .fillEllipse(WIDTH / 2, HEIGHT - 24, 1300 - i * 90, 680 - i * 70);
      }
      for (let x = 40, index = 0; x < WIDTH + 380; x += 177, index += 1) {
        const height = 120 + ((index * 57) % 185);
        const cap = HEIGHT - height;
        skyline
          .fillStyle(0x3f252f, 0.93)
          .fillTriangle(x - 114, HEIGHT, x + 26, cap, x + 160, HEIGHT);
        skyline.lineStyle(3, 0xf98547, 0.54);
        skyline.strokePoints([
          { x: x + 26, y: cap + 10 },
          { x: x + 40, y: cap + 66 },
          { x: x + 21, y: cap + 102 },
          { x: x + 52, y: HEIGHT },
        ]);
      }
      break;
    }
    case 'reactor': {
      for (let x = 52, index = 0; x < WIDTH + 420; x += 220, index += 1) {
        const tip = 161 + ((index * 73) % 154);
        const crystal = [
          { x: x - 48, y: HEIGHT },
          { x: x - 53, y: tip + 55 },
          { x, y: tip },
          { x: x + 41, y: tip + 39 },
          { x: x + 56, y: HEIGHT },
        ];
        skyline.fillStyle(0x492763, 0.74).fillPoints(crystal, true);
        skyline.lineStyle(2, 0xc48efc, 0.27).strokePoints(crystal);
        skyline.lineBetween(x, tip, x + 12, HEIGHT);
        skyline.fillStyle(0xbe83fc, 0.14).fillTriangle(x, tip, x + 41, tip + 39, x + 12, HEIGHT);
      }
      const rings = scene.add
        .graphics()
        .setScrollFactor(0.05)
        .setDepth(DEPTH.hills - 2);
      for (let radius = 60; radius <= 180; radius += 24) {
        rings.lineStyle(2, theme.accent, 0.13).strokeCircle(735, 218, radius);
      }
      scene.tweens.add({ targets: rings, alpha: 0.35, duration: 2600, yoyo: true, repeat: -1 });
      break;
    }
  }

  const random = seededRandom(37);
  const particles = Array.from({ length: count }, () => ({
    x: random() * WIDTH,
    y: random() * HEIGHT,
    size: 0.65 + random() * 2.05,
    pace: 0.52 + random() * 0.85,
  }));
  const margin = 24;
  const update = (time: number, delta: number) => {
    const step = Math.min(delta, 50) / 1000;
    foreground.clear();
    for (const particle of particles) {
      particle.x += wind * particle.pace * step;
      particle.y += speed * particle.pace * step;
      if (particle.x < -margin) particle.x = WIDTH + margin;
      if (particle.x > WIDTH + margin) particle.x = -margin;
      if (particle.y < -margin) particle.y = HEIGHT + margin;
      if (particle.y > HEIGHT + margin) particle.y = -margin;
      const { x, y, size } = particle;
      if (environment === 'storm') {
        const length = 7 + size * 5;
        foreground
          .lineStyle(1, color, alpha * particle.pace * 0.65)
          .lineBetween(x, y, x - length * 0.34, y + length);
      } else {
        const drift = Math.sin(time * 0.002 + particle.pace * 10);
        foreground
          .fillStyle(color, alpha * (0.74 + drift * 0.23))
          .fillCircle(x + drift * 8, y, size);
      }
    }
  };
  scene.events.on('update', update);
  scene.events.once('shutdown', () => scene.events.off('update', update));
}
