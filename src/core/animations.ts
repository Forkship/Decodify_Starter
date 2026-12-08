import Phaser from 'phaser';
import { TEX } from '@/core/textures';
import type { PlayerSpec } from '@/content/player';

/**
 * Animation definitions, built from the player spec so that swapping the hero
 * sheet is a data change rather than a code change.
 */
export function registerAnimations(scene: Phaser.Scene, spec: PlayerSpec): void {
  const frames = (indices: number[]) => indices.map((frame) => ({ key: spec.texture, frame }));

  create(scene, 'player-idle', frames(spec.anims.idle), 3, -1);
  create(scene, 'player-run', frames(spec.anims.run), spec.runFrameRate, -1);
  create(scene, 'player-jump', frames(spec.anims.jump), 1, 0);
  create(scene, 'player-fall', frames(spec.anims.fall), 1, 0);
  create(scene, 'player-hurt', frames(spec.anims.hurt), 1, 0);
  create(scene, 'player-dash', frames(spec.anims.dash), 1, 0);
  create(scene, 'player-wall', frames(spec.anims.wall), 1, 0);

  create(
    scene,
    'scrapper-walk',
    [
      { key: TEX.scrapper, frame: 0 },
      { key: TEX.scrapper, frame: 1 },
    ],
    6,
    -1,
  );

  create(
    scene,
    'bug-hop',
    [
      { key: TEX.bug, frame: 0 },
      { key: TEX.bug, frame: 1 },
    ],
    10,
    -1,
  );

  create(
    scene,
    'wraith-float',
    [
      { key: TEX.wraith, frame: 0 },
      { key: TEX.wraith, frame: 1 },
    ],
    4,
    -1,
  );
}

function create(
  scene: Phaser.Scene,
  key: string,
  frames: Phaser.Types.Animations.AnimationFrame[],
  frameRate: number,
  repeat: number,
): void {
  if (scene.anims.exists(key)) return;
  scene.anims.create({ key, frames, frameRate, repeat });
}
