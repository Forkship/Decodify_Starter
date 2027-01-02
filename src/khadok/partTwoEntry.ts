import { sceneHandoff } from './sceneHandoff';
import { t } from './localization';
import type Phaser from 'phaser';
import { khadokProgress } from './progress';
import { RUNNER_SCENE, freshRunner } from './runnerState';
import { input } from '@/systems/InputManager';
/** Save before import/start; the caller guards duplicate UI activation. */
export async function enterPartTwo(scene: Phaser.Scene, restart = false) {
  khadokProgress.refresh();
  if (!khadokProgress.rooftopReached) return false;
  const saved = restart ? khadokProgress.savePartTwo(freshRunner()) : khadokProgress.beginPartTwo();
  if (!saved) throw new Error('Could not save rooftop departure');
  input.releaseAll();
  const { RunnerScene } = await import('./RunnerScene');
  if (!scene.scene.isActive()) return false;
  if (!scene.scene.manager.keys[RUNNER_SCENE]) scene.scene.manager.add(RUNNER_SCENE, RunnerScene);
  sceneHandoff(scene, RUNNER_SCENE, t('partTwoPlay'));
  scene.scene.start(RUNNER_SCENE);
  return true;
}
