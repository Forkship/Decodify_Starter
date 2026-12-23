import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { BOSS_COVER_CARD, WORLD2_MENU_BACKDROP } from '@/config/backdrops';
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
import { bindKeyOnce } from '@/systems/InputManager';
import { fullscreenReservedWidth, preparePlayPresentation } from '@/systems/MobileShell';
import {
  isCompactViewport,
  isTouchFirst,
  safeAreaBounds,
} from '@/systems/device';
import { MenuBackdrop } from '@/ui/menuBackdrop';
import { MenuButton } from '@/ui/MenuButton';
import {
  addDivider,
  addTitleBar,
  groundHeight,
  MENU,
  MENU_FONT,
  uiScale,
} from '@/ui/menuTheme';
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
  private compact = false;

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

    this.backdrop = new MenuBackdrop(
      this,
      w,
      h,
      undefined,
      this.worldId === 2 ? WORLD2_MENU_BACKDROP : undefined,
    );
    unlockAudio(this);
    playMusic(this, MUSIC.level, 0.32);
    this.input.once('pointerdown', () => unlockAudio(this));
    this.input.keyboard?.once('keydown', () => unlockAudio(this));

    const u = uiScale(w, h);
    const groundY = h - groundHeight(h);
    if (isCompactViewport(w, h)) {
      this.compact = true;
      this.buildCompact(w, h, groundY);
      this.setupInput();
      return;
    }
    this.compact = false;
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

  /**
   * Phone/short-window layout: one header row (Back | title | World switch)
   * clear of safe areas and the floating fullscreen button (touch-first devices),
   * a single large card with peeking side cards, and a chunky pager row. No dots,
   * so nothing can sit on the card border.
   */
  private buildCompact(w: number, h: number, groundY: number): void {
    const insets = safeAreaBounds(w, h).insets;
    const left = insets.left + 12;
    const right = Math.max(left + 240, w - insets.right - fullscreenReservedWidth() - 4);
    const cx = (left + right) / 2;
    const headerH = 44;
    const top = insets.top + 8;
    const headerY = top + headerH / 2;
    const backW = 92;

    const back = new MenuButton(this, left + backW / 2, headerY, '<  Menu', {
      width: backW,
      height: headerH,
      fontSize: 11,
      onClick: () => this.scene.start(SCENES.TITLE),
    });
    back.setDepth(30);

    const worldW = 92;
    const worldGap = 8;
    const worldsLeft = right - (worldW * 2 + worldGap);
    ([1, 2] as WorldId[]).forEach((id, index) => {
      const selected = this.worldId === id;
      const button = new MenuButton(
        this,
        worldsLeft + worldW / 2 + index * (worldW + worldGap),
        headerY,
        `World ${id}`,
        {
          width: worldW,
          height: headerH,
          fontSize: 11,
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

    // Screen title sits in the room between the back button and world switch.
    const backRight = left + backW;
    const room = Math.max(80, worldsLeft - backRight - 14);
    const titleSize = Math.round(Phaser.Math.Clamp(Math.min(w * 0.05, h * 0.085), 22, 32));
    const title = this.add
      .text(backRight + 8 + room / 2, headerY, 'LEVELS', {
        fontFamily: MENU_FONT,
        fontSize: `${titleSize}px`,
        color: MENU.creamLight,
        stroke: '#4a3320',
        strokeThickness: Math.max(4, Math.round(titleSize * 0.19)),
      })
      .setOrigin(0.5)
      .setDepth(30)
      .setShadow(0, 3, 'rgba(56, 38, 18, 0.55)', 0);
    if (title.displayWidth > room) title.setScale(room / title.displayWidth);

    this.hardcoreText = this.add
      .text(left + 2, headerY + headerH / 2 + 8, '', {
        fontFamily: MENU_FONT,
        fontSize: '9px',
        color: MENU.ink,
      })
      .setOrigin(0, 0.5)
      .setDepth(30)
      .setShadow(0, 1, 'rgba(255, 250, 232, 0.7)', 0);
    this.updateHardcoreText();

    const levels = this.getWorldLevels();
    if (levels.length === 0) return;
    this.selectedIndex = Phaser.Math.Clamp(this.selectedIndex, 0, levels.length - 1);

    const pagerH = 44;
    const pagerY = groundY - 26;
    const cardTop = top + headerH + 24;
    const cardBottom = pagerY - pagerH / 2 - 8;
    const footerH = 40;
    const availH = Math.max(96, cardBottom - cardTop);
    const pageAvailW = Math.max(200, right - left);
    const cardW = Math.max(
      140,
      Math.min((availH - footerH) * (550 / 280), pageAvailW * 0.5),
    );
    const previewH = (cardW * 280) / 550;
    const actualH = previewH + footerH;
    const centerX = cx;
    const centerY = cardTop + availH / 2;

    levels.forEach((level, index) => {
      const offset = index - this.selectedIndex;
      if (Math.abs(offset) > 2) return;
      const distance = Math.abs(offset);
      const scale = distance === 0 ? 1 : distance === 1 ? 0.74 : 0.48;
      const x = centerX + offset * cardW * 0.72;
      const y = centerY + (distance === 0 ? 0 : 10);
      const alpha = distance === 0 ? 1 : distance === 1 ? 0.88 : 0.5;
      const depth = distance === 0 ? 20 : 12 - distance;

      this.createLevelCard(
        level,
        index,
        x,
        y,
        cardW * scale,
        actualH * scale,
        previewH * scale,
        footerH * scale,
        uiScale(w, h),
        alpha,
        depth,
        distance === 0,
      );
    });

    this.drawCompactPager(centerX, pagerY, pagerH, levels, pageAvailW);
  }

  private drawCompactPager(
    cx: number,
    y: number,
    height: number,
    levels: LevelDef[],
    availWidth: number,
  ): void {
    if (levels.length <= 1) return;
    const textW = 64;
    const gap = 10;
    const btnW = Math.round(
      Phaser.Math.Clamp((availWidth - textW - gap * 2) / 2, 76, 140),
    );
    const total = btnW * 2 + gap * 2 + textW;
    let x = cx - total / 2;

    const previous = new MenuButton(this, x + btnW / 2, y, '< Prev', {
      width: btnW,
      height,
      fontSize: 12,
      onClick: () => this.moveSelection(-1),
    });
    previous.setDepth(22);
    x += btnW + gap;

    this.add
      .text(x + textW / 2, y, `${String(this.selectedIndex + 1).padStart(2, '0')}/${String(levels.length).padStart(2, '0')}`, {
        fontFamily: MENU_FONT,
        fontSize: '12px',
        color: MENU.ink,
      })
      .setOrigin(0.5)
      .setDepth(22)
      .setShadow(0, 1, 'rgba(255, 250, 232, 0.7)', 0);
    x += textW + gap;

    const next = new MenuButton(this, x + btnW / 2, y, 'Next >', {
      width: btnW,
      height,
      fontSize: 12,
      onClick: () => this.moveSelection(1),
    });
    next.setDepth(22);
  }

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
      .image(0, previewY, boss ? BOSS_COVER_CARD.texture : CARD_TEXTURE[season])
      .setDisplaySize(cardW - 4 * u, previewH - 4 * u);
    if (!unlocked) art.setTint(0x73818c).setAlpha(0.8);

    const footerY = cardH / 2 - footerH;
    const divider = this.add.graphics();
    divider.lineStyle(Math.max(1, Math.round(2 * u)), 0xd2a45c, 0.8);
    divider.lineBetween(-cardW * 0.42, footerY, cardW * 0.42, footerY);

    const worldLabelSize = this.compact
      ? 9
      : Math.max(6, Math.round(10 * u * (cardW / (540 * u))));
    const nameSize = this.compact
      ? Phaser.Math.Clamp(Math.round(cardW * 0.042), 14, 18)
      : Math.max(8, Math.round(19 * u * (cardW / (540 * u))));
    const lockedSize = this.compact
      ? 12
      : Math.max(9, Math.round(17 * u * (cardW / (540 * u))));

    const worldLabel = this.add
      .text(
        -cardW * 0.42,
        footerY + footerH * 0.3,
        `WORLD ${this.worldId}  —  ${String(indexInWorld + 1).padStart(2, '0')}`,
        {
          fontFamily: MENU_FONT,
          fontSize: `${worldLabelSize}px`,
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
          fontSize: `${nameSize}px`,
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
          fontSize: `${lockedSize}px`,
          color: '#fff2ce',
          stroke: '#3a2a14',
          strokeThickness: Math.max(3, Math.round(5 * u)),
        })
        .setOrigin(0.5);
      container.add([veil, lock]);
    }

    container.setSize(cardW + 8 * u, cardH + 8 * u);
    container.setInteractive({ useHandCursor: true });
    // Use pointerup (release) instead of pointerdown so the carousel isn't
    // rebuilt while the pointer is still down, which can swallow the click.
    container.on('pointerup', () => this.handleCardClick(indexInWorld));

    this.cards.push({ level, indexInWorld, container });
  }

  private drawDots(centerX: number, y: number, levels: LevelDef[], u: number): void {
    if (levels.length <= 1) return;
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
      dot.on('pointerup', () => {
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
    if (levels.length <= 1) return;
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
    bindKeyOnce(this.input.keyboard, 'LEFT', () => this.moveSelection(-1));
    bindKeyOnce(this.input.keyboard, 'RIGHT', () => this.moveSelection(1));
    bindKeyOnce(this.input.keyboard, 'A', () => this.moveSelection(-1));
    bindKeyOnce(this.input.keyboard, 'D', () => this.moveSelection(1));
    bindKeyOnce(this.input.keyboard, 'UP', () => this.switchWorld(-1));
    bindKeyOnce(this.input.keyboard, 'DOWN', () => this.switchWorld(1));
    bindKeyOnce(this.input.keyboard, 'W', () => this.switchWorld(-1));
    bindKeyOnce(this.input.keyboard, 'S', () => this.switchWorld(1));
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.startSelected());
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.startSelected());
    bindKeyOnce(this.input.keyboard, 'ESC', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'U', () => {
      save.unlockAll(WORLDS.flatMap((world) => world.levels.map((level) => level.id)));
      this.build();
    });
    bindKeyOnce(this.input.keyboard, 'X', () => {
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
    if (levels.length <= 1) return;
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
    if (!preparePlayPresentation()) return;
    gameState.startRun(level.id);
    this.scene.start(SCENES.GAME, { levelId: level.id });
  }

  private updateHardcoreText(): void {
    if (!this.hardcoreText) return;
    const suffix = this.compact && isTouchFirst() ? '' : '  (X)';
    if (!hardcore.unlocked) {
      this.hardcoreText.setText('HARDCORE LOCKED');
      this.hardcoreText.setColor(MENU.inkSoft);
      return;
    }
    this.hardcoreText.setText(`HARDCORE ${hardcore.active ? 'ON' : 'OFF'}${suffix}`);
    this.hardcoreText.setColor(hardcore.active ? '#a83b2a' : MENU.inkSoft);
  }
}
