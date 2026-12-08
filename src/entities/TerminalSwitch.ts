import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface TerminalSwitchOptions {
  /** Target link id to activate when touched. */
  target?: string;
  /** Optional duration (ms) for timed targets; omit for permanent activation. */
  timeMs?: number;
}

/**
 * A one-shot cyber terminal (`switch.terminal`) that lights up on player touch
 * and notifies any linked entity in the current scene via `scene.activateLink`.
 */
export class TerminalSwitch extends Phaser.Physics.Arcade.Sprite {
  private readonly target: string;
  private readonly timeMs?: number;
  private readonly hitbox: Phaser.Geom.Rectangle;
  private readonly playerRect = new Phaser.Geom.Rectangle();
  private activated = false;

  constructor(scene: GameScene, x: number, y: number, options: TerminalSwitchOptions = {}) {
    super(scene, x, y, TEX.terminal, 0);
    this.target = typeof options.target === 'string' ? options.target : '';
    this.timeMs =
      typeof options.timeMs === 'number' && Number.isFinite(options.timeMs) && options.timeMs > 0
        ? options.timeMs
        : undefined;
    this.hitbox = new Phaser.Geom.Rectangle(x - 16, y - 16, 32, 32);

    scene.add.existing(this);
    this.setDepth(DEPTH.items);
  }

  get isActivated(): boolean {
    return this.activated;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.activated) return;

    const game = this.scene as GameScene;
    const player = game.player;
    const body = player?.body;
    if (!player || player.dead || !body) return;

    this.playerRect.setTo(body.left, body.top, body.width, body.height);
    if (!Phaser.Geom.Intersects.RectangleToRectangle(this.hitbox, this.playerRect)) return;

    this.activate(game);
  }

  private activate(game: GameScene): void {
    if (this.activated) return;
    this.activated = true;

    this.setFrame(1);
    playSfx('unlock');

    this.scene.tweens.add({
      targets: this,
      scale: 1.15,
      duration: 90,
      yoyo: true,
    });

    const emitter = this.scene.add.particles(this.x, this.y - 6, TEX.particle, {
      speed: { min: 45, max: 130 },
      angle: { min: 210, max: 330 },
      lifespan: 340,
      scale: { start: 0.85, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: 0x7ef2d0,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(8);
    this.scene.time.delayedCall(450, () => emitter.destroy());

    game.activateLink(this.target, this.timeMs);
  }
}
