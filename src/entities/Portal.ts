import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import {
  attemptPortalTeleport,
  createPortalState,
  isPortalReady,
  PORTAL_COOLDOWN_MS,
  stepPortal,
  type PortalState,
} from '@/utils/portal';
import type { GameScene } from '@/scenes/GameScene';

export interface PortalOptions {
  /** Unique id for this portal. */
  id?: string;
  /** Target portal id to warp to. */
  target?: string;
}

interface PortalRequest {
  kind: 'portal:request';
  source: Portal;
  accepted: boolean;
  destX: number;
  destY: number;
  burstY: number;
}

/**
 * A linked warp portal (`portal`), 32×48 bottom-anchored to rest flush on floor
 * tiles. Shares a 700 ms cooldown with its partner and suppresses repeat
 * triggering while the player remains overlapping after teleportation.
 */
export class Portal extends Phaser.Physics.Arcade.Sprite {
  private readonly portalId: string;
  private readonly targetId: string;
  private readonly spawnX: number;
  private readonly arrivalY: number;
  private readonly hitbox: Phaser.Geom.Rectangle;
  private readonly playerRect = new Phaser.Geom.Rectangle();
  private readonly checkRect = new Phaser.Geom.Rectangle();
  private portalState: PortalState = createPortalState();
  private unregisterLink?: () => void;

  constructor(scene: GameScene, x: number, y: number, options: PortalOptions = {}) {
    const bottomY = y + GAME.TILE_SIZE / 2;
    super(scene, x, bottomY, TEX.portal, 0);

    this.portalId = typeof options.id === 'string' ? options.id.trim() : '';
    this.targetId = typeof options.target === 'string' ? options.target.trim() : '';
    this.spawnX = x;
    this.arrivalY = y;
    this.hitbox = new Phaser.Geom.Rectangle(x - 16, bottomY - 48, 32, 48);

    this.setOrigin(0.5, 1);
    this.setDepth(DEPTH.items);
    scene.add.existing(this);

    if (this.portalId) {
      this.unregisterLink = scene.registerLink(this.portalId, (payload) => {
        this.handleIncomingRequest(payload);
      });
    }

    this.once('destroy', () => {
      this.unregisterLink?.();
      this.unregisterLink = undefined;
    });
  }

  get cooldownMs(): number {
    return this.portalState.cooldownMs;
  }

  get requireExit(): boolean {
    return this.portalState.requireExit;
  }

  get ready(): boolean {
    return isPortalReady(this.portalState);
  }

  private handleIncomingRequest(payload: unknown): void {
    if (!payload || typeof payload !== 'object') return;
    const req = payload as Partial<PortalRequest>;
    if (req.kind !== 'portal:request' || !req.source) return;
    if (!this.active || !this.scene || req.accepted) return;

    const game = this.scene as GameScene;
    if (!this.isSafeDestination(game)) return;

    const outcome = attemptPortalTeleport(req.source.portalState, this.portalState, {
      cooldownMs: PORTAL_COOLDOWN_MS,
      samePortal: req.source === this,
    });
    if (!outcome.teleported || !outcome.dest) return;

    req.source.portalState = outcome.source;
    this.portalState = outcome.dest;
    req.accepted = true;
    req.destX = this.spawnX;
    req.destY = this.arrivalY;
    req.burstY = this.y - 24;
  }

  /** Reject destination coordinates buried inside solid walls or overlapping hazards. */
  private isSafeDestination(game: GameScene): boolean {
    if (!game.level) return false;
    if (
      this.spawnX <= 0 ||
      this.spawnX >= game.level.widthPx ||
      this.arrivalY <= 0 ||
      this.arrivalY >= game.level.heightPx
    ) {
      return false;
    }

    const leftX = this.spawnX - 6;
    const rightX = this.spawnX + 6;
    const topY = this.arrivalY - 10;
    const midY = this.arrivalY;
    const footY = this.arrivalY + 11;

    for (const px of [leftX, this.spawnX, rightX]) {
      for (const py of [topY, midY, footY]) {
        if (game.level.isSolidAt(px, py)) return false;
      }
    }

    this.checkRect.setTo(this.spawnX - 8, this.arrivalY - 11, 16, 24);
    for (const child of game.groups.hazards.getChildren()) {
      const hazard = child as Phaser.GameObjects.GameObject & {
        body?: Phaser.Physics.Arcade.StaticBody | Phaser.Physics.Arcade.Body;
      };
      const hb = hazard.body;
      if (!hb || !hb.enable) continue;
      this.playerRect.setTo(hb.left, hb.top, hb.width, hb.height);
      if (Phaser.Geom.Intersects.RectangleToRectangle(this.checkRect, this.playerRect)) {
        return false;
      }
    }

    return true;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    const game = this.scene as GameScene;
    const player = game.player;
    const body = player?.body;

    let overlapping = false;
    if (player && !player.dead && body && body.enable) {
      this.playerRect.setTo(body.left, body.top, body.width, body.height);
      overlapping = Phaser.Geom.Intersects.RectangleToRectangle(this.hitbox, this.playerRect);
    }

    const clampedDelta = Math.min(Math.max(0, delta), 100);
    const step = stepPortal(this.portalState, {
      deltaMs: clampedDelta,
      overlapping,
    });
    this.portalState = step.state;

    if (step.ready && overlapping && this.targetId && this.targetId !== this.portalId) {
      const req: PortalRequest = {
        kind: 'portal:request',
        source: this,
        accepted: false,
        destX: 0,
        destY: 0,
        burstY: 0,
      };
      game.activateLink(this.targetId, req);

      if (req.accepted && player) {
        game.burst(this.spawnX, this.y - 24, 0x9d4edd, 12);
        player.teleportTo(req.destX, req.destY);
        game.burst(req.destX, req.burstY, 0x7ef2d0, 14);
        playSfx('portal');
      }
    }

    this.applyVisuals(time);
  }

  private applyVisuals(time: number): void {
    this.setFrame(Math.floor(time / 110) % 2);
    if (isPortalReady(this.portalState)) {
      this.clearTint();
      const pulse = 0.96 + 0.08 * (0.5 + 0.5 * Math.sin(time / 180));
      this.setScale(pulse, pulse);
      this.setAlpha(0.9 + 0.1 * Math.sin(time / 120));
    } else {
      this.setTint(0x8d99ae);
      this.setScale(0.9, 0.9);
      this.setAlpha(0.45);
    }
  }
}
