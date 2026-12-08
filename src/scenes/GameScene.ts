import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { createBackground, createPitLiquid } from '@/core/background';
import { bus } from '@/core/EventBus';
import { createPlayer } from '@/content/player';
import type { Checkpoint } from '@/entities/pickups/Checkpoint';
import type { Pickup } from '@/entities/pickups/Pickup';
import type { Coin } from '@/entities/Coin';
import type { Enemy } from '@/entities/Enemy';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { Npc } from '@/entities/Npc';
import type { Hero } from '@/entities/Hero';
import type { Spring } from '@/entities/Spring';
import { getLevel, nextLevel } from '@/levels/worlds';
import { audio } from '@/systems/Audio';
import { Fx } from '@/systems/Fx';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { LevelManager } from '@/systems/LevelManager';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import { starsFor } from '@/utils/stars';
import type { LevelDef, RunResult } from '@/types';

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  platforms: Phaser.Physics.Arcade.Group;
  /** Moving things that hurt on contact (saws, fire). */
  dangers: Phaser.Physics.Arcade.Group;
  /** Collectibles with behaviour: hearts, gems, checkpoints. */
  pickups: Phaser.Physics.Arcade.Group;
}

interface GameSceneData {
  levelId?: string;
}

/**
 * The level scene: builds the world, owns the player, and resolves every
 * interaction (collect, stomp, hurt, bounce, finish).
 *
 * Deliberately flat — you can read it top to bottom. Systems live in
 * `src/systems` so this file stays about *rules*, not plumbing.
 */
export class GameScene extends Phaser.Scene {
  groups!: WorldGroups;
  level!: LevelManager;
  player!: Hero;
  levelDef!: LevelDef;
  fx!: Fx;

  private finished = false;
  private dying = false;
  private tuning?: TuningPanel;
  private pitTopY = Number.POSITIVE_INFINITY;
  private splashed = false;
  /** Last-seen platform positions, so we can compute their per-frame motion. */
  private platformPrev = new Map<MovingPlatform, { x: number; y: number }>();

  constructor() {
    super(SCENES.GAME);
  }

  create(data: GameSceneData): void {
    const levelId = data.levelId ?? gameState.currentLevelId;
    const def = getLevel(levelId);
    if (!def) {
      this.scene.start(SCENES.LEVEL_SELECT);
      return;
    }

    this.levelDef = def;
    this.finished = false;
    this.dying = false;
    this.splashed = false;
    this.platformPrev.clear();
    gameState.startLevel(def.id);
    input.clearTransient();

    this.physics.world.gravity.y = TUNING.gravity;
    this.fx = new Fx(this);

    const theme = resolveTheme(def.theme);
    const widthPx = (def.map[0]?.length ?? 0) * GAME.TILE_SIZE;
    createBackground(this, theme, widthPx);

    this.groups = {
      coins: this.physics.add.group({ allowGravity: false }),
      enemies: this.physics.add.group(),
      npcs: this.physics.add.staticGroup(),
      springs: this.physics.add.staticGroup(),
      hazards: this.physics.add.staticGroup(),
      platforms: this.physics.add.group({ allowGravity: false }),
      dangers: this.physics.add.group({ allowGravity: false }),
      pickups: this.physics.add.group({ allowGravity: false }),
    };

    this.level = new LevelManager(this, def);
    this.level.build();
    gameState.totalCoins = this.level.totalCoins;

    // Pits: the liquid starts just below the top of the bottom ground row.
    this.pitTopY = this.level.heightPx - 3 * GAME.TILE_SIZE + 10;
    createPitLiquid(this, theme, this.level.widthPx, this.pitTopY, this.level.heightPx);

    const spawn = this.spawnPoint();
    this.player = createPlayer(this, spawn.x, spawn.y);
    this.player.iceMode = !!def.ice;

    this.setupCamera();
    this.setupCollisions();

    this.fx.ambient(theme);
    this.fx.addVignette();

    // HUD is a parallel scene so it never scrolls or fades with the camera.
    this.scene.launch(SCENES.HUD, { levelId: def.id });
    this.scene.bringToTop(SCENES.HUD);

    bus.emit('level:started', {
      levelId: def.id,
      name: def.name,
      hint: def.hint,
      lives: gameState.lives,
      coins: gameState.coins,
      score: gameState.score,
    });
    bus.emit('powerup:changed', { doubleJump: false });

    audio.startMusic(theme.mood ?? 'meadow');
    audio.duck(false);

    this.bindKeys();

    this.events.once('shutdown', () => {
      this.scene.stop(SCENES.HUD);
      this.tuning?.destroy();
      this.tuning = undefined;
      audio.stopMusic();
    });
  }

  override update(time: number, delta: number): void {
    if (!this.level || !this.player) return;

    // Live-tunable gravity.
    this.physics.world.gravity.y = TUNING.gravity;

    if (this.finished || this.dying) return;

    gameState.levelMs += Math.min(delta, 50);

    this.player.update(time, delta);
    this.carryRiders();

    // Splash as the hero drops into the pit liquid, then lose a heart.
    if (!this.splashed && this.player.body.top > this.pitTopY + 8) {
      this.splashed = true;
      this.fx.burst(this.player.x, this.pitTopY, 0xdff3ff, 14, 240);
      audio.play('splash');
    }
    if (this.player.y > this.level.heightPx + 60) this.fallIntoPit();
  }

  /** Where the hero (re)appears: the last checkpoint, or the level start. */
  private spawnPoint(): { x: number; y: number } {
    const cp = gameState.checkpoint;
    if (cp && cp.levelId === this.levelDef.id) return { x: cp.x, y: cp.y };
    return this.level.tileToWorld(this.levelDef.playerStart.x, this.levelDef.playerStart.y);
  }

  /* ------------------------------------------------------------- setup */

  private setupCamera(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.level.widthPx, Math.max(this.level.heightPx, GAME.HEIGHT));
    cam.startFollow(this.player, true, 0.14, 0.14);
    cam.setDeadzone(150, 90);
    cam.fadeIn(220, 0, 0, 0);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.level.solids);
    this.physics.add.collider(this.player, this.level.oneways);
    this.physics.add.collider(this.player, this.groups.platforms);

    // Flying enemies (bats) skip every tile/platform collision.
    const grounded = (a: unknown, b: unknown): boolean =>
      !(a as Enemy).flying && !(b as Enemy).flying;
    this.physics.add.collider(this.groups.enemies, this.level.solids, undefined, grounded);
    this.physics.add.collider(this.groups.enemies, this.level.oneways, undefined, grounded);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms, undefined, grounded);
    this.physics.add.collider(this.groups.enemies, this.groups.enemies, undefined, grounded);

    this.physics.add.overlap(this.player, this.groups.coins, (_p, object) => {
      this.handleCoin(object as Coin);
    });

    this.physics.add.overlap(this.player, this.groups.enemies, (_p, object) => {
      this.handleEnemy(object as Enemy);
    });

    this.physics.add.overlap(this.player, this.groups.hazards, (_p, object) => {
      this.damagePlayer((object as Phaser.GameObjects.Image).x);
    });

    this.physics.add.overlap(this.player, this.groups.dangers, (_p, object) => {
      this.damagePlayer((object as Phaser.GameObjects.Image).x);
    });

    this.physics.add.overlap(this.player, this.groups.pickups, (_p, object) => {
      (object as Pickup).tryCollect();
    });

    this.physics.add.overlap(this.player, this.groups.springs, (_p, object) => {
      this.handleSpring(object as Spring);
    });

    this.physics.add.overlap(this.player, this.groups.npcs, (_p, object) => {
      (object as Npc).talk(this.time.now);
    });

    if (this.level.goal) {
      this.physics.add.overlap(this.player, this.level.goal, () => {
        this.completeLevel();
      });
    }
  }

  private bindKeys(): void {
    this.input.keyboard?.on('keydown-ESC', () => this.pauseGame());
    this.input.keyboard?.on('keydown-P', () => this.pauseGame());
    this.input.keyboard?.on('keydown-R', () => {
      if (this.finished) return;
      // Restart is a fresh attempt: full hearts, no checkpoint.
      gameState.startRun(this.levelDef.id);
      this.scene.restart({ levelId: this.levelDef.id });
    });
    this.input.keyboard?.on('keydown-BACKTICK', () => {
      if (!this.tuning) this.tuning = new TuningPanel(this);
      this.tuning.toggle();
    });
  }

  /* ------------------------------------------------------- interaction */

  private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;
    gameState.addCoin();
    audio.play('coin');
    this.fx.sparkle(coin.x, coin.y, 0xffd166, 7);
  }

  private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;

    const player = this.player;
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (stomping) {
      enemy.kill();
      player.bounce();
      gameState.addScore(enemy.points);
      audio.play('stomp');
      this.fx.burst(enemy.x, enemy.y, 0xff9d4d, 10);
      this.fx.popText(enemy.x, enemy.y - 16, `+${enemy.points}`, '#ffe9a8');
      this.fx.hitStop(45);
      this.cameras.main.shake(70, 0.0035);
      return;
    }

    this.damagePlayer(enemy.x);
  }

  private handleSpring(spring: Spring): void {
    const player = this.player;
    // Only launch when not already travelling upward: avoids re-triggering.
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    player.springBounce();
    audio.play('spring');
    this.fx.burst(spring.x, spring.y - 8, 0xff8ba5, 8);
    this.fx.ring(spring.x, spring.y - 6, 0xff8ba5, 26);
  }

  /** Called by SkyGem when collected. */
  grantDoubleJump(x: number, y: number): void {
    this.player.grantDoubleJump();
    gameState.doubleJump = true;
    bus.emit('powerup:changed', { doubleJump: true });
    bus.emit('toast', { text: 'Sky Gem! Press jump again in mid-air.' });
    audio.play('gem');
    this.fx.sparkle(x, y, 0x9be7ff, 18);
    this.fx.ring(x, y, 0x9be7ff, 46);
    this.fx.zoomPunch(0.03);
  }

  /** Called by HeartPickup when collected. */
  restoreHeart(x: number, y: number): void {
    if (!gameState.gainLife()) return;
    audio.play('heart');
    this.fx.sparkle(x, y, 0xff5d73, 14);
    this.fx.popText(x, y - 14, '+1 ♥', '#ff8ba5');
  }

  /** Called by Checkpoint when touched. */
  activateCheckpoint(checkpoint: Checkpoint): void {
    gameState.checkpoint = {
      levelId: this.levelDef.id,
      x: checkpoint.respawn.x,
      y: checkpoint.respawn.y,
    };
    bus.emit('toast', { text: 'Checkpoint saved' });
    audio.play('checkpoint');
    this.fx.ring(checkpoint.x, checkpoint.y - 40, 0x5be3b0, 40);
    this.fx.sparkle(checkpoint.x, checkpoint.y - 44, 0x5be3b0, 14);
  }

  /* ------------------------------------------------------------- state */

  /** Any hurtful contact: lose a heart, knock back, flash, maybe game over. */
  private damagePlayer(fromX: number): void {
    if (this.dying || this.finished) return;
    if (!this.player.hurt(fromX, this.time.now)) return;

    audio.play('hurt');
    this.fx.hurtFlash();
    this.fx.burst(this.player.x, this.player.y, 0xff6b6b, 10);
    this.fx.hitStop(70);

    if (!gameState.loseLife()) this.gameOver();
  }

  /** Dropped below the level: lose a heart and respawn at the last checkpoint. */
  private fallIntoPit(): void {
    if (this.dying || this.finished) return;
    audio.play('fall');

    if (!gameState.loseLife()) {
      this.gameOver();
      return;
    }

    const spawn = this.spawnPoint();
    this.player.respawnAt(spawn.x, spawn.y, this.time.now);
    this.splashed = false;
    const cam = this.cameras.main;
    cam.fadeIn(260, 0, 0, 0);
    cam.shake(120, 0.005);
    this.fx.ring(spawn.x, spawn.y, 0xffffff, 40);
  }

  private gameOver(): void {
    if (this.dying || this.finished) return;
    this.dying = true;
    this.player.kill();
    audio.stopMusic();
    audio.play('lose');
    this.cameras.main.shake(140, 0.009);
    this.time.delayedCall(950, () => this.finishRun('gameover'));
  }

  private completeLevel(): void {
    if (this.finished || this.dying) return;
    this.finished = true;

    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;

    // Reward the hearts you kept.
    gameState.addScore(gameState.lives * 100);

    const stars = starsFor(gameState.levelCoins, this.level.totalCoins);
    save.recordBest(this.levelDef.id, {
      coins: gameState.levelCoins,
      score: gameState.score,
      stars,
      timeMs: Math.round(gameState.levelMs),
    });

    const next = nextLevel(this.levelDef.id);
    if (next) save.unlock(next.id);

    bus.emit('level:complete', {
      levelId: this.levelDef.id,
      coins: gameState.levelCoins,
      score: gameState.score,
      lives: gameState.lives,
    });

    audio.stopMusic();
    audio.play('win');
    this.fx.burst(this.player.x, this.player.y - 24, 0x7ef2d0, 22, 300);
    this.fx.burst(this.player.x, this.player.y - 24, 0xffd166, 18, 260);
    this.fx.ring(this.player.x, this.player.y - 24, 0x7ef2d0, 70);
    this.fx.zoomPunch(0.06, 220);
    this.cameras.main.flash(180, 255, 255, 255);

    this.time.delayedCall(900, () => this.finishRun('complete'));
  }

  private finishRun(outcome: RunResult['outcome']): void {
    if (this.finished && outcome === 'gameover') {
      // already completing; ignore a late game-over
    }
    this.finished = true;

    const complete = outcome === 'complete';
    const result: RunResult = {
      outcome,
      levelId: this.levelDef.id,
      coins: gameState.levelCoins,
      totalCoins: this.level.totalCoins,
      score: gameState.score,
      lives: complete ? gameState.lives : 0,
      stars: complete ? starsFor(gameState.levelCoins, this.level.totalCoins) : 0,
      timeMs: Math.round(gameState.levelMs),
    };

    this.scene.stop(SCENES.HUD);
    this.scene.start(SCENES.RESULT, result);
  }

  private pauseGame(): void {
    if (this.finished || this.dying) return;
    audio.duck(true);
    this.scene.pause();
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelDef.id });
  }

  /* -------------------------------------------------------- platform ride */

  /**
   * Carry whoever stands on a moving platform by its per-frame motion.
   *
   * We cannot use `platform.body.deltaX()` here: Arcade resets its delta after
   * the physics step, so by the time the scene's `update` runs it is always 0.
   * Instead we remember where each platform was last frame and move the rider
   * by the difference.
   *
   * Platforms that set `carriesRiders = false` (crumbling floors) are skipped
   * so they drop out from under the player instead of dragging them along.
   */
  private carryRiders(): void {
    const body = this.player.body;
    const seen = new Set<MovingPlatform>();

    for (const child of this.groups.platforms.getChildren()) {
      const platform = child as MovingPlatform;
      if ((platform as unknown as { carriesRiders?: boolean }).carriesRiders === false) continue;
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
}
