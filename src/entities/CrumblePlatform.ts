import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import {
  createCrumbleState,
  CRUMBLE_DEFAULTS,
  stepCrumble,
  type CrumbleConfig,
  type CrumblePhase,
  type CrumbleState,
} from '@/utils/crumble';
import type { GameScene } from '@/scenes/GameScene';

export interface CrumblePlatformOptions {
  triggerMs?: number;
  warningMs?: number;
  fallMs?: number;
  respawnMs?: number;
  emergeMs?: number;
}

function positiveOrDefault(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback;
}

/**
 * A fragile stone platform (`platform.crumble`) that warns, drops away,
 * disables collision, and cleanly respawns after a cooldown.
 */
export class CrumblePlatform extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private readonly spawnX: number;
  private readonly spawnY: number;
  private readonly config: CrumbleConfig;
  private crumbleState: CrumbleState = createCrumbleState();

  constructor(scene: GameScene, x: number, y: number, options: CrumblePlatformOptions = {}) {
    super(scene, x, y, TEX.platformCrumble, 0);
    this.spawnX = x;
    this.spawnY = y;
    this.config = {
      triggerMs: positiveOrDefault(options.triggerMs, CRUMBLE_DEFAULTS.triggerMs),
      warningMs: positiveOrDefault(options.warningMs, CRUMBLE_DEFAULTS.warningMs),
      fallMs: positiveOrDefault(options.fallMs, CRUMBLE_DEFAULTS.fallMs),
      respawnMs: positiveOrDefault(options.respawnMs, CRUMBLE_DEFAULTS.respawnMs),
      emergeMs: positiveOrDefault(options.emergeMs, CRUMBLE_DEFAULTS.emergeMs),
    };

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);

    // Join `platforms` before configuring body flags, as group insertion resets `immovable`.
    scene.groups.platforms.add(this);

    this.restoreSolid();
  }

  get phase(): CrumblePhase {
    return this.crumbleState.phase;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    const game = this.scene as GameScene;
    const player = game.player;
    const pBody = player?.body;

    const standing =
      this.crumbleState.phase === 'stable' &&
      Boolean(pBody) &&
      !player.dead &&
      this.body.enable &&
      pBody.blocked.down &&
      Math.abs(pBody.bottom - this.body.top) <= 6 &&
      pBody.right > this.body.left + 1 &&
      pBody.left < this.body.right - 1;

    const playerOverlapping =
      this.crumbleState.phase === 'respawning' &&
      Boolean(pBody) &&
      !player.dead &&
      pBody.right > this.spawnX - 48 &&
      pBody.left < this.spawnX + 48 &&
      pBody.bottom > this.spawnY - 10 &&
      pBody.top < this.spawnY + 10;

    const clampedDelta = Math.min(Math.max(0, delta), 100);
    const res = stepCrumble(this.crumbleState, {
      deltaMs: clampedDelta,
      standing,
      playerOverlapping,
      config: this.config,
    });
    this.crumbleState = res.state;

    if (res.enteredWarning) {
      playSfx('crumbleWarn');
    } else if (res.enteredFalling) {
      playSfx('crumbleFall');
      this.body.enable = false;
      this.body.setVelocity(0, 0);
    } else if (res.enteredMissing) {
      this.body.enable = false;
      this.setVisible(false);
      this.setAlpha(0);
      this.setAngle(0);
      this.setPosition(this.spawnX, this.spawnY);
    } else if (res.enteredRespawning) {
      this.body.enable = false;
      this.setPosition(this.spawnX, this.spawnY);
      this.setAngle(0);
      this.setFrame(0);
      this.clearTint();
      this.setVisible(true);
    } else if (res.enteredStable) {
      this.restoreSolid();
    }

    this.applyVisuals(time, clampedDelta, res.progress, standing);
  }

  private restoreSolid(): void {
    this.setPosition(this.spawnX, this.spawnY);
    this.setAngle(0);
    this.setFrame(0);
    this.clearTint();
    this.setVisible(true);
    this.setAlpha(1);

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setVelocity(0, 0);
    this.body.setSize(96, 18);
    this.body.setOffset(0, 3);
    this.body.position.set(this.spawnX - 48, this.spawnY - 9);
    this.body.prev.copy(this.body.position);
    this.body.enable = true;
  }

  private applyVisuals(time: number, deltaMs: number, progress: number, standing: boolean): void {
    switch (this.crumbleState.phase) {
      case 'stable':
        this.setAngle(0);
        this.setAlpha(1);
        this.setVisible(true);
        if (standing && progress > 0.35) {
          this.setFrame(1);
          this.setTint(0xffd166);
        } else {
          this.setFrame(0);
          this.clearTint();
        }
        break;

      case 'warning':
        this.setVisible(true);
        this.setAlpha(1);
        this.setFrame(1);
        this.setAngle(Math.sin(time * 0.09) * 2.5);
        this.setTint(Math.floor(time / 55) % 2 === 0 ? 0xffb703 : 0xffffff);
        break;

      case 'falling': {
        this.setVisible(true);
        this.setFrame(1);
        this.setTint(0xff758f);
        const dt = deltaMs / 1000;
        this.y += (80 + 260 * progress) * dt;
        this.setAngle(Math.sin(time * 0.05) * 4);
        this.setAlpha(Math.max(0, 1 - progress));
        break;
      }

      case 'missing':
        this.setVisible(false);
        this.setAlpha(0);
        break;

      case 'respawning':
        this.setVisible(true);
        this.setFrame(0);
        this.setTint(0x7ef2d0);
        this.setAlpha(0.28 + 0.35 * progress);
        break;
    }
  }
}
