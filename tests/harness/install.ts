// Compile-time e2e-only fixtures, excluded from the shipped game.
import Phaser from 'phaser';
import './content';
import { GameScene } from './scenes/GameScene';
import { HudScene } from './scenes/HudScene';
import { LevelSelectScene } from './scenes/LevelSelectScene';
import { PauseScene } from './scenes/PauseScene';
import { ResultScene } from './scenes/ResultScene';
class FixtureTitle extends Phaser.Scene {
  constructor() { super('Title'); }
  create(): void { this.input.keyboard?.once('keydown-ENTER', () => this.scene.start('LevelSelect')); }
}
export const fixtureScenes = [FixtureTitle, GameScene, HudScene, LevelSelectScene, PauseScene, ResultScene];
