import Phaser from 'phaser';
import type { GameScene } from '@/scenes/GameScene';
import { stairPlatforms } from './stairCourse';
import { chapterPreferences } from './preferences';
import { getDifficulty } from './difficulty';
/** Seeded selection; only intermediate steps cycle, never landings/checkpoints. */
export function fadingStepIndices(seed = 73): number[] {
  return Array.from({ length: 5 }, (_, f) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return 6 + f * 6 + 2 + (seed % 2);
  });
}
export function stepPhase(
  ms: number,
  offset: number,
  occupied: boolean,
  assisted = false,
): 'solid' | 'warning' | 'missing' {
  const period = assisted ? 8500 : 6600,
    phase = (ms + offset) % period;
  if (occupied) return 'solid';
  return phase < period - 1800 ? 'solid' : phase < period - 650 ? 'warning' : 'missing';
}
export class FadingSteps {
  private steps: {
    index: number;
    body: Phaser.Physics.Arcade.StaticBody;
    art: Phaser.GameObjects.Container;
    warning: Phaser.GameObjects.Graphics;
    offset: number;
  }[] = [];
  private clock = 0;
  constructor(scene: GameScene, seed: number) {
    for (const [n, index] of fadingStepIndices(seed).entries()) {
      const p = stairPlatforms[index];
      const object = scene.level.oneways.getChildren().find((o) => {
        const b = (o as Phaser.GameObjects.GameObject & { body: Phaser.Physics.Arcade.StaticBody })
          .body;
        return Math.abs(b.y - p.y) < 2 && b.x <= p.x && b.right >= p.x + p.width;
      });
      if (!object) continue;
      const body = (
        object as Phaser.GameObjects.GameObject & { body: Phaser.Physics.Arcade.StaticBody }
      ).body;
      const plate = scene.add
        .image(0, 4, 'khadok.stairs.wall', 'marble')
        .setOrigin(0)
        .setDisplaySize(p.width, 18);
      const edge = scene.add.rectangle(0, 0, p.width, 4, 0xf4e9cd).setOrigin(0);
      const warning = scene.add.graphics();
      const art = scene.add.container(p.x, p.y, [plate, edge, warning]).setDepth(12);
      this.steps.push({ index, body, art, warning, offset: n * 991 });
    }
  }
  isUnstable(x: number, y: number) {
    return this.steps.some((s) => {
      const p = stairPlatforms[s.index];
      return x >= p.x && x <= p.x + p.width && Math.abs(y - (p.y - 13)) < 8;
    });
  }
  step(ms: number, x: number, y: number, grounded: boolean, onWarning: () => void) {
    this.clock += ms;
    for (const s of this.steps) {
      const p = stairPlatforms[s.index],
        occupied =
          grounded && x > p.x - 16 && x < p.x + p.width + 16 && Math.abs(y - (p.y - 13)) < 25;
      const assisted = chapterPreferences().assisted || getDifficulty() === 'relaxed';
      const phase = stepPhase(this.clock, s.offset, occupied, assisted);
      const prior = s.art.getData('phase');
      s.body.enable = phase !== 'missing';
      s.art.setVisible(phase !== 'missing');
      s.warning.clear();
      if (phase === 'warning') {
        s.warning.lineStyle(3, 0xffce72, 0.85).strokeRect(0, -2, p.width, 24);
        for (let k = 18; k < p.width; k += 30) s.warning.lineBetween(k, 2, k + 10, 11);
        if (
          prior !== 'warning' &&
          Math.abs(x - (p.x + p.width / 2)) < 320 &&
          Math.abs(y - p.y) < 160
        )
          onWarning();
      }
      s.art.setAlpha(phase === 'warning' ? 0.65 + Math.sin(this.clock * 0.012) * 0.2 : 1);
      s.art.setData('phase', phase);
    }
  }
}
