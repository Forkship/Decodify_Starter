import { LandingDamage } from '@/khadok/landingDamage';
import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { TEX } from '@/core/textures';
import { createPlayer } from '@/content/player';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { Player } from '@/entities/Player';
import { settings } from '@/systems/Settings';
import { input } from '@/systems/InputManager';
import { LevelManager, type SurfaceTextures } from '@/systems/LevelManager';
import type { LevelDef, TilePoint } from '@/types';
const STEP_MS = 1000 / GAME.FPS;
const MAX_FRAME_MS = 6 * STEP_MS;

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  platforms: Phaser.Physics.Arcade.Group;
}

/** Shared fixed-step world adapter; no campaign entry, lives or legacy progression. */
export class GameScene extends Phaser.Scene {
  groups!: WorldGroups;

  level!: LevelManager;

  player!: Player;

  levelDef!: LevelDef;

  protected finished = false;

  private stepRemainder = 0;

  protected dying = false;

  private platformPrev = new Map<MovingPlatform, { x: number; y: number }>();

  constructor(key: string = SCENES.GAME) {
    super(key);
  }

  protected resetWorld(def: LevelDef): void {
    this.levelDef = def;
    this.finished = false;
    this.dying = false;
    this.stepRemainder = 0;
    this.platformPrev.clear();
    input.clearTransient();

    this.physics.disableUpdate();
    this.physics.world.gravity.y = TUNING.gravity;

    this.groups = {
      coins: this.physics.add.group({ allowGravity: false }),
      enemies: this.physics.add.group(),
      npcs: this.physics.add.staticGroup(),
      springs: this.physics.add.staticGroup(),
      hazards: this.physics.add.staticGroup(),
      platforms: this.physics.add.group({ allowGravity: false }),
    };
  }

  protected buildWorld(
    start: TilePoint = this.levelDef.playerStart,
    surfaces?: SurfaceTextures,
    fade = true,
  ): void {
    this.level = new LevelManager(this, this.levelDef, surfaces);
    this.level.build();

    const spawn = this.level.tileToWorld(start.x, start.y);
    this.player = this.createWorldPlayer(spawn.x, spawn.y);
    this.setupCamera(fade);
    this.physics.add.collider(this.player, this.level.solids);
    this.physics.add.collider(this.player, this.level.oneways);
    this.physics.add.collider(this.player, this.groups.platforms);
  }

  protected createWorldPlayer(x: number, y: number): Player {
    return createPlayer(this, x, y);
  }

  private landingDamage = new LandingDamage();
  private landingPlayer?: Player;
  protected onHardLanding(): void {}
  protected advanceWorld(time: number, delta: number): number {
    if (!this.level || !this.player) return 0;

    if (this.landingPlayer !== this.player) {
      this.landingPlayer = this.player;
      this.landingDamage.reset(this.player.y);
    }
    const world = this.physics.world;
    world.gravity.y = TUNING.gravity;
    this.stepRemainder += Math.min(delta, MAX_FRAME_MS);
    let elapsed = 0;

    while (this.stepRemainder + 1e-6 >= STEP_MS) {
      this.stepRemainder = Math.max(0, this.stepRemainder - STEP_MS);
      const stepTime = time - this.stepRemainder;
      // Pair each integration with a controller update and sync bodies before
      // the next step. Arcade otherwise repeats its steps with stale controls.
      world.update(stepTime, STEP_MS);
      if (!this.finished && !this.dying) {
        this.player.update(stepTime, STEP_MS);
        this.carryRiders();
        elapsed += STEP_MS;
      }
      world.postUpdate();
      if (
        this.sys.settings.key.startsWith('Khadok') &&
        !this.finished &&
        !this.dying &&
        this.landingDamage.step(this.player.y, this.player.body.blocked.down)
      ) {
        this.onHardLanding();
        break;
      }

      if (!this.finished && !this.dying && this.player.y > this.level.heightPx + 120) {
        this.onFall();
        break;
      }
    }
    return elapsed;
  }

  private setupCamera(fade: boolean): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.level.widthPx, Math.max(this.level.heightPx, GAME.HEIGHT));
    cam.startFollow(this.player, true, 0.14, 0.14);
    cam.setDeadzone(150, 90);
    if (fade) cam.fadeIn(220, 0, 0, 0);
  }

  protected lookAhead(delta: number): void {
    const cam = this.cameras.main;
    const target = -this.player.direction * 70;
    const ease = Math.min(1, delta * 0.004);
    cam.setFollowOffset(cam.followOffset.x + (target - cam.followOffset.x) * ease, 0);
  }

  private carryRiders(): void {
    const body = this.player.body;
    const seen = new Set<MovingPlatform>();

    for (const child of this.groups.platforms.getChildren()) {
      const platform = child as MovingPlatform;
      const platformBody = platform.body;
      if (!platformBody || !platformBody.enable) continue;

      seen.add(platform);
      const prev = this.platformPrev.get(platform);
      const dx = prev ? platform.x - prev.x : 0;
      const dy = prev ? platform.y - prev.y : 0;
      this.platformPrev.set(platform, { x: platform.x, y: platform.y });
      if (dx === 0 && dy === 0) continue;

      if (!body.blocked.down) continue;
      if (Math.abs(body.bottom - platformBody.top) > 8) continue;
      if (body.right <= platformBody.left || body.left >= platformBody.right) continue;

      this.player.x += dx;
      this.player.y += dy;
    }

    for (const platform of this.platformPrev.keys()) {
      if (!seen.has(platform)) this.platformPrev.delete(platform);
    }
  }

  burst(x: number, y: number, tint: number, quantity: number): void {
    if (settings.reducedFx) return;
    const emitter = this.add.particles(x, y, TEX.particle, {
      speed: { min: 60, max: 190 },
      angle: { min: 200, max: 340 },
      lifespan: 420,
      gravityY: 520,
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      tint,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(quantity);
    this.time.delayedCall(700, () => emitter.destroy());
  }
  create(_data?: unknown): void {}
  override update(time: number, delta: number): void {
    this.advanceWorld(time, delta);
  }
  protected onFall(): void {
    const spawn = this.level.tileToWorld(this.levelDef.playerStart.x, this.levelDef.playerStart.y);
    this.player.body.reset(spawn.x, spawn.y);
  }
}
