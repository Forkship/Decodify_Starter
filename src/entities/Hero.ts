import { TUNING } from '@/config/physics';
import { Player } from '@/entities/Player';
import { audio } from '@/systems/Audio';
import type { PlayerSpec } from '@/content/player';
import type { GameScene } from '@/scenes/GameScene';

/** How much of a normal jump a mid-air jump delivers. */
const AIR_JUMP_POWER = 0.88;

/**
 * The Decodify hero: the reference `Player` plus
 *  - an optional double jump, unlocked by collecting a Sky Gem
 *  - sound and particles for jumping, landing and sliding on ice
 *
 * Everything about movement itself still lives in `Player` and `TUNING`.
 */
export class Hero extends Player {
  hasDoubleJump = false;
  private airJumpUsed = false;
  private lastTrail = 0;

  constructor(
    private gameScene: GameScene,
    x: number,
    y: number,
    spec: PlayerSpec,
  ) {
    super(gameScene, x, y, spec);
  }

  grantDoubleJump(): void {
    this.hasDoubleJump = true;
    this.airJumpUsed = false;
  }

  protected override tryAirJump(): boolean {
    if (!this.hasDoubleJump || this.airJumpUsed || this.body.blocked.down) return false;
    this.airJumpUsed = true;
    this.body.setVelocityY(-TUNING.jumpVelocity * AIR_JUMP_POWER);
    return true;
  }

  protected override onJump(air: boolean): void {
    const fx = this.gameScene.fx;
    if (air) {
      audio.play('doubleJump');
      fx.ring(this.x, this.body.bottom, 0x9be7ff, 28);
      fx.sparkle(this.x, this.body.bottom, 0x9be7ff, 8);
    } else {
      audio.play('jump');
      fx.dust(this.x, this.body.bottom, 0xe8e2d0, 3);
    }
  }

  protected override onLand(impact: number): void {
    const hard = impact > 520;
    audio.play('land', hard ? 1 : 0.6);
    this.gameScene.fx.dust(this.x, this.body.bottom, 0xe8e2d0, hard ? 7 : 4);
    if (hard) this.gameScene.cameras.main.shake(60, 0.0025);
  }

  override update(time: number, delta: number): void {
    super.update(time, delta);
    if (this.dead) return;

    if (this.body.blocked.down) this.airJumpUsed = false;

    // Running dust / ice spray.
    const speed = Math.abs(this.body.velocity.x);
    if (this.body.blocked.down && speed > 120 && time - this.lastTrail > 130) {
      this.lastTrail = time;
      this.gameScene.fx.dust(
        this.x - Math.sign(this.body.velocity.x) * 8,
        this.body.bottom,
        this.iceMode ? 0xd8f0ff : 0xe8e2d0,
        1,
      );
    }

    // A faint cyan aura reminds the player the double jump is available.
    if (this.hasDoubleJump) {
      if (!this.airJumpUsed) this.setTint(0xdff6ff);
      else if (!this.isInvulnerable(time)) this.clearTint();
    }
  }
}
