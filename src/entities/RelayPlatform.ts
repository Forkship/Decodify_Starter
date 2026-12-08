import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { normalizeChannel, normalizeRequiredCount } from '@/entities/RelayState';
import type { GameScene } from '@/scenes/GameScene';

export interface RelayPlatformOptions {
  channel: string;
  requiredCount?: number;
  /** Horizontal travel in tiles. */
  dx?: number;
  /** Vertical travel in tiles. */
  dy?: number;
  /** Average travel speed, px/s. */
  speed?: number;
}

/**
 * A platform that stays docked until its relay channel reaches `requiredCount`,
 * then powers on and glides along `dx`/`dy`.
 */
export class RelayPlatform extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  readonly channel: string;
  readonly requiredCount: number;
  powered = false;

  private readonly relayScene: GameScene;
  private readonly label: Phaser.GameObjects.Text;
  private readonly startX: number;
  private readonly startY: number;
  private readonly dx: number;
  private readonly dy: number;
  private readonly speed: number;
  private unsubscribe?: () => void;

  constructor(scene: GameScene, x: number, y: number, options: RelayPlatformOptions) {
    super(scene, x, y, TEX.platform);
    this.relayScene = scene;
    this.channel = normalizeChannel(options.channel);
    this.requiredCount = normalizeRequiredCount(options.requiredCount);
    const tile = scene.level?.tileSize ?? GAME.TILE_SIZE;
    this.startX = x;
    this.startY = y;
    this.dx = (options.dx ?? 0) * tile;
    this.dy = (options.dy ?? 0) * tile;
    this.speed = Math.max(10, options.speed ?? 80);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);

    // Join the physics group before configuring body defaults (same pattern as MovingPlatform).
    scene.groups.platforms.add(this);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(96, 18);
    this.body.setOffset(0, 3);

    this.setTint(0x7c8ea0);

    const displayChannel = this.channel || '?';
    this.label = scene.add
      .text(this.x, this.y - 16, `${displayChannel} 0/${this.requiredCount}`, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#ffe8a3',
        backgroundColor: '#101824cc',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.platforms + 1);

    const initialCount = scene.relayState.getCount(this.channel);
    if (initialCount > 0) {
      this.applyPower(initialCount);
    }

    this.unsubscribe = scene.relayState.subscribe(this.channel, (count) => {
      this.applyPower(count);
    });

    this.once('destroy', () => {
      this.unsubscribe?.();
      this.unsubscribe = undefined;
      this.relayScene.tweens?.killTweensOf(this);
      this.label.destroy();
    });
  }

  /** Update badge progress and begin gliding once `requiredCount` is reached. */
  applyPower(count: number): void {
    if (this.powered) return;

    const displayChannel = this.channel || '?';
    const clamped = Math.min(Math.max(0, count), this.requiredCount);
    if (!this.channel || count < this.requiredCount) {
      this.label.setText(`${displayChannel} ${clamped}/${this.requiredCount}`);
      return;
    }

    this.powered = true;
    this.clearTint();
    this.label
      .setText(`${displayChannel} ${this.requiredCount}/${this.requiredCount} ON`)
      .setColor('#96f7d6');

    const distance = Math.hypot(this.dx, this.dy);
    if (distance < 1) return;

    const duration = (distance / this.speed) * 1000;
    this.relayScene.tweens.add({
      targets: this,
      x: this.startX + this.dx,
      y: this.startY + this.dy,
      duration,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        if (this.label.scene) {
          this.label.setPosition(this.x, this.y - 16);
        }
      },
    });
  }
}
