import Phaser from 'phaser';
import { KEEPER_HINT_LEVEL, writeKeeperHint } from '@/ai/keeperHints';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { createPlayer } from '@/content/player';
import { AudioFeedback, type FeedbackCue } from '@/systems/AudioFeedback';
import { createFoundryScenario } from '@/systems/FoundryScenarios';
import type { Coin } from '@/entities/Coin';
import type { Enemy } from '@/entities/Enemy';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { Npc } from '@/entities/Npc';
import type { Player } from '@/entities/Player';
import { RelayState } from '@/entities/RelayState';
import type { RelaySwitch } from '@/entities/RelaySwitch';
import type { Spring } from '@/entities/Spring';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { LevelManager } from '@/systems/LevelManager';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import type { LevelDef, RunResult } from '@/types';

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  platforms: Phaser.Physics.Arcade.Group;
  relaySwitches: Phaser.Physics.Arcade.StaticGroup;
  relayGates: Phaser.Physics.Arcade.StaticGroup;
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
  player!: Player;
  levelDef!: LevelDef;
  relayState = new RelayState();

  private finished = false;
  private dying = false;
  private tuning?: TuningPanel;
  private audioFeedback!: AudioFeedback;
  private onScenarioRelay?: (relay: RelaySwitch) => void;
  private readonly particleEmitters = new Map<
    number,
    Phaser.GameObjects.Particles.ParticleEmitter
  >();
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
    this.relayState = new RelayState();
    this.platformPrev.clear();
    this.audioFeedback = new AudioFeedback(this.sound);
    gameState.startLevel(def.id);
    input.clearTransient();

    this.physics.world.gravity.y = TUNING.gravity;

    const theme = resolveTheme(def.theme);
    createBackground(this, theme, (def.map[0]?.length ?? 0) * GAME.TILE_SIZE);

    this.groups = {
      coins: this.physics.add.group({ allowGravity: false }),
      enemies: this.physics.add.group(),
      npcs: this.physics.add.staticGroup(),
      springs: this.physics.add.staticGroup(),
      hazards: this.physics.add.staticGroup(),
      platforms: this.physics.add.group({ allowGravity: false }),
      relaySwitches: this.physics.add.staticGroup(),
      relayGates: this.physics.add.staticGroup(),
    };

    this.level = new LevelManager(this, def);
    this.level.build();
    this.onScenarioRelay = createFoundryScenario(this);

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
    if (def.id === KEEPER_HINT_LEVEL) this.bindKeeperHints();

    this.events.once('shutdown', () => {
      this.onScenarioRelay = undefined;
      this.relayState.reset();
      this.scene.stop(SCENES.HUD);
      this.audioFeedback.destroy();
      for (const emitter of this.particleEmitters.values()) emitter.destroy();
      this.particleEmitters.clear();
      this.tuning?.destroy();
      this.tuning = undefined;
    });
  }

  override update(time: number, delta: number): void {
    if (!this.level || !this.player) return;

    // Live-tunable gravity.
    this.physics.world.gravity.y = TUNING.gravity;

    if (this.finished || this.dying) return;

    this.player.update(time, delta);
    this.carryRiders();

    if (this.player.y > this.level.heightPx + 120) this.killPlayer();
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
    this.physics.add.collider(this.player, this.groups.relayGates);

    this.physics.add.collider(this.groups.enemies, this.level.solids);
    this.physics.add.collider(this.groups.enemies, this.level.oneways);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms);
    this.physics.add.collider(this.groups.enemies, this.groups.relayGates);
    this.physics.add.collider(this.groups.enemies, this.groups.enemies);

    this.physics.add.overlap(this.player, this.groups.coins, (_p, object) => {
      this.handleCoin(object as Coin);
    });

    this.physics.add.overlap(this.player, this.groups.enemies, (_p, object) => {
      this.handleEnemy(object as Enemy);
    });

    this.physics.add.overlap(this.player, this.groups.hazards, () => {
      this.killPlayer();
    });

    this.physics.add.overlap(this.player, this.groups.springs, (_p, object) => {
      this.handleSpring(object as Spring);
    });

    this.physics.add.overlap(this.player, this.groups.npcs, (_p, object) => {
      (object as Npc).talk(this.time.now);
    });

    this.physics.add.overlap(this.player, this.groups.relaySwitches, (_p, object) => {
      this.handleRelaySwitch(object as RelaySwitch);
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
      if (!this.finished) this.scene.restart({ levelId: this.levelDef.id });
    });
    this.input.keyboard?.on('keydown-BACKTICK', () => {
      if (!this.tuning) this.tuning = new TuningPanel(this);
      this.tuning.toggle();
    });
  }

  private bindKeeperHints(): void {
    const [upperRelay, lowerRelay] = (this.groups.relaySwitches.getChildren() as RelaySwitch[])
      .filter((relay) => relay.channel === 'C')
      .sort((a, b) => a.y - b.y);
    const attempt = new AbortController();
    const replies = new Map<string, string>();
    const pending = new Set<string>();

    const currentClue = () => {
      if (this.relayState.getCount('I') === 0) return 'Follow the coins up to relay I to open the intake.';
      if (upperRelay?.activated && lowerRelay?.activated) {
        return 'Both C relays are powered. Head through gate C and climb to the exit.';
      }
      if (upperRelay?.activated) return 'Follow the coins down to relay C in the lower gallery.';
      if (lowerRelay?.activated) return 'Climb to the upper deck to power the remaining C relay.';
      return 'Gate C needs two relays. Look for one on each deck.';
    };

    const canShowHint = () => this.scene.isActive() && !this.finished && !this.dying;
    const showHint = (line: string) => bus.emit('toast', { text: `Keeper: ${line}` });

    const requestHint = () => {
      if (!canShowHint()) return;

      const clue = currentClue();
      const cached = replies.get(clue);
      showHint(cached ?? clue);
      if (cached || pending.has(clue)) return;

      pending.add(clue);
      void writeKeeperHint(clue, attempt.signal).then((line) => {
        pending.delete(clue);
        if (!line || attempt.signal.aborted) return;

        replies.set(clue, line);
        if (canShowHint() && currentClue() === clue) showHint(line);
      });
    };

    const off = bus.on('keeper:hint-requested', requestHint);
    this.input.keyboard?.on('keydown-H', requestHint);
    this.events.once('shutdown', () => {
      off();
      this.input.keyboard?.off('keydown-H', requestHint);
      attempt.abort();
    });
  }

  /* ------------------------------------------------------- interaction */

  private handleRelaySwitch(relay: RelaySwitch): void {
    if (this.finished || this.dying || !relay.activate()) return;

    this.relayActivated(relay.x, relay.y - 8);
    this.onScenarioRelay?.(relay);
  }

  private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;
    gameState.addCoin();
    this.playFeedbackSound('collect');
    this.burst(coin.x, coin.y, 0xffd166, 6);
  }

  private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;

    const player = this.player;
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (stomping) {
      enemy.kill();
      player.bounce();
      gameState.addScore(enemy.points);
      this.playFeedbackSound('stomp');
      this.burst(enemy.x, enemy.y, 0x9a6cff, 8);
      this.cameras.main.shake(70, 0.0035);
      return;
    }

    if (!player.hurt(enemy.x, this.time.now)) return;
    this.playFeedbackSound('hurt');
    this.burst(player.x, player.y, 0xff6b6b, 5);
    this.cameras.main.shake(90, 0.003);
    if (!gameState.loseLife()) {
      this.playFeedbackSound('death');
      this.cameras.main.shake(140, 0.009);
      this.gameOver(650);
    }
  }

  private handleSpring(spring: Spring): void {
    const player = this.player;
    // Only launch when not already travelling upward: avoids re-triggering.
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    player.springBounce();
    this.playFeedbackSound('spring');
    this.burst(spring.x, spring.y - 8, 0xff8ba5, 6);
  }

  playFeedbackSound(cue: FeedbackCue): void {
    this.audioFeedback.play(cue);
  }

  relayActivated(x: number, y: number): void {
    if (this.cache.audio.exists('foundry-relay-activate'))
      this.sound.play('foundry-relay-activate');
    else this.playFeedbackSound('relay');
    this.burst(x, y, 0x7ef2d0, 10);
  }

  playerLanded(x: number, y: number, impactSpeed: number): void {
    if (impactSpeed < 240) return;
    this.playFeedbackSound('land');
    this.burst(x, y + 12, 0xb7c6ce, Math.min(10, Math.round(impactSpeed / 65)));
    if (impactSpeed > 520) this.cameras.main.shake(60, 0.0015);
  }

  /* ------------------------------------------------------------- state */

  private killPlayer(): void {
    if (this.dying || this.finished) return;
    this.dying = true;

    this.player.kill();
    this.playFeedbackSound('death');
    this.burst(this.player.x, this.player.y, 0xff6b6b, 12);
    const alive = gameState.loseLife();
    this.cameras.main.shake(140, 0.009);

    this.time.delayedCall(780, () => {
      if (alive) this.scene.restart({ levelId: this.levelDef.id });
      else this.gameOver();
    });
  }

  private gameOver(delay = 120): void {
    if (this.finished) return;
    this.time.delayedCall(delay, () => this.finishRun('gameover'));
  }

  private completeLevel(): void {
    if (this.finished || this.dying) return;
    this.finished = true;
    this.playFeedbackSound('complete');

    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;

    save.recordBest(this.levelDef.id, {
      coins: gameState.levelCoins,
      score: gameState.score,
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
    this.cameras.main.shake(110, 0.003);

    this.time.delayedCall(950, () => this.finishRun('complete'));
  }

  private finishRun(outcome: RunResult['outcome']): void {
    if (this.finished && outcome === 'gameover') return;
    this.finished = true;
    if (outcome === 'gameover') this.playFeedbackSound('gameOver');

    const result: RunResult = {
      outcome,
      levelId: this.levelDef.id,
      coins: gameState.coins,
      score: gameState.score,
      lives: outcome === 'gameover' ? 0 : gameState.lives,
    };

    this.scene.stop(SCENES.HUD);
    this.scene.start(SCENES.RESULT, result);
  }

  private pauseGame(): void {
    if (this.finished || this.dying) return;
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

  /* ------------------------------------------------------------ effects */

  private burst(x: number, y: number, tint: number, quantity: number): void {
    const count = Math.min(24, Math.max(0, Math.floor(quantity)));
    if (count === 0) return;

    let emitter = this.particleEmitters.get(tint);
    if (!emitter) {
      emitter = this.add.particles(0, 0, TEX.particle, {
        speed: { min: 60, max: 190 },
        angle: { min: 200, max: 340 },
        lifespan: 420,
        gravityY: 520,
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        tint,
        maxParticles: 32,
        emitting: false,
      });
      emitter.setDepth(DEPTH.effects);
      this.particleEmitters.set(tint, emitter);
    }

    emitter.explode(count, x, y);
  }
}
