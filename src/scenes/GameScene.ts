import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { fetchAdaptiveHint, fetchAdaptiveNpcLines } from '@/ai/decodifyAi';
import { createBackground } from '@/core/background';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { createPlayer } from '@/content/player';
import type { Checkpoint } from '@/entities/Checkpoint';
import type { Coin } from '@/entities/Coin';
import type { DataShard } from '@/entities/DataShard';
import type { Enemy } from '@/entities/Enemy';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { Npc } from '@/entities/Npc';
import type { PhaseBlock } from '@/entities/PhaseBlock';
import type { PhaseHazard } from '@/entities/PhaseHazard';
import type { Player } from '@/entities/Player';
import type { Spring } from '@/entities/Spring';
import { getLevel, nextLevel } from '@/levels/worlds';
import { audio } from '@/systems/AudioManager';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { LevelManager } from '@/systems/LevelManager';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import type { LevelDef, Phase, RunResult } from '@/types';

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  shards: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  platforms: Phaser.Physics.Arcade.Group;
  phaseBlocks: Phaser.Physics.Arcade.StaticGroup;
  phaseHazards: Phaser.Physics.Arcade.StaticGroup;
  checkpoints: Phaser.Physics.Arcade.StaticGroup;
}

interface GameSceneData {
  levelId?: string;
  checkpointPos?: { x: number; y: number } | null;
  collectedShards?: string[];
  elapsedMs?: number;
}

/**
 * The level scene: builds the world, owns the player, resolves Phase Shift
 * (platforms + laser gates), Checkpoints, Data Shards, Signal Drones, and speedrun timing.
 */
export class GameScene extends Phaser.Scene {
  groups!: WorldGroups;
  level!: LevelManager;
  player!: Player;
  levelDef!: LevelDef;

  activePhase: Phase = 'alpha';

  private finished = false;
  private dying = false;
  private isNewBestRun = false;
  private hitstopUntil = 0;
  private phaseCooldownUntil = 0;
  private elapsedMs = 0;
  private timerEmitAccum = 0;
  private checkpointPos: { x: number; y: number } | null = null;
  private collectedShardIds = new Set<string>();
  private tuning?: TuningPanel;
  private platformPrev = new Map<MovingPlatform, { x: number; y: number }>();

  constructor() {
    super(SCENES.GAME);
  }

  isCheckpointActive(x: number, y: number): boolean {
    if (!this.checkpointPos) return false;
    return Math.abs(this.checkpointPos.x - x) < 4 && Math.abs(this.checkpointPos.y - y) < 4;
  }

  isShardCollected(shardId: string): boolean {
    return this.collectedShardIds.has(shardId);
  }

  create(data: GameSceneData): void {
    const levelId = data.levelId ?? gameState.currentLevelId;
    const def = getLevel(levelId);
    if (!def) {
      this.scene.start(SCENES.LEVEL_SELECT);
      return;
    }

    const isRespawn = Boolean(data.checkpointPos) && gameState.currentLevelId === def.id;
    this.levelDef = def;
    this.activePhase = 'alpha';
    this.finished = false;
    this.dying = false;
    this.isNewBestRun = false;
    this.hitstopUntil = 0;
    this.phaseCooldownUntil = 0;
    this.elapsedMs = isRespawn ? (data.elapsedMs ?? 0) : 0;
    this.timerEmitAccum = 0;
    this.checkpointPos = isRespawn ? (data.checkpointPos ?? null) : null;
    this.collectedShardIds = new Set(isRespawn ? (data.collectedShards ?? []) : []);
    this.platformPrev.clear();

    gameState.startLevel(def.id, false);
    input.clearTransient();
    input.setGameplayActive(true);

    this.physics.world.gravity.y = TUNING.gravity;

    const theme = resolveTheme(def.theme);
    createBackground(this, theme, (def.map[0]?.length ?? 0) * GAME.TILE_SIZE, def.theme);

    this.groups = {
      coins: this.physics.add.group({ allowGravity: false }),
      shards: this.physics.add.group({ allowGravity: false }),
      enemies: this.physics.add.group(),
      npcs: this.physics.add.staticGroup(),
      springs: this.physics.add.staticGroup(),
      hazards: this.physics.add.staticGroup(),
      platforms: this.physics.add.group({ allowGravity: false }),
      phaseBlocks: this.physics.add.staticGroup(),
      phaseHazards: this.physics.add.staticGroup(),
      checkpoints: this.physics.add.staticGroup(),
    };

    this.level = new LevelManager(this, def);
    this.level.build();

    gameState.setShardProgress(this.collectedShardIds.size, this.level.totalShards);

    const spawn = this.checkpointPos ?? this.level.tileToWorld(def.playerStart.x, def.playerStart.y);
    this.player = createPlayer(this, spawn.x, spawn.y);

    this.setupCamera();
    this.setupCollisions();

    this.scene.launch(SCENES.HUD, { levelId: def.id });
    this.scene.bringToTop(SCENES.HUD);

    bus.emit('phase:changed', { phase: this.activePhase });
    bus.emit('timer:tick', { elapsedMs: this.elapsedMs });
    bus.emit('level:started', {
      levelId: def.id,
      name: def.name,
      hint: def.hint,
      lives: gameState.lives,
      coins: gameState.coins,
      score: gameState.score,
    });

    audio.attachScene(this);
    audio.startBgm();
    this.bindKeys();
    this.startAiEnhancements();

    this.events.once('shutdown', () => {
      this.events.off('resume');
      input.setGameplayActive(false);
      audio.stopBgm();
      this.scene.stop(SCENES.HUD);
      this.tuning?.destroy();
      this.tuning = undefined;
    });
  }

  override update(time: number, delta: number): void {
    if (!this.level || !this.player) return;

    if (input.consumeMute()) {
      const muted = audio.toggleMute();
      bus.emit('toast', { text: muted ? 'Audio muted (M)' : 'Audio enabled (M)' });
    }

    this.physics.world.gravity.y = TUNING.gravity;

    if (this.finished || this.dying) return;

    this.elapsedMs += delta;
    this.timerEmitAccum += delta;
    if (this.timerEmitAccum >= 80) {
      this.timerEmitAccum = 0;
      bus.emit('timer:tick', { elapsedMs: this.elapsedMs });
    }

    if (time < this.hitstopUntil) return;

    if (input.consumePhase() && time >= this.phaseCooldownUntil) {
      this.tryPhaseShift(time);
    }

    this.player.update(time, delta);
    this.carryRiders();

    if (this.player.y > this.level.heightPx + 120) this.killPlayer(true);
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
    this.physics.add.collider(
      this.player,
      this.groups.phaseBlocks,
      undefined,
      (_p, block) => (block as PhaseBlock).isSolid(this.activePhase),
    );

    this.physics.add.collider(this.groups.enemies, this.level.solids);
    this.physics.add.collider(this.groups.enemies, this.level.oneways);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms);
    this.physics.add.collider(this.groups.enemies, this.groups.enemies);

    this.physics.add.overlap(this.player, this.groups.coins, (_p, object) => {
      this.handleCoin(object as Coin);
    });

    this.physics.add.overlap(this.player, this.groups.shards, (_p, object) => {
      this.handleShard(object as DataShard);
    });

    this.physics.add.overlap(this.player, this.groups.checkpoints, (_p, object) => {
      this.handleCheckpoint(object as Checkpoint);
    });

    this.physics.add.overlap(this.player, this.groups.enemies, (_p, object) => {
      this.handleEnemy(object as Enemy);
    });

    this.physics.add.overlap(this.player, this.groups.hazards, () => {
      this.killPlayer();
    });

    this.physics.add.overlap(
      this.player,
      this.groups.phaseHazards,
      () => this.killPlayer(),
      (_p, object) => (object as PhaseHazard).isLethal(this.activePhase),
    );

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
      if (!this.finished) {
        this.scene.restart({
          levelId: this.levelDef.id,
          checkpointPos: null,
          collectedShards: [],
          elapsedMs: 0,
        });
      }
    });
    this.input.keyboard?.on('keydown-BACKTICK', () => {
      if (!this.tuning) this.tuning = new TuningPanel(this);
      this.tuning.toggle();
    });
  }

  /* ------------------------------------------------------- phase shift */

  private tryPhaseShift(time: number): void {
    const next: Phase = this.activePhase === 'alpha' ? 'beta' : 'alpha';
    const pb = this.player.body;
    const inset = 2;
    const pLeft = pb.left + inset;
    const pRight = pb.right - inset;
    const pTop = pb.top + inset;
    const pBottom = pb.bottom - inset;

    for (const child of this.groups.phaseBlocks.getChildren()) {
      const block = child as PhaseBlock;
      if (block.phase !== next) continue;
      const bb = block.body;
      if (pRight > bb.left && pLeft < bb.right && pBottom > bb.top && pTop < bb.bottom) {
        this.phaseCooldownUntil = time + 120;
        audio.phaseBlocked();
        this.cameras.main.shake(80, 0.004);
        this.player.setTint(0xff6b6b);
        this.time.delayedCall(110, () => {
          if (this.player.active) this.player.clearTint();
        });
        bus.emit('phase:blocked', {});
        return;
      }
    }

    this.activePhase = next;
    this.phaseCooldownUntil = time + TUNING.phaseCooldownMs;
    for (const child of this.groups.phaseBlocks.getChildren()) {
      (child as PhaseBlock).applyPhase(this.activePhase);
    }
    for (const child of this.groups.phaseHazards.getChildren()) {
      (child as PhaseHazard).applyPhase(this.activePhase);
    }
    audio.phase(this.activePhase);
    if (this.activePhase === 'alpha') {
      this.cameras.main.flash(70, 56, 189, 248, false, undefined, this);
    } else {
      this.cameras.main.flash(70, 244, 114, 182, false, undefined, this);
    }
    this.burst(this.player.x, this.player.y, this.activePhase === 'alpha' ? 0x38bdf8 : 0xf472b6, 7);
    bus.emit('phase:changed', { phase: this.activePhase });
  }

  /* ------------------------------------------------------- interaction */

  private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;
    gameState.addCoin();
    audio.coin();
    this.burst(coin.x, coin.y, 0xffd166, 6);
  }

  private handleShard(shard: DataShard): void {
    if (!shard.collect()) return;
    this.collectedShardIds.add(shard.shardId);
    gameState.addShard();
    audio.shard();
    this.burst(shard.x, shard.y, 0x38bdf8, 12);
    bus.emit('toast', {
      text: `Data Shard decoded (${gameState.levelShards}/${gameState.levelTotalShards})`,
    });
  }

  private handleCheckpoint(checkpoint: Checkpoint): void {
    if (!checkpoint.activate()) return;
    this.checkpointPos = { x: checkpoint.respawnX, y: checkpoint.respawnY };
    audio.checkpoint();
    this.burst(checkpoint.x, checkpoint.y - 12, 0x22d3ee, 12);
    bus.emit('toast', { text: 'Signal Relay activated — checkpoint saved!' });
  }

  private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;

    const player = this.player;
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (stomping) {
      enemy.kill();
      player.bounce();
      gameState.addScore(enemy.points);
      audio.stomp();
      this.triggerHitstop(45);
      this.burst(enemy.x, enemy.y, 0x9a6cff, 8);
      this.cameras.main.shake(70, 0.0035);
      return;
    }

    if (!player.hurt(enemy.x, this.time.now)) return;
    this.triggerHitstop(50);
    this.burst(player.x, player.y, 0xff6b6b, 5);
    if (!gameState.loseLife()) this.gameOver();
  }

  private handleSpring(spring: Spring): void {
    const player = this.player;
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    player.springBounce();
    audio.spring();
    this.burst(spring.x, spring.y - 8, 0xff8ba5, 6);
  }

  private triggerHitstop(durationMs: number): void {
    this.hitstopUntil = Math.max(this.hitstopUntil, this.time.now + durationMs);
  }

  /* ------------------------------------------------------------- state */

  private killPlayer(fellOut = false): void {
    if (this.dying || this.finished) return;
    this.dying = true;

    this.player.kill();
    if (fellOut) audio.splash();
    else audio.hurt();
    gameState.recordDeath();
    const alive = gameState.loseLife();
    this.cameras.main.shake(140, 0.009);

    this.time.delayedCall(780, () => {
      if (alive) {
        this.scene.restart({
          levelId: this.levelDef.id,
          checkpointPos: this.checkpointPos,
          collectedShards: [...this.collectedShardIds],
          elapsedMs: this.elapsedMs,
        });
      } else {
        this.gameOver();
      }
    });
  }

  private gameOver(): void {
    if (this.finished) return;
    audio.stopBgm();
    audio.gameover();
    this.time.delayedCall(120, () => this.finishRun('gameover'));
  }

  private completeLevel(): void {
    if (this.finished || this.dying) return;
    this.finished = true;

    this.player.cancelDash();
    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;
    audio.stopBgm();
    audio.win();

    const prevBest = save.bestFor(this.levelDef.id);
    const runTimeMs = Math.round(this.elapsedMs);
    this.isNewBestRun =
      !prevBest ||
      gameState.score > prevBest.score ||
      (prevBest.bestTimeMs !== undefined && runTimeMs < prevBest.bestTimeMs);

    save.recordBest(this.levelDef.id, {
      coins: gameState.levelCoins,
      score: gameState.score,
      ...(this.level.totalShards > 0 ? { shards: gameState.levelShards } : {}),
      bestTimeMs: runTimeMs,
    });

    const next = nextLevel(this.levelDef.id);
    if (next) save.unlock(next.id);

    bus.emit('level:complete', {
      levelId: this.levelDef.id,
      coins: gameState.levelCoins,
      score: gameState.score,
      lives: gameState.lives,
    });

    this.burst(this.player.x, this.player.y - 24, 0x7ef2d0, 18);
    this.cameras.main.flash(180, 255, 255, 255);

    this.time.delayedCall(550, () => this.finishRun('complete'));
  }

  private finishRun(outcome: RunResult['outcome']): void {
    if (this.finished && outcome === 'gameover') return;
    this.finished = true;

    const result: RunResult = {
      outcome,
      levelId: this.levelDef.id,
      coins: gameState.coins,
      score: gameState.score,
      lives: outcome === 'gameover' ? 0 : gameState.lives,
      shards: gameState.levelShards,
      totalShards: gameState.levelTotalShards,
      timeMs: Math.round(this.elapsedMs),
      isNewBest: this.isNewBestRun,
    };

    this.scene.stop(SCENES.HUD);
    this.scene.start(SCENES.RESULT, result);
  }

  private pauseGame(): void {
    if (this.finished || this.dying) return;
    input.setGameplayActive(false);
    audio.stopBgm();
    this.scene.pause();
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelDef.id });
    this.events.once('resume', () => {
      input.setGameplayActive(true);
      if (!this.finished) audio.startBgm();
    });
  }

  /* -------------------------------------------------------- AI hooks */

  private startAiEnhancements(): void {
    const npc = this.groups.npcs.getChildren()[0] as Npc | undefined;
    if (npc) {
      void fetchAdaptiveNpcLines({
        npcName: npc.npcName,
        levelName: this.levelDef.name,
        theme: this.levelDef.theme ?? 'meadow',
        deaths: gameState.levelDeaths,
        shards: gameState.levelShards,
      }).then((lines) => {
        if (lines && npc.active && this.sys.isActive()) {
          npc.setLines(lines);
        }
      });
    }

    if (gameState.levelDeaths >= 3) {
      void fetchAdaptiveHint({
        levelId: this.levelDef.id,
        levelName: this.levelDef.name,
        deaths: gameState.levelDeaths,
      }).then((hint) => {
        if (this.sys.isActive() && !this.finished) {
          bus.emit('toast', { text: hint.text });
        }
      });
    }
  }

  /* -------------------------------------------------------- platform ride */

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

  /* ------------------------------------------------------------ effects */

  private burst(x: number, y: number, tint: number, quantity: number): void {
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
}
