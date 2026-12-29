import type Phaser from 'phaser';
import type { SurfaceTextures } from '@/systems/LevelManager';

/** Small original tile surfaces; warm checker cues observed in the local corridor reference. */
export function makeLobbySurfaces(scene: Phaser.Scene): SurfaceTextures {
  const top = 'khadok.lobby.floor-top', fill = 'khadok.lobby.floor-fill';
  for (const [key, surface] of [[top, true], [fill, false]] as const) {
    if (scene.textures.exists(key)) continue;
    const texture = scene.textures.createCanvas(key, 32, 32);
    if (!texture) continue;
    const context = texture.context;
    context.fillStyle = surface ? '#b9a17a' : '#817155';
    context.fillRect(0, 0, 32, 32);
    if (surface) {
      context.fillStyle = '#705b40';
      context.beginPath();
      context.moveTo(0, 8); context.lineTo(16, 0); context.lineTo(32, 8); context.lineTo(16, 16); context.closePath();
      context.fill();
      context.fillStyle = '#ead3a5'; context.fillRect(0, 0, 32, 1);
      context.fillStyle = '#695b46'; context.fillRect(0, 19, 32, 13);
      context.fillStyle = '#d8bc8f'; context.fillRect(0, 18, 32, 2);
    }
    context.fillStyle = '#e7d1a2';
    for (let i = 0; i < 8; i++) context.fillRect((i * 13) % 32, 21 + (i * 7) % 10, 1, 1);
    texture.refresh();
  }
  return { top, fill, oneWay: top };
}
