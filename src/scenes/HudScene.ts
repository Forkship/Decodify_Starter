import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { ABILITIES } from '@/config/upgrades';
import { bus } from '@/core/EventBus';
import { KTEX } from '@/core/kingdomTextures';
import { NTEX } from '@/core/knightTextures';
import { TEX } from '@/core/textures';
import { getLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { save } from '@/systems/SaveManager';
import { TouchControls } from '@/ui/TouchControls';

/** Dash bar colours: bright green when ready, hot magenta while recharging. */
const DASH_READY = 0x39ff88;
const DASH_CHARGING = 0xff2fa8;

/** Whether the on-screen controls card is shown. Module-level so it survives respawns. */
let controlsVisible = true;

/** The card only appears after standing still this long, ms. */
const IDLE_MS = 1800;

/** Key, label pairs for the controls card (two per line). */
const CONTROLS: Array<[string, string]> = [
  ['A D', 'move'],
  ['SPACE', 'jump ×2'],
  ['J', 'attack'],
  ['K', 'heavy'],
  ['L', 'block'],
  ['SHIFT', 'dash'],
  ['F Q X', 'skills'],
  ['E', 'talk / shop'],
  ['ESC', 'pause'],
  ['R', 'restart'],
  ['WASD+Q', 'aim fire'],
  ['G', "can't die"],
];

interface Slot {
  box: Phaser.GameObjects.Rectangle;
  icon: Phaser.GameObjects.Arc;
  mask: Phaser.GameObjects.Rectangle;
  label: Phaser.GameObjects.Text;
  time: Phaser.GameObjects.Text;
  active: Phaser.GameObjects.Rectangle;
  readyAt: number;
  activeUntil: number;
  activeMs: number;
  cooldownMs: number;
}

/**
 * Heads-up display, running as a parallel scene above the game.
 *
 * It listens to the event bus rather than reaching into GameScene. That keeps
 * the HUD replaceable: delete this file and the game still runs.
 *
 * Top-left: hearts, Souls, coins. Bottom-left: the three ability slots with
 * cooldown / duration. Bottom-centre: the boss bar while a boss is awake.
 */
export class HudScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Image[] = [];
  private soulsText!: Phaser.GameObjects.Text;
  private coinsText!: Phaser.GameObjects.Text;
  private toast!: Phaser.GameObjects.Text;
  private crystalText!: Phaser.GameObjects.Text;
  private dashFill!: Phaser.GameObjects.Rectangle;
  private guardFill!: Phaser.GameObjects.Rectangle;
  private slots: Slot[] = [];
  private bossName!: Phaser.GameObjects.Text;
  private bossBack!: Phaser.GameObjects.Rectangle;
  private bossFill!: Phaser.GameObjects.Rectangle;
  private bossFrame!: Phaser.GameObjects.Rectangle;
  private bossMax = 1;
  private crystalTotal = 0;
  private coreTotal = 0;
  private shownSouls = 0;
  private touch?: TouchControls;
  private unsubscribers: Array<() => void> = [];
  private levelId = '';
  private controlsCard?: Phaser.GameObjects.Container;
  private lastActiveAt = 0;
  private showcaseTag!: Phaser.GameObjects.Text;
  private controlsTab?: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.HUD);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? gameState.currentLevelId;
    const level = getLevel(this.levelId);
    this.hearts = [];
    this.slots = [];
    this.shownSouls = gameState.souls;
    this.lastActiveAt = this.time.now;

    this.add
      .rectangle(0, 0, GAME.WIDTH, 60, 0x0d0818, 0.78)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud - 1);

    // Souls and coins.
    this.add.image(26, 44, NTEX.soul).setDepth(DEPTH.hud);
    this.soulsText = this.add
      .text(42, 44, '', { fontFamily: GAME.FONT, fontSize: '16px', fontStyle: 'bold', color: '#9fe8ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);
    this.add.image(122, 44, TEX.coin).setScale(0.7).setDepth(DEPTH.hud);
    this.coinsText = this.add
      .text(136, 44, '', { fontFamily: GAME.FONT, fontSize: '15px', color: '#ffe9a8' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.add
      .text(GAME.WIDTH / 2, 12, level?.name ?? '', {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setShadow(0, 2, '#00000088', 3);

    const objects = level?.objects ?? [];
    this.coreTotal = objects.filter((o) => o.type === 'crystal.core').length;
    this.crystalTotal = objects.filter((o) => o.type === 'crystal').length + this.coreTotal;

    // Soul-gem counter (hidden on levels with none).
    const showCrystals = this.crystalTotal > 0;
    this.add
      .image(GAME.WIDTH / 2 + 150, 44, this.coreTotal > 0 ? KTEX.core : KTEX.crystal)
      .setScale(0.7)
      .setDepth(DEPTH.hud)
      .setVisible(showCrystals);
    this.crystalText = this.add
      .text(GAME.WIDTH / 2 + 166, 44, '', { fontFamily: GAME.FONT, fontSize: '15px', color: '#9ff3ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud)
      .setVisible(showCrystals);

    // Dash recharge, tucked under the bar.
    this.add
      .text(14, 74, 'DASH', { fontFamily: GAME.MONO, fontSize: '11px', fontStyle: 'bold', color: '#ffffff' })
      .setStroke('#000000', 3)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);
    this.add
      .rectangle(58, 74, 72, 9, 0x05030a, 0.95)
      .setOrigin(0, 0.5)
      .setStrokeStyle(2, 0xffffff, 0.95)
      .setDepth(DEPTH.hud);
    this.dashFill = this.add
      .rectangle(58, 74, 72, 9, DASH_READY, 1)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud + 1);

    this.add
      .text(14, 90, 'GUARD', { fontFamily: GAME.MONO, fontSize: '11px', fontStyle: 'bold', color: '#ffffff' })
      .setStroke('#000000', 3)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);
    this.add
      .rectangle(58, 90, 72, 9, 0x05030a, 0.95)
      .setOrigin(0, 0.5)
      .setStrokeStyle(2, 0xffffff, 0.95)
      .setDepth(DEPTH.hud);
    this.guardFill = this.add
      .rectangle(58, 90, 72, 9, 0x22d3ff, 1)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud + 1);

    this.add
      .text(GAME.WIDTH - 24, 27, '❚❚', { fontFamily: GAME.MONO, fontSize: '16px', color: '#ffffff' })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.pauseGame());

    this.toast = this.add
      .text(GAME.WIDTH / 2, 100, '', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: '#ffffff',
        backgroundColor: '#1b1230cc',
        padding: { x: 14, y: 8 },
        align: 'center',
        wordWrap: { width: 620 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setAlpha(0);

    this.showcaseTag = this.add
      .text(GAME.WIDTH - 10, 70, 'SHOWCASE MODE  (G)', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#1b1230',
        backgroundColor: '#ffd166',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(1, 0)
      .setDepth(DEPTH.hud)
      .setVisible(gameState.showcase);

    this.createSlots();
    this.createBossBar();
    this.buildHearts();
    this.refreshStats();
    this.refreshSlots();

    this.unsubscribers.push(
      bus.on('coins:changed', () => this.refreshStats()),
      bus.on('score:changed', () => this.refreshStats()),
      bus.on('crystals:changed', () => this.refreshStats()),
      bus.on('hp:changed', () => this.buildHearts()),
      bus.on('souls:changed', () => this.refreshStats()),
      bus.on('abilities:changed', () => this.refreshSlots()),
      bus.on('ability:used', (e) => this.useSlot(e.slot, e.cooldownMs, e.durationMs)),
      bus.on('dash:used', ({ cooldownMs }) => this.runDashBar(cooldownMs)),
      bus.on('boss:started', ({ name, max }) => this.showBoss(name, max)),
      bus.on('boss:hp', ({ hp, max }) => this.setBossHp(hp, max)),
      bus.on('boss:ended', () => this.hideBoss()),
      bus.on('toast', ({ text }) => this.showToast(text)),
    );

    if (level?.hint) {
      this.time.delayedCall(400, () => this.showToast(level.hint ?? ''));
    }

    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      this.touch = new TouchControls(this);
    } else {
      // Touch screens have labelled buttons; keyboard players get a key card.
      this.createControlsCard();
      this.input.keyboard?.on('keydown-H', () => this.setControlsVisible(!controlsVisible));
    }

    this.events.once('shutdown', () => {
      this.unsubscribers.forEach((off) => off());
      this.unsubscribers = [];
      this.touch?.destroy();
      this.touch = undefined;
    });
  }

  override update(time: number): void {
    const game = this.scene.get(SCENES.GAME) as unknown as {
      player?: { guard?: number; body?: { velocity: { x: number; y: number } } };
    };
    const v = game.player?.body?.velocity;
    if (input.anyHeld || (v && Math.abs(v.x) > 18)) this.lastActiveAt = time;
    this.refreshControls(time);
    this.showcaseTag.setVisible(gameState.showcase);

    const guard = game.player?.guard;
    if (typeof guard === 'number') {
      const g = Math.max(0, guard / 100);
      // Cyan when healthy, amber when low, red when nearly broken.
      this.guardFill.setScale(g, 1).setFillStyle(g > 0.5 ? 0x22d3ff : g > 0.25 ? 0xffb020 : 0xff2e4d);
    }

    // Ease the Souls counter toward the real value.
    if (this.shownSouls !== gameState.souls) {
      const diff = gameState.souls - this.shownSouls;
      this.shownSouls += Math.abs(diff) < 3 ? diff : Math.sign(diff) * Math.max(1, Math.floor(Math.abs(diff) * 0.2));
      this.soulsText.setText(`${this.shownSouls}`);
    }

    for (const slot of this.slots) {
      const active = time < slot.activeUntil;
      const cooling = time < slot.readyAt;
      slot.active.setVisible(active);
      if (active) {
        slot.active.setScale(Math.max(0, (slot.activeUntil - time) / slot.activeMs), 1);
      }
      const total = Math.max(1, slot.cooldownMs);
      slot.mask.setVisible(cooling).setSize(44, 44 * Math.min(1, (slot.readyAt - time) / total));
      slot.time.setText(cooling ? `${Math.ceil((slot.readyAt - time) / 1000)}` : '');
    }
  }

  /* ------------------------------------------------------------- hearts */

  private buildHearts(): void {
    const max = gameState.maxHp;
    while (this.hearts.length < max) {
      const i = this.hearts.length;
      const heart = this.add.image(26 + i * 24, 18, NTEX.heart).setDepth(DEPTH.hud);
      this.hearts.push(heart);
    }
    this.hearts.forEach((heart, i) => {
      heart.setVisible(i < max);
      const full = i < gameState.hp;
      heart.setAlpha(full ? 1 : 0.28).setTint(full ? 0xffffff : 0x555566);
    });
  }

  private refreshStats(): void {
    this.coinsText.setText(`${gameState.coins}`);
    this.crystalText.setText(
      `${gameState.levelCrystals}/${this.crystalTotal}${
        this.coreTotal > 0 ? `   cores ${gameState.levelCores}/${this.coreTotal}` : ''
      }`,
    );
    if (this.shownSouls === 0 && gameState.souls > 0 && this.soulsText.text === '') {
      this.shownSouls = gameState.souls;
    }
    this.soulsText.setText(`${this.shownSouls}`);
  }

  /* ----------------------------------------------------- ability slots */

  private createSlots(): void {
    const y = GAME.HEIGHT - 40;
    ABILITIES.forEach((def, i) => {
      const x = 40 + i * 56;
      const box = this.add
        .rectangle(x, y, 46, 46, 0x1b1230, 0.78)
        .setStrokeStyle(2, def.color, 0.9)
        .setDepth(DEPTH.hud);
      const icon = this.add.circle(x, y - 2, 11, def.color, 1).setDepth(DEPTH.hud + 1);
      const mask = this.add
        .rectangle(x, y + 22, 44, 44, 0x000000, 0.62)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH.hud + 2)
        .setVisible(false);
      const time = this.add
        .text(x, y, '', { fontFamily: GAME.MONO, fontSize: '16px', fontStyle: 'bold', color: '#ffffff' })
        .setOrigin(0.5)
        .setDepth(DEPTH.hud + 3);
      const label = this.add
        .text(x, y + 29, def.key, { fontFamily: GAME.MONO, fontSize: '12px', fontStyle: 'bold', color: '#ffe9a8' })
        .setOrigin(0.5)
        .setDepth(DEPTH.hud + 3);
      const active = this.add
        .rectangle(x - 22, y - 28, 44, 5, 0x39ff88, 1)
        .setOrigin(0, 0.5)
        .setDepth(DEPTH.hud + 3)
        .setVisible(false);
      this.slots.push({
        box,
        icon,
        mask,
        label,
        time,
        active,
        readyAt: 0,
        activeUntil: 0,
        activeMs: Math.max(1, def.durationMs),
        cooldownMs: def.cooldownMs,
      });
    });
  }

  private refreshSlots(): void {
    ABILITIES.forEach((def, i) => {
      const slot = this.slots[i];
      if (!slot) return;
      const unlocked = save.hasAbility(def.id);
      // No placeholders: a slot appears when its ability is learned.
      [slot.box, slot.icon, slot.label].forEach((o) => o.setVisible(unlocked));
    });
  }

  private useSlot(index: number, cooldownMs: number, durationMs: number): void {
    const slot = this.slots[index - 1];
    if (!slot) return;
    const now = this.time.now;
    slot.readyAt = now + cooldownMs;
    slot.cooldownMs = cooldownMs;
    slot.activeMs = Math.max(1, durationMs);
    slot.activeUntil = durationMs > 0 ? now + durationMs : 0;
    this.tweens.add({ targets: slot.box, scale: { from: 1.18, to: 1 }, duration: 200 });
  }

  /* ----------------------------------------------------------- boss bar */

  private createBossBar(): void {
    const cx = GAME.WIDTH / 2;
    const y = GAME.HEIGHT - 30;
    this.bossName = this.add
      .text(cx, y - 18, '', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud + 1);
    this.bossBack = this.add.rectangle(cx, y, 440, 16, 0x05030a, 0.95).setDepth(DEPTH.hud);
    this.bossFill = this.add
      .rectangle(cx - 218, y, 436, 12, 0xff1f3d, 1)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud + 1);
    this.bossFrame = this.add
      .rectangle(cx, y, 444, 20, 0x000000, 0)
      .setStrokeStyle(3, 0xffd34d, 1)
      .setDepth(DEPTH.hud + 2);
    this.hideBoss();
  }

  private showBoss(name: string, max: number): void {
    this.bossMax = max;
    this.bossName.setText(name).setVisible(true);
    this.bossBack.setVisible(true);
    this.bossFill.setVisible(true).setScale(1, 1);
    this.bossFrame.setVisible(true);
  }

  private setBossHp(hp: number, max: number): void {
    this.bossMax = max;
    this.tweens.add({ targets: this.bossFill, scaleX: Math.max(0, hp / this.bossMax), duration: 160 });
  }

  private hideBoss(): void {
    this.bossName?.setVisible(false);
    this.bossBack?.setVisible(false);
    this.bossFill?.setVisible(false);
    this.bossFrame?.setVisible(false);
  }

  /* ---------------------------------------------------- controls card */

  private createControlsCard(): void {
    const colW = 104;
    const lineH = 17;
    const rows = Math.ceil(CONTROLS.length / 2);
    const w = colW * 2 + 16;
    const h = rows * lineH + 30;
    const x = GAME.WIDTH - w - 10;
    const y = GAME.HEIGHT - h - 10;

    const card = this.add.container(x, y).setDepth(DEPTH.hud);
    card.add(this.add.rectangle(0, 0, w, h, 0x1b1230, 0.62).setOrigin(0).setStrokeStyle(1, 0xffb3dc, 0.6));
    card.add(
      this.add.text(8, 5, 'CONTROLS', { fontFamily: GAME.MONO, fontSize: '10px', fontStyle: 'bold', color: '#ffb3dc' }),
    );
    card.add(
      this.add
        .text(w - 8, 5, 'H hide', { fontFamily: GAME.MONO, fontSize: '10px', color: '#b8a8d8' })
        .setOrigin(1, 0),
    );
    CONTROLS.forEach(([key, label], i) => {
      const cx = 8 + (i % 2) * colW;
      const cy = 22 + Math.floor(i / 2) * lineH;
      card.add(
        this.add.text(cx, cy, key, { fontFamily: GAME.MONO, fontSize: '11px', fontStyle: 'bold', color: '#ffe9a8' }),
      );
      card.add(
        this.add.text(cx + 46, cy, label, { fontFamily: GAME.FONT, fontSize: '11px', color: '#f3eaff' }),
      );
    });
    this.controlsCard = card;

    this.controlsTab = this.add
      .text(GAME.WIDTH - 10, GAME.HEIGHT - 10, 'H  controls', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#ffe9a8',
        backgroundColor: '#1b1230aa',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(1, 1)
      .setDepth(DEPTH.hud);
    this.setControlsVisible(controlsVisible);
  }

  private setControlsVisible(show: boolean): void {
    controlsVisible = show;
    this.refreshControls(this.time.now);
  }

  /** Controls are only on screen while the player is idle. */
  private refreshControls(time: number): void {
    const idle = time - this.lastActiveAt >= IDLE_MS;
    this.controlsCard?.setVisible(idle && controlsVisible);
    this.controlsTab?.setVisible(idle && !controlsVisible);
  }

  /* -------------------------------------------------------------- misc */

  private runDashBar(cooldownMs: number): void {
    this.tweens.killTweensOf(this.dashFill);
    this.dashFill.setScale(0, 1).setFillStyle(DASH_CHARGING);
    this.tweens.add({
      targets: this.dashFill,
      scaleX: 1,
      duration: cooldownMs,
      onComplete: () => this.dashFill.setFillStyle(DASH_READY),
    });
  }

  private showToast(text: string): void {
    this.tweens.killTweensOf(this.toast);
    this.toast.setText(text).setAlpha(0);

    this.tweens.add({
      targets: this.toast,
      alpha: 1,
      duration: 180,
      onComplete: () => {
        this.time.delayedCall(4200, () => {
          this.tweens.add({ targets: this.toast, alpha: 0, duration: 400 });
        });
      },
    });
  }

  private pauseGame(): void {
    if (this.scene.isPaused(SCENES.GAME)) return;
    this.scene.pause(SCENES.GAME);
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelId });
  }
}
