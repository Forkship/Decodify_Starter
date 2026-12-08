import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import {
  attemptCollectDashCrystal,
  createDashCrystalState,
  DASH_CRYSTAL_RESPAWN_MS,
  stepDashCrystal,
  type DashCrystalState,
} from '@/utils/dashCrystal';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Floating cyan dash-refill crystal (`pickup.dashcrystal`).
 * Consumed only when `player.refillDash()` successfully restores a spent
 * charge, then hides for 2000 ms and fades back in cleanly.
 */
export class DashCrystal extends Phaser.Physics.Arcade.Sprite {
  private readonly baseY: number;
  private readonly phaseOffset: number;
  private readonly hitbox: Phaser.Geom.Rectangle;
  private readonly playerRect = new Phaser.Geom.Rectangle();
  private crystalState: DashCrystalState = createDashCrystalState();

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.dashCrystal, 0);
    this.baseY = y;
    this.phaseOffset = (x * 0.05) % (Math.PI * 2);
    this.hitbox = new Phaser.Geom.Rectangle(x - 13, y - 13, 26, 26);

    scene.add.existing(this);
    this.setDepth(DEPTH.items);

    this.once('destroy', () => {
      this.scene?.tweens?.killTweensOf(this);
    });
  }

  get available(): boolean {
    return this.crystalState.available;
  }

  get cooldownMs(): number {
    return this.crystalState.cooldownMs;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    const clampedDelta = Math.min(Math.max(0, delta), 100);
    const step = stepDashCrystal(this.crystalState, clampedDelta);
    this.crystalState = step.state;

    if (step.justRespawned) {
      this.scene.tweens.killTweensOf(this);
      this.setVisible(true);
      this.setAlpha(0);
      this.setScale(0.6);
      this.scene.tweens.add({
        targets: this,
        alpha: 1,
        scale: 1,
        duration: 220,
        ease: 'Sine.easeOut',
      });
    }

    const game = this.scene as GameScene;
    const player = game.player;
    const body = player?.body;

    if (this.crystalState.available && player && !player.dead && body && body.enable) {
      this.playerRect.setTo(body.left, body.top, body.width, body.height);
      if (Phaser.Geom.Intersects.RectangleToRectangle(this.hitbox, this.playerRect)) {
        const pickup = attemptCollectDashCrystal(
          this.crystalState,
          player.refillDash(),
          DASH_CRYSTAL_RESPAWN_MS,
        );
        this.crystalState = pickup.state;

        if (pickup.collected) {
          this.scene.tweens.killTweensOf(this);
          this.setVisible(false);
          this.setAlpha(0);
          this.setScale(1);
          game.burst(this.x, this.baseY, 0x7ef2d0, 10);
          playSfx('crystal');
          return;
        }
      }
    }

    if (this.crystalState.available) {
      this.setFrame(Math.floor(time / 180) % 2);
      this.y = this.baseY + Math.sin(time / 280 + this.phaseOffset) * 4;
    }
  }
}
