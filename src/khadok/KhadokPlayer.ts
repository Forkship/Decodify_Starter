import { Player } from '@/entities/Player';
import { PLAYER_SPEC } from '@/content/player';
import { input } from '@/systems/InputManager';
import { khadokProgress } from './progress';
import { POUNCE, PounceState } from './pounce';

/** The legacy controller runs unchanged unless the player explicitly activates Pounce. */
export class KhadokPlayer extends Player {
  readonly pounce = new PounceState();

  requestPounce(): boolean {
    return !this.dead && this.pounce.activate(khadokProgress.pounce, this.direction);
  }

  override update(time: number, delta: number): void {
    super.update(time, delta);
    if (this.dead) { this.pounce.cancel(); return; }
    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (this.pounce.active) {
      const wall = this.pounce.direction > 0 ? this.body.blocked.right : this.body.blocked.left;
      if (wall || (direction && direction !== this.pounce.direction)) this.pounce.cancel();
      else this.body.setVelocityX(this.clampToWalls(POUNCE.speed * this.pounce.direction));
    }
    this.pounce.step(delta);
  }
}

export { PLAYER_SPEC };
