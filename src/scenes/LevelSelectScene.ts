import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import { hardcore } from '@/systems/Hardcore';
import {
  WORLDS,
  isBossLevel,
  selectableLevels,
  type World,
} from '@/levels/worlds';
import { MUSIC, playMusic, unlockAudio } from '@/core/audio';
import { MenuBackdrop } from '@/ui/menuBackdrop';
import { MenuButton } from '@/ui/MenuButton';
import { addTitleBar, groundHeight, MENU, MENU_FONT, uiScale } from '@/ui/menuTheme';
import type { LevelDef, Season } from '@/types';

type WorldId = 1 | 2;

interface LevelCard {
  level: LevelDef;
  indexInWorld: number;
  container: Phaser.GameObjects.Container;
}

/** The seasonal preview art exported from the Figma card component. */
const CARD_TEXTURE: Record<Season, string> = {
  spring: 'card-spring',
  summer: 'card-summer',
  rainy: 'card-rainy',
  autumn: 'card-autumn',
  winter: 'card-winter',
};

const SEASON_ORDER: Season[] = ['spring', 'summer', 'rainy', 'autumn', 'winter'];

/**
 * Figma Levels screen: animated sky backdrop, world switch, and a seasonal
 * carousel of real card art. Selection is keyboard- and pointer-driven.
 *
 * World 2 is boss-only: it shows just The Error, never the internal test
 * arenas that still exist in the level files.
 */
export class LevelSelectScene extends Phaser.Scene {
  private worldId: WorldId = 1;
  private selectedIndex = 0;
  private cards: LevelCard[] = [];
  private backdrop?: MenuBackdrop;
  private hardcoreText?: Phaser.GameObjects.Text;
  private selectedOnce = false;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    if (!this.selectedOnce) {
      this.selectFurthestUnlocked();
      this.selectedOnce = true;
    }
    this.build();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.build, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.build, this);
      this.backdrop?.destroy();
    });
  }

  private selectFurthestUnlocked(): void {
    let found: { worldId: WorldId; index: number } | undefined;

    for (const world of WORLDS as World[]) {
      const levels = selectableLevels(world.id);
      levels.forEach((level, index) => {
        if (save.isUnlocked(level.id)) {
          found = { worldId: world.id === 2 ? 2 : 1, index };
        }
      });
    }

    if (found) {
      this.worldId = found.worldId;
      this.selectedIndex = found.index;
    }
  }

  private build = (): void => {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w < 10 || h < 10) return;

    this.backdrop?.destroy();
    this.children.removeAll(true);
    this.input.keyboard?.removeAllListeners();
    this.cards = [];
    this.hardcoreText = undefined;

    this.backdrop = new MenuBackdrop(this, w, h);
    unlockAudio(this);
    playMusic(this, MUSIC.level, 0.32);
    this.input.once('pointerdown', () => unlockAudio(this));
    this.input.keyboard?.once('keydown', () => unlockAudio(this));

    const u = uiScale(w, h);
    const groundY = h - groundHeight(h);
    const headingY = Phaser.Math.Clamp(h * 0.1, 48 * u, 92 * u);

    const titleBar = addTitleBar(this, w, u, headingY, 'LEVELS');

    const menu = new MenuButton(this, titleBar.backX, titleBar.backY, '<  Menu', {
      width: titleBar.backW,
      height: titleBar.backH,
      fontSize: Math.round(16 * u),
      onClick: () => this.scene.start(SCENES.TITLE),
    });
    menu.setDepth(30);

    this.hardcoreText = this.add
      .text(w - 20 * u, headingY, '', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(11 * u))}px`,
        color: MENU.inkSoft,
        align: 'right',
      })
      .setOrigin(1, 0.5)
      .setDepth(30);
    this.updateHardcoreText();

    this.drawWorldSwitch(w, headingY, u);
    this.drawCarousel(w, h, headingY, groundY, u);
    this.setupInput();
  };

  private drawWorldSwitch(w: number, headingY: number, u: number): void {
    const y = headingY + 66 * u;
    const btnW = 198 * u;
    const btnH = 52 * u;
    const gap = 14 * u;
    const startX = w / 2 - btnW / 2 - gap / 2;

    ([1, 2] as WorldId[]).forEach((id, index) => {
      const selected = this.worldId === id;
      const button = new MenuButton(
        this,
        startX + index * (btnW + gap),
        y,
        `World ${id}`,
        {
          width: btnW,
          height: btnH,
          fontSize: Math.round(17 * u),
          variant: selected ? 'primary' : 'normal',
          onClick: () => {
            if (this.worldId === id) return;
            this.worldId = id;
            this.selectedIndex = 0;
            this.build();
          },
        },
      );
      button.setDepth(30);
    });
  }

  private getWorldLevels(): LevelDef[] {
    return selectableLevels(this.worldId);
  }

  private drawCarousel(
    w: number,
    h: number,
    headingY: number,
    groundY: number,
    u: number,
  ): void {
    const levels = this.getWorldLevels();
    if (levels.length === 0) return;
    this.selectedIndex = Phaser.Math.Clamp(this.selectedIndex, 0, levels.length - 1);
    const selectedLevel = levels[this.selectedIndex];

    const cardW = Math.min(w * 0.35, 540 * u);
    const previewH = cardW / (550 / 280);
    const footerH = Math.max(46 * u, 72 * u);
    const cardH = previewH + footerH;

    const switchBottom = headingY + 66 * u + 26 * u;
    const dotsY = groundY - 118 * u;
    const carouselTop = switchBottom + 16 * u;
    const carouselBottom = dotsY - 28 * u;
    const centerY = (carouselTop + carouselBottom) / 2;
    const centerX = w / 2;

    levels.forEach((level, index) => {
      const offset = index - this.selectedIndex;
      if (Math.abs(offset) > 2) return;

      const distance = Math.abs(offset);
      const scale = distance === 0 ? 1 : distance === 1 ? 0.72 : 0.48;
      const x = centerX + offset * cardW * 0.73;
      const y = centerY + (distance === 0 ? 0 : 18 * u);
      const alpha = distance === 0 ? 1 : distance === 1 ? 0.9 : 0.55;
      const depth = distance === 0 ? 20 : 12 - distance;

      this.createLevelCard(
        level,
        index,
        x,
        y,
        cardW * scale,
        cardH * scale,
        previewH * scale,
        footerH * scale,
        u,
        alpha,
        depth,
        distance === 0,
      );
    });

    this.drawDots(centerX, dotsY, levels, u);
    this.drawPager(centerX, groundY - 70 * u, levels, selectedLevel, u);
  }

  private createLevelCard(
    level: LevelDef,
    indexInWorld: number,
    x: number,
    y: number,
    cardW: number,
    cardH: number,
    previewH: number,
    footerH: number,
    u: number,
    alpha: number,
    depth: number,
    isSelected: boolean,
  ): void {
    const container = this.add.container(x, y).setDepth(depth).setAlpha(alpha);
    const unlocked = save.isUnlocked(level.id);
    const boss = isBossLevel(level);
    const season = this.cardSeason(level);

    const shadow = this.add
      .rectangle(5 * u, 8 * u, cardW + 6 * u, cardH + 6 * u, 0x2f5f46, 0.35)
      .setOrigin(0.5);
    const border = this.add
      .rectangle(0, 0, cardW + 8 * u, cardH + 8 * u, isSelected ? 0xc88428 : 0xb98b4e, 1)
      .setOrigin(0.5);
    const bg = this.add.rectangle(0, 0, cardW, cardH, 0xfff2ce, 1).setOrigin(0.5);

    const previewY = -cardH / 2 + previewH / 2;
    const art = this.add
      .image(0, previewY, boss ? 'card-rainy' : CARD_TEXTURE[season])
      .setDisplaySize(cardW - 4 * u, previewH - 4 * u);
    if (boss) art.setTint(0x9d8ad6);
    if (!unlocked) art.setTint(0x73818c).setAlpha(0.8);

    const footerY = cardH / 2 - footerH;
    const divider = this.add.graphics();
    divider.lineStyle(Math.max(1, Math.round(2 * u)), 0xd2a45c, 0.8);
    divider.lineBetween(-cardW * 0.42, footerY, cardW * 0.42, footerY);

    const worldLabel = this.add
      .text(
        -cardW * 0.42,
        footerY + footerH * 0.3,
        `WORLD ${this.worldId}  —  ${String(indexInWorld + 1).padStart(2, '0')}`,
        {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(6, Math.round(10 * u * (cardW / (540 * u))))}px`,
          color: MENU.inkSoft,
        },
      )
      .setOrigin(0, 0.5);

    const name = this.add
      .text(
        -cardW * 0.42,
        footerY + footerH * 0.66,
        this.cardName(level).toUpperCase(),
        {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(8, Math.round(19 * u * (cardW / (540 * u))))}px`,
          color: unlocked || isSelected ? MENU.ink : MENU.inkSoft,
        },
      )
      .setOrigin(0, 0.5);

    container.add([shadow, border, bg, art, divider, worldLabel, name]);

    if (!unlocked) {
      const veil = this.add.rectangle(
        0,
        previewY,
        cardW - 4 * u,
        previewH - 4 * u,
        0x14283a,
        0.5,
      );
      const lock = this.add
        .text(0, previewY, 'LOCKED', {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(9, Math.round(17 * u * (cardW / (540 * u))))}px`,
          color: '#fff2ce',
          stroke: '#3a2a14',
          strokeThickness: Math.max(3, Math.round(5 * u)),
        })
        .setOrigin(0.5);
      container.add([veil, lock]);
    }

    container.setSize(cardW + 8 * u, cardH + 8 * u);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => this.handleCardClick(indexInWorld));

    this.cards.push({ level, indexInWorld, container });
  }

  private drawDots(centerX: number, y: number, levels: LevelDef[], u: number): void {
    const radius = 7 * u;
    const gap = 24 * u;
    const total = (levels.length - 1) * gap;
    const startX = centerX - total / 2;

    levels.forEach((level, index) => {
      const selected = index === this.selectedIndex;
      const dot = this.add
        .circle(startX + index * gap, y, selected ? radius * 1.15 : radius, selected ? 0xc88428 : 0xfff2ce, 1)
        .setStrokeStyle(Math.max(1, Math.round(2 * u)), 0xc88428, 1)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });
      dot.on('pointerdown', () => {
        void level;
        this.selectIndex(index);
      });
    });
  }

  private drawPager(
    centerX: number,
    y: number,
    levels: LevelDef[],
    level: LevelDef,
    u: number,
  ): void {
    const width = 164 * u;
    const height = 44 * u;
    const gap = 120 * u;

    const previous = new MenuButton(this, centerX - width / 2 - gap, y, 'Previous', {
      width,
      height,
      fontSize: Math.round(13 * u),
      onClick: () => this.moveSelection(-1),
    });
    previous.setDepth(20);

    const next = new MenuButton(this, centerX + width / 2 + gap, y, 'Next', {
      width,
      height,
      fontSize: Math.round(13 * u),
      onClick: () => this.moveSelection(1),
    });
    next.setDepth(20);

    this.add
      .text(
        centerX,
        y,
        `${String(this.selectedIndex + 1).padStart(2, '0')}  /  ${String(levels.length).padStart(2, '0')}`,
        {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(9, Math.round(14 * u))}px`,
          color: MENU.inkSoft,
        },
      )
      .setOrigin(0.5)
      .setDepth(20);

    void level;
  }

  private cardSeason(level: LevelDef): Season {
    const theme = (level.season ?? level.theme) as Season;
    return SEASON_ORDER.includes(theme) ? theme : 'spring';
  }

  private cardName(level: LevelDef): string {
    return isBossLevel(level) ? 'The Error' : level.name;
  }

  private setupInput(): void {
    this.input.keyboard?.on('keydown-LEFT', () => this.moveSelection(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.moveSelection(1));
    this.input.keyboard?.on('keydown-A', () => this.moveSelection(-1));
    this.input.keyboard?.on('keydown-D', () => this.moveSelection(1));
    this.input.keyboard?.on('keydown-UP', () => this.switchWorld(-1));
    this.input.keyboard?.on('keydown-DOWN', () => this.switchWorld(1));
    this.input.keyboard?.on('keydown-W', () => this.switchWorld(-1));
    this.input.keyboard?.on('keydown-S', () => this.switchWorld(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((world) => world.levels.map((level) => level.id)));
      this.build();
    });
    this.input.keyboard?.on('keydown-X', () => {
      if (!hardcore.unlocked) {
        this.cameras.main.shake(80, 0.003);
        return;
      }
      hardcore.toggle();
      this.updateHardcoreText();
    });
  }

  private handleCardClick(index: number): void {
    if (index === this.selectedIndex) {
      this.startSelected();
      return;
    }
    this.selectIndex(index);
  }

  private selectIndex(index: number): void {
    const levels = this.getWorldLevels();
    if (levels.length === 0) return;
    this.selectedIndex = Phaser.Math.Clamp(index, 0, levels.length - 1);
    this.build();
  }

  private moveSelection(delta: number): void {
    const levels = this.getWorldLevels();
    if (levels.length === 0) return;
    this.selectedIndex = (this.selectedIndex + delta + levels.length) % levels.length;
    this.build();
  }

  private switchWorld(delta: number): void {
    const ids: WorldId[] = [1, 2];
    const index = ids.indexOf(this.worldId);
    const next = ids[(index + delta + ids.length) % ids.length];
    if (next === this.worldId) return;
    this.worldId = next;
    this.selectedIndex = 0;
    this.build();
  }

  private startSelected(): void {
    const levels = this.getWorldLevels();
    const level = levels[this.selectedIndex];
    if (!level) return;
    if (!save.isUnlocked(level.id)) {
      this.cameras.main.shake(120, 0.004);
      return;
    }
    gameState.startRun(level.id);
    this.scene.start(SCENES.GAME, { levelId: level.id });
  }

  private updateHardcoreText(): void {
    if (!this.hardcoreText) return;
    if (!hardcore.unlocked) {
      this.hardcoreText.setText('HARDCORE LOCKED');
      this.hardcoreText.setColor(MENU.inkSoft);
      return;
    }
    this.hardcoreText.setText(`HARDCORE ${hardcore.active ? 'ON' : 'OFF'}  (X)`);
    this.hardcoreText.setColor(hardcore.active ? '#a83b2a' : MENU.inkSoft);
  }
}
