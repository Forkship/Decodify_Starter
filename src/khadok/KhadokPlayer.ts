import { Player } from '@/entities/Player';
import { PLAYER_SPEC } from '@/content/player';
import { input } from '@/systems/InputManager';
import { khadokProgress } from './progress';
import { POUNCE, PounceState } from './pounce';
import {SLIDE,SlidePunchState} from './slidePunch';
import {VanishState} from './vanish';

/** The legacy controller runs unchanged unless the player explicitly activates Pounce. */
export class KhadokPlayer extends Player {
  readonly pounce = new PounceState();
  readonly slide=new SlidePunchState();
  readonly vanish=new VanishState();
  requestVanish(){return !this.dead&&this.vanish.activate(khadokProgress.vanish);}
  private slidingBody=false;
  requestSlidePunch():boolean{
    if(this.dead||!this.slide.activate(khadokProgress.slidePunch,this.body.blocked.down,this.direction))return false;
    this.pounce.cancel();return true;
  }
  cancelAbilities():void{this.pounce.cancel();this.slide.cancel();this.vanish.cancel();this.restoreBody();}
  private restoreBody():void{if(this.slidingBody){this.body.setSize(PLAYER_SPEC.body.width,PLAYER_SPEC.body.height).setOffset(PLAYER_SPEC.body.offsetX,PLAYER_SPEC.body.offsetY);this.slidingBody=false;}}

  requestPounce(): boolean {
    return !this.dead && !this.slide.active && this.pounce.activate(khadokProgress.pounce, this.direction);
  }

  override update(time: number, delta: number): void {
    super.update(time, delta);
    if (this.dead) { this.cancelAbilities(); return; }
    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (this.pounce.active) {
      const wall = this.pounce.direction > 0 ? this.body.blocked.right : this.body.blocked.left;
      if (wall || (direction && direction !== this.pounce.direction)) this.pounce.cancel();
      else this.body.setVelocityX(this.clampToWalls(POUNCE.speed * this.pounce.direction));
    }
    this.pounce.step(delta);
    this.vanish.step(delta);
    if(this.slide.active){
      const wall=this.slide.direction>0?this.body.blocked.right:this.body.blocked.left;
      if(wall||direction&&direction!==this.slide.direction)this.slide.cancel();
      else{
        if(!this.slidingBody){this.body.setSize(16,12).setOffset(8,17);this.slidingBody=true;}
        this.body.setVelocityX(this.clampToWalls(SLIDE.speed*this.slide.direction));
      }
    }
    this.slide.step(delta);
    if(!this.slide.active)this.restoreBody();
  }
}

export { PLAYER_SPEC };
