import type { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Shared patrol step: walk, turn at walls, turn at ledges.
 * Returns the (possibly flipped) direction, so enemies keep one `dir` field.
 */
export function patrolStep(enemy: Enemy, dir: number, speed: number, ledges = true): number {
  const body = enemy.body;
  let next = dir;
  if (body.blocked.left) next = 1;
  if (body.blocked.right) next = -1;

  const level = (enemy.scene as GameScene).level;
  if (ledges && level && body.blocked.down) {
    const aheadX = enemy.x + next * (body.halfWidth + 4);
    if (!level.isSolidAt(aheadX, body.bottom + 4)) next *= -1;
  }
  enemy.setVelocityX(next * speed);
  enemy.setFlipX(next > 0);
  return next;
}

/** True when the target is within `range` px horizontally and `dy` px vertically. */
export function inRange(enemy: Enemy, range: number, dy = 9999): boolean {
  const t = enemy.scene && (enemy.scene as GameScene).player;
  if (!t || (t as { dead?: boolean }).dead) return false;
  return Math.abs(t.x - enemy.x) < range && Math.abs(t.y - enemy.y) < dy;
}
