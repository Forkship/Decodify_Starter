import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { floorTexture } from '@/core/questTextures';
import { TEX } from '@/core/textures';
import { audio } from '@/systems/Audio';
import type { GameScene } from '@/scenes/GameScene';

const STAND_MS = 420; // how long you can stand before it gives way
const FALL_MS = 2800; // how long it stays gone before reforming
const GRAVITY = 1440; // px/s²

/**
 * A crumbling plank. Stand on it for about half a second and it shakes loose,
 * drops away, then reforms a few seconds later.
 *
 * It joins `scene.groups.platforms` so the player collides with it like any
 * platform, but sets `carriesRiders = false` so GameScene does not glue the
 * player to it while it falls.
 */
export class FallingFloor extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  readonly carriesRiders = false;

  private readonly home: { x: number; y: number };
  private readonly widthPx: number;
  private mode: 'idle' | 'falling' | 'gone' = 'idle';
  private standMs = 0;
  private stateMs = 0;
  private vy = 0;
  private lastDust = 0;

  /**
   * @param x centre of the platform's *left* tile
   * @param y centre of the tile row whose top the platform's surface matches
   */
  constructor(scene: GameScene, x: number, y: number, widthTiles: number) {
    const w = Math.max(1, Math.round(widthTiles));
    const cx = x + ((w - 1) * 32) / 2;
    const cy = y - 7;
    super(scene, cx, cy, floorTexture(w) || TEX.platform);
    this.home = { x: cx, y: cy };
    this.widthPx = w * 32;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);
    scene.groups.platforms.add(this);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.setDisplaySize(this.widthPx, 24);
    this.body.setSize(this.widthPx, 18);
    this.body.setOffset(0, 3);
  }

  private playerStandingOn(): boolean {
    const player = (this.scene as GameScene).player;
    if (!player || player.dead) return false;
    const pb = player.body;
    const onTop = pb.touching.down || pb.blocked.down;
    return (
      onTop &&
      Math.abs(pb.bottom - this.body.top) <= 6 &&
      pb.right > this.body.left + 2 &&
      pb.left < this.body.right - 2
    );
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    const dt = Math.min(delta, 40);

    if (this.mode === 'idle') {
      if (this.playerStandingOn()) {
        const before = this.standMs;
        this.standMs += dt;
        if (before === 0) audio.play('rumble', 0.6);
        // shake and crumble while you stand on it
        this.setAngle(Math.sin(time / 28) * 1.6);
        if (time - this.lastDust > 90) {
          this.lastDust = time;
          (this.scene as GameScene).fx.dust(
            this.x + Phaser.Math.Between(-this.widthPx / 2, this.widthPx / 2),
            this.body.bottom,
            0xc98a3d,
          );
        }
        this.setTint(0xffd9a8);
        if (this.standMs >= STAND_MS) this.drop();
      } else {
        this.standMs = Math.max(0, this.standMs - dt * 0.5);
        this.setAngle(0);
        this.clearTint();
      }
    } else if (this.mode === 'falling') {
      this.stateMs += dt;
      this.vy += GRAVITY * (dt / 1000);
      this.body.setVelocityY(this.vy);
      this.setAngle(this.angle + 0.4);
      if (this.stateMs > 700) this.setAlpha(Math.max(0, 1 - (this.stateMs - 700) / 500));
      if (this.stateMs > 1200) this.vanish();
    } else {
      this.stateMs += dt;
      if (this.stateMs >= FALL_MS) this.reform();
    }
  }

  private drop(): void {
    this.mode = 'falling';
    this.stateMs = 0;
    this.vy = 0;
    this.clearTint();
    audio.play('rumble', 0.8);
    (this.scene as GameScene).fx.burst(this.x, this.y, 0xc98a3d, 10);
  }

  private vanish(): void {
    this.mode = 'gone';
    this.stateMs = 0;
    this.body.setVelocity(0, 0);
    this.body.enable = false;
    this.setVisible(false);
  }

  private reform(): void {
    this.mode = 'idle';
    this.standMs = 0;
    this.vy = 0;
    this.setAngle(0);
    this.setPosition(this.home.x, this.home.y);
    this.body.reset(this.home.x, this.home.y);
    this.body.enable = true;
    this.setVisible(true).setAlpha(0);
    this.scene.tweens.add({ targets: this, alpha: 1, duration: 300 });
  }
}
