import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TUNING } from '@/config/physics';
import { TEX } from '@/core/textures';
import {
  parseZoneStreamConfig,
  stepZoneStream,
  type ZoneStreamConfig,
  type ZoneStreamRawConfig,
} from '@/utils/zoneStream';
import type { GameScene } from '@/scenes/GameScene';

interface ChevronNode {
  sprite: Phaser.GameObjects.Image;
  bx: number;
  by: number;
}

/**
 * Translucent directional wind/energy force zone (`zone.stream`).
 * Checks manually against the player body center and applies bounded velocity
 * impulse along any cardinal or diagonal direction.
 */
export class ZoneStream extends Phaser.GameObjects.Container {
  private readonly streamConfig: ZoneStreamConfig | null;
  private readonly bounds: Phaser.Geom.Rectangle;
  private readonly widthPx: number;
  private readonly heightPx: number;
  private readonly unitDirX: number;
  private readonly unitDirY: number;
  private readonly spanW: number;
  private readonly spanH: number;
  private readonly scrollSpeed: number;
  private readonly border?: Phaser.GameObjects.Graphics;
  private readonly chevrons: ChevronNode[] = [];
  private phaseDist = 0;

  constructor(scene: GameScene, x: number, y: number, raw: ZoneStreamRawConfig = {}) {
    const left = x - GAME.TILE_SIZE / 2;
    const top = y - GAME.TILE_SIZE / 2;
    super(scene, left, top);

    const parsed = parseZoneStreamConfig(raw);
    if (!parsed.valid) {
      console.warn(`[zone.stream] Disabled invalid stream at (${x}, ${y}): ${parsed.reason}`);
      this.streamConfig = null;
      this.widthPx = 0;
      this.heightPx = 0;
      this.unitDirX = 0;
      this.unitDirY = 0;
      this.spanW = 0;
      this.spanH = 0;
      this.scrollSpeed = 0;
      this.bounds = new Phaser.Geom.Rectangle(left, top, 0, 0);

      scene.add.existing(this);
      this.setVisible(false);
      this.setActive(false);
      return;
    }

    const config = parsed.config;
    this.streamConfig = config;
    this.widthPx = config.w * GAME.TILE_SIZE;
    this.heightPx = config.h * GAME.TILE_SIZE;
    this.bounds = new Phaser.Geom.Rectangle(left, top, this.widthPx, this.heightPx);

    const len = Math.hypot(config.dx, config.dy);
    this.unitDirX = config.dx / len;
    this.unitDirY = config.dy / len;
    this.scrollSpeed = Math.min(180, Math.max(48, config.force * 0.1));

    const fill = scene.add.graphics();
    fill.fillStyle(0x38bdf8, 0.14);
    fill.fillRect(0, 0, this.widthPx, this.heightPx);
    this.add(fill);

    this.border = scene.add.graphics();
    this.border.lineStyle(2, 0x7ef2d0, 1);
    this.border.strokeRect(1, 1, Math.max(1, this.widthPx - 2), Math.max(1, this.heightPx - 2));
    this.border.setAlpha(0.38);
    this.add(this.border);

    const step = GAME.TILE_SIZE;
    const cols = Math.max(1, Math.ceil(this.widthPx / step));
    const rows = Math.max(1, Math.ceil(this.heightPx / step));
    this.spanW = cols * step;
    this.spanH = rows * step;
    const angle = Math.atan2(config.dy, config.dx);

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const bx = (col + 0.5) * step;
        const by = (row + 0.5) * step;
        const sprite = scene.add.image(bx, by, TEX.streamChevron);
        sprite.setRotation(angle);
        this.add(sprite);
        this.chevrons.push({ sprite, bx, by });
      }
    }

    scene.add.existing(this);
    this.setDepth(DEPTH.items - 2);
    this.updateVisuals(0);

    this.once('destroy', () => {
      this.chevrons.length = 0;
    });
  }

  get config(): ZoneStreamConfig | null {
    return this.streamConfig;
  }

  get zoneBounds(): Phaser.Geom.Rectangle {
    return this.bounds;
  }

  preUpdate(time: number, delta: number): void {
    if (!this.streamConfig || !this.active) return;

    const clampedDelta = Math.min(Math.max(0, delta), 100);
    this.phaseDist += (clampedDelta / 1000) * this.scrollSpeed;
    this.updateVisuals(time);

    const game = this.scene as GameScene;
    const player = game.player;
    const body = player?.body;
    if (!player || player.dead || !body || !body.enable) return;

    const centerX = body.left + body.width / 2;
    const centerY = body.top + body.height / 2;
    if (!this.bounds.contains(centerX, centerY)) return;

    const maxSpeed = TUNING.maxRun * 2.2;
    const next = stepZoneStream({
      vx: body.velocity.x,
      vy: body.velocity.y,
      inside: true,
      dx: this.streamConfig.dx,
      dy: this.streamConfig.dy,
      force: this.streamConfig.force,
      deltaMs: clampedDelta,
      maxSpeed,
    });

    if (next.applied) {
      body.setVelocity(next.vx, next.vy);
      body.setMaxVelocity(maxSpeed, maxSpeed);
      player.markStreamFrame(this.streamConfig.dx, maxSpeed);
    }
  }

  private updateVisuals(time: number): void {
    if (this.border) {
      this.border.setAlpha(0.38 + 0.1 * Math.sin(time / 420));
    }

    const padX = Math.min(8, this.widthPx * 0.25);
    const padY = Math.min(8, this.heightPx * 0.25);
    const fadeX = Math.min(10, Math.max(1, this.widthPx * 0.5 - padX));
    const fadeY = Math.min(10, Math.max(1, this.heightPx * 0.5 - padY));

    for (const node of this.chevrons) {
      const lx =
        (((node.bx + this.unitDirX * this.phaseDist) % this.spanW) + this.spanW) % this.spanW;
      const ly =
        (((node.by + this.unitDirY * this.phaseDist) % this.spanH) + this.spanH) % this.spanH;

      const edgeX = Math.min(lx - padX, this.widthPx - padX - lx);
      const edgeY = Math.min(ly - padY, this.heightPx - padY - ly);
      if (edgeX <= 0 || edgeY <= 0) {
        node.sprite.setVisible(false);
        continue;
      }

      const alphaX = Math.min(1, edgeX / fadeX);
      const alphaY = Math.min(1, edgeY / fadeY);
      const alpha = 0.72 * alphaX * alphaY;

      if (alpha <= 0.04) {
        node.sprite.setVisible(false);
        continue;
      }

      node.sprite.setVisible(true);
      node.sprite.setPosition(lx, ly);
      node.sprite.setAlpha(alpha);
    }
  }
}
