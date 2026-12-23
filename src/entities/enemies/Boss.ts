import Phaser from 'phaser';
import { BOSS_TUNING } from '@/config/boss';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { BossProjectile } from '@/entities/BossProjectile';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';
import { playSfx } from '@/core/audio';

type BossMode = 'attack' | 'stunned';

export interface BossOptions {
  tint?: number;
  texture?: string;
}

/**
 * "The Error": patrols, throws null/NaN in an arc, then stuns itself for a
 * short window. Only a stomp during the stun deals damage. Each lost HP flips
 * the arena season (GameScene listens to `hp` after the stomp).
 */
export class Boss extends Enemy {
  declare body: Phaser.Physics.Arcade.Body;

  readonly maxHp: number = BOSS_TUNING.hp;
  hp: number = BOSS_TUNING.hp;
  mode: BossMode = 'attack';

  private modeUntil = 0;
  private nextShotAt = 0;
  private dir = -1;
  private shotSide = 0;

  constructor(scene: GameScene, x: number, y: number, options: BossOptions = {}) {
    const key = options.texture ?? (scene.textures.exists('asset-boss-main') ? 'asset-boss-main' : TEX.boss);
    super(scene, x, y, key, 0);
    this.points = 500;
    if (this.width > 72 || this.height > 72) this.setDisplaySize(72, 72);
    this.body.setSize(56, 56);
    this.body.setOffset(Math.max(0, (this.displayWidth - 56) / 2), Math.max(0, (this.displayHeight - 56) / 2));
    this.body.setCollideWorldBounds(true);
    if (typeof options.tint === 'number') this.setTint(options.tint);
    scene.groups.enemies.add(this);

    this.modeUntil = scene.time.now + BOSS_TUNING.attackMs;
    this.nextShotAt = scene.time.now + 650;
  }

  get vulnerable(): boolean {
    return this.mode === 'stunned' && this.alive;
  }

  protected override tick(time: number, _delta: number): void {
    if (this.mode === 'attack') {
      if (time >= this.modeUntil) {
        this.mode = 'stunned';
        this.modeUntil = time + BOSS_TUNING.vulnerableMs;
        this.setVelocityX(0);
        return;
      }

      if (this.body.blocked.left) this.dir = 1;
      if (this.body.blocked.right) this.dir = -1;
      this.setVelocityX(this.dir * BOSS_TUNING.patrolSpeed);

      if (time >= this.nextShotAt) {
        this.nextShotAt = time + BOSS_TUNING.shotIntervalMs;
        this.fire();
      }
    } else {
      this.setVelocityX(0);
      if (time >= this.modeUntil) {
        this.mode = 'attack';
        this.modeUntil = time + BOSS_TUNING.attackMs;
        this.nextShotAt = time + 350;
        this.clearTint();
        this.setAlpha(1);
      } else {
        this.setTint(0xffd166);
        this.setAlpha(0.65 + 0.35 * Math.sin(time / 80));
      }
    }
  }

  /** Returns true when the stomp actually took one HP. */
  tryStomp(): boolean {
    if (!this.alive || this.mode !== 'stunned') return false;

    this.hp = Math.max(0, this.hp - 1);
    bus.emit('boss:hp', { hp: this.hp, max: this.maxHp, name: BOSS_TUNING.name });
    this.scene.cameras.main.shake(160, 0.01);
    this.scene.cameras.main.flash(90, 255, 255, 255);

    if (this.hp <= 0) {
      this.defeat();
    } else {
      this.mode = 'attack';
      this.modeUntil = this.scene.time.now + BOSS_TUNING.attackMs;
      this.nextShotAt = this.scene.time.now + 420;
      this.clearTint();
      this.setAlpha(1);
    }
    return true;
  }

  private fire(): void {
    const scene = this.scene as GameScene;
    const target = scene.player;
    if (!target || target.dead) return;
    playSfx(this.scene, 'boss-attack');

    this.shotSide += 1;
    const speed =
      BOSS_TUNING.projectileSpeed * (this.hp === 1 ? BOSS_TUNING.finalPhaseSpeedMul : 1);
    const shots = this.hp === 1 ? BOSS_TUNING.finalPhaseShots : BOSS_TUNING.shotsPerVolley;

    // Lead the player a little so standing still or running in a straight line
    // no longer dodges every volley.
    const dist = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y);
    const lead = Phaser.Math.Clamp(dist / speed, 0, 0.55);
    const aimX = target.x + target.body.velocity.x * lead * 0.55;
    const aimY = target.y + target.body.velocity.y * lead * 0.3;

    const baseAngle = Math.atan2(aimY - this.y, aimX - this.x);
    const spread = Phaser.Math.DegToRad(BOSS_TUNING.spreadDegrees);
    const reach = Math.max(120, Phaser.Math.Distance.Between(this.x, this.y, aimX, aimY));

    for (let i = 0; i < shots; i++) {
      const angle = baseAngle + (i - (shots - 1) / 2) * spread;
      const label: 'null' | 'NaN' = (this.shotSide + i) % 3 === 0 ? 'NaN' : 'null';

      new BossProjectile(
        scene,
        this.x + (i % 2 === 0 ? 22 : -22),
        this.y - 12,
        this.x + Math.cos(angle) * reach,
        this.y + Math.sin(angle) * reach,
        speed,
        BOSS_TUNING.projectileLift,
        label,
      );
    }

    this.scene.tweens.add({
      targets: this,
      scaleX: 1.08,
      scaleY: 0.92,
      duration: 80,
      yoyo: true,
    });
  }

  private defeat(): void {
    if (!this.alive) return;
    this.alive = false;
    this.body.enable = false;

    const scene = this.scene as GameScene;
    scene.glitchBurst(this.x, this.y);
    this.scene.cameras.main.shake(320, 0.018);

    // Keep the arena in the all-seasons weather long enough to read before the
    // exit opens; echo a couple of glitch bursts as the boss breaks apart.
    for (const delay of [420, 860, 1300, 1740]) {
      this.scene.time.delayedCall(delay, () => {
        scene.glitchBurst(
          this.x + Phaser.Math.Between(-36, 36),
          this.y + Phaser.Math.Between(-24, 24),
        );
      });
    }

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.6,
      scaleY: 0.2,
      angle: 12,
      duration: BOSS_TUNING.defeatMs,
      onComplete: () => {
        scene.onBossDefeated();
        this.destroy();
      },
    });
  }
}
