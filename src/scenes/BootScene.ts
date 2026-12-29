import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { loadTuningOverrides } from '@/config/physics';
import { registerAnimations } from '@/core/animations';
import { createGameTextures } from '@/core/textures';
import { PLAYER_SPEC } from '@/content/player';
import { mountKhadokEntry } from '@/khadok/entry';
export class BootScene extends Phaser.Scene {
  constructor() { super(SCENES.BOOT); }
  create(): void { loadTuningOverrides(); createGameTextures(this); this.scene.start(SCENES.PRELOAD); }
}
export class PreloadScene extends Phaser.Scene {
  constructor() { super(SCENES.PRELOAD); }
  create(): void { registerAnimations(this, PLAYER_SPEC); this.scene.start(SCENES.TITLE); }
}
export class TitleScene extends Phaser.Scene {
  constructor() { super(SCENES.TITLE); }
  create(): void { mountKhadokEntry(this); }
}
