import { TEX } from '@/core/textures';
import { GAME } from '@/config/game';
import { MovingPlatform } from '@/entities/MovingPlatform';
import type { GameScene } from '@/scenes/GameScene';

/** A ferry waits at each dock, warns before departure, and returns indefinitely. */
export class JowarFerry extends MovingPlatform {
  constructor(scene: GameScene, x: number, y: number, dx: number) {
    super(scene, x, y);
    this.setTexture(TEX.ferry);
    const label = scene.add.text(x, y - 30, 'BOARD', {
      fontFamily: GAME.FONT, fontSize: '12px', color: '#f8e9cc', backgroundColor: '#102a38',
    }).setOrigin(0.5).setDepth(16);
    const travel = Math.max(1, Math.abs(dx) * GAME.TILE_SIZE / 65 * 1000);
    let dockedAt = scene.time.now;
    let docked = true;
    const depart = () => { docked = false; this.setTint(0x537e82); label.setText('CROSSING'); };
    const arrive = () => { docked = true; dockedAt = scene.time.now; };
    scene.tweens.add({
      targets: this, x: x + dx * GAME.TILE_SIZE, duration: travel,
      delay: 2500, hold: 2500, repeatDelay: 2500, yoyo: true, repeat: -1,
      ease: 'Linear', onStart: depart, onYoyo: depart, onRepeat: depart,
      onUpdate: () => label.setPosition(this.x, this.y - 30),
    });
    const timer = scene.time.addEvent({ delay: 100, loop: true, callback: () => {
      const atDock = Math.abs(this.x - x) < 0.1 || Math.abs(this.x - (x + dx * GAME.TILE_SIZE)) < 0.1;
      if (atDock && !docked) arrive();
      if (docked) {
        const warning = scene.time.now - dockedAt >= 1700;
        this.setTint(warning ? 0xd36b5a : 0xe8b982);
        label.setText(warning ? 'DEPARTING!' : 'BOARD');
      }
    }});
    this.once('destroy', () => { timer.remove(); label.destroy(); });
  }
}
