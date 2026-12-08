import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import {
  createFirewallState,
  stepFirewall,
  type FirewallPhase,
  type FirewallState,
} from '@/utils/firewall';
import type { GameScene } from '@/scenes/GameScene';

export interface FirewallGateOptions {
  /** Link id activated by a matching `switch.terminal`. */
  id?: string;
  /** Gate height in tiles (default 3). */
  h?: number;
}

/**
 * A solid red/magenta energy barrier (`gate.firewall`) bottom-anchored to the floor.
 * Disables its collider and fades out when activated, and guards against trapping
 * the player when a timed gate attempts to re-close.
 */
export class FirewallGate extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private readonly gateId: string;
  private readonly gateRect: Phaser.Geom.Rectangle;
  private readonly playerRect = new Phaser.Geom.Rectangle();
  private gateState: FirewallState = createFirewallState();
  private unregisterLink?: () => void;

  constructor(scene: GameScene, x: number, y: number, options: FirewallGateOptions = {}) {
    const tiles =
      typeof options.h === 'number' && Number.isFinite(options.h) && options.h >= 1
        ? Math.round(options.h)
        : 3;
    const heightPx = tiles * GAME.TILE_SIZE;
    const bottomY = y + GAME.TILE_SIZE / 2;

    super(scene, x, bottomY, TEX.firewall, 0);
    this.gateId = typeof options.id === 'string' ? options.id : '';
    this.gateRect = new Phaser.Geom.Rectangle(
      x - GAME.TILE_SIZE / 2,
      bottomY - heightPx,
      GAME.TILE_SIZE,
      heightPx,
    );

    this.setOrigin(0.5, 1);
    this.setDisplaySize(GAME.TILE_SIZE, heightPx);
    this.setDepth(DEPTH.platforms);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    scene.groups.barriers.add(this);
    this.body.updateFromGameObject();
    this.body.enable = true;

    this.unregisterLink = scene.registerLink(this.gateId, (payload) => {
      const timeMs =
        typeof payload === 'number' && Number.isFinite(payload) && payload > 0
          ? payload
          : undefined;
      this.triggerOpen(timeMs);
    });

    this.once('destroy', () => {
      this.unregisterLink?.();
      this.unregisterLink = undefined;
    });
  }

  get phase(): FirewallPhase {
    return this.gateState.phase;
  }

  private triggerOpen(timeMs?: number): void {
    const res = stepFirewall(this.gateState, {
      deltaMs: 0,
      activate: true,
      timeMs,
    });
    this.gateState = res.state;
    this.body.enable = res.solid;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    const clampedDelta = Math.min(Math.max(0, delta), 100);
    const game = this.scene as GameScene;
    const player = game.player;
    const body = player?.body;

    let playerOverlapping = false;
    if (this.gateState.phase === 'closing' && player && !player.dead && body) {
      this.playerRect.setTo(body.left, body.top, body.width, body.height);
      playerOverlapping = Phaser.Geom.Intersects.RectangleToRectangle(
        this.gateRect,
        this.playerRect,
      );
    }

    const res = stepFirewall(this.gateState, {
      deltaMs: clampedDelta,
      playerOverlapping,
    });
    this.gateState = res.state;
    this.body.enable = res.solid;

    this.applyVisuals(time, clampedDelta, res.progress);
  }

  private applyVisuals(time: number, deltaMs: number, progress: number): void {
    switch (this.gateState.phase) {
      case 'closed':
        this.setVisible(true);
        this.clearTint();
        this.setFrame(Math.floor(time / 90) % 2);
        this.setAlpha(0.86 + 0.14 * Math.sin(time / 65));
        break;

      case 'open': {
        this.setFrame(Math.floor(time / 70) % 2);
        this.setTint(0x7ef2d0);
        const nextAlpha = Math.max(0, this.alpha - deltaMs / 180);
        this.setAlpha(nextAlpha);
        this.setVisible(nextAlpha > 0.02);
        break;
      }

      case 'closing':
        this.setVisible(true);
        this.setFrame(Math.floor(time / 70) % 2);
        this.setTint(0xffb703);
        this.setAlpha(0.22 + 0.35 * Math.max(progress, 0.5 + 0.5 * Math.sin(time / 55)));
        break;
    }
  }
}
