import type Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';
import { Enemy } from '@/entities/Enemy';

const WARNING_MS = 360;

/** An overhead guard that reveals itself before dropping into the lane. */
export class Dropper extends Enemy {
  private phase: 'hidden' | 'warning' | 'falling' | 'landed' = 'hidden';
  private warningRemaining = WARNING_MS;
  private warning?: Phaser.GameObjects.Text;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.walker, 0);
    scene.groups.enemies.add(this);
    this.body.setSize(24, 26).setOffset(4, 6);
    this.body.enable = false;
    this.setVisible(false).setTint(0xffa462).setFlipY(true);
    this.points = 150;
  }

  protected tick(_time: number, delta: number): void {
    const scene = this.scene as GameScene;
    const player = scene.player;
    if (!player?.body?.enable || player.dead) return;

    switch (this.phase) {
      case 'hidden': {
        const tile = scene.level.tileSize;
        if (Math.abs(player.x - this.x) > tile * 3 || player.y < this.y + tile) return;

        this.phase = 'warning';
        this.setVisible(true);
        this.warning = scene.add
          .text(this.x, this.y - 20, '!', {
            fontFamily: GAME.FONT,
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ffdf85',
            backgroundColor: '#211b26',
            padding: { x: 4, y: 0 },
          })
          .setOrigin(0.5)
          .setDepth(DEPTH.effects);
        break;
      }
      case 'warning':
        this.warningRemaining -= delta;
        if (this.warningRemaining > 0) return;

        this.phase = 'falling';
        this.warning?.destroy();
        this.warning = undefined;
        this.body.reset(this.x, this.y);
        this.body.enable = true;
        this.setFlipY(false).setVelocityY(260);
        break;
      case 'falling':
        if (this.body.blocked.down) {
          this.phase = 'landed';
          scene.playFeedbackSound('land');
          scene.cameras.main.shake(90, 0.002);
        }
        break;
    }
  }
}
