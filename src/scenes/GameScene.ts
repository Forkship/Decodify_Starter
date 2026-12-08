import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { audio } from '@/core/audio';
import { createBackground } from '@/core/background';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { createPlayer } from '@/content/player';
import { ABILITIES, type AbilityId } from '@/config/upgrades';
import { AbilityOrb } from '@/entities/AbilityOrb';
import type { Boss } from '@/entities/bosses/Boss';
import type { Checkpoint } from '@/entities/Checkpoint';
import type { Coin } from '@/entities/Coin';
import { Crystal } from '@/entities/Crystal';
import type { Enemy } from '@/entities/Enemy';
import type { FallingRock } from '@/entities/FallingRock';
import { isInteractable, type Interactable } from '@/entities/interactable';
import type { KnightCat } from '@/entities/KnightCat';
import type { Shot } from '@/entities/Shot';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { Npc } from '@/entities/Npc';
import type { Player } from '@/entities/Player';
import type { Spring } from '@/entities/Spring';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState, type EntryMode } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { LevelManager } from '@/systems/LevelManager';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import { rateRun } from '@/utils/rating';
import type { LevelDef, RunResult } from '@/types';

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  platforms: Phaser.Physics.Arcade.Group;
  checkpoints: Phaser.Physics.Arcade.StaticGroup;
  fallers: Phaser.Physics.Arcade.Group;
  switches: Phaser.Physics.Arcade.StaticGroup;
  playerShots: Phaser.Physics.Arcade.Group;
  enemyShots: Phaser.Physics.Arcade.Group;
  bosses: Phaser.Physics.Arcade.Group;
  /** Damage zones: poison pools, spore clouds, erupting roots. */
  zones: Phaser.Physics.Arcade.StaticGroup;
  orbs: Phaser.Physics.Arcade.StaticGroup;
}

interface GameSceneData {
  levelId?: string;
  /** fresh (default): new attempt. restart: R key. respawn: after dying. */
  mode?: EntryMode;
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
  /** Level objects that have an `id` in JSON, so switches can find their targets. */
  named = new Map<string, Phaser.GameObjects.GameObject>();
  /** Things the player can use with E (signposts, merchant). */
  interactables: Interactable[] = [];

  private coreTotal = 0;
  private bossTotal = 0;
  private bossDown = false;
  private prompt?: Phaser.GameObjects.Text;
  private promptTarget: Interactable | null = null;
  private tmpRect = new Phaser.Geom.Rectangle();
  private lockedToastAt = 0;
  private finished = false;
  private dying = false;
  private tuning?: TuningPanel;
  /** Last firm footing: where showcase mode puts you back after a fall. */
  private safe = { x: 0, y: 0 };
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
    this.platformPrev.clear();
    this.interactables = [];
    this.promptTarget = null;
    this.bossDown = false;
    gameState.enterLevel(def.id, data.mode ?? 'fresh');
    this.named.clear();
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
      checkpoints: this.physics.add.staticGroup(),
      fallers: this.physics.add.group({ allowGravity: false }),
      switches: this.physics.add.staticGroup(),
      playerShots: this.physics.add.group({ allowGravity: false }),
      enemyShots: this.physics.add.group({ allowGravity: false }),
      bosses: this.physics.add.group(),
      zones: this.physics.add.staticGroup(),
      orbs: this.physics.add.staticGroup(),
    };

    this.level = new LevelManager(this, def);
    this.level.build();

    const respawn = gameState.checkpoint?.levelId === def.id ? gameState.checkpoint : null;
    const spawn = respawn
      ? { x: respawn.x, y: respawn.y }
      : this.level.tileToWorld(def.playerStart.x, def.playerStart.y);
    this.player = createPlayer(this, spawn.x, spawn.y);
    this.safe = { x: spawn.x, y: spawn.y };

    if (data.mode && data.mode !== 'fresh') this.player.protect(this.time.now, 1500);

    this.setupObjectives(respawn);
    audio.music(def.theme ?? 'meadow');

    this.setupCamera();
    this.setupCollisions();

    // HUD is a parallel scene so it never scrolls or fades with the camera.
    this.scene.launch(SCENES.HUD, { levelId: def.id });
    this.scene.bringToTop(SCENES.HUD);

    bus.emit('level:started', {
      levelId: def.id,
      name: def.name,
      hint: def.hint,
      hp: gameState.hp,
      coins: gameState.coins,
      score: gameState.score,
      crystalTotal: this.countObjects('crystal') + this.coreTotal,
      coreTotal: this.coreTotal,
    });

    this.bindKeys();
    this.prompt = this.add
      .text(0, 0, '', {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#1b1230cc',
        padding: { x: 7, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.effects + 5)
      .setVisible(false);

    this.events.once('shutdown', () => {
      this.scene.stop(SCENES.HUD);
      this.tuning?.destroy();
      this.tuning = undefined;
    });
  }

  override update(time: number, delta: number): void {
    if (!this.level || !this.player) return;

    // Live-tunable gravity.
    this.physics.world.gravity.y = TUNING.gravity;

    if (this.finished || this.dying) return;

    gameState.levelTimeMs += delta;
    this.player.update(time, delta);
    this.carryRiders();
    this.updateInteract();

    const body = this.player.body;
    if (
      body.blocked.down &&
      this.level.isSolidAt(body.left, body.bottom + 4) &&
      this.level.isSolidAt(body.right, body.bottom + 4)
    ) {
      this.safe = { x: this.player.x, y: this.player.y };
    }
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

    this.physics.add.collider(this.groups.enemies, this.level.solids);
    this.physics.add.collider(this.groups.enemies, this.level.oneways);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms);
    this.physics.add.collider(this.groups.enemies, this.groups.enemies);

    this.physics.add.overlap(this.player, this.groups.coins, (_p, object) => {
      this.handleCoin(object as Coin);
    });

    this.physics.add.overlap(this.player, this.groups.enemies, (_p, object) => {
      this.handleEnemy(object as Enemy);
    });

    this.physics.add.overlap(this.player, this.groups.hazards, (_p, spike) => {
      this.handleSpike((spike as Phaser.GameObjects.Image).x);
    });

    this.physics.add.overlap(this.player, this.groups.springs, (_p, object) => {
      this.handleSpring(object as Spring);
    });

    this.physics.add.overlap(this.player, this.groups.checkpoints, (_p, object) => {
      this.handleCheckpoint(object as Checkpoint);
    });

    for (const ground of [this.level.solids, this.level.oneways, this.groups.platforms]) {
      this.physics.add.collider(this.groups.fallers, ground, (rock) => {
        (rock as FallingRock).land();
      });
    }
    this.physics.add.overlap(this.player, this.groups.fallers, (_p, object) => {
      this.handleRock(object as FallingRock);
    });

    this.physics.add.overlap(this.player, this.groups.npcs, (_p, object) => {
      (object as Npc).talk(this.time.now);
    });

    // --- combat ---------------------------------------------------------
    this.physics.add.collider(this.groups.bosses, this.level.solids);
    this.physics.add.overlap(this.player, this.groups.bosses, (_p, object) => {
      const boss = object as Boss;
      if (boss.defeated || !boss.awake) return;
      this.holdBack(boss.body);
      this.hurtPlayer(boss.x, boss.contactDamage, true);
    });
    this.physics.add.overlap(this.player, this.groups.enemyShots, (_p, object) => {
      this.handleEnemyShot(object as Shot);
    });
    this.physics.add.overlap(this.groups.enemyShots, this.level.solids, (shot) => {
      this.landShot(shot as Shot);
    });
    this.physics.add.overlap(this.groups.playerShots, this.level.solids, (shot) => {
      (shot as Shot).pop(true);
    });
    this.physics.add.overlap(this.groups.playerShots, this.groups.enemies, (shot, enemy) => {
      const s = shot as Shot;
      if (!s.active || !(enemy as Enemy).alive) return;
      (enemy as Enemy).takeHit(s.damage, s.x - Math.sign(s.body.velocity.x) * 20, 200);
      s.pop(true);
    });
    this.physics.add.overlap(this.groups.playerShots, this.groups.bosses, (shot, boss) => {
      const s = shot as Shot;
      if (!s.active) return;
      (boss as Boss).takeHit(s.damage, s.x);
      s.pop(true);
    });
    this.physics.add.overlap(this.player, this.groups.zones, (_p, zone) => {
      const obj = zone as Phaser.GameObjects.GameObject;
      const damage = Number(obj.getData('damage') ?? 1);
      // Only a wide boss swing can be blocked; roots, poison and clouds come from below.
      this.hurtPlayer((zone as unknown as { x: number }).x, damage, obj.getData('kind') === 'sweep');
    });
    this.physics.add.overlap(this.player, this.groups.orbs, (_p, orb) => {
      const o = orb as AbilityOrb;
      if (o.collect()) this.unlockAbility(o.ability, o.x, o.y);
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
      if (this.finished || this.dying) return;
      this.scene.restart({ levelId: this.levelDef.id, mode: 'restart' });
    });
    let lastToggle = -1;
    this.input.keyboard?.on('keydown-G', (event: KeyboardEvent) => {
      // Phaser can replay a keydown when several key events share one frame.
      if (event.repeat || event.timeStamp === lastToggle) return;
      lastToggle = event.timeStamp;
      gameState.showcase = !gameState.showcase;
      if (gameState.showcase) gameState.levelShowcase = true;
      bus.emit('toast', { text: gameState.showcase ? 'Showcase mode ON: you cannot die.' : 'Showcase mode OFF.' });
    });
    this.input.keyboard?.on('keydown-BACKTICK', () => {
      if (!this.tuning) this.tuning = new TuningPanel(this);
      this.tuning.toggle();
    });
  }

  /* ------------------------------------------------------- interaction */

  private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;
    const spawnId = coin.getData('spawnId') as string | undefined;

    if (coin instanceof Crystal) {
      const before = gameState.souls;
      gameState.addCrystal(spawnId, coin.core);
      audio.play('crystal');
      this.burst(coin.x, coin.y, coin.core ? 0xffd166 : 0x5be7ff, coin.core ? 18 : 10);
      this.floatText(coin.x, coin.y - 18, `+${gameState.souls - before} souls`, '#9fe8ff');
      if (coin.core) this.afterCoreCollected();
      return;
    }

    gameState.addCoin(spawnId);
    audio.play('coin');
    this.burst(coin.x, coin.y, 0xffd166, 6);
  }

  /** Touching a shrine wakes it: heal, save the Souls, set the respawn point. */
  private handleCheckpoint(flag: Checkpoint): void {
    if (flag.lit) return;
    for (const other of this.groups.checkpoints.getChildren()) (other as Checkpoint).dim();
    flag.light();
    gameState.heal(gameState.maxHp);
    gameState.setCheckpoint(this.levelDef.id, flag.x, flag.y - 18);
    gameState.persistSouls();
    audio.play('checkpoint');
    this.burst(flag.x, flag.y - 40, 0xff9ccb, 16);
    const ring = this.add.circle(flag.x, flag.y - 30, 10, 0xffffff, 0).setDepth(DEPTH.effects);
    ring.setStrokeStyle(3, 0xffb3dc, 0.9);
    this.tweens.add({ targets: ring, scale: 6, alpha: 0, duration: 650, onComplete: () => ring.destroy() });
    bus.emit('toast', { text: 'Shrine awakened. Health restored, Souls saved.' });
  }

  private handleRock(rock: FallingRock): void {
    if (rock.phase !== 'falling') return;
    this.hurtPlayer(rock.x, 1, false);
  }

  /** Spikes hurt (1 heart) and fling you up; Unstoppable Form walks right over them. */
  private handleSpike(x: number): void {
    const knight = this.player as KnightCat;
    if (knight.isUnstoppable?.(this.time.now)) return;
    if (this.hurtPlayer(x, 1, false) === 'hit') this.player.body.setVelocityY(-420);
  }

  /**
   * Damage the player. 'hit' = it landed, 'blocked' = the shield took it
   * (a perfect parry also staggers `source`), 'none' = invulnerable or over.
   */
  private hurtPlayer(fromX: number, damage = 1, blockable = true, source?: Enemy): 'hit' | 'blocked' | 'none' {
    if (this.dying || this.finished || gameState.showcase) return 'none';
    const knight = this.player as KnightCat;
    if (blockable && !this.player.isInvulnerable(this.time.now)) {
      const result = knight.tryBlock?.(fromX, this.time.now, damage);
      if (result) {
        if (result === 'parry' && source?.alive) source.takeHit(2, this.player.x, 300);
        return 'blocked';
      }
    }
    if (!this.player.hurt(fromX, this.time.now)) return 'none';
    this.burst(this.player.x, this.player.y, 0xff6b6b, 6);
    this.cameras.main.shake(120, 0.007);
    if (!gameState.damage(damage)) this.killPlayer(false);
    return 'hit';
  }

  private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;

    const player = this.player;
    const knight = player as KnightCat;
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (stomping) {
      audio.play('stomp');
      enemy.takeHit(1, player.x, 90);
      player.bounce();
      this.burst(enemy.x, enemy.y, 0x9a6cff, 6);
      this.cameras.main.shake(70, 0.0035);
      return;
    }

    // The dash passes through; the hit is resolved by the dash hitbox.
    if (knight.isDashing?.()) return;
    if (knight.isBlocking?.()) {
      this.holdBack(enemy.body);
      enemy.repel(enemy.x < player.x ? -1 : 1);
    }
    this.hurtPlayer(enemy.x, enemy.contactDamage, true, enemy);
  }

  /** A raised shield is a wall: shove whatever touches it back to its own side. */
  private holdBack(body: Phaser.Physics.Arcade.Body): void {
    if (!(this.player as KnightCat).isBlocking?.() || body.immovable) return;
    const me = this.player.body;
    const side = body.center.x < me.center.x ? -1 : 1;
    const x = side < 0 ? me.left - body.width : me.right;
    // Never shove anything into a wall.
    if (this.level.isSolidAt(side < 0 ? x : x + body.width, body.center.y)) return;
    body.position.x = x;
    body.updateCenter();
    if (body.velocity.x * side < 0) body.setVelocityX(0);
  }

  private handleEnemyShot(shot: Shot): void {
    if (!shot.active) return;
    const knight = this.player as KnightCat;
    const result = this.hurtPlayer(shot.x, shot.damage);
    if (!shot.piercing) {
      if (result !== 'none' || gameState.showcase || knight.isUnstoppable?.(this.time.now)) shot.pop(true);
    }
  }

  /** An enemy projectile hit the ground. Poison leaves a lingering cloud. */
  private landShot(shot: Shot): void {
    if (!shot.active) return;
    if (shot.kind === 'poison') this.spawnZone(shot.x, shot.y + 6, 54, 34, 2800, 1, 0x8bd450, 'cloud');
    shot.pop(true);
  }

  private handleSpring(spring: Spring): void {
    const player = this.player;
    // Only launch when not already travelling upward: avoids re-triggering.
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    player.springBounce();
    this.burst(spring.x, spring.y - 8, 0xff8ba5, 6);
  }

  /* -------------------------------------------------------------- combat */

  /**
   * Resolve one sword swing: damage everything overlapping `rect` that is not
   * already in `hits`. Returns how many targets were hit. Enemy projectiles in
   * the box are batted away.
   */
  meleeHit(rect: Phaser.Geom.Rectangle, damage: number, hits: Set<object>, knockback: number, fromX: number): number {
    let count = 0;
    const box = this.tmpRect;

    for (const child of this.groups.enemies.getChildren()) {
      const enemy = child as Enemy;
      if (!enemy.alive || hits.has(enemy)) continue;
      box.setTo(enemy.body.x, enemy.body.y, enemy.body.width, enemy.body.height);
      if (!Phaser.Geom.Intersects.RectangleToRectangle(rect, box)) continue;
      hits.add(enemy);
      enemy.takeHit(damage, fromX, knockback);
      count += 1;
    }

    for (const child of this.groups.bosses.getChildren()) {
      const boss = child as Boss;
      if (boss.defeated || hits.has(boss)) continue;
      box.setTo(boss.body.x, boss.body.y, boss.body.width, boss.body.height);
      if (!Phaser.Geom.Intersects.RectangleToRectangle(rect, box)) continue;
      hits.add(boss);
      if (boss.takeHit(damage, fromX, knockback)) count += 1;
    }

    for (const child of this.groups.enemyShots.getChildren()) {
      const shot = child as Shot;
      if (!shot.active || shot.piercing) continue;
      box.setTo(shot.body.x, shot.body.y, shot.body.width, shot.body.height);
      if (Phaser.Geom.Intersects.RectangleToRectangle(rect, box)) shot.pop(true);
    }

    if (count > 0) this.cameras.main.shake(60, 0.003);
    return count;
  }

  /** An enemy fell: pay out Souls and score, and remember it so it stays dead after a respawn. */
  enemyDefeated(enemy: Enemy): void {
    const spawnId = enemy.getData('spawnId') as string | undefined;
    if (spawnId) gameState.collected.add(spawnId);
    const souls = gameState.addSouls(enemy.souls);
    gameState.addScore(enemy.points);
    audio.play('stomp');
    this.burst(enemy.x, enemy.y, 0x9fe8ff, 10);
    if (souls > 0) this.floatText(enemy.x, enemy.y - 24, `+${souls}`, '#9fe8ff');
  }

  /** A damage zone that lives for `ms` (roots, sweeps, poison clouds). */
  spawnZone(x: number, y: number, w: number, h: number, ms: number, damage: number, tint: number, kind: string): void {
    const zone = this.add.rectangle(x, y, w, h, tint, kind === 'sweep' ? 0.45 : 0.35).setDepth(DEPTH.effects - 3);
    this.physics.add.existing(zone, true);
    zone.setData('damage', damage);
    zone.setData('kind', kind);
    this.groups.zones.add(zone);
    this.tweens.add({ targets: zone, alpha: { from: zone.alpha, to: zone.alpha * 0.5 }, duration: 160, yoyo: true, repeat: -1 });
    this.time.delayedCall(ms, () => {
      if (!zone.active) return;
      this.tweens.add({
        targets: zone,
        alpha: 0,
        duration: 120,
        onComplete: () => zone.destroy(),
      });
      // Stop hurting immediately; the fade is only cosmetic.
      (zone.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    });
  }

  floatText(x: number, y: number, text: string, color = '#ffffff'): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: GAME.FONT,
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#1b1230',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.effects + 3);
    this.tweens.add({ targets: t, y: y - 30, alpha: 0, duration: 800, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  }

  /* --------------------------------------------------------- abilities etc */

  unlockAbility(id: AbilityId, x: number, y: number): void {
    const def = ABILITIES.find((a) => a.id === id);
    save.unlockAbility(id);
    bus.emit('abilities:changed', {});
    audio.play('power');
    this.burst(x, y, def?.color ?? 0xffffff, 24);
    this.cameras.main.flash(260, 255, 255, 255);
    bus.emit('toast', { text: `${def?.name ?? id} unlocked!  ${def?.hint ?? ''}` });
  }

  /** The reward for defeating a boss: souls, an ability orb, an open exit. */
  onBossDefeated(boss: Boss): void {
    save.markBossDefeated(boss.bossId);
    const souls = gameState.addSouls(boss.soulReward);
    gameState.persistSouls();
    this.bossDown = true;
    this.level.goal?.setLocked(false);
    audio.music(this.levelDef.theme ?? 'meadow');
    audio.play('complete');
    this.floatText(boss.x, boss.y - 100, `+${souls} souls`, '#9fe8ff');
    bus.emit('toast', { text: `${boss.bossName} is defeated! The exit is open.` });
    if (boss.reward) new AbilityOrb(this, boss.x, boss.floorLevel - 26, boss.reward);
  }

  openShop(greeting: string): void {
    if (this.finished || this.dying) return;
    input.clearTransient();
    this.scene.pause();
    this.scene.launch(SCENES.SHOP, { greeting });
  }

  /** Show the "E" prompt over the nearest usable thing, and use it on E. */
  private updateInteract(): void {
    let best: Interactable | null = null;
    let bestDist = 9999;
    for (const obj of this.interactables) {
      if (!obj.active || !isInteractable(obj)) continue;
      const dx = Math.abs(obj.x - this.player.x);
      const dy = Math.abs(obj.y - 16 - this.player.y);
      if (dx > 46 || dy > 60) continue;
      if (dx < bestDist) {
        best = obj;
        bestDist = dx;
      }
    }
    this.promptTarget = best;
    if (this.prompt) {
      if (best) {
        this.prompt.setText(`E  ${best.interactLabel}`).setPosition(best.x, best.y - 52).setVisible(true);
      } else {
        this.prompt.setVisible(false);
      }
    }
    if (input.consumeAction('interact') && best) best.interact(this);
  }

  /* ------------------------------------------------------------- state */

  private killPlayer(instant = true): void {
    if (this.dying || this.finished) return;
    if (gameState.showcase) {
      this.player.body.reset(this.safe.x, this.safe.y);
      return;
    }
    this.dying = true;
    this.prompt?.setVisible(false);

    if (instant) gameState.damage(gameState.hp);
    gameState.recordDeath();
    this.player.kill();
    audio.play('gameover');
    this.cameras.main.shake(160, 0.01);

    const banner = this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT / 2 - 30, 'DEFEATED', {
        fontFamily: GAME.FONT,
        fontSize: '54px',
        fontStyle: 'bold',
        color: '#ffd9ec',
        stroke: '#3a1048',
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay)
      .setAlpha(0);
    const sub = this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT / 2 + 24, 'Souls gathered since your last shrine are lost.', {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        color: '#ffffff',
        stroke: '#3a1048',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay)
      .setAlpha(0);
    this.tweens.add({ targets: [banner, sub], alpha: 1, duration: 420 });

    this.time.delayedCall(1500, () => {
      this.scene.restart({ levelId: this.levelDef.id, mode: 'respawn' });
    });
  }

  private completeLevel(): void {
    if (this.finished || this.dying) return;

    if (this.bossTotal > 0 && !this.bossDown) {
      if (this.time.now > this.lockedToastAt) {
        this.lockedToastAt = this.time.now + 2500;
        bus.emit('toast', { text: 'The exit is sealed. Defeat the guardian first.' });
      }
      return;
    }

    if (this.coreTotal > 0 && gameState.levelCores < this.coreTotal) {
      if (this.time.now > this.lockedToastAt) {
        this.lockedToastAt = this.time.now + 2500;
        const left = this.coreTotal - gameState.levelCores;
        bus.emit('toast', {
          text: `The exit is sealed. ${left} core crystal${left > 1 ? 's' : ''} left.`,
        });
      }
      return;
    }

    this.finished = true;
    audio.play('complete');

    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;
    (this.player as KnightCat).celebrate?.();
    gameState.persistSouls();

    save.recordBest(this.levelDef.id, {
      coins: gameState.levelCoins,
      score: gameState.score,
      timeMs: gameState.levelShowcase ? undefined : Math.round(gameState.levelTimeMs),
    });

    const next = nextLevel(this.levelDef.id);
    if (next) save.unlock(next.id);

    bus.emit('level:complete', {
      levelId: this.levelDef.id,
      coins: gameState.levelCoins,
      score: gameState.score,
      hp: gameState.hp,
    });

    this.burst(this.player.x, this.player.y - 24, 0xb46eff, 18);
    // Swallowed by the portal.
    const goal = this.level.goal;
    if (goal) {
      this.tweens.add({
        targets: this.player,
        x: goal.x,
        y: goal.y - 48,
        scale: 0,
        angle: 360,
        duration: 750,
        ease: 'Cubic.easeIn',
      });
    }

    this.time.delayedCall(900, () => this.finishRun('complete'));
  }

  private finishRun(outcome: RunResult['outcome']): void {
    if (this.finished && outcome === 'gameover') return;
    this.finished = true;

    const result: RunResult = {
      outcome,
      levelId: this.levelDef.id,
      coins: gameState.levelCoins,
      score: gameState.score,
      hp: gameState.hp,
      deaths: gameState.levelDeaths,
      timeMs: gameState.levelTimeMs,
      showcase: gameState.levelShowcase,
      rank: rateRun({
        levelId: this.levelDef.id,
        timeMs: gameState.levelTimeMs,
        deaths: gameState.levelDeaths,
        coins: gameState.levelCoins,
        coinTotal: this.countObjects('coin'),
      }),
      crystals: gameState.levelCrystals,
      crystalTotal: this.countObjects('crystal') + this.coreTotal,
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

  /* ---------------------------------------------------------- objectives */

  private countObjects(type: string): number {
    return (this.levelDef.objects ?? []).filter((o) => o.type === type).length;
  }

  /** Lock the exit while core crystals remain; relight the saved checkpoint. */
  private setupObjectives(respawn: { x: number } | null): void {
    this.coreTotal = this.countObjects('crystal.core');
    this.bossTotal = (this.levelDef.objects ?? []).filter((o) => o.type.startsWith('boss.')).length;
    if (this.coreTotal > 0 && gameState.levelCores < this.coreTotal)
      this.level.goal?.setLocked(true);
    if (this.bossTotal > 0) this.level.goal?.setLocked(true);

    if (respawn) {
      for (const child of this.groups.checkpoints.getChildren()) {
        const flag = child as Checkpoint;
        if (Math.abs(flag.x - respawn.x) < 2) flag.light();
      }
    }
  }

  private afterCoreCollected(): void {
    const left = this.coreTotal - gameState.levelCores;
    if (left > 0) {
      bus.emit('toast', { text: `Core crystal found. ${left} to go.` });
      return;
    }
    this.level.goal?.setLocked(false);
    this.cameras.main.flash(260, 255, 240, 180);
    audio.play('gate');
    bus.emit('toast', { text: 'All core crystals restored. The exit is open!' });
  }

  /* ------------------------------------------------------------ effects */

  burst(x: number, y: number, tint: number, quantity: number): void {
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
