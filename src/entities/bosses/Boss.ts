import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { audio } from '@/core/audio';
import { bus } from '@/core/EventBus';
import { NTEX } from '@/core/knightTextures';
import type { AbilityId } from '@/config/upgrades';
import type { GameScene } from '@/scenes/GameScene';

export interface BossOptions {
  id: string;
  name: string;
  texture: string;
  maxHp: number;
  /** Half the arena width, in tiles, measured from the boss spawn. */
  arenaTiles: number;
  /** Ability granted for the first defeat. */
  reward?: AbilityId;
  souls: number;
}

/**
 * Shared boss framework: arena lock, intro, health bar, phases, defeat.
 *
 * Subclasses provide `think()` (what to do when idle) and use `schedule()` for
 * telegraphed attacks. Every scheduled callback is skipped if the boss is gone.
 */
export abstract class Boss extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  readonly bossId: string;
  readonly bossName: string;
  readonly reward?: AbilityId;
  readonly soulReward: number;
  readonly maxHp: number;
  hp: number;
  /** Damage dealt to the player on body contact. */
  contactDamage = 1;

  started = false;
  awake = false;
  defeated = false;
  phase2 = false;
  protected invulnerable = false;
  protected busyUntil = 0;
  protected nextAttackAt = 0;
  protected arenaLeft: number;
  protected arenaRight: number;
  /** World y of the floor under the boss (the sprite's feet). */
  protected readonly floor: number;

  private wall?: Phaser.GameObjects.TileSprite;
  private wallCollider?: Phaser.Physics.Arcade.Collider;

  constructor(scene: GameScene, x: number, y: number, options: BossOptions) {
    super(scene, x, y + GAME.TILE_SIZE / 2, options.texture, 0);
    this.bossId = options.id;
    this.bossName = options.name;
    this.reward = options.reward;
    this.soulReward = options.souls;
    this.maxHp = options.maxHp;
    this.hp = options.maxHp;
    this.floor = y + GAME.TILE_SIZE / 2;
    this.arenaLeft = x - options.arenaTiles * GAME.TILE_SIZE;
    this.arenaRight = x + options.arenaTiles * GAME.TILE_SIZE;

    this.setOrigin(0.5, 1).setDepth(DEPTH.enemies + 2);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    scene.groups.bosses.add(this);
    this.body.setCollideWorldBounds(false);
  }

  protected get game(): GameScene {
    return this.scene as GameScene;
  }

  protected get dirToPlayer(): number {
    return this.game.player.x < this.x ? -1 : 1;
  }

  get floorLevel(): number {
    return this.floor;
  }

  protected get floorY(): number {
    return this.floor;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.defeated) return;

    if (!this.started) {
      const p = this.game.player;
      if (p && !p.dead && p.x > this.arenaLeft + 90 && p.x < this.arenaRight) this.startFight();
      return;
    }
    if (!this.awake) return;
    this.think(time, delta);
  }

  protected abstract think(time: number, delta: number): void;
  protected onPhase2(): void {}

  /** Run `fn` after `ms`, unless the fight is over or the scene restarted. */
  protected schedule(ms: number, fn: () => void): void {
    this.scene.time.delayedCall(ms, () => {
      if (this.active && !this.defeated) fn();
    });
  }

  /** Flash a warning colour for `ms`: the telegraph before every attack. */
  protected telegraph(ms: number, tint = 0xffd0d8): void {
    this.setTint(tint);
    this.scene.tweens.add({
      targets: this,
      scale: { from: 1, to: 1.06 },
      duration: Math.max(80, ms / 2),
      yoyo: true,
    });
    this.schedule(ms, () => this.clearTint());
  }

  /* ---------------------------------------------------------- the fight */

  private startFight(): void {
    this.started = true;
    this.lockArena();
    audio.play('roar');
    audio.play('bossintro');
    audio.music('boss');
    this.game.cameras.main.shake(700, 0.01);
    bus.emit('boss:started', { name: this.bossName, max: this.maxHp });
    bus.emit('boss:hp', { hp: this.hp, max: this.maxHp });
    bus.emit('toast', { text: this.bossName });

    // Intro: the boss swells up out of the ground, then wakes.
    this.setAlpha(0.2);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      scale: { from: 0.7, to: 1 },
      duration: 1300,
      ease: 'Back.easeOut',
    });
    this.schedule(1700, () => {
      this.awake = true;
      this.nextAttackAt = this.scene.time.now + 600;
    });
  }

  private lockArena(): void {
    const scene = this.game;
    const h = scene.level.heightPx;
    const wall = scene.add
      .tileSprite(this.arenaLeft - 16, h / 2, 32, h, NTEX.vine)
      .setDepth(DEPTH.items + 3)
      .setAlpha(0);
    scene.physics.add.existing(wall, true);
    this.wall = wall;
    this.wallCollider = scene.physics.add.collider(scene.player, wall);
    scene.tweens.add({ targets: wall, alpha: 1, duration: 600 });
  }

  private unlockArena(): void {
    const wall = this.wall;
    if (!wall) return;
    this.wallCollider?.destroy();
    this.scene.tweens.add({ targets: wall, alpha: 0, duration: 700, onComplete: () => wall.destroy() });
    this.wall = undefined;
  }

  /** Called by sword hits and fireballs. Returns true if the hit landed. */
  takeHit(damage: number, _fromX: number, _knock = 0): boolean {
    if (this.defeated || !this.awake) return false;
    if (this.invulnerable) {
      audio.play('deny');
      this.game.floatText(this.x, this.y - this.displayHeight * 0.7, 'Shielded!', '#ffd0e6');
      return false;
    }
    this.hp = Math.max(0, this.hp - damage);
    bus.emit('boss:hp', { hp: this.hp, max: this.maxHp });
    audio.play('hit');
    this.game.floatText(this.x + Phaser.Math.Between(-20, 20), this.y - this.displayHeight * 0.75, `${damage}`, '#ffffff');
    this.setTintFill(0xffffff);
    this.schedule(70, () => this.clearTint());
    this.game.burst(this.x, this.y - this.displayHeight * 0.55, 0xffffff, 4);

    if (!this.phase2 && this.hp <= this.maxHp / 2 && this.hp > 0) {
      this.phase2 = true;
      audio.play('roar');
      this.game.cameras.main.shake(500, 0.012);
      bus.emit('toast', { text: `${this.bossName} is enraged!` });
      this.onPhase2();
    }
    if (this.hp <= 0) this.die();
    return true;
  }

  private die(): void {
    this.defeated = true;
    this.awake = false;
    this.body.checkCollision.none = true;
    this.body.setVelocity(0, 0);
    this.clearTint();
    bus.emit('boss:ended', {});
    audio.play('roar');
    this.game.cameras.main.shake(900, 0.014);
    this.game.cameras.main.flash(300, 255, 255, 255);
    this.unlockArena();

    // A slow, dramatic collapse with a rain of sparkles.
    for (let i = 0; i < 6; i++) {
      this.scene.time.delayedCall(i * 160, () =>
        this.game.burst(this.x + Phaser.Math.Between(-40, 40), this.y - Phaser.Math.Between(10, 90), i % 2 ? 0xffd166 : 0xff9ccb, 14),
      );
    }
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleY: 0.5,
      duration: 1100,
      delay: 300,
      onComplete: () => {
        this.game.onBossDefeated(this);
        this.destroy();
      },
    });
  }
}
