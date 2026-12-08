import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { RelayBarrier } from '@/entities/RelayBarrier';
import { RelayGate } from '@/entities/RelayGate';
import { RelayPlatform } from '@/entities/RelayPlatform';
import type { RelaySwitch } from '@/entities/RelaySwitch';
import type { GameScene } from '@/scenes/GameScene';

const FOUNDRY_SCENARIO_LEVELS = new Set(['1-3', '1-4', '1-5', '1-6']);
const BACKDROP = DEPTH.tiles - 1;
const CHANNEL_COLORS = [0x58e6c1, 0xf2bf68, 0x81bbff, 0xff8ba5];

interface ConduitTrace {
  relaySwitch: RelaySwitch;
  path: Phaser.Curves.Path;
  litGraphics: Phaser.GameObjects.Graphics;
  color: number;
}

interface TargetPoint {
  channel: string;
  x: number;
  y: number;
}

function colorForChannel(channel: string): number {
  let sum = 0;
  for (let i = 0; i < channel.length; i++) {
    sum += channel.charCodeAt(i);
  }
  return CHANNEL_COLORS[sum % CHANNEL_COLORS.length] ?? 0x58e6c1;
}

function orthogonalPoints(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
): Phaser.Math.Vector2[] {
  if (Math.abs(sx - tx) < 4 || Math.abs(sy - ty) < 4) {
    return [new Phaser.Math.Vector2(sx, sy), new Phaser.Math.Vector2(tx, ty)];
  }
  const midX = Math.round((sx + tx) / 2);
  return [
    new Phaser.Math.Vector2(sx, sy),
    new Phaser.Math.Vector2(midX, sy),
    new Phaser.Math.Vector2(midX, ty),
    new Phaser.Math.Vector2(tx, ty),
  ];
}

/**
 * Draws orthogonal signal conduits behind tiles for levels/arenas not already
 * decorated by FoundryScenarios, and launches glowing packet orbs on activation.
 */
export class RelayConduit {
  private readonly scene: GameScene;
  private readonly traces: ConduitTrace[] = [];
  private readonly dormantGraphics?: Phaser.GameObjects.Graphics;
  private readonly activeOrbs = new Set<Phaser.GameObjects.Arc>();
  private destroyed = false;

  constructor(scene: GameScene) {
    this.scene = scene;
    if (FOUNDRY_SCENARIO_LEVELS.has(scene.levelDef.id)) return;

    const tile = scene.level?.tileSize ?? GAME.TILE_SIZE;
    const targetsByChannel = new Map<string, TargetPoint[]>();
    const addTarget = (channel: string, x: number, y: number) => {
      if (!channel) return;
      const list = targetsByChannel.get(channel) ?? [];
      list.push({ channel, x, y });
      targetsByChannel.set(channel, list);
    };

    for (const child of scene.groups.relayGates.getChildren()) {
      const gate = child as RelayGate;
      addTarget(gate.channel, gate.x, gate.y - tile * 1.5);
    }
    for (const child of scene.groups.platforms.getChildren()) {
      if (child instanceof RelayPlatform) {
        addTarget(child.channel, child.x, child.y);
      }
    }
    for (const child of scene.groups.hazards.getChildren()) {
      if (child instanceof RelayBarrier) {
        addTarget(child.channel, child.x, child.y - tile * 1.5);
      }
    }

    const switches = scene.groups.relaySwitches.getChildren() as RelaySwitch[];
    if (switches.length === 0 || targetsByChannel.size === 0) return;

    const dormant = scene.add.graphics().setDepth(BACKDROP);
    this.dormantGraphics = dormant;

    for (const sw of switches) {
      const targets = targetsByChannel.get(sw.channel);
      if (!targets) continue;
      const color = colorForChannel(sw.channel);

      for (const target of targets) {
        const points = orthogonalPoints(sw.x, sw.y, target.x, target.y);
        dormant.lineStyle(7, 0x0c141e, 0.9).strokePoints(points);
        dormant.lineStyle(2, 0x4b6274, 0.7).strokePoints(points);

        const lit = scene.add.graphics().setDepth(BACKDROP).setAlpha(0);
        lit.lineStyle(8, color, 0.16).strokePoints(points);
        lit.lineStyle(2.5, color, 0.9).strokePoints(points);

        const path = new Phaser.Curves.Path(points[0].x, points[0].y);
        for (const pt of points.slice(1)) path.lineTo(pt.x, pt.y);

        this.traces.push({
          relaySwitch: sw,
          path,
          litGraphics: lit,
          color,
        });
      }
    }
  }

  /** Launch glowing energy packet orbs along conduits originating at `relay`. */
  pulse(relay: RelaySwitch): void {
    if (this.destroyed) return;

    for (const trace of this.traces) {
      if (trace.relaySwitch !== relay) continue;

      const start = trace.path.getStartPoint();
      const head = this.scene.add
        .circle(start.x, start.y, 4, 0xeeffff)
        .setDepth(DEPTH.effects);
      const halo = this.scene.add
        .circle(start.x, start.y, 10, trace.color, 0.35)
        .setDepth(DEPTH.effects);
      this.activeOrbs.add(head);
      this.activeOrbs.add(halo);

      const state = { progress: 0 };
      const pos = new Phaser.Math.Vector2();
      const duration = Phaser.Math.Clamp(trace.path.getLength() * 1.1, 220, 680);

      this.scene.tweens.add({
        targets: state,
        progress: 1,
        duration,
        ease: 'Cubic.easeOut',
        onUpdate: () => {
          if (this.destroyed) return;
          trace.path.getPoint(state.progress, pos);
          head.setPosition(pos.x, pos.y);
          halo.setPosition(pos.x, pos.y);
          trace.litGraphics.setAlpha(Math.max(trace.litGraphics.alpha, state.progress * 0.65));
        },
        onComplete: () => {
          this.activeOrbs.delete(head);
          this.activeOrbs.delete(halo);
          head.destroy();
          halo.destroy();
          if (!this.destroyed && trace.litGraphics.scene) {
            this.scene.tweens.add({
              targets: trace.litGraphics,
              alpha: 1,
              duration: 160,
            });
          }
        },
      });
    }
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;

    this.dormantGraphics?.destroy();
    for (const trace of this.traces) {
      this.scene.tweens?.killTweensOf(trace.litGraphics);
      trace.litGraphics.destroy();
    }
    this.traces.length = 0;

    for (const orb of this.activeOrbs) {
      orb.destroy();
    }
    this.activeOrbs.clear();
  }
}
