import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { EXCHANGE_SOULS, HERB_HEAL, SUPPLIES, UPGRADES, upgradeCost } from '@/config/upgrades';
import type { SupplyDef, UpgradeDef } from '@/config/upgrades';
import { audio } from '@/core/audio';
import { bus } from '@/core/EventBus';
import { NTEX } from '@/core/knightTextures';
import { TEX } from '@/core/textures';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { save } from '@/systems/SaveManager';

type Item = { kind: 'upgrade'; def: UpgradeDef } | { kind: 'supply'; def: SupplyDef };

interface Row {
  back: Phaser.GameObjects.Rectangle;
  pips: Phaser.GameObjects.Text;
  cost: Phaser.GameObjects.Text;
}

/**
 * The merchant's shop, opened over a paused game. Two currencies, two shelves:
 *
 *   UPGRADES  paid in Souls  permanent, three levels each
 *   SUPPLIES  paid in Coins  consumables, buy as often as you like
 *
 *   ↑ ↓   choose        ENTER   buy (press twice to confirm)        ESC / E   leave
 *
 * Every purchase is checked against the right wallet, written to the save file
 * at once, and cannot be refunded by dying (see GameState.spendSouls / spendCoins).
 */
export class ShopScene extends Phaser.Scene {
  private selected = 0;
  private pending = false;
  private items: Item[] = [];
  private rows: Row[] = [];
  private soulsText!: Phaser.GameObjects.Text;
  private coinsText!: Phaser.GameObjects.Text;
  private detail!: Phaser.GameObjects.Text;
  private message!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.SHOP);
  }

  create(data: { greeting?: string }): void {
    this.selected = 0;
    this.pending = false;
    this.rows = [];
    this.items = [
      ...UPGRADES.map((def): Item => ({ kind: 'upgrade', def })),
      ...SUPPLIES.map((def): Item => ({ kind: 'supply', def })),
    ];
    const cx = GAME.WIDTH / 2;
    const d = DEPTH.overlay;
    // Draw above the HUD scene so its toasts never cover the shop.
    this.scene.bringToTop();

    this.add.rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x120a20, 0.78).setOrigin(0).setDepth(d);
    this.add
      .rectangle(cx, 270, 660, 504, 0x24173d, 0.97)
      .setStrokeStyle(3, 0xffb3dc, 0.9)
      .setDepth(d + 1);

    this.add.image(cx - 280, 66, NTEX.merchant).setScale(2).setDepth(d + 2);
    this.add
      .text(cx - 240, 30, "Merchant's Wares", { fontFamily: GAME.FONT, fontSize: '26px', fontStyle: 'bold', color: '#ffe9a8' })
      .setDepth(d + 2);
    this.add
      .text(cx - 240, 64, data.greeting ?? 'Souls or coins, little knight? I take both.', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        fontStyle: 'italic',
        color: '#e6d6ff',
        wordWrap: { width: 380 },
      })
      .setDepth(d + 2);

    // Both wallets, top right.
    this.add.image(cx + 210, 44, NTEX.soul).setScale(1.1).setDepth(d + 2);
    this.soulsText = this.add
      .text(cx + 226, 44, '', { fontFamily: GAME.FONT, fontSize: '20px', fontStyle: 'bold', color: '#9fe8ff' })
      .setOrigin(0, 0.5)
      .setDepth(d + 2);
    this.add.image(cx + 210, 76, TEX.coin).setScale(0.85).setDepth(d + 2);
    this.coinsText = this.add
      .text(cx + 226, 76, '', { fontFamily: GAME.FONT, fontSize: '20px', fontStyle: 'bold', color: '#ffe9a8' })
      .setOrigin(0, 0.5)
      .setDepth(d + 2);

    this.header(132, 'UPGRADES  ·  paid in Souls  ·  permanent', '#9fe8ff');
    this.header(338, 'SUPPLIES  ·  paid in Coins  ·  buy any time', '#ffe9a8');

    this.items.forEach((item, i) => {
      const y = item.kind === 'upgrade' ? 158 + i * 34 : 364 + (i - UPGRADES.length) * 34;
      const back = this.add.rectangle(cx, y, 600, 30, 0x3a2760, 0.9).setDepth(d + 2);
      back.setInteractive({ useHandCursor: true });
      back.on('pointerover', () => this.select(i));
      back.on('pointerdown', () => {
        this.select(i);
        this.buy();
      });
      this.add
        .text(cx - 285, y, item.def.name, { fontFamily: GAME.FONT, fontSize: '17px', color: '#ffffff' })
        .setOrigin(0, 0.5)
        .setDepth(d + 3);
      const pips = this.add
        .text(cx + 20, y, '', { fontFamily: GAME.MONO, fontSize: '15px', color: '#ffd166' })
        .setOrigin(0, 0.5)
        .setDepth(d + 3);
      const cost = this.add
        .text(cx + 255, y, '', { fontFamily: GAME.FONT, fontSize: '17px', fontStyle: 'bold', color: '#9fe8ff' })
        .setOrigin(1, 0.5)
        .setDepth(d + 3);
      this.add
        .image(cx + 274, y, item.kind === 'upgrade' ? NTEX.soul : TEX.coin)
        .setScale(item.kind === 'upgrade' ? 0.8 : 0.6)
        .setDepth(d + 3);
      this.rows.push({ back, pips, cost });
    });

    this.detail = this.add
      .text(cx, 444, '', { fontFamily: GAME.FONT, fontSize: '15px', color: '#ffe9f4', align: 'center', wordWrap: { width: 600 } })
      .setOrigin(0.5)
      .setDepth(d + 3);
    this.message = this.add
      .text(cx, 472, '', { fontFamily: GAME.FONT, fontSize: '15px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(0.5)
      .setDepth(d + 3);
    this.add
      .text(cx, 504, '↑ ↓  choose      ENTER  buy      ESC  leave', { fontFamily: GAME.MONO, fontSize: '12px', color: '#c9b8ff' })
      .setOrigin(0.5)
      .setDepth(d + 3);

    const kb = this.input.keyboard;
    kb?.on('keydown-UP', () => this.select(this.selected - 1));
    kb?.on('keydown-DOWN', () => this.select(this.selected + 1));
    kb?.on('keydown-W', () => this.select(this.selected - 1));
    kb?.on('keydown-S', () => this.select(this.selected + 1));
    kb?.on('keydown-ENTER', () => this.buy());
    kb?.on('keydown-ESC', () => this.close());
    kb?.on('keydown-E', () => this.close());

    this.select(0);
  }

  private header(y: number, text: string, color: string): void {
    this.add
      .text(GAME.WIDTH / 2 - 300, y, text, { fontFamily: GAME.MONO, fontSize: '12px', fontStyle: 'bold', color })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.overlay + 3);
  }

  private select(index: number): void {
    this.selected = (index + this.items.length) % this.items.length;
    this.pending = false;
    this.message.setText('');
    this.refresh();
  }

  /** Price of an item right now, or null when it cannot be bought any more. */
  private priceOf(item: Item): number | null {
    if (item.kind === 'supply') return item.def.cost;
    return upgradeCost(item.def, save.upgradeLevel(item.def.id));
  }

  private walletFor(item: Item): number {
    return item.kind === 'upgrade' ? gameState.souls : gameState.coins;
  }

  private refresh(): void {
    this.soulsText.setText(`${gameState.souls}`);
    this.coinsText.setText(`${gameState.coins}`);
    this.items.forEach((item, i) => {
      const row = this.rows[i];
      if (!row) return;
      const active = i === this.selected;
      row.back.setFillStyle(active ? 0x5a3a8f : 0x3a2760, active ? 1 : 0.85);
      row.back.setStrokeStyle(active ? 2 : 0, 0xffd166, 1);
      const price = this.priceOf(item);
      if (item.kind === 'upgrade') {
        const level = save.upgradeLevel(item.def.id);
        row.pips.setText('●'.repeat(level) + '○'.repeat(item.def.maxLevel - level));
      } else {
        row.pips.setText('');
      }
      const okColor = item.kind === 'upgrade' ? '#9fe8ff' : '#ffe9a8';
      if (price === null) row.cost.setText('MAX').setColor('#ffd166');
      else row.cost.setText(`${price}`).setColor(price <= this.walletFor(item) ? okColor : '#ff8a9a');
    });
    const item = this.items[this.selected];
    if (item) {
      this.detail.setText(
        item.kind === 'upgrade' ? item.def.description(save.upgradeLevel(item.def.id)) : item.def.description,
      );
    }
  }

  private buy(): void {
    const item = this.items[this.selected];
    if (!item) return;
    const price = this.priceOf(item);
    const currency = item.kind === 'upgrade' ? 'Souls' : 'coins';
    const wallet = this.walletFor(item);

    if (price === null) {
      this.say(`${item.def.name} is already at its best.`, '#ffd166', false);
      return;
    }
    if (item.kind === 'supply' && item.def.id === 'herb' && gameState.hp >= gameState.maxHp) {
      this.pending = false;
      this.say('Your hearts are already full.', '#ffd166', false);
      return;
    }
    if (price > wallet) {
      this.pending = false;
      this.say(`Not enough ${currency}. You need ${price - wallet} more.`, '#ff8a9a', false);
      return;
    }
    if (!this.pending) {
      this.pending = true;
      this.say(`Buy ${item.def.name} for ${price} ${currency}?  Press ENTER again to confirm.`, '#fff3b0', true);
      return;
    }

    // Confirmed: pay, apply, save.
    this.pending = false;
    if (item.kind === 'upgrade') {
      const level = save.upgradeLevel(item.def.id);
      if (!gameState.spendSouls(price)) return;
      save.setUpgradeLevel(item.def.id, level + 1);
      if (item.def.id === 'heart') gameState.heal(1);
      this.say(`Bought ${item.def.name}!`, '#9fffcf', true);
    } else if (item.def.id === 'herb') {
      if (!gameState.spendCoins(price)) return;
      gameState.heal(HERB_HEAL);
      this.say('Healed! The herb smells of spring.', '#9fffcf', true);
    } else {
      const gained = gameState.exchangeCoins(price, EXCHANGE_SOULS);
      if (gained <= 0) return;
      this.say(`Traded ${price} coins for ${gained} Souls.`, '#9fffcf', true);
    }
    gameState.persistSouls();
    audio.play('buy');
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
