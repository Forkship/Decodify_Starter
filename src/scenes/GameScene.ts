import Phaser from 'phaser';
import {
  COMBO_MAX,
  COMBO_WINDOW_MS,
  LATENT_REVEAL_MS,
  PULSE_COOLDOWN_MS,
  PULSE_RADIUS,
  PULSE_SHARD_RADIUS,
} from '@/config/abilities';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { requestOracleLines } from '@/ai/oracle';
import { createBackground } from '@/core/background';
import { audio } from '@/core/audio';
import { bus } from '@/core/EventBus';
import { burst, flash, floatText, hitStop, ringPulse, shake, sweep } from '@/core/juice';
import { createPlayer } from '@/content/player';
import type { Coin } from '@/entities/Coin';
import { Datashard } from '@/entities/Datashard';
import type { Enemy } from '@/entities/Enemy';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import type { Player } from '@/entities/Player';
import { Projectile } from '@/entities/Projectile';
import type { Spring } from '@/entities/Spring';
import { Boss } from '@/entities/enemies/Boss';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { LevelManager } from '@/systems/LevelManager';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import { clamp } from '@/utils/math';
import type { LevelDef, RunResult } from '@/types';

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  platforms: Phaser.Physics.Arcade.Group;
  projectiles: Phaser.Physics.Arcade.Group;
}

interface GameSceneData {
  levelId?: string;
}

/**
 * The level scene: builds the world, owns the player, and resolves every
 * interaction (collect, stomp, dash, pulse, hurt, bounce, finish).
 *
 * Deliberately flat — you can read it top to bottom. Systems live in
 * `src/systems` so this file stays about *rules*, not plumbing.
 */
export class GameScene extends Phaser.Scene {
  groups!: WorldGroups;
  level!: LevelManager;
  player!: Player;
  levelDef!: LevelDef;
  boss?: Boss;

  private finished = false;
  private dying = false;
  private tuning?: TuningPanel;
  /** Last-seen platform positions, so we can compute their per-frame motion. */
  private platformPrev = new Map<MovingPlatform, { x: number; y: number }>();

  private pulseReadyAt = 0;
  private combo = 0;
  private comboUntil = 0;
  private levelStartedAt = 0;
  private lastAbilitySig = '';
  private lockedToastAt = 0;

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
    this.boss = undefined;
    this.platformPrev.clear();
    this.combo = 0;
    this.comboUntil = 0;
    this.pulseReadyAt = 0;
    this.lastAbilitySig = '';
    this.levelStartedAt = this.time.now;

    gameState.startLevel(def.id);
    gameState.levelShardTotal = (def.objects ?? []).filter(
      (object) => object.type === 'shard',
    ).length;
    input.clearTransient();

    this.physics.world.gravity.y = TUNING.gravity;

    const theme = resolveTheme(def.theme);
    createBackground(this, theme, (def.map[0]?.length ?? 0) * GAME.TILE_SIZE);

    // A soft scrim between the parallax city and the play field. Without it the
    // skyline competes with the tiles and platforms are hard to read.
    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x04070d, 0.34)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.background + 5);

    this.groups = {
      coins: this.physics.add.group({ allowGravity: false }),
      enemies: this.physics.add.group(),
      npcs: this.physics.add.staticGroup(),
      springs: this.physics.add.staticGroup(),
      hazards: this.physics.add.staticGroup(),
      platforms: this.physics.add.group({ allowGravity: false }),
      projectiles: this.physics.add.group({ allowGravity: false }),
    };

    this.level = new LevelManager(this, def);
    this.level.build();

    const spawn = this.level.tileToWorld(def.playerStart.x, def.playerStart.y);
    this.player = createPlayer(this, spawn.x, spawn.y);

    this.setupCamera();
    this.setupCollisions();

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

    this.bindKeys();
    this.setupOracle(def);
    audio.unlock();
    audio.startMusic(this.boss ? 'boss' : 'sector');

    // The HUD scene starts on the next step, so initial reads are deferred.
    this.time.delayedCall(120, () => {
      this.emitAbilities(true);
      this.emitBossState();
      if (this.boss) this.showToast(`${this.boss.bossName} // PURGE IT`);
    });

    this.events.once('shutdown', () => {
      this.scene.stop(SCENES.HUD);
      this.tuning?.destroy();
      this.tuning = undefined;
      audio.setDucked(false);
    });
  }

  override update(time: number, delta: number): void {
    if (!this.level || !this.player) return;

    // Live-tunable gravity.
    this.physics.world.gravity.y = TUNING.gravity;

    if (this.finished || this.dying) return;

    this.player.update(time, delta);
    this.carryRiders();

    if (input.consumePulse()) this.tryDecodePulse(time);

    if (this.combo > 0 && time > this.comboUntil) {
      this.combo = 0;
      bus.emit('combo:changed', { combo: 0, multiplier: 1 });
    }

    this.emitAbilities();

    if (this.player.y > this.level.heightPx + 140) this.killPlayer();
  }

  /* ------------------------------------------------------------- setup */

  private setupCamera(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.level.widthPx, Math.max(this.level.heightPx, GAME.HEIGHT));
    cam.startFollow(this.player, true, 0.14, 0.14);
    cam.setDeadzone(150, 90);
    cam.fadeIn(260, 0, 0, 0);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.level.solids);
    this.physics.add.collider(this.player, this.level.oneways);
    this.physics.add.collider(this.player, this.level.latents);
    this.physics.add.collider(this.player, this.groups.platforms);

    this.physics.add.collider(this.groups.enemies, this.level.solids);
    this.physics.add.collider(this.groups.enemies, this.level.oneways);
    this.physics.add.collider(this.groups.enemies, this.level.latents);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms);
    this.physics.add.collider(this.groups.enemies, this.groups.enemies);

    // Bullets die on geometry.
    this.physics.add.collider(this.groups.projectiles, this.level.solids, (bullet) =>
      this.popBullet(bullet as Projectile),
    );
    this.physics.add.collider(this.groups.projectiles, this.level.oneways, (bullet) =>
      this.popBullet(bullet as Projectile),
    );
    this.physics.add.collider(this.groups.projectiles, this.level.latents, (bullet) =>
      this.popBullet(bullet as Projectile),
    );

    this.physics.add.overlap(this.player, this.groups.coins, (_p, object) => {
      this.handleCoin(object as Coin);
    });

    this.physics.add.overlap(this.player, this.groups.enemies, (_p, object) => {
      this.handleEnemy(object as Enemy);
    });

    this.physics.add.overlap(this.player, this.groups.projectiles, (_p, object) => {
      this.handleProjectileHit(object as Projectile);
    });

    this.physics.add.overlap(this.player, this.groups.hazards, () => {
      // The dash phases through hazards: it is a 160 ms window of intent.
      if (!this.player.dashing) this.killPlayer();
    });

    // Spikes and lava delete careless enemies too.
    this.physics.add.overlap(this.groups.enemies, this.groups.hazards, (object) => {
      const enemy = object as Enemy;
      if (enemy instanceof Boss || !enemy.alive) return;
      this.defeatEnemy(enemy, 'hazard');
    });

    this.physics.add.overlap(this.player, this.groups.springs, (_p, object) => {
      this.handleSpring(object as Spring);
    });

    this.physics.add.overlap(this.player, this.groups.npcs, (_p, object) => {
      (object as Npc).talk(this.time.now);
    });

    if (this.level.goal) {
      this.physics.add.overlap(this.player, this.level.goal, () => {
        this.handleGoal();
      });
    }
  }

  private bindKeys(): void {
    this.input.keyboard?.on('keydown-ESC', () => this.pauseGame());
    this.input.keyboard?.on('keydown-P', () => this.pauseGame());
    this.input.keyboard?.on('keydown-R', () => {
      if (!this.finished && !this.dying) this.scene.restart({ levelId: this.levelDef.id });
    });
    this.input.keyboard?.on('keydown-BACKTICK', () => {
      if (!this.tuning) this.tuning = new TuningPanel(this);
      this.tuning.toggle();
    });
    this.input.keyboard?.on('keydown-M', () => {
      const muted = audio.toggleMute();
      this.showToast(muted ? 'AUDIO MUTED' : 'AUDIO ONLINE');
    });
  }

  private setupOracle(def: LevelDef): void {
    const oracle = this.groups.npcs
      .getChildren()
      .find((object) => object instanceof Npc && object.npcName.toUpperCase() === 'ORACLE') as
      Npc | undefined;

    if (!oracle) return;

    requestOracleLines(
      {
        levelId: def.id,
        levelName: def.name,
        deaths: gameState.deaths,
        shards: gameState.levelShards,
        shardsTotal: gameState.levelShardTotal,
        seconds: 0,
        boss: Boolean(this.boss),
        mechanic: def.hint ?? '',
      },
      oracle.currentLines,
      (lines) => {
        if (oracle.active) oracle.setLines(lines);
      },
    );
  }

  /* ------------------------------------------------------- interaction */

  private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;

    if (coin instanceof Datashard) {
      gameState.addShard();
      if (gameState.levelShardTotal > 0 && gameState.levelShards === gameState.levelShardTotal) {
        gameState.addScore(500);
        this.showToast('SECTOR FULLY DECODED  ·  +500');
        audio.sfx('clear');
      }
      return;
    }

    gameState.addCoin();
    burst(this, coin.x, coin.y, {
      tint: 0xffd166,
      quantity: 4,
      speedMin: 30,
      speedMax: 120,
      gravityY: 260,
      lifespan: 300,
      scale: 0.4,
    });
  }

  private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive || this.player.dead) return;

    if (enemy instanceof Boss) {
      this.handleBossContact(enemy);
      return;
    }

    const player = this.player;
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (player.dashing && enemy.dashKillable) {
      this.defeatEnemy(enemy, 'dash');
      return;
    }

    if (stomping && enemy.stompable) {
      this.defeatEnemy(enemy, 'stomp');
      player.bounce();
      shake(this, 80, 0.004);
      audio.sfx('stomp');
      hitStop(this, 36);
      return;
    }

    if (player.hurt(enemy.x, this.time.now)) this.onPlayerHit();
  }

  private handleBossContact(boss: Boss): void {
    const player = this.player;
    const stomping = player.body.velocity.y > 30 && player.body.bottom <= boss.body.top + 26;
    const attacking = player.dashing || stomping;

    if (!attacking) {
      if (player.hurt(boss.x, this.time.now)) this.onPlayerHit();
      return;
    }

    if (boss.takeHit(this.time.now)) {
      this.bumpCombo();
      this.award(320, boss.x, boss.y - 40, '#ffd166');
      shake(this, 130, 0.007);
      hitStop(this, 55);
    }
    player.bounce(stomping ? 520 : 330);
  }

  private handleProjectileHit(bullet: Projectile): void {
    if (!bullet.active) return;

    if (this.player.dashing) {
      this.popBullet(bullet);
      return;
    }

    bullet.destroy();
    if (this.player.hurt(bullet.x, this.time.now)) this.onPlayerHit();
  }

  private handleSpring(spring: Spring): void {
    const player = this.player;
    // Only launch when not already travelling upward: avoids re-triggering.
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    player.springBounce();
    audio.sfx('jump');
    burst(this, spring.x, spring.y - 8, {
      tint: 0xffc24a,
      quantity: 8,
      speedMin: 40,
      speedMax: 170,
      gravityY: 240,
      lifespan: 340,
      scale: 0.45,
    });
  }

  private handleGoal(): void {
    const goal = this.level.goal;
    if (!goal) return;

    if (goal.locked) {
      if (this.time.now < this.lockedToastAt) return;
      this.lockedToastAt = this.time.now + 2200;
      this.showToast('EXIT SEALED  //  PURGE THE KERNEL');
      audio.sfx('locked');
      shake(this, 110, 0.004);
      return;
    }

    this.completeLevel();
  }

  /* ------------------------------------------------------------- state */

  private onPlayerHit(): void {
    this.combo = 0;
    bus.emit('combo:changed', { combo: 0, multiplier: 1 });
    burst(this, this.player.x, this.player.y, {
      tint: 0xff5d6c,
      quantity: 8,
      speedMin: 40,
      speedMax: 180,
      gravityY: 320,
      lifespan: 380,
      scale: 0.5,
    });
    shake(this, 130, 0.008);

    if (!gameState.loseLife()) this.gameOver();
  }

  private killPlayer(): void {
    if (this.dying || this.finished) return;
    this.dying = true;

    this.player.kill();
    gameState.addDeath();
    const alive = gameState.loseLife();
    audio.sfx('hurt');
    shake(this, 220, 0.012);
    flash(this, 0xff2f7d, 160);
    burst(this, this.player.x, this.player.y, {
      tint: [0xff2f7d, 0xff5d6c, 0xffffff],
      quantity: 18,
      speedMin: 60,
      speedMax: 260,
      gravityY: 420,
      lifespan: 600,
      scale: 0.6,
    });

    this.time.delayedCall(820, () => {
      if (alive) this.scene.restart({ levelId: this.levelDef.id });
      else this.gameOver();
    });
  }

  private gameOver(): void {
    if (this.finished) return;
    audio.stopMusic();
    audio.sfx('gameover');
    bus.emit('game:over', {
      levelId: this.levelDef.id,
      coins: gameState.coins,
      score: gameState.score,
    });
    this.time.delayedCall(240, () => this.finishRun('gameover'));
  }

  private completeLevel(): void {
    if (this.finished || this.dying) return;
    this.finished = true;

    const timeMs = Math.round(this.time.now - this.levelStartedAt);
    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;

    save.recordBest(this.levelDef.id, {
      coins: gameState.levelCoins,
      score: gameState.score,
      shards: gameState.levelShards,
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
    audio.sfx('clear');
    burst(this, this.player.x, this.player.y - 24, {
      tint: [0x7ef2d0, 0xffffff, 0xffd166],
      quantity: 26,
      speedMin: 80,
      speedMax: 300,
      gravityY: 180,
      lifespan: 900,
      scale: 0.7,
      blendMode: 'ADD',
    });
    flash(this, 0xffffff, 220);
    shake(this, 260, 0.006);

    this.time.delayedCall(650, () => this.finishRun('complete', timeMs));
  }

  private finishRun(outcome: RunResult['outcome'], timeMs?: number): void {
    if (this.finished && outcome === 'gameover') return;
    this.finished = true;

    const shards = gameState.levelShards;
    const shardsTotal = gameState.levelShardTotal;

    const result: RunResult = {
      outcome,
      levelId: this.levelDef.id,
      coins: gameState.coins,
      score: gameState.score,
      lives: outcome === 'gameover' ? 0 : gameState.lives,
      timeMs,
      shards,
      shardsTotal,
      rank: rankFor(outcome === 'complete', shards, shardsTotal),
    };

    this.scene.stop(SCENES.HUD);
    this.scene.start(SCENES.RESULT, result);
  }

  private pauseGame(): void {
    if (this.finished || this.dying) return;
    this.scene.pause();
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelDef.id });
  }

  /* ------------------------------------------------------------ abilities */

  private get pulseCharge(): number {
    const now = this.time.now;
    if (now >= this.pulseReadyAt) return 1;
    return clamp(1 - (this.pulseReadyAt - now) / PULSE_COOLDOWN_MS, 0, 1);
  }

  private emitAbilities(force = false): void {
    const dash = this.player.dashCharge;
    const pulse = this.pulseCharge;
    const signature = `${Math.round(dash * 40)}:${Math.round(pulse * 40)}`;
    if (!force && signature === this.lastAbilitySig) return;
    this.lastAbilitySig = signature;
    bus.emit('ability:changed', { dash, pulse });
  }

  private emitBossState(): void {
    if (!this.boss) {
      bus.emit('boss:changed', { active: false, name: '', hp: 0, maxHp: 0 });
      return;
    }
    bus.emit('boss:changed', {
      active: true,
      name: this.boss.bossName,
      hp: this.boss.hp,
      maxHp: this.boss.maxHp,
    });
  }

  /**
   * DECODE pulse: reveal latent geometry, uncover hidden shards, delete
   * wraiths and bullets, stun turrets. The signature ability.
   */
  private tryDecodePulse(time: number): void {
    if (time < this.pulseReadyAt) {
      audio.sfx('locked');
      floatText(this, this.player.x, this.player.y - 42, 'DECODE RECHARGING', '#ffc24a', 11);
      return;
    }

    this.pulseReadyAt = time + PULSE_COOLDOWN_MS;
    audio.sfx('pulse');
    ringPulse(this, this.player.x, this.player.y, 0x3df5d8, PULSE_RADIUS, 560);
    sweep(this, 0x3df5d8);
    flash(this, 0x3df5d8, 110);

    const revealed = this.level.revealLatents(LATENT_REVEAL_MS);

    let shardsFound = 0;
    for (const child of this.groups.coins.getChildren()) {
      if (!(child instanceof Datashard) || !child.hidden) continue;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, child.x, child.y);
      if (distance <= PULSE_SHARD_RADIUS) {
        child.reveal();
        shardsFound += 1;
      }
    }

    for (const child of [...this.groups.enemies.getChildren()]) {
      const enemy = child as Enemy;
      if (!enemy.alive) continue;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
      if (distance > PULSE_RADIUS) continue;

      if (enemy.pulseKillable) this.defeatEnemy(enemy, 'pulse');
      else if (!(enemy instanceof Boss)) enemy.stun(1600);
    }

    for (const child of [...this.groups.projectiles.getChildren()]) {
      const bullet = child as Projectile;
      if (!bullet.active) continue;
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        bullet.x,
        bullet.y,
      );
      if (distance <= PULSE_RADIUS) this.popBullet(bullet);
    }

    if (revealed > 0) this.showToast(`LATENT GEOMETRY DECODED  //  ${revealed} BLOCKS`);
    else if (shardsFound > 0) this.showToast('HIDDEN SHARD SIGNAL FOUND');
    else if (this.level.latentCount > 0) this.showToast('SCAN COMPLETE  //  NO SIGNAL IN RANGE');
  }

  /* --------------------------------------------------------------- combat */

  private get comboMultiplier(): number {
    return Math.max(1, Math.min(COMBO_MAX, this.combo));
  }

  private bumpCombo(): void {
    this.combo = Math.min(COMBO_MAX, this.combo + 1);
    this.comboUntil = this.time.now + COMBO_WINDOW_MS;
    bus.emit('combo:changed', { combo: this.combo, multiplier: this.comboMultiplier });
  }

  private award(points: number, x: number, y: number, color: string): void {
    const total = Math.round(points * this.comboMultiplier);
    gameState.addScore(total);
    floatText(this, x, y, `+${total}`, color, total >= 600 ? 20 : 14);
  }

  private defeatEnemy(enemy: Enemy, cause: 'stomp' | 'dash' | 'pulse' | 'hazard'): void {
    if (!enemy.alive || enemy instanceof Boss) return;

    this.bumpCombo();
    this.award(enemy.points, enemy.x, enemy.y - 18, '#ffd166');

    const tint =
      cause === 'dash'
        ? 0x3df5d8
        : cause === 'pulse'
          ? 0x9a6cff
          : cause === 'hazard'
            ? 0xff5d6c
            : 0x9a6cff;

    if (cause === 'stomp') {
      enemy.kill();
    } else {
      enemy.disintegrate(tint);
    }

    burst(this, enemy.x, enemy.y, {
      tint,
      quantity: cause === 'pulse' ? 14 : 8,
      speedMin: 50,
      speedMax: 220,
      gravityY: 320,
      lifespan: 420,
      scale: 0.5,
      blendMode: 'ADD',
    });
    if (cause !== 'stomp') audio.sfx('explode');
  }

  /** Destroy a bullet with a small pop. */
  private popBullet(bullet: Projectile): void {
    if (!bullet.active) return;
    burst(this, bullet.x, bullet.y, {
      tint: 0xff2f7d,
      quantity: 4,
      speedMin: 20,
      speedMax: 100,
      gravityY: 0,
      lifespan: 240,
      scale: 0.35,
      blendMode: 'ADD',
    });
    bullet.destroy();
  }

  /** Called by Sentry and the boss. */
  spawnBullet(x: number, y: number, vx: number, vy: number, tint = 0xff2f7d): void {
    if (!this.groups?.projectiles) return;
    new Projectile(this, x, y, vx, vy, tint);
    audio.sfx('shoot');
    burst(this, x, y, {
      tint,
      quantity: 3,
      speedMin: 20,
      speedMax: 90,
      gravityY: 0,
      lifespan: 200,
      scale: 0.3,
      blendMode: 'ADD',
    });
  }

  /** Called by Boss when its HP reaches zero. */
  notifyBossDefeated(): void {
    gameState.addScore(1500);
    this.showToast('KERNEL PURGED  //  EXIT NODE UNSEALED');
    audio.sfx('portal');
    this.level.goal?.unlock();
    flash(this, 0xffffff, 300);
    shake(this, 400, 0.014);
  }

  showToast(text: string): void {
    bus.emit('toast', { text });
  }

  /* -------------------------------------------------------- platform ride */

  /**
   * Carry whoever stands on a moving platform by its per-frame motion.
   *
   * We cannot use `platform.body.deltaX()` here: Arcade resets its delta after
   * the physics step, so by the time the scene's `update` runs it is always 0.
   * Instead we remember where each platform was last frame and move the rider
   * by the difference.
   */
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
}

/** S = every shard, A = most, B = some, C = cleared, F = failed. */
function rankFor(complete: boolean, shards: number, shardsTotal: number): RunResult['rank'] {
  if (!complete) return 'F';
  if (shardsTotal <= 0) return 'A';
  const ratio = shards / shardsTotal;
  if (ratio >= 1) return 'S';
  if (ratio >= 0.6) return 'A';
  if (ratio >= 0.3) return 'B';
  return 'C';
}
