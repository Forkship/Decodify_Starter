import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import { createGlitchState, GLITCH_DEFAULTS, stepGlitch } from '@/entities/enemies/glitchState';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Ambush enemy: flickers harmlessly until the player gets within ~5 tiles,
 * telegraphs for 0.4s, lunges toward the player, then cools down.
 */
export class Glitch extends Enemy {
  private aiState = createGlitchState(-1);
  private isHarmful = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.glitch, 0);
    this.body.setSize(24, 26);
    this.body.setOffset(4, 6);
    this.points = 200;
    this.speed = GLITCH_DEFAULTS.lungeSpeed;
    scene.groups.enemies.add(this);
  }

  override get harmful(): boolean {
    return this.isHarmful;
  }

  protected tick(time: number, delta: number): void {
    const game = this.scene as GameScene;
    const player = game.player;
    const dx = player ? player.x - this.x : 9999;
    const dy = player ? player.y - this.y : 9999;

    let edgeLeft = false;
    let edgeRight = false;
    if (this.aiState.phase === 'lunge' && this.body.blocked.down && game.level) {
      const aheadX = this.x + this.aiState.dir * (this.body.halfWidth + 4);
      const footY = this.body.bottom + 4;
      if (!game.level.isSolidAt(aheadX, footY)) {
        edgeLeft = this.aiState.dir < 0;
        edgeRight = this.aiState.dir > 0;
      }
    }

    const res = stepGlitch(this.aiState, {
      deltaMs: delta,
      dx,
      dy,
      blockedLeft: this.body.blocked.left || edgeLeft,
      blockedRight: this.body.blocked.right || edgeRight,
    });
    this.aiState = res.state;
    this.isHarmful = res.harmful;
    this.setVelocityX(res.velocityX);
    this.setFlipX(this.aiState.dir > 0);
    this.applyVisuals(time);
  }

  private applyVisuals(time: number): void {
    switch (this.aiState.phase) {
      case 'dormant':
        this.setScale(1, 1);
        this.setFrame(Math.floor(time / 120) % 7 === 0 ? 1 : 0);
        this.setTint(0x64dfdf);
        this.setAlpha(0.38 + 0.22 * Math.sin(time / 45));
        break;
      case 'telegraph':
        this.setScale(1.08, 0.9);
        this.setFrame(1);
        this.setTint(Math.floor(time / 55) % 2 === 0 ? 0xff4d6d : 0xffffff);
        this.setAlpha(1);
        break;
      case 'lunge':
        this.setScale(1, 1);
        this.setFrame(1);
        this.setTint(0xff2e63);
        this.setAlpha(1);
        break;
      case 'cooldown':
        this.setScale(1, 1);
        this.setFrame(0);
        this.setTint(0x9f86c0);
        this.setAlpha(0.75);
        break;
    }
  }
}
