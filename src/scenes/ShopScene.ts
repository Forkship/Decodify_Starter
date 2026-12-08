import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { UPGRADES, upgradeCost } from '@/config/upgrades';
import { audio } from '@/core/audio';
import { bus } from '@/core/EventBus';
import { NTEX } from '@/core/knightTextures';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { save } from '@/systems/SaveManager';

/**
 * The merchant's shop, opened over a paused game.
 *
 *   ↑ ↓   choose        ENTER   buy (press twice to confirm)        ESC / E   leave
 *
 * Every purchase is checked against the wallet, written to the save file at
 * once, and cannot be refunded by dying (see GameState.spendSouls).
 */
export class ShopScene extends Phaser.Scene {
  private selected = 0;
  private pending = false;
  private rows: Array<{
    back: Phaser.GameObjects.Rectangle;
    name: Phaser.GameObjects.Text;
    pips: Phaser.GameObjects.Text;
    cost: Phaser.GameObjects.Text;
  }> = [];
  private soulsText!: Phaser.GameObjects.Text;
  private detail!: Phaser.GameObjects.Text;
  private message!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.SHOP);
  }

  create(data: { greeting?: string }): void {
    this.selected = 0;
    this.pending = false;
    this.rows = [];
    const cx = GAME.WIDTH / 2;
    // Draw above the HUD scene so its toasts never cover the shop.
    this.scene.bringToTop();

    this.add.rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x120a20, 0.78).setOrigin(0).setDepth(DEPTH.overlay);
    const panel = this.add
      .rectangle(cx, GAME.HEIGHT / 2, 640, 440, 0x24173d, 0.97)
      .setStrokeStyle(3, 0xffb3dc, 0.9)
      .setDepth(DEPTH.overlay + 1);
    panel.setData('panel', true);

    this.add.image(cx - 270, 100, NTEX.merchant).setScale(2).setDepth(DEPTH.overlay + 2);
    this.add
      .text(cx - 230, 78, "Merchant's Wares", {
        fontFamily: GAME.FONT,
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffe9a8',
      })
      .setDepth(DEPTH.overlay + 2);
    this.add
      .text(cx - 230, 112, data.greeting ?? 'Souls for goodies, little knight?', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        fontStyle: 'italic',
        color: '#e6d6ff',
        wordWrap: { width: 400 },
      })
      .setDepth(DEPTH.overlay + 2);

    this.add.image(cx + 190, 92, NTEX.soul).setScale(1.2).setDepth(DEPTH.overlay + 2);
    this.soulsText = this.add
      .text(cx + 208, 92, '', { fontFamily: GAME.FONT, fontSize: '22px', fontStyle: 'bold', color: '#9fe8ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.overlay + 2);

    UPGRADES.forEach((def, i) => {
      const y = 170 + i * 50;
      const back = this.add.rectangle(cx, y, 580, 42, 0x3a2760, 0.9).setDepth(DEPTH.overlay + 2);
      back.setInteractive({ useHandCursor: true });
      back.on('pointerover', () => this.select(i));
      back.on('pointerdown', () => {
        this.select(i);
        this.buy();
      });
      const name = this.add
        .text(cx - 270, y, def.name, { fontFamily: GAME.FONT, fontSize: '18px', color: '#ffffff' })
        .setOrigin(0, 0.5)
        .setDepth(DEPTH.overlay + 3);
      const pips = this.add
        .text(cx + 20, y, '', { fontFamily: GAME.MONO, fontSize: '16px', color: '#ffd166' })
        .setOrigin(0, 0.5)
        .setDepth(DEPTH.overlay + 3);
      const cost = this.add
        .text(cx + 270, y, '', { fontFamily: GAME.FONT, fontSize: '18px', fontStyle: 'bold', color: '#9fe8ff' })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.overlay + 3);
      this.rows.push({ back, name, pips, cost });
    });

    this.detail = this.add
      .text(cx, 432, '', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: '#ffe9f4',
        align: 'center',
        wordWrap: { width: 580 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 3);
    this.message = this.add
      .text(cx, 468, '', { fontFamily: GAME.FONT, fontSize: '15px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 3);
    this.add
      .text(cx, 500, '↑ ↓  choose      ENTER  buy      ESC  leave', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#c9b8ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 3);

    const kb = this.input.keyboard;
    kb?.on('keydown-UP', () => this.select(this.selected - 1));
    kb?.on('keydown-DOWN', () => this.select(this.selected + 1));
    kb?.on('keydown-W', () => this.select(this.selected - 1));
    kb?.on('keydown-S', () => this.select(this.selected + 1));
    kb?.on('keydown-ENTER', () => this.buy());
    kb?.on('keydown-ESC', () => this.close());
    kb?.on('keydown-E', () => this.close());

    this.select(0);
    this.refresh();
  }

  private select(index: number): void {
    this.selected = (index + UPGRADES.length) % UPGRADES.length;
    this.pending = false;
    this.message.setText('');
    this.refresh();
  }

  private refresh(): void {
    this.soulsText.setText(`${gameState.souls}`);
    UPGRADES.forEach((def, i) => {
      const row = this.rows[i];
      if (!row) return;
      const level = save.upgradeLevel(def.id);
      const cost = upgradeCost(def, level);
      const active = i === this.selected;
      row.back.setFillStyle(active ? 0x5a3a8f : 0x3a2760, active ? 1 : 0.85);
      row.back.setStrokeStyle(active ? 2 : 0, 0xffd166, 1);
      row.pips.setText('●'.repeat(level) + '○'.repeat(def.maxLevel - level));
      if (cost === null) {
        row.cost.setText('MAX').setColor('#ffd166');
      } else {
        row.cost.setText(`${cost}`).setColor(cost <= gameState.souls ? '#9fe8ff' : '#ff8a9a');
      }
    });
    const def = UPGRADES[this.selected];
    if (def) {
      const level = save.upgradeLevel(def.id);
      this.detail.setText(`${def.description(level)}`);
    }
  }

  private buy(): void {
    const def = UPGRADES[this.selected];
    if (!def) return;
    const level = save.upgradeLevel(def.id);
    const cost = upgradeCost(def, level);

    if (cost === null) {
      this.say(`${def.name} is already at its best.`, '#ffd166', false);
      return;
    }
    if (cost > gameState.souls) {
      this.pending = false;
      this.say(`Not enough Souls. You need ${cost - gameState.souls} more.`, '#ff8a9a', false);
      return;
    }
    if (!this.pending) {
      this.pending = true;
      this.say(`Buy ${def.name} for ${cost} Souls?  Press ENTER again to confirm.`, '#fff3b0', true);
      return;
    }

    // Confirmed: pay, apply, save.
    this.pending = false;
    if (!gameState.spendSouls(cost)) return;
    save.setUpgradeLevel(def.id, level + 1);
    gameState.persistSouls();
    if (def.id === 'heart') gameState.heal(1);
    audio.play('buy');
    this.say(`Bought ${def.name}!`, '#9fffcf', true);
    this.refresh();
  }

  private say(text: string, color: string, good: boolean): void {
    this.message.setText(text).setColor(color);
    if (!good) {
      audio.play('deny');
      this.tweens.add({ targets: this.message, x: { from: GAME.WIDTH / 2 - 6, to: GAME.WIDTH / 2 }, duration: 120, ease: 'Bounce' });
    }
  }

  private close(): void {
    input.clearTransient();
    bus.emit('hp:changed', { hp: gameState.hp, max: gameState.maxHp });
    this.scene.stop();
    this.scene.resume(SCENES.GAME);
  }
}
