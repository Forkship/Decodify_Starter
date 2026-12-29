import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { createPlayer } from '@/content/player';
import type { Coin } from '@/entities/Coin';
import type { Enemy } from '@/entities/Enemy';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { Npc } from '@/entities/Npc';
import type { Player } from '@/entities/Player';
import type { Spring } from '@/entities/Spring';
import { getLevel, nextLevel } from '~fixtures/worlds';
import { audio } from '@/systems/Audio';
import { GuideSystem } from '~fixtures/systems/GuideSystem';
import { gameState } from '~fixtures/systems/GameState';
import { settings } from '@/systems/Settings';
import { input } from '@/systems/InputManager';
import { LevelManager, type SurfaceTextures } from '@/systems/LevelManager';
import { SignalSystem } from '~fixtures/systems/SignalSystem';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import type { LevelDef, RunResult, TilePoint } from '@/types';
import { GameScene as WorldScene } from '@/scenes/GameScene';
interface GameSceneData { levelId?: string }
/** TEST-ONLY lifecycle fixture exercising the production world/controller. Never shipped. */
export class GameScene extends WorldScene {
signals!: SignalSystem;

guide!: GuideSystem;

private tuning?: TuningPanel;

override create(data: GameSceneData): void {
    const levelId = data.levelId ?? gameState.currentLevelId;
    const def = getLevel(levelId);
    if (!def) {
      this.scene.start(SCENES.LEVEL_SELECT);
      return;
    }

    this.resetWorld(def);
    gameState.startLevel(def.id);
    const theme = resolveTheme(def.theme);
    createBackground(this, theme, (def.map[0]?.length ?? 0) * GAME.TILE_SIZE);

    // Before the level builds: relays and bridges register themselves with it.
    this.signals = new SignalSystem(this);
    this.buildWorld();
    this.setupCollisions();
    this.guide = new GuideSystem(this);

    this.startLegacyHud();
    this.bindKeys();
    this.events.once('shutdown', () => {
      this.scene.stop(SCENES.HUD);
      this.signals.destroy();
      this.guide.destroy();
      this.tuning?.destroy();
      this.tuning = undefined;
    });
  }

private startLegacyHud(): void {
    const def = this.levelDef;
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
  }

override update(time: number, delta: number): void {
    const elapsed = this.advanceWorld(time, delta);
    if (this.finished || this.dying || !this.player) return;
    this.lookAhead(delta);
    this.signals.update(elapsed, this.player);
    this.guide.update(this.player);
  }



private setupCollisions(): void {
    this.physics.add.collider(this.player, this.signals.bridgeGroup);

    this.physics.add.collider(this.groups.enemies, this.level.solids);
    this.physics.add.collider(this.groups.enemies, this.level.oneways);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms);
    this.physics.add.collider(this.groups.enemies, this.signals.bridgeGroup);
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

private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;
    gameState.addCoin();
    audio.play('coin');
    this.burst(coin.x, coin.y, 0xffd166, 6);
  }

private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;

    const player = this.player;
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (stomping) {
      enemy.kill();
      audio.play('stomp');
      player.bounce();
      gameState.addScore(enemy.points);
      this.burst(enemy.x, enemy.y, 0x9a6cff, 8);
      this.shake(70, 0.0035);
      return;
    }

    if (!player.hurt(enemy.x, this.time.now)) return;
    audio.play('hurt');
    this.burst(player.x, player.y, 0xff6b6b, 5);
    if (!gameState.loseLife()) this.gameOver();
  }

private handleSpring(spring: Spring): void {
    const player = this.player;
    // Only launch when not already travelling upward: avoids re-triggering.
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    audio.play('spring');
    player.springBounce();
    this.burst(spring.x, spring.y - 8, 0xff8ba5, 6);
  }

private killPlayer(): void {
    if (this.dying || this.finished) return;
    this.dying = true;

    this.guide.onDeath();
    this.player.kill();
    audio.play('death');
    const alive = gameState.loseLife();
    this.shake(140, 0.009);

    this.time.delayedCall(780, () => {
      if (alive) this.scene.restart({ levelId: this.levelDef.id });
      else this.gameOver();
    });
  }

private gameOver(): void {
    if (this.finished) return;
    this.time.delayedCall(120, () => this.finishRun('gameover'));
  }

private completeLevel(): void {
    if (this.finished || this.dying) return;
    this.finished = true;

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
    audio.play('win');
    this.guide.onComplete();
    if (!settings.reducedFx) this.cameras.main.flash(180, 126, 242, 208);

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
    };

    this.scene.stop(SCENES.HUD);
    this.scene.start(SCENES.RESULT, result);
  }

private pauseGame(): void {
    if (this.finished || this.dying) return;
    this.scene.pause();
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelDef.id });
  }

private shake(ms: number, intensity: number): void {
    if (!settings.reducedFx) this.cameras.main.shake(ms, intensity);
  }
protected override onFall(): void { this.killPlayer(); }
}
