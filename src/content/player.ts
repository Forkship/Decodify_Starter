import { DASH } from '@/config/combat';
import { KNIGHT_FRAMES, KNIGHT_H, NTEX } from '@/core/knightTextures';
import { KnightCat } from '@/entities/KnightCat';
import type { Player } from '@/entities/Player';
import type { GameScene } from '@/scenes/GameScene';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR CHARACTER LIVES HERE                                       │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * The hero is the Knight Cat, drawn at runtime (see src/core/knightTextures.ts).
 * Frames (48x40 each):
 *
 *   0 1 idle | 2-5 run | 6 jump | 7 fall | 8 hurt | 9 light | 10 wind-up
 *   11 slam | 12 dash | 13 double-jump spin | 14 victory
 *
 * To use your own art, load a spritesheet in PreloadScene with the same frame
 * order and set `texture` below.
 */
export interface PlayerSpec {
  texture: string;
  body: { width: number; height: number; offsetX: number; offsetY: number };
  anims: {
    idle: number[];
    run: number[];
    jump: number[];
    fall: number[];
    hurt: number[];
  };
  runFrameRate: number;
}

export const PLAYER_SPEC: PlayerSpec = {
  texture: NTEX.knight,
  body: { width: 16, height: 24, offsetX: 16, offsetY: KNIGHT_H - 26 },
  anims: {
    idle: [...KNIGHT_FRAMES.idle],
    run: [...KNIGHT_FRAMES.run],
    jump: [KNIGHT_FRAMES.jump],
    fall: [KNIGHT_FRAMES.fall],
    hurt: [KNIGHT_FRAMES.hurt],
  },
  runFrameRate: 11,
};

export { DASH };

/** The Knight Cat: double jump, dash, three attacks and three abilities. */
export function createPlayer(scene: GameScene, x: number, y: number): Player {
  return new KnightCat(scene, x, y, PLAYER_SPEC);
}
