// =============================================================================
// 抖音小游戏全量纯 Canvas 渲染器 + 触控命中引擎（零 React / DOM 依赖）
// =============================================================================

import type { CombatFx, CombatState, EquipSlot, ItemInstance, LogKind, MetaState, OriginDef, SynergyTag } from '../engine/types';
import { MAP_SIZE, TOTAL_FLOORS } from '../engine/types';
import { COMBO_SYNERGIES, CONSUMABLE_MAX, RARITY_COLORS, SYNERGY_INFO, SYNERGY_TAGS, getHeatLevel } from '../engine/config';
import { GAUGE_MAX } from '../engine/combatEngine';
import { choiceAvailable, choiceHidden } from '../engine/eventEngine';
import { fmtAffix } from '../engine/itemGenerator';
import { grantSellPrice, hasShopDiscount, shopPriceOf } from '../engine/loot';
import { ALL_DEATHS, TOTAL_TALENT_LEVELS, completedChains, generateEpitaph, talentLevel, talentUpgradeCost, worldUnlocked } from '../engine/metaSystem';
import { getStats, shopRerollCost } from '../engine/runActions';
import { activeCombos } from '../engine/synergyCalc';
import { ACHIEVEMENTS, getAchievement, totalCodexCount } from '../data/achievements';
import { ALL_COMPANIONS, getCompanion } from '../data/companions';
import { getConsumable } from '../data/consumables';
import { getDailyChallenge, getDailyModifier, todayDateKey } from '../data/dailyModifiers';
import { ALL_ITEMS, getItem } from '../data/items';
import { ORIGINS, getOrigin, isOriginUnlocked } from '../data/origins';
import { TALENTS } from '../data/talents';
import { ALL_ENDINGS, WORLD_IDS, endingInfo, getWorld } from '../data/worlds';
import { drawSprite, drawSpriteCentered, getSpriteSize } from '../render/pixelSprites';
import type { DouyinGameController } from './gameController';
import type { ScreenMetrics } from './ttRuntime';

const FONT = '"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';
const SYN_EMOJI: Record<SynergyTag, string> = { moyu: '🐟', hongwen: '🔥', chouxiang: '🗣️', dugou: '🎲', kaigua: '🤖', guaitan: '🕯️' };
const LOG_COLOR: Record<LogKind, string> = {
  normal: '#d0d4e4',
  system: '#22d3ee',
  combat: '#ffe14d',
  loot: '#fbbf24',
  event: '#a78bfa',
  synergy: '#4ade80',
  danger: '#ff6b6b',
  good: '#4ade80',
  meme: '#ff6ec7',
};
const TILE_ICON: Record<string, string> = {
  monster: 'icon_monster',
  elite: 'icon_elite',
  event: 'icon_event',
  chest: 'icon_chest',
  shop: 'icon_shop',
  trap: 'icon_trap',
  stairs: 'icon_stairs',
};
const DANMAKU_COLORS = ['#ffe14d', '#ff6ec7', '#22d3ee', '#4ade80', '#a78bfa', '#ff9f1c'];
const CONFETTI_COLORS = ['#ffe14d', '#ff6ec7', '#22d3ee', '#4ade80', '#a78bfa', '#ff9f1c', '#ff4d4f'];

interface HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
  onTap: (rx: number, ry: number) => void;
}

interface ScrollZone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  maxScroll: number;
}

interface Particle {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
  color: string;
  big: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
  color: string;
  size: number;
  gravity: number;
}

interface Danmaku {
  text: string;
  x: number;
  y: number;
  vx: number;
  color: string;
  size: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export class DouyinCanvasRenderer {
  private hits: HitBox[] = [];
  private scrollZones: ScrollZone[] = [];
  private scrolls: Record<string, number> = {};
  private lastLogSeq = 0;
  private worldPage = 0;
  private showOriginModal = false;

  // 地图主角平滑移动
  private mapAnim = { curX: 0, curY: 0, fromX: 0, fromY: 0, toX: 0, toY: 0, t0: -1, floor: 1, world: '' };
  // 战斗视觉特效
  private particles: Particle[] = [];
  private sparks: Spark[] = [];
  private danmaku: Danmaku[] = [];
  private anim = { player: { flash: 0, lunge: 0 }, enemy: { flash: 0, lunge: 0 } };
  private shake = 0;
  private lastFxId = 0;
  private lastFxSeq = 0;
  private gesture: { spriteId: string; caption: string; since: number; color: string } | null = null;
  private bubble = { text: '', until: 0, color: '#e8eaf2' };
  private outroDissolved = false;
  private outroPrevElapsed = 0;

  constructor(
    private ctx: CanvasRenderingContext2D,
    private metrics: ScreenMetrics,
    private game: DouyinGameController,
  ) {}

  handleTap(x: number, y: number): void {
    // 逆序命中：后绘制的浮层/弹窗优先响应
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        h.onTap(x - h.x, y - h.y);
        return;
      }
    }
  }

  handleDrag(x: number, y: number, dy: number): void {
    for (let i = this.scrollZones.length - 1; i >= 0; i--) {
      const z = this.scrollZones[i];
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
        const cur = this.scrolls[z.id] ?? 0;
        this.scrolls[z.id] = Math.max(0, Math.min(z.maxScroll, cur - dy));
        return;
      }
    }
  }

  private addHit(x: number, y: number, w: number, h: number, onTap: (rx: number, ry: number) => void): void {
    this.hits.push({ x, y, w, h, onTap });
  }

  private addClippedHit(
    x: number,
    y: number,
    w: number,
    h: number,
    clipY: number,
    clipH: number,
    onTap: (rx: number, ry: number) => void,
  ): void {
    const top = Math.max(y, clipY);
    const bot = Math.min(y + h, clipY + clipH);
    if (bot - top < 4) return;
    this.hits.push({
      x,
      y: top,
      w,
      h: bot - top,
      onTap: (rx, ry) => onTap(rx, ry + (top - y)),
    });
  }

  private addScrollZone(id: string, x: number, y: number, w: number, h: number, maxScroll: number): number {
    const max = Math.max(0, maxScroll);
    const cur = Math.max(0, Math.min(max, this.scrolls[id] ?? 0));
    this.scrolls[id] = cur;
    this.scrollZones.push({ id, x, y, w, h, maxScroll: max });
    return cur;
  }

  // ------------------------------------------------------------------ 通用绘图原语
  private box(x: number, y: number, w: number, h: number, fill: string, border = '#0d0d14', bw = 2): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    if (bw > 0) {
      ctx.strokeStyle = border;
      ctx.lineWidth = bw;
      ctx.strokeRect(x + bw / 2, y + bw / 2, w - bw, h - bw);
    }
  }

  private btn(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    opts: { bg?: string; color?: string; border?: string; size?: number; disabled?: boolean; sub?: string },
    onTap: () => void,
  ): void {
    const ctx = this.ctx;
    const bg = opts.disabled ? '#1a2033' : opts.bg ?? '#242c44';
    const color = opts.disabled ? '#6b7590' : opts.color ?? '#ffffff';
    this.box(x, y, w, h, bg, opts.border ?? '#0d0d14', 2);
    if (!opts.disabled) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 2, y + 2, w - 4, 2);
    }
    ctx.font = `900 ${opts.size ?? 13}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (opts.sub) {
      ctx.fillText(this.clipText(label, w - 12), x + w / 2, y + h * 0.38);
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = opts.disabled ? '#565e78' : '#b8c0d8';
      ctx.fillText(this.clipText(opts.sub, w - 12), x + w / 2, y + h * 0.72);
    } else {
      ctx.fillText(this.clipText(label, w - 10), x + w / 2, y + h / 2 + 1);
    }
    if (!opts.disabled) this.addHit(x, y, w, h, () => onTap());
  }

  private clippedBtn(
    x: number,
    y: number,
    w: number,
    h: number,
    clipY: number,
    clipH: number,
    label: string,
    opts: { bg?: string; color?: string; border?: string; size?: number; disabled?: boolean; sub?: string },
    onTap: () => void,
  ): void {
    const ctx = this.ctx;
    const bg = opts.disabled ? '#1a2033' : opts.bg ?? '#242c44';
    const color = opts.disabled ? '#6b7590' : opts.color ?? '#ffffff';
    this.box(x, y, w, h, bg, opts.border ?? '#0d0d14', 2);
    if (!opts.disabled) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 2, y + 2, w - 4, 2);
    }
    ctx.font = `900 ${opts.size ?? 13}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (opts.sub) {
      ctx.fillText(this.clipText(label, w - 12), x + w / 2, y + h * 0.38);
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = opts.disabled ? '#565e78' : '#b8c0d8';
      ctx.fillText(this.clipText(opts.sub, w - 12), x + w / 2, y + h * 0.72);
    } else {
      ctx.fillText(this.clipText(label, w - 10), x + w / 2, y + h / 2 + 1);
    }
    if (!opts.disabled) this.addClippedHit(x, y, w, h, clipY, clipH, () => onTap());
  }

  private originShortTag(origin: OriginDef): string {
    const parts: string[] = [];
    const s = origin.stats;
    if (s?.hp) parts.push(`HP${s.hp > 0 ? `+${s.hp}` : s.hp}`);
    if (s?.atk) parts.push(`攻${s.atk > 0 ? `+${s.atk}` : s.atk}`);
    if (s?.def) parts.push(`防${s.def > 0 ? `+${s.def}` : s.def}`);
    if (s?.spd) parts.push(`速+${s.spd}`);
    if (s?.crit) parts.push(`暴+${Math.round(s.crit * 100)}%`);
    if (s?.dodge) parts.push(`闪+${Math.round(s.dodge * 100)}%`);
    if (s?.energyGain) parts.push(`充+${Math.round(s.energyGain * 100)}%`);
    if (origin.startGoldDelta) parts.push(`开局+${origin.startGoldDelta}币`);
    if (origin.extraRerolls) parts.push(`+${origin.extraRerolls}免费刷新`);
    const firstCons = origin.startConsumables?.[0] ? getConsumable(origin.startConsumables[0])?.name : null;
    if (firstCons) parts.push(`带「${firstCons}」`);
    return parts.length > 0 ? parts.join(' ') : origin.title;
  }

  private clipText(s: string, maxW: number): string {
    if (this.ctx.measureText(s).width <= maxW) return s;
    let out = s;
    while (out.length > 1 && this.ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
    return out + '…';
  }

  private wrap(text: string, maxW: number, font: string): string[] {
    const ctx = this.ctx;
    ctx.font = font;
    const lines: string[] = [];
    for (const para of text.split('\n')) {
      let cur = '';
      for (const ch of para) {
        if (ctx.measureText(cur + ch).width > maxW && cur.length > 0) {
          lines.push(cur);
          cur = ch;
        } else {
          cur += ch;
        }
      }
      if (cur) lines.push(cur);
    }
    return lines;
  }

  private outlined(text: string, x: number, y: number, color: string, size: number, align: CanvasTextAlign = 'center', stroke = '#0d0d14'): void {
    const ctx = this.ctx;
    ctx.font = `900 ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, Math.floor(size / 4));
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  // ------------------------------------------------------------------ 主帧入口
  render(now: number, dt: number): void {
    this.hits = [];
    this.scrollZones = [];
    const { ctx, metrics } = this;
    const { width: w, height: h, dpr } = metrics;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#090c14';
    ctx.fillRect(0, 0, w, h);

    if (this.game.screen === 'title') {
      this.drawTitle(now);
    } else {
      this.showOriginModal = false;
      if (this.game.screen === 'intro') {
        this.drawIntro(now);
      } else {
        this.drawRun(now, dt);
      }
    }

    // 浮层弹窗（按优先级从低到高）
    if (this.game.run && (this.game.run.phase === 'dead' || this.game.run.phase === 'victory')) {
      this.drawSummaryCard();
    }
    if (this.showOriginModal && this.game.screen === 'title') {
      this.drawOriginModal();
    }
    if (this.game.showStarterCompanionStory) {
      this.drawStarterDogModal();
    }
    if (this.game.showSidebarModal) {
      this.drawSidebarModal();
    }
    if (this.game.metaTab) {
      this.drawMetaModal();
    }

    // 全局 Toast
    if (this.game.toast && Date.now() < this.game.toastUntil) {
      const ty = metrics.safeTop + 44;
      this.box(16, ty, w - 32, 32, 'rgba(13,13,20,0.95)', '#ffe14d', 2);
      ctx.font = `700 12px ${FONT}`;
      ctx.fillStyle = '#ffe14d';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.clipText(this.game.toast, w - 48), w / 2, ty + 16);
    }
  }

  // ------------------------------------------------------------------ 1. 标题页
  private drawTitle(now: number): void {
    const { ctx, metrics, game } = this;
    const { width: w, height: h, safeTop, safeBottom } = metrics;
    const meta = game.meta;
    const usableH = h - safeTop - safeBottom;
    const compact = usableH < 700 || (usableH < 740 && game.hasSavedRun);
    let y = safeTop + (compact ? 4 : 8);

    // 顶部徽标 + 适龄提示（抖音公开上线合规必需）+ 侧边栏入口有奖按钮
    this.box(14, y, 32, 22, '#1f7a3a', '#4ade80', 2);
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('8+', 30, y + 11);

    if (game.sidebarAvailable) {
      const claimed = game.isSidebarClaimedToday();
      this.btn(
        52,
        y,
        92,
        22,
        claimed ? '🎁 已领福利' : game.fromSidebar ? '🎁 立即领奖!' : '🎁 入口有奖',
        {
          bg: claimed ? '#1a2033' : game.fromSidebar ? '#4ade80' : '#ffe14d',
          color: claimed ? '#8a90a8' : '#0d0d14',
          border: '#0d0d14',
          size: 10,
        },
        () => {
          game.showSidebarModal = true;
        },
      );
    } else {
      const pillW = Math.min(184, w - 165);
      this.box(52, y, pillW, 22, '#131826', '#22d3ee', 2);
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = '#22d3ee';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.clipText('无限流 · 抽象像素 ROGUELIKE', pillW - 10), 52 + pillW / 2, y + 11);
    }
    y += compact ? 24 : 26;

    // 主角 + 大运重卡插画
    const bob = Math.round(Math.sin(now / 320)) * 2;
    const heroScale = compact ? 2.1 : 2.7;
    const truckScale = compact ? 2.8 : 3.5;
    drawSprite(ctx, 'hero', w / 2 - (compact ? 84 : 106), y + (compact ? 6 : 8) + bob, heroScale);
    drawSprite(ctx, 'truck', w / 2 - (compact ? 38 : 48), y + 2, truckScale);
    y += compact ? 48 : 62;

    this.outlined('快来撞大运', w / 2, y + (compact ? 11 : 13), '#ffe14d', compact ? 24 : 29);
    y += compact ? 24 : 30;
    ctx.font = `700 ${compact ? 10 : 11}px ${FONT}`;
    ctx.fillStyle = '#ff6ec7';
    ctx.textAlign = 'center';
    ctx.fillText(`「被大运重卡创飞，随机转生到${WORLD_IDS.length}个抽象位面」`, w / 2, y + 6);
    y += compact ? 15 : 19;

    // 若有上次中断的局内存档，显示续玩按钮
    if (game.hasSavedRun) {
      this.btn(14, y, w - 28, compact ? 28 : 32, '▶ 继续上次撞大运（已自动存档）', { bg: '#1e3a2f', border: '#4ade80', color: '#4ade80', size: compact ? 11 : 12 }, () => {
        game.resumeSavedRun();
      });
      y += compact ? 32 : 36;
    }

    // 底部操作区锚点（含抖音过审必需《健康游戏忠告》）
    const bottomEdge = h - safeBottom;
    const noticeY = bottomEdge - 24;
    const metaBtnH = compact ? 32 : 36;
    const metaBtnY = noticeY - 4 - metaBtnH;
    const startBtnH = compact ? 38 : 42;
    const startBtnY = metaBtnY - 5 - startBtnH;
    const statsY = startBtnY - 10;
    const chaosH = compact ? 24 : 26;
    const chaosY = startBtnY - 19 - chaosH;

    // 中部区：10 大位面分页卡片 + 出身/内卷 + 每日挑战
    const midTop = y;
    const midBottom = chaosY - 5;
    const originHeatH = compact ? 44 : 46;
    const dailyH = compact ? 38 : 40;
    const midControlsH = originHeatH + 5 + dailyH;
    const availGridH = midBottom - midTop - midControlsH - 8;
    const headerH = 22;
    const headerGap = 4;
    const rowGap = 5;
    const cardH = Math.min(54, Math.max(34, Math.floor((availGridH - headerH - headerGap - rowGap * 2) / 3)));
    const gridTotalH = headerH + headerGap + cardH * 3 + rowGap * 2;
    const extraMid = Math.max(0, midBottom - midTop - gridTotalH - midControlsH - 8);
    const gridTop = midTop + Math.min(8, Math.floor(extraMid * 0.25));

    // 分页头（第1页前6个位面 / 第2页后4个位面）
    const perPage = 6;
    const totalPages = Math.max(1, Math.ceil(WORLD_IDS.length / perPage));
    this.worldPage = Math.max(0, Math.min(totalPages - 1, this.worldPage));
    const pageWorlds = WORLD_IDS.slice(this.worldPage * perPage, (this.worldPage + 1) * perPage);

    ctx.font = `700 10px ${FONT}`;
    ctx.fillStyle = '#8a90a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.clipText(`定向撞大运 · 到访自选 (${WORLD_IDS.length}位面)`, w - 188), 14, gridTop + headerH / 2);

    const pagX = w - 168;
    this.btn(
      pagX,
      gridTop,
      58,
      headerH,
      '◀ 上一页',
      {
        bg: this.worldPage > 0 ? '#1e2740' : '#141926',
        color: this.worldPage > 0 ? '#22d3ee' : '#565e78',
        disabled: this.worldPage === 0,
        size: 9,
      },
      () => {
        this.worldPage = Math.max(0, this.worldPage - 1);
      },
    );
    this.btn(
      pagX + 61,
      gridTop,
      32,
      headerH,
      `${this.worldPage + 1}/${totalPages}`,
      { bg: '#131826', color: '#ffe14d', border: '#2a3555', size: 10 },
      () => {
        this.worldPage = (this.worldPage + 1) % totalPages;
      },
    );
    this.btn(
      pagX + 96,
      gridTop,
      58,
      headerH,
      '下一页 ▶',
      {
        bg: this.worldPage < totalPages - 1 ? '#1e2740' : '#141926',
        color: this.worldPage < totalPages - 1 ? '#22d3ee' : '#565e78',
        disabled: this.worldPage >= totalPages - 1,
        size: 9,
      },
      () => {
        this.worldPage = Math.min(totalPages - 1, this.worldPage + 1);
      },
    );

    const gridY = gridTop + headerH + headerGap;
    const colGap = 6;
    const cardW = Math.floor((w - 28 - colGap) / 2);

    pageWorlds.forEach((id, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 14 + col * (cardW + colGap);
      const cy = gridY + row * (cardH + rowGap);
      const wd = getWorld(id);
      const unlocked = worldUnlocked(meta, id);
      const cleared = meta.clearedWorlds.includes(id);

      this.box(cx, cy, cardW, cardH, unlocked ? '#131929' : '#0f131f', unlocked ? wd.accent : '#2a3555', 2);
      drawSpriteCentered(ctx, wd.bossId, cx + 19, cy + cardH / 2, 1.75, { alpha: unlocked ? 1 : 0.35 });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `900 11px ${FONT}`;
      ctx.fillStyle = unlocked ? wd.accent : '#757d96';
      ctx.fillText(this.clipText(unlocked ? wd.shortName : '？？？', cardW - 76), cx + 36, cy + cardH * 0.34);

      ctx.font = `700 9px ${FONT}`;
      ctx.fillStyle = '#8a90a8';
      ctx.fillText(this.clipText(unlocked ? `${wd.currencyEmoji}${wd.currency}` : '随机撞入解锁', cardW - 42), cx + 36, cy + cardH * 0.72);

      // 右上角短角标
      const tagText = cleared ? '✓通关' : unlocked ? '可选' : '🔒';
      const tagBg = cleared ? '#ffe14d' : unlocked ? '#4ade80' : '#242c44';
      const tagCol = cleared || unlocked ? '#0d0d14' : '#8a90a8';
      this.box(cx + cardW - 38, cy + 5, 33, 15, tagBg, '#0d0d14', 1);
      ctx.font = `900 8px ${FONT}`;
      ctx.fillStyle = tagCol;
      ctx.textAlign = 'center';
      ctx.fillText(tagText, cx + cardW - 21.5, cy + 12.5);

      this.addHit(cx, cy, cardW, cardH, () => game.startIntro('direct', id));
    });

    // 第 2 页底部第 3 行空位展示提示卡，防止切换页时下方控件跳动
    if (pageWorlds.length <= 4) {
      const hintY = gridY + 2 * (cardH + rowGap);
      this.box(14, hintY, w - 28, cardH, '#101524', '#242f4d', 1);
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = '#4ade80';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🌍 已到访 ${meta.visitedWorlds.length}/${WORLD_IDS.length} · 已通关 ${meta.clearedWorlds.length}/${WORLD_IDS.length}`, w / 2, hintY + cardH * 0.36);
      ctx.font = `700 9px ${FONT}`;
      ctx.fillStyle = '#8a90a8';
      ctx.fillText('💡 点击「快来撞大运」将优先 5 倍权重撞入未到访位面！', w / 2, hintY + cardH * 0.7);
    }

    // 出身选择条 + 内卷难度切换按钮
    const originHeatY = gridTop + gridTotalH + 6 + Math.min(8, Math.floor(extraMid * 0.35));
    const heatW = 92;
    const origW = w - 28 - heatW - 6;
    const origin = getOrigin(meta.selectedOrigin);

    this.box(14, originHeatY, origW, originHeatH, '#131929', '#22d3ee', 2);
    drawSpriteCentered(ctx, origin.spriteId, 34, originHeatY + originHeatH / 2, 1.85);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#22d3ee';
    ctx.fillText(this.clipText(`🎭 出身：${origin.name}`, origW - 88), 54, originHeatY + originHeatH * 0.33);
    this.box(14 + origW - 44, originHeatY + 4, 38, 15, '#1e2740', '#22d3ee', 1);
    ctx.font = `700 8px ${FONT}`;
    ctx.fillStyle = '#22d3ee';
    ctx.textAlign = 'center';
    ctx.fillText('6选1▾', 14 + origW - 25, originHeatY + 11.5);
    ctx.textAlign = 'left';
    ctx.font = `700 9px ${FONT}`;
    ctx.fillStyle = '#b8c0d8';
    ctx.fillText(this.clipText(this.originShortTag(origin), origW - 46), 54, originHeatY + originHeatH * 0.72);
    this.addHit(14, originHeatY, origW, originHeatH, () => {
      this.scrolls['originList'] = 0;
      this.showOriginModal = true;
    });

    const heat = Math.max(0, Math.min(5, meta.selectedHeat ?? 0));
    const heatDef = getHeatLevel(heat);
    const heatColor = heat === 0 ? '#8a90a8' : heat <= 2 ? '#fbbf24' : heat <= 4 ? '#fb923c' : '#ff4d4f';
    this.btn(
      14 + origW + 6,
      originHeatY,
      heatW,
      originHeatH,
      `🔥 内卷 Lv.${heat}`,
      {
        bg: heat === 0 ? '#182035' : '#261822',
        color: heatColor,
        border: heat === 0 ? '#2a3555' : heatColor,
        sub: `${heatDef.name}${heatDef.pointsMul > 1 ? ` ×${heatDef.pointsMul}` : ''}`,
        size: 11,
      },
      () => {
        const nextHeat = (heat + 1) % 6;
        game.selectHeat(nextHeat);
        const nh = getHeatLevel(nextHeat);
        game.showToast(`🔥 内卷 Lv.${nextHeat}「${nh.name}」：${nh.desc}`, 2400);
      },
    );

    // 每日挑战按钮
    const dailyY = originHeatY + originHeatH + 5;
    const daily = getDailyChallenge(todayDateKey(), WORLD_IDS);
    const dWorld = getWorld(daily.worldId);
    const dMod = getDailyModifier(daily.modId);
    const dailyDone = meta.dailyCompletedDate === daily.dateKey;
    this.box(14, dailyY, w - 28, dailyH, '#151b2d', dailyDone ? '#4ade80' : '#ffe14d', 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = dailyDone ? '#4ade80' : '#ffe14d';
    ctx.fillText(this.clipText(`📅 每日挑战 · ${dWorld.shortName} · ${dMod?.emoji ?? ''}${dMod?.name ?? ''}`, w - 114), 22, dailyY + dailyH * 0.34);
    ctx.font = `700 9px ${FONT}`;
    ctx.fillStyle = '#b8c0d8';
    ctx.fillText(this.clipText(dMod?.desc ?? '', w - 114), 22, dailyY + dailyH * 0.72);
    this.box(w - 88, dailyY + Math.round((dailyH - 22) / 2), 68, 22, dailyDone ? '#1e3a2f' : '#ffe14d', '#0d0d14', 1);
    ctx.font = `900 10px ${FONT}`;
    ctx.fillStyle = dailyDone ? '#4ade80' : '#0d0d14';
    ctx.textAlign = 'center';
    ctx.fillText(dailyDone ? '✓ 已通关' : '出击 ▶', w - 54, dailyY + dailyH / 2 + 0.5);
    this.addHit(14, dailyY, w - 28, dailyH, () => game.startDailyRun());

    // 抽象浓度开关
    const chaos = meta.chaosMode;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#ff6ec7';
    ctx.fillText('抽象浓度', 14, chaosY + chaosH / 2);
    this.btn(w - 196, chaosY, 88, chaosH, '🌀 彻底发疯', { bg: chaos ? '#ff6ec7' : '#1b2236', color: chaos ? '#0d0d14' : '#8a90a8', size: 11 }, () => game.setChaosMode(true));
    this.btn(w - 102, chaosY, 88, chaosH, '🙂 文明打工', { bg: !chaos ? '#22d3ee' : '#1b2236', color: !chaos ? '#0d0d14' : '#8a90a8', size: 11 }, () => game.setChaosMode(false));

    // 底部操作区文字 & 按钮
    ctx.font = `700 10px ${FONT}`;
    ctx.fillStyle = '#b8c0d8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.clipText(
        `⚡梗能量 ${meta.memePoints}  ·  🏆通关 ${meta.wins}/${meta.runs}  ·  🌍位面 ${meta.visitedWorlds.length}/${WORLD_IDS.length}  ·  🎬结局 ${meta.codex.endings.length}/${ALL_ENDINGS.length}`,
        w - 20,
      ),
      w / 2,
      statsY,
    );
    this.btn(14, startBtnY, w - 28, startBtnH, '🚚  快 来 撞 大 运 ！', { bg: '#ff6ec7', color: '#0d0d14', size: compact ? 15 : 17 }, () => game.startIntro('random'));
    const triW = Math.floor((w - 28 - 12) / 3);
    this.btn(14, metaBtnY, triW, metaBtnH, '✨ 天赋树', { bg: '#1e2740', color: '#22d3ee', size: compact ? 12 : 13 }, () => {
      this.scrolls['talents'] = 0;
      game.metaTab = 'talents';
    });
    this.btn(14 + triW + 6, metaBtnY, triW, metaBtnH, `🏆 成就 ${meta.achievements.length}/${ACHIEVEMENTS.length}`, { bg: '#1e2740', color: '#4ade80', size: compact ? 11 : 12 }, () => {
      this.scrolls['achievements'] = 0;
      game.metaTab = 'achievements';
    });
    this.btn(14 + (triW + 6) * 2, metaBtnY, w - 28 - (triW + 6) * 2, metaBtnH, '📖 图鉴', { bg: '#1e2740', color: '#ffe14d', size: compact ? 12 : 13 }, () => {
      this.scrolls['codexList'] = 0;
      game.metaTab = 'codex';
    });
    ctx.font = `400 8px ${FONT}`;
    ctx.fillStyle = '#5c647d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。', w / 2, noticeY + 4);
    ctx.fillText('适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。', w / 2, noticeY + 15);
  }

  // ------------------------------------------------------------------ 2. 大运开场动画
  private drawIntro(now: number): void {
    const { ctx, metrics, game } = this;
    const intro = game.intro;
    if (!intro) return;
    const { width: w, height: h } = metrics;
    const t = now - intro.startedAt;
    const target = getWorld(intro.worldId);

    const T_HEADLIGHT = 420;
    const T_IMPACT = 1120;
    const T_SLOT = 1280;
    const T_LAND = 1700;
    const T_END = 1920;

    this.addHit(0, 0, w, h, () => game.finishIntro());

    if (t >= T_END) {
      game.finishIntro();
      return;
    }

    if (t >= T_SLOT) {
      ctx.fillStyle = '#05060a';
      ctx.fillRect(0, 0, w, h);
      const landed = t >= T_LAND;
      const rollT = clamp01((t - T_SLOT) / (T_LAND - T_SLOT));
      const slotW = Math.min(w - 32, 300);
      const slotH = 68;
      const sx = (w - slotW) / 2;
      const sy = h * 0.46 - slotH / 2;
      this.outlined('💥 恭喜撞大运！', w / 2, h * 0.24, '#ffe14d', 24);
      this.outlined(landed ? '已锁定转生位面' : '正在分配转生位面…', w / 2, h * 0.24 + 32, '#c8cde0', 13);

      const itemH = 26;
      const spins = 10 * (1 - easeOutCubic(rollT));
      const targetIdx = WORLD_IDS.indexOf(intro.worldId);
      const offset = landed ? targetIdx * itemH : ((targetIdx + spins) % WORLD_IDS.length) * itemH;
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, slotW, slotH);
      ctx.clip();
      ctx.fillStyle = '#0d0d14';
      ctx.fillRect(sx, sy, slotW, slotH);
      for (let k = -2; k <= WORLD_IDS.length + 1; k++) {
        const idx = ((k % WORLD_IDS.length) + WORLD_IDS.length) % WORLD_IDS.length;
        const y = sy + slotH / 2 + (k * itemH - offset) - itemH / 2;
        const wd = getWorld(WORLD_IDS[idx]);
        const isTarget = landed && idx === targetIdx;
        this.outlined(`${wd.currencyEmoji} ${wd.shortName}`, w / 2, y + itemH / 2, isTarget ? wd.accent : '#8a90a8', isTarget ? 18 : 14);
      }
      ctx.restore();
      ctx.strokeStyle = landed ? target.accent : '#2a3555';
      ctx.lineWidth = 4;
      ctx.strokeRect(sx - 2, sy - 2, slotW + 4, slotH + 4);
      if (landed) {
        this.outlined(target.name, w / 2, sy + slotH + 34, target.accent, 15);
        if (intro.isDaily) {
          const dm = getDailyModifier(intro.dailyMod);
          this.outlined(`📅 每日词缀：${dm?.emoji ?? ''} ${dm?.name ?? ''}`, w / 2, sy + slotH + 58, '#ffe14d', 12);
        }
      }
      ctx.font = `700 11px ${FONT}`;
      ctx.fillStyle = '#6b7590';
      ctx.textAlign = 'right';
      ctx.fillText('点击任意处跳过 ›', w - 12, h - metrics.safeBottom - 16);
      return;
    }

    const speed = clamp01((t - T_HEADLIGHT) / (T_IMPACT - T_HEADLIGHT));
    const flash = t >= T_IMPACT ? Math.max(0, 1 - (t - T_IMPACT) / 260) : 0;
    const shakeAmp = t < T_IMPACT ? speed * 6 : flash * 16;
    const truckScale = Math.max(3, Math.floor(Math.min(w / 62, h / 110)));
    const truckW = 40 * truckScale;
    const truckH = 16 * truckScale;
    const heroPx = 16 * truckScale;
    const roadY = Math.round(h * 0.62);
    const heroX = w * 0.28;
    const heroGround = roadY + 24;

    ctx.save();
    ctx.translate((Math.random() - 0.5) * shakeAmp, (Math.random() - 0.5) * shakeAmp);
    ctx.fillStyle = '#070910';
    ctx.fillRect(-20, -20, w + 40, h + 40);
    ctx.fillStyle = '#141a28';
    ctx.fillRect(0, roadY, w, h - roadY);
    ctx.fillStyle = '#2a3555';
    for (let dx = -((t / 6) % 40); dx < w; dx += 40) ctx.fillRect(dx, roadY + 20, 22, 4);

    if (t < T_IMPACT) {
      drawSprite(ctx, 'hero', heroX - heroPx / 2, heroGround - heroPx, truckScale);
      this.box(heroX - 40, heroGround - heroPx - 42, 164, 30, '#e8eaf2', '#0d0d14', 2);
      ctx.font = `700 12px ${FONT}`;
      ctx.fillStyle = '#0d0d14';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t < 280 ? '今天感觉要走大运…' : '诶？这灯怎么越来越大！', heroX + 42, heroGround - heroPx - 27);
    } else {
      const fly = clamp01((t - T_IMPACT) / 300);
      ctx.save();
      ctx.translate(heroX - fly * w * 0.2, heroGround - heroPx - fly * h * 0.45);
      ctx.rotate(-fly * Math.PI * 3);
      drawSprite(ctx, 'hero', -heroPx / 2, -heroPx / 2, truckScale);
      ctx.restore();
    }

    if (t >= T_HEADLIGHT - 60) {
      const enter = easeOutCubic(speed);
      const stopX = heroX - truckW * 0.1;
      const tx = w + 20 - enter * (w + 20 - stopX);
      const ty = heroGround - truckH + 6;
      drawSprite(ctx, 'truck', tx, ty, truckScale);
      this.outlined('大运', tx + 30 * truckScale, ty + 8.5 * truckScale, '#ffe14d', Math.round(4.4 * truckScale), 'center', '#7a1016');
      if (intro.isDaily) {
        const dm = getDailyModifier(intro.dailyMod);
        const signText = `📅 每日：${target.shortName}${dm ? ` · ${dm.emoji}${dm.name}` : ''}`;
        const sw = Math.min(w - 28, Math.max(140, 20 + signText.length * 10));
        this.box(tx + 2, ty - 28, sw, 24, '#ffe14d', '#0d0d14', 2);
        ctx.font = `900 11px ${FONT}`;
        ctx.fillStyle = '#0d0d14';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.clipText(signText, sw - 8), tx + 2 + sw / 2, ty - 16);
      } else if (intro.mode === 'direct') {
        const sw = Math.min(180, 28 + target.truckSign.length * 13);
        this.box(tx + 2, ty - 28, sw, 24, '#ffe14d', '#0d0d14', 2);
        ctx.font = `900 12px ${FONT}`;
        ctx.fillStyle = '#0d0d14';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🪧 ${target.truckSign}`, tx + 2 + sw / 2, ty - 16);
      }
    }

    if (flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${flash})`;
      ctx.fillRect(-20, -20, w + 40, h + 40);
    }
    this.outlined(t >= T_IMPACT ? '💥 轰！！' : '🚚 大运重卡・创飞穿越中……', w / 2, metrics.safeTop + 36, t >= T_IMPACT ? '#ffe14d' : '#22d3ee', t >= T_IMPACT ? 30 : 14);
    ctx.restore();
  }

  // ------------------------------------------------------------------ 3. 局内竖屏分屏
  private drawRun(now: number, dt: number): void {
    const { metrics, game } = this;
    const run = game.run;
    if (!run) return;
    const { width: w, height: h, safeTop, safeBottom } = metrics;

    const topH = 50;
    const quickH = 68;
    const navH = 46;
    const usableH = h - safeTop - safeBottom;
    const choiceH =
      run.phase === 'explore'
        ? 50
        : run.phase === 'shop'
          ? Math.max(200, Math.round(usableH * 0.31))
          : Math.max(176, Math.round(usableH * 0.27));
    const minLogH = 48;
    const maxStage = Math.max(160, usableH - topH - quickH - choiceH - minLogH - navH);
    const stageH = Math.min(Math.round(Math.min(usableH * 0.36, w * 0.8)), maxStage);
    const logH = Math.max(minLogH, usableH - topH - stageH - quickH - choiceH - navH);

    const yTop = safeTop;
    const yStage = yTop + topH;
    const yQuick = yStage + stageH;
    const yLog = yQuick + quickH;
    const yChoice = yLog + logH;
    const yNav = yChoice + choiceH;

    this.drawTopStatusBar(0, yTop, w, topH);

    // 上半屏舞台：地图 / 战斗 / 事件特写
    if (run.phase === 'combat' || run.phase === 'midChoice') {
      this.drawBattleStage(0, yStage, w, stageH, now, dt);
    } else if (run.phase === 'event' && run.currentEvent) {
      this.drawEventStage(0, yStage, w, stageH);
    } else {
      this.drawMapStage(0, yStage, w, stageH, now);
    }

    this.drawQuickBar(0, yQuick, w, quickH, now);
    this.drawLogArea(0, yLog, w, logH);
    this.drawChoiceArea(0, yChoice, w, choiceH);
    this.drawBottomNav(0, yNav, w, navH);

    // 底部抽屉浮层
    if (game.drawerTab) {
      this.drawDrawerOverlay(0, yStage + 20, w, yNav - (yStage + 20));
    }

    // 暂停遮罩
    if (game.combat && (game.autoPaused || game.manualPaused)) {
      this.box(0, yStage, w, h - yStage, 'rgba(5,6,10,0.65)', '#000', 0);
      this.box(w / 2 - 110, yStage + stageH / 2 - 36, 220, 72, '#131929', '#ffe14d', 3);
      this.outlined(game.autoPaused ? '⏸ 切后台自动暂停' : '⏸ 战斗已暂停', w / 2, yStage + stageH / 2 - 8, '#ffe14d', 15);
      this.ctx.font = `700 11px ${FONT}`;
      this.ctx.fillStyle = '#c8cde0';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('点击任意处继续战斗', w / 2, yStage + stageH / 2 + 16);
      this.addHit(0, yStage, w, h - yStage, () => {
        game.autoPaused = false;
        game.manualPaused = false;
      });
    }
  }

  private drawTopStatusBar(x: number, y: number, w: number, h: number): void {
    const { ctx, game } = this;
    const run = game.run!;
    const p = run.player;
    const world = getWorld(run.worldId);
    const info = world.floors[run.floor - 1] ?? world.floors[0];
    const stats = getStats(run);

    this.box(x, y, w, h, '#121828', '#0d0d14', 2);
    // 左上楼层名
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = world.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.clipText(`第${info.id}层 ${info.name}`, w - 144), x + 8, y + 14);

    // 六大羁绊徽章
    let sx = x + w - 130;
    for (const tag of SYNERGY_TAGS) {
      const s = stats.synergies[tag];
      const bg = s.tier >= 2 ? '#a78bfa' : s.tier >= 1 ? '#4ade80' : '#1c243a';
      ctx.fillStyle = bg;
      ctx.fillRect(sx, y + 6, 19, 15);
      ctx.font = `700 8px ${FONT}`;
      ctx.fillStyle = s.tier >= 1 ? '#0d0d14' : '#7b849e';
      ctx.textAlign = 'center';
      ctx.fillText(`${SYN_EMOJI[tag]}${s.count}`, sx + 9.5, y + 14);
      sx += 21;
    }

    // HP & 能量条
    const barW = w - 148;
    this.box(x + 8, y + 27, barW, 14, '#1a0f14', '#0d0d14', 2);
    const hpPct = clamp01(p.hp / Math.max(1, stats.maxHp));
    ctx.fillStyle = '#ff4d4f';
    ctx.fillRect(x + 10, y + 29, Math.round((barW - 4) * hpPct), 7);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(x + 10, y + 36, Math.round((barW - 4) * clamp01(p.energy / 100)), 3);

    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(`${p.hp}/${stats.maxHp}`, x + 14 + barW, y + 34);

    // 货币
    this.box(x + w - 66, y + 24, 58, 20, '#1d253b', '#0d0d14', 2);
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#ffe14d';
    ctx.textAlign = 'center';
    ctx.fillText(`${world.currencyEmoji}${p.gold}`, x + w - 37, y + 34);
  }

  private drawMapStage(x: number, y: number, w: number, h: number, now: number): void {
    const { ctx, game } = this;
    const run = game.run!;
    const grid = run.maps[run.floor - 1];
    const world = getWorld(run.worldId);
    const p = run.player;

    ctx.fillStyle = '#0b0f1a';
    ctx.fillRect(x, y, w, h);

    const titleH = 22;
    const tile = Math.max(24, Math.floor(Math.min((w - 14) / MAP_SIZE, (h - titleH - 8) / MAP_SIZE)));
    const ox = Math.round(x + (w - tile * MAP_SIZE) / 2);
    const oy = Math.round(y + titleH + (h - titleH - tile * MAP_SIZE) / 2);

    this.outlined(`${world.shortName} · 第${run.floor}层 ${world.floors[run.floor - 1]?.name ?? ''}`, x + w / 2, y + 12, world.accent, 12);

    // 主角平移插值
    if (this.mapAnim.floor !== run.floor || this.mapAnim.world !== run.worldId || this.mapAnim.t0 < 0) {
      this.mapAnim = { curX: p.x, curY: p.y, fromX: p.x, fromY: p.y, toX: p.x, toY: p.y, t0: now, floor: run.floor, world: run.worldId };
    } else if (this.mapAnim.toX !== p.x || this.mapAnim.toY !== p.y) {
      this.mapAnim = { ...this.mapAnim, fromX: this.mapAnim.curX, fromY: this.mapAnim.curY, toX: p.x, toY: p.y, t0: now };
    }
    const mt = clamp01((now - this.mapAnim.t0) / 140);
    const me = easeOutCubic(mt);
    this.mapAnim.curX = this.mapAnim.fromX + (this.mapAnim.toX - this.mapAnim.fromX) * me;
    this.mapAnim.curY = this.mapAnim.fromY + (this.mapAnim.toY - this.mapAnim.fromY) * me;

    const pulse = 0.5 + 0.5 * Math.sin(now / 260);
    const pad = 2;
    const inner = tile - pad * 2;
    const scale = Math.max(1, Math.floor(inner / 12));

    for (let gy = 0; gy < MAP_SIZE; gy++) {
      for (let gx = 0; gx < MAP_SIZE; gx++) {
        const c = grid[gy]?.[gx];
        if (!c) continue;
        const px = ox + gx * tile;
        const py = oy + gy * tile;
        const cx = px + tile / 2;
        const cy = py + tile / 2;
        if (c.state === 'hidden') {
          drawSpriteCentered(ctx, world.fogSprite, cx, cy, scale, { alpha: 0.92 });
        } else if (c.state === 'reachable') {
          drawSpriteCentered(ctx, world.fogSprite, cx, cy, scale, { alpha: 0.4 });
          ctx.fillStyle = `rgba(255,225,77,${0.08 + 0.1 * pulse})`;
          ctx.fillRect(px + 2, py + 2, tile - 4, tile - 4);
          ctx.strokeStyle = `rgba(255,225,77,${0.55 + 0.45 * pulse})`;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(px + 1.5, py + 1.5, tile - 3, tile - 3);
          drawSpriteCentered(ctx, 'icon_question', cx, cy, Math.max(1, scale - 1), { alpha: 0.6 + 0.4 * pulse });
        } else {
          drawSpriteCentered(ctx, world.floorSprite, cx, cy, scale);
          const icon = TILE_ICON[c.type];
          if (icon) drawSpriteCentered(ctx, icon, cx, cy, Math.max(1, scale - (c.type === 'stairs' ? 0 : 1)), { alpha: c.state === 'cleared' ? 0.28 : 1 });
          if (c.state === 'cleared' && c.type !== 'empty' && c.type !== 'start') {
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(px + tile - 10, py + tile - 10, 6, 6);
          }
        }
      }
    }

    // 主角 + 跟班
    const hs = Math.max(1, Math.floor((tile - 4) / 16));
    const bob = Math.round(Math.sin(now / 320)) * 2;
    const hcx = ox + this.mapAnim.curX * tile + tile / 2;
    const hcy = oy + this.mapAnim.curY * tile + tile / 2 - bob;
    drawSpriteCentered(ctx, 'hero', hcx, hcy, hs);
    const comp = getCompanion(p.companion);
    if (comp) {
      drawSpriteCentered(ctx, comp.spriteId, hcx + tile * 0.28, hcy + tile * 0.22, Math.max(1, hs - 1), { flipX: true });
    }

    // 点击地图格子
    this.addHit(ox, oy, tile * MAP_SIZE, tile * MAP_SIZE, (rx, ry) => {
      const gx = Math.floor(rx / tile);
      const gy = Math.floor(ry / tile);
      if (gx >= 0 && gy >= 0 && gx < MAP_SIZE && gy < MAP_SIZE) {
        game.clickTile(gx, gy);
      }
    });
  }

  private drawEventStage(x: number, y: number, w: number, h: number): void {
    const { ctx, game } = this;
    const evt = game.run?.currentEvent;
    if (!evt) return;
    const world = getWorld(game.run?.worldId);
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#070910');
    grad.addColorStop(1, world.floors[(game.run?.floor ?? 1) - 1]?.tint ?? '#2a3555');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    const scale = Math.max(3, Math.min(6, Math.floor(Math.min(w, h) / 28)));
    drawSpriteCentered(ctx, evt.spriteId, x + w / 2, y + h * 0.44, scale);
    this.outlined(evt.title, x + w / 2, y + h - 22, '#ffe14d', 15);
  }

  private drawBattleStage(x: number, y: number, w: number, h: number, now: number, dt: number): void {
    const { ctx, game } = this;
    const c = game.combat;
    const run = game.run;
    const outro = game.outro;
    if (!c || !run) return;

    const world = getWorld(run.worldId);
    const tint = world.floors[run.floor - 1]?.tint ?? '#2a3555';
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#070910');
    grad.addColorStop(1, tint);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    if (outro) {
      this.addHit(x, y, w, h, () => game.skipOutro());
    }

    // 新战斗检测
    if (c.fxSeq < this.lastFxSeq) {
      this.lastFxId = 0;
      this.particles = [];
      this.sparks = [];
      this.danmaku = [];
      this.shake = 0;
      this.gesture = null;
      this.bubble = { text: '', until: 0, color: '#e8eaf2' };
      this.outroDissolved = false;
    }
    this.lastFxSeq = c.fxSeq;

    const scale = Math.max(3, Math.min(5, Math.floor(Math.min(h / 46, w / 54))));
    const bossScale = Math.max(3, Math.min(6, scale + 1));
    const groundY = Math.round(y + h * 0.78);
    const pCx = Math.round(x + w * 0.31);
    const eCx = Math.round(x + w * 0.74);

    for (const fx of c.fx) {
      if (fx.id > this.lastFxId) {
        this.lastFxId = fx.id;
        this.consumeBattleFx(fx, c, x, y, w, h, pCx, eCx, groundY, scale, now);
      }
    }

    if (outro && outro.elapsed < this.outroPrevElapsed) this.outroDissolved = false;
    this.outroPrevElapsed = outro?.elapsed ?? 0;

    this.anim.player.flash = Math.max(0, this.anim.player.flash - dt);
    this.anim.enemy.flash = Math.max(0, this.anim.enemy.flash - dt);
    this.anim.player.lunge = Math.max(0, this.anim.player.lunge - dt * 4);
    this.anim.enemy.lunge = Math.max(0, this.anim.enemy.lunge - dt * 4);
    this.shake = Math.max(0, this.shake - dt * 40);

    const e = outro?.elapsed ?? 0;
    const won = outro?.kind === 'won';
    const lost = outro?.kind === 'lost';
    const enemyFall = won ? clamp01((e - 0.15) / 0.5) : 0;
    const enemyFade = won ? 1 - clamp01((e - 0.35) / 0.55) : 1;
    const cheer = won && e > 0.45 ? Math.abs(Math.sin((e - 0.45) * Math.PI * 3)) : 0;
    const heroFall = lost ? clamp01((e - 0.1) / 0.4) : 0;
    const heroGrey = lost && e >= 0.5;

    if (won && !this.outroDissolved && e >= 0.3) {
      this.outroDissolved = true;
      for (let i = 0; i < 24; i++) {
        this.sparks.push({
          x: eCx + (Math.random() - 0.5) * 60,
          y: groundY - Math.random() * 70,
          vx: (Math.random() - 0.5) * 90,
          vy: -40 - Math.random() * 80,
          ttl: 0.7,
          color: pick(CONFETTI_COLORS),
          size: 3,
          gravity: 220,
        });
      }
    }
    if (won && outro?.boss && this.sparks.length < 120) {
      this.sparks.push({
        x: x + Math.random() * w,
        y: y - 4,
        vx: (Math.random() - 0.5) * 50,
        vy: 100 + Math.random() * 120,
        ttl: 1.5,
        color: pick(CONFETTI_COLORS),
        size: 4,
        gravity: 110,
      });
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 1.4, (Math.random() - 0.5) * this.shake);
    }

    // 地面
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x, groundY + 4, w, y + h - groundY);

    // 跟班（娇小，站主角左后方，先画不遮挡）
    const compDef = c.companion ? getCompanion(c.companion.id) : null;
    const heroX = pCx + Math.sin(this.anim.player.lunge * Math.PI) * 18;
    const heroY = groundY + Math.round(Math.sin(now / 300)) * 2 - cheer * 10;
    if (compDef) {
      const cs = Math.max(2, Math.floor(scale * 0.55));
      const csz = getSpriteSize(compDef.spriteId);
      const cw = csz.w * cs;
      const ch = csz.h * cs;
      const compX = Math.max(x + cw / 2 + 4, heroX - 8 * scale - cw * 0.3);
      const compBottom = groundY + 2 - (won ? cheer * 8 : 0);
      drawSprite(ctx, compDef.spriteId, compX - cw / 2, compBottom - ch, cs, { alpha: lost ? 0.45 : 1 });
      if (this.bubble.text && now < this.bubble.until && !outro) {
        ctx.font = `700 10px ${FONT}`;
        const bw = Math.min(w - 16, ctx.measureText(this.bubble.text).width + 14);
        const bx = Math.max(x + 4, Math.min(x + w - bw - 4, compX - bw / 2));
        const by = Math.max(y + 24, compBottom - ch - 24);
        this.box(bx, by, bw, 18, this.bubble.color, '#0d0d14', 2);
        ctx.fillStyle = '#0d0d14';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.bubble.text, bx + bw / 2, by + 9);
      }
    }

    // 主角
    const pSz = getSpriteSize(c.player.spriteId);
    ctx.save();
    if (heroFall > 0) {
      const px0 = heroX - (pSz.w * scale) / 2;
      ctx.translate(px0, heroY);
      ctx.rotate(-heroFall * Math.PI * 0.5);
      ctx.translate(-px0, -heroY);
    }
    drawSprite(ctx, c.player.spriteId, heroX - (pSz.w * scale) / 2, heroY - pSz.h * scale, scale, {
      tint: heroGrey ? '#6b7590' : this.anim.player.flash > 0 ? '#ffffff' : undefined,
    });
    ctx.restore();

    // 敌人
    const eScale = c.isBoss ? bossScale : scale;
    const eSz = getSpriteSize(c.enemy.spriteId);
    const enemyX = eCx - Math.sin(this.anim.enemy.lunge * Math.PI) * 18;
    const enemyY = groundY + Math.round(Math.sin(-now / 260)) * 2;
    ctx.save();
    if (enemyFall > 0) {
      const ex0 = enemyX + (eSz.w * eScale) / 2;
      ctx.translate(ex0, enemyY);
      ctx.rotate(enemyFall * Math.PI * 0.5);
      ctx.translate(-ex0, -enemyY);
    }
    drawSprite(ctx, c.enemy.spriteId, enemyX - (eSz.w * eScale) / 2, enemyY - eSz.h * eScale, eScale, {
      flipX: true,
      alpha: enemyFade,
      tint: this.anim.enemy.flash > 0 ? '#ffffff' : undefined,
    });
    ctx.restore();

    // 双方血条 & ATB
    const barW = Math.min(136, w * 0.36);
    const drawUnitHud = (u: CombatState['player'], cx: number, topY: number, isPlayer: boolean) => {
      const bx = isPlayer ? Math.max(x + 6, cx - barW / 2) : Math.min(x + w - barW - 6, cx - barW / 2);
      const by = Math.max(y + 24, topY - 30);
      this.outlined(u.name, bx + barW / 2, by - 10, isPlayer ? '#22d3ee' : c.isBoss ? '#ffe14d' : '#ff6ec7', 11);
      this.box(bx, by, barW, 12, '#1a0f14', '#0d0d14', 2);
      ctx.fillStyle = isPlayer ? '#4ade80' : '#ff4d4f';
      ctx.fillRect(bx + 2, by + 2, Math.round((barW - 4) * clamp01(u.hp / Math.max(1, u.maxHp))), 8);
      ctx.font = `700 9px ${FONT}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(u.shield > 0 ? `${u.hp}/${u.maxHp} 🛡${u.shield}` : `${u.hp}/${u.maxHp}`, bx + barW - 3, by + 6);
      // ATB
      this.box(bx, groundY + 10, barW, 7, '#1a0f14', '#0d0d14', 1);
      ctx.fillStyle = isPlayer ? '#22d3ee' : '#ff9f1c';
      ctx.fillRect(bx + 1, groundY + 11, Math.round((barW - 2) * clamp01(u.gauge / GAUGE_MAX)), 5);
    };
    drawUnitHud(c.player, heroX, heroY - pSz.h * scale, true);
    drawUnitHud(c.enemy, enemyX, enemyY - eSz.h * eScale, false);

    // 飘字粒子
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.ttl -= dt;
      if (p.ttl <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = Math.min(1, p.ttl / 0.3);
      this.outlined(p.text, Math.max(x + 36, Math.min(x + w - 36, p.x)), p.y, p.color, p.big ? 17 : 13);
      ctx.globalAlpha = 1;
    }

    // 碎屑与礼花
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.ttl -= dt;
      if (s.ttl <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy += s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }

    // 实时抽象弹幕雨
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let i = this.danmaku.length - 1; i >= 0; i--) {
      const d = this.danmaku[i];
      d.x += d.vx * dt;
      ctx.font = `900 ${d.size}px ${FONT}`;
      if (d.x + ctx.measureText(d.text).width < x) {
        this.danmaku.splice(i, 1);
        continue;
      }
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#0d0d14';
      ctx.strokeText(d.text, d.x, d.y);
      ctx.fillStyle = d.color;
      ctx.fillText(d.text, d.x, d.y);
    }

    // 24×24 像素大手势特写（含 gesture_thumbsup）
    if (this.gesture) {
      const age = (now - this.gesture.since) / 1000;
      if (age >= 0.9 || outro) {
        this.gesture = null;
      } else {
        ctx.fillStyle = 'rgba(5,6,10,0.55)';
        ctx.fillRect(x, y, w, h);
        const gs = Math.max(2, Math.floor((Math.min(w, h) * 0.54) / 24));
        drawSpriteCentered(ctx, this.gesture.spriteId, x + w / 2, y + h * 0.42, gs);
        if (this.gesture.caption) {
          const capLines = this.gesture.caption.split('\n').filter(Boolean);
          capLines.slice(0, 2).forEach((line, li) => {
            this.outlined(line, x + w / 2, y + h * 0.78 + li * 20, this.gesture!.color, capLines.length > 1 ? 15 : 18, 'center', '#ff4d4f');
          });
        }
      }
    }

    // 终结演出横幅
    if (outro && e >= outro.bannerAt) {
      this.box(x + 20, y + h * 0.36, w - 40, 48, 'rgba(13,13,20,0.88)', won ? '#ff4d4f' : '#a78bfa', 3);
      this.outlined(
        won ? (outro.boss ? '🏆 位面击破！！' : '✦ 胜利！KO!!') : '💀 寄了…',
        x + w / 2,
        y + h * 0.36 + 24,
        won ? '#ffe14d' : '#ff4d4f',
        22,
      );
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.textAlign = 'right';
      ctx.fillText('点击画面跳过 ▸', x + w - 8, y + h - 8);
    }

    ctx.restore();
  }

  private consumeBattleFx(
    fx: CombatFx,
    c: CombatState,
    x: number,
    y: number,
    w: number,
    h: number,
    pCx: number,
    eCx: number,
    groundY: number,
    scale: number,
    now: number,
  ): void {
    const cx = fx.target === 'player' ? pCx : eCx;
    const topY = groundY - 16 * scale;
    switch (fx.type) {
      case 'float':
      case 'heal':
      case 'shield':
      case 'status':
        this.particles.push({
          text: fx.text ?? '',
          x: cx + (Math.random() - 0.5) * 24,
          y: topY - 10,
          vx: (Math.random() - 0.5) * 20,
          vy: -38,
          ttl: fx.big ? 1.2 : 0.9,
          color: fx.color ?? '#ffffff',
          big: !!fx.big,
        });
        if (fx.big) this.game.onVibrate?.('light');
        break;
      case 'ult':
        this.particles.push({ text: fx.text ?? '', x: x + w / 2, y: y + h * 0.25, vx: 0, vy: -8, ttl: 1.4, color: '#ffe14d', big: true });
        this.shake = Math.max(this.shake, 10);
        break;
      case 'gesture':
        this.gesture = { spriteId: fx.text ?? 'gesture_67', caption: fx.caption ?? '', since: now, color: fx.color ?? '#ffe14d' };
        this.shake = Math.max(this.shake, 14);
        this.game.onVibrate?.('medium');
        break;
      case 'danmaku':
        if (fx.text) {
          this.danmaku.push({
            text: fx.text,
            x: x + w + 8,
            y: y + 12 + Math.floor(Math.random() * 4) * 15,
            vx: -(75 + Math.random() * 75),
            color: pick(DANMAKU_COLORS),
            size: 11 + Math.floor(Math.random() * 3),
          });
          if (this.danmaku.length > 24) this.danmaku.shift();
        }
        break;
      case 'flash':
        this.anim[fx.target].flash = 0.12;
        break;
      case 'lunge':
        this.anim[fx.target].lunge = 1;
        break;
      case 'shake':
        this.shake = Math.max(this.shake, 7);
        break;
      case 'companion':
        this.bubble = { text: fx.text ?? '', until: now + 2200, color: fx.color ?? '#e8eaf2' };
        break;
      default:
        break;
    }
    void c;
  }

  private drawQuickBar(x: number, y: number, w: number, h: number, now: number): void {
    const { ctx, game } = this;
    const run = game.run!;
    const c = game.combat;
    const energy = Math.round(run.player.energy);
    const ready = !!c && c.phase === 'running' && !game.outro && energy >= 100;
    const blink = ready && Math.floor(now / 200) % 2 === 0;

    this.box(x, y, w, h, '#0e1320', '#0d0d14', 2);
    const topRowH = 30;
    const ultLabel = ready ? `⚡ 点击释放「${c?.ultName ?? '热梗大招'}」！` : `⚡ 大招充能 ${energy}%`;
    this.btn(
      x + 6,
      y + 4,
      w - 94,
      topRowH,
      ultLabel,
      {
        bg: ready ? (blink ? '#ffe14d' : '#ff9f1c') : '#1a2033',
        color: ready ? '#0d0d14' : '#8a90a8',
        size: 12,
        disabled: !ready,
      },
      () => game.castUlt(),
    );
    this.btn(x + w - 82, y + 4, 34, topRowH, game.manualPaused ? '▶' : '⏸', { bg: '#1e2740', color: '#ffe14d', size: 12 }, () => game.togglePause());
    this.btn(x + w - 44, y + 4, 38, topRowH, `${game.speed}x`, { bg: game.speed === 2 ? '#22d3ee' : '#1e2740', color: game.speed === 2 ? '#0d0d14' : '#ffffff', size: 12 }, () => game.toggleSpeed());

    // 随身梗道具快捷栏（最多 3 个消耗品胶囊，outro 期间锁定）
    const slotY = y + 38;
    const slotH = Math.max(22, h - 42);
    const gap = 6;
    const slotW = Math.floor((w - 12 - gap * (CONSUMABLE_MAX - 1)) / CONSUMABLE_MAX);
    const inCombat = !!c;
    const locked = !!game.outro || run.phase === 'dead' || run.phase === 'victory' || (inCombat && c?.phase !== 'running');

    for (let i = 0; i < CONSUMABLE_MAX; i++) {
      const sx = x + 6 + i * (slotW + gap);
      const cid = run.player.consumables[i];
      const cdef = cid ? getConsumable(cid) : null;
      if (!cdef) {
        this.box(sx, slotY, slotW, slotH, '#121726', '#1f2840', 1);
        ctx.font = `700 9px ${FONT}`;
        ctx.fillStyle = '#4c5570';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🎒 空道具槽', sx + slotW / 2, slotY + slotH / 2);
        continue;
      }
      const exploreDim = !inCombat && !cdef.usableInExplore;
      const borderCol = locked ? '#2a3045' : exploreDim ? '#3a4668' : RARITY_COLORS[cdef.rarity];
      const bgCol = locked ? '#111624' : exploreDim ? '#151c2e' : '#1a233b';
      this.box(sx, slotY, slotW, slotH, bgCol, borderCol, 1.5);
      drawSpriteCentered(ctx, cdef.spriteId, sx + 13, slotY + slotH / 2, 1.45, { alpha: locked || exploreDim ? 0.45 : 1 });
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = locked ? '#565e78' : exploreDim ? '#8a90a8' : '#f1f5f9';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.clipText(cdef.name, slotW - 26), sx + 23, slotY + slotH / 2);
      if (!locked) {
        this.addHit(sx, slotY, slotW, slotH, () => {
          game.useConsumable(i);
        });
      }
    }
  }

  private drawLogArea(x: number, y: number, w: number, h: number): void {
    const { ctx, game } = this;
    const run = game.run!;
    this.box(x, y, w, h, '#090c14', '#0d0d14', 1);

    const font = `700 11px ${FONT}`;
    const rendered: Array<{ text: string; color: string }> = [];
    for (const entry of run.log.slice(-24)) {
      const lines = this.wrap(`› ${entry.text}`, w - 18, font);
      for (const l of lines) rendered.push({ text: l, color: LOG_COLOR[entry.kind] ?? '#d0d4e4' });
    }
    const lineH = 16;
    const contentH = rendered.length * lineH + 10;
    const maxScroll = Math.max(0, contentH - h);
    if (run.logSeq !== this.lastLogSeq) {
      this.lastLogSeq = run.logSeq;
      this.scrolls['log'] = maxScroll;
    }
    const scroll = this.addScrollZone('log', x, y, w, h, maxScroll);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 2, y + 2, w - 4, h - 4);
    ctx.clip();
    ctx.font = font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    rendered.forEach((r, i) => {
      const ly = y + 6 + i * lineH - scroll;
      if (ly + lineH < y || ly > y + h) return;
      ctx.fillStyle = r.color;
      ctx.fillText(r.text, x + 8, ly);
    });
    ctx.restore();
  }

  private drawChoiceArea(x: number, y: number, w: number, h: number): void {
    const { ctx, game } = this;
    const run = game.run!;
    this.box(x, y, w, h, '#101625', '#0d0d14', 2);

    if (run.phase === 'explore') {
      ctx.font = `700 12px ${FONT}`;
      ctx.fillStyle = '#8a90a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧭 点击上半屏相邻的高亮格子进行探索', x + w / 2, y + h / 2);
      return;
    }

    if (run.phase === 'combat') {
      ctx.font = `700 11px ${FONT}`;
      ctx.fillStyle = '#a78bfa';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(game.outro ? '✨ 战斗演出中（点击上半屏可跳过）' : '⚔ 自动对战中 · 蓄满 100% 能量点上方释放热梗大招！', x + w / 2, y + h / 2);
      return;
    }

    if (run.phase === 'midChoice' && game.combat) {
      const c = game.combat;
      ctx.font = `900 11px ${FONT}`;
      ctx.fillStyle = '#ffe14d';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(this.clipText(`🗣️ ${c.midLine}`, w - 16), x + 8, y + 6);
      const opts = c.midOptions;
      const btnH = Math.min(44, Math.floor((h - 32) / Math.max(1, opts.length)) - 4);
      opts.forEach((o, i) => {
        const locked = (o.requiresRelic && !c.relicIds.includes(o.requiresRelic)) || (o.requiresAnyRelic && c.relicIds.length === 0);
        this.btn(x + 8, y + 26 + i * (btnH + 4), w - 16, btnH, o.text, { bg: locked ? '#1a2033' : '#242c44', color: '#ffe14d', sub: o.desc, disabled: !!locked, size: 12 }, () =>
          game.chooseMidBattle(i),
        );
      });
      return;
    }

    if (run.phase === 'stairs') {
      const last = run.floor >= TOTAL_FLOORS;
      const world = getWorld(run.worldId);
      this.btn(x + 10, y + 12, w - 20, 48, last ? `👑 敲开 ${world.shortName} Boss 门` : `🚪 ${world.stairsVerb}第 ${run.floor + 1} 层`, { bg: '#ff6ec7', color: '#0d0d14', size: 14 }, () =>
        game.descend(),
      );
      this.btn(x + 10, y + 68, w - 20, 42, '🧭 先在这层再逛逛', { bg: '#1e2740', color: '#c8cde0', size: 13 }, () => game.stayHere());
      return;
    }

    if (run.phase === 'loot') {
      ctx.font = `900 11px ${FONT}`;
      ctx.fillStyle = '#ffe14d';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`🎁 ${run.lootSource}（三选一）`, x + 8, y + 6);
      const n = Math.max(1, run.lootOffers.length);
      const cw = Math.floor((w - 16 - (n - 1) * 6) / n);
      const ch = h - 30;
      run.lootOffers.forEach((offer, i) => {
        const cx = x + 8 + i * (cw + 6);
        const cy = y + 24;
        const base = offer.item ? getItem(offer.item.baseId) : offer.relicId ? getItem(offer.relicId) : null;
        const border = offer.item ? RARITY_COLORS[offer.item.rarity] : base ? RARITY_COLORS[base.rarity] : '#4ade80';
        this.box(cx, cy, cw, ch, '#151c2e', border, 2);
        if (base) drawSpriteCentered(ctx, base.spriteId, cx + cw / 2, cy + 26, 2.2);
        else this.outlined('☕', cx + cw / 2, cy + 26, '#4ade80', 20);
        ctx.font = `900 11px ${FONT}`;
        ctx.fillStyle = border;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(this.clipText(base?.name ?? offer.label, cw - 8), cx + cw / 2, cy + 48);
        const sub = offer.item
          ? [fmtAffix(offer.item.mainStat), ...offer.item.affixes.map(fmtAffix)].join(' ')
          : base?.desc ?? `回复 ${offer.amount ?? 20}% HP`;
        const lines = this.wrap(sub, cw - 10, `700 9px ${FONT}`).slice(0, 3);
        ctx.font = `700 9px ${FONT}`;
        ctx.fillStyle = '#b8c0d8';
        lines.forEach((l, li) => ctx.fillText(l, cx + cw / 2, cy + 66 + li * 13));
        this.addHit(cx, cy, cw, ch, () => game.chooseLoot(i));
      });
      return;
    }

    if (run.phase === 'equipDecision' && run.pendingItem && run.pendingItem.kind === 'equipment') {
      const inst = run.pendingItem.instance;
      const base = getItem(inst.baseId);
      const slot = base?.slot ?? 'weapon';
      const curInst = run.player.equipment[slot];
      const curBase = curInst ? getItem(curInst.baseId) : null;
      const sell = grantSellPrice(run.pendingItem);
      const half = (w - 22) / 2;
      this.drawEquipMiniCard(x + 8, y + 6, half, h - 54, '当前穿戴', curBase?.name ?? '空', curInst);
      this.drawEquipMiniCard(x + 14 + half, y + 6, half, h - 54, '新掉落', base?.name ?? '新装备', inst);
      this.btn(x + 8, y + h - 42, half, 36, '✅ 替换穿戴', { bg: '#4ade80', color: '#0d0d14', size: 12 }, () => game.resolveEquipment('replace'));
      this.btn(x + 14 + half, y + h - 42, half, 36, `💰 分解 +${sell}`, { bg: '#242c44', color: '#ffe14d', size: 12 }, () => game.resolveEquipment('sell'));
      return;
    }

    if (run.phase === 'shop') {
      const world = getWorld(run.worldId);
      const rerollCost = shopRerollCost(run);
      const canReroll = rerollCost === 0 || run.player.gold >= rerollCost;
      const discountTxt = run.dailyMod === 'daily_half_shop' ? ' · 5折' : hasShopDiscount(run.player) ? ' · 会员折' : '';

      ctx.font = `900 11px ${FONT}`;
      ctx.fillStyle = '#ffe14d';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.clipText(`🛒 ${world.shopName}${discountTxt}`, w - 138), x + 8, y + 15);

      const rerollLabel = rerollCost === 0 ? `🔄 刷新(免×${run.player.shopRerollsLeft})` : `🔄 刷新 ${rerollCost}${world.currencyEmoji}`;
      this.btn(
        x + w - 126,
        y + 4,
        118,
        22,
        rerollLabel,
        {
          bg: rerollCost === 0 ? '#16362d' : canReroll ? '#1e2740' : '#141926',
          color: rerollCost === 0 ? '#4ade80' : canReroll ? '#22d3ee' : '#6b7590',
          border: rerollCost === 0 ? '#4ade80' : '#0d0d14',
          size: 10,
        },
        () => game.rerollShop(),
      );

      const offers = run.shopOffers;
      const listY = y + 30;
      const listH = Math.max(40, h - 68);
      const gap = 3;
      const rowH = Math.max(26, Math.min(34, Math.floor((listH - Math.max(0, offers.length - 1) * gap) / Math.max(1, offers.length))));
      const totalListH = offers.length * (rowH + gap);
      const scroll = this.addScrollZone('shopOffers', x, listY, w, listH, totalListH - listH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 2, listY, w - 4, listH);
      ctx.clip();

      offers.forEach((o, i) => {
        const ry = listY + i * (rowH + gap) - scroll;
        if (ry + rowH < listY || ry > listY + listH) return;
        const price = shopPriceOf(o.price, run.player, { heat: run.heat, dailyMod: run.dailyMod });
        const fullCons = o.kind === 'consumable' && run.player.consumables.length >= CONSUMABLE_MAX;
        const canBuy = !o.sold && !fullCons && run.player.gold >= price;

        let name = o.label;
        let sub = o.desc;
        let sprite = o.spriteId;
        let tagCol = '#22d3ee';

        if (o.kind === 'consumable') {
          const cdef = getConsumable(o.consumableId);
          name = cdef?.name ?? o.label;
          sprite = cdef?.spriteId ?? o.spriteId;
          tagCol = cdef ? RARITY_COLORS[cdef.rarity] : '#4ade80';
          sub = fullCons ? `道具栏已满(${CONSUMABLE_MAX}/${CONSUMABLE_MAX})` : `[道具] ${cdef?.desc ?? o.desc}`;
        } else if (o.kind === 'item') {
          const base = o.item ? getItem(o.item.baseId) : o.relicId ? getItem(o.relicId) : null;
          name = base?.name ?? o.label;
          sprite = base?.spriteId ?? o.spriteId;
          tagCol = o.item ? RARITY_COLORS[o.item.rarity] : base ? RARITY_COLORS[base.rarity] : '#ffe14d';
          sub = o.item ? [fmtAffix(o.item.mainStat), ...o.item.affixes.map(fmtAffix)].join(' ') : (base?.desc ?? o.desc);
        }

        this.box(x + 8, ry, w - 16, rowH, o.sold ? '#111521' : canBuy ? '#18223a' : '#141926', o.sold ? '#22283a' : canBuy ? tagCol : '#263048', 1.5);
        drawSpriteCentered(ctx, sprite, x + 22, ry + rowH / 2, 1.5, { alpha: o.sold ? 0.35 : 1 });

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        if (rowH >= 28) {
          ctx.font = `900 10px ${FONT}`;
          ctx.fillStyle = o.sold ? '#6b7590' : tagCol;
          ctx.fillText(this.clipText(name, w - 104), x + 35, ry + rowH * 0.33);
          ctx.font = `700 9px ${FONT}`;
          ctx.fillStyle = o.sold ? '#525970' : '#9aa3bd';
          ctx.fillText(this.clipText(sub, w - 104), x + 35, ry + rowH * 0.72);
        } else {
          ctx.font = `700 10px ${FONT}`;
          ctx.fillStyle = o.sold ? '#6b7590' : tagCol;
          ctx.fillText(this.clipText(`${name} · ${sub}`, w - 104), x + 35, ry + rowH / 2);
        }

        ctx.font = `900 10px ${FONT}`;
        ctx.textAlign = 'right';
        ctx.fillStyle = o.sold ? '#5e6680' : canBuy ? '#ffe14d' : '#ff6b6b';
        ctx.fillText(o.sold ? '已售罄' : `${price}${world.currencyEmoji}`, x + w - 14, ry + rowH / 2);

        if (!o.sold) {
          this.addClippedHit(x + 8, ry, w - 16, rowH, listY, listH, () => game.buyShop(o.id));
        }
      });
      ctx.restore();

      this.btn(x + 8, y + h - 34, w - 16, 28, '🚪 离开商店', { bg: '#242c44', color: '#c8cde0', size: 12 }, () => game.leaveShop());
      return;
    }

    if (run.phase === 'event' && run.currentEvent) {
      const evt = run.currentEvent;
      const choices = evt.choices.filter((c) => !choiceHidden(c, run));
      const descLines = this.wrap(evt.description, w - 20, `700 11px ${FONT}`);
      const descH = descLines.length * 14 + 8;
      const btnH = 38;
      const totalH = descH + choices.length * (btnH + 5) + 8;
      const scroll = this.addScrollZone('eventChoices', x, y, w, h, totalH - h);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 2, y + 2, w - 4, h - 4);
      ctx.clip();
      ctx.font = `700 11px ${FONT}`;
      ctx.fillStyle = '#e8eaf2';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      descLines.forEach((l, i) => ctx.fillText(l, x + 10, y + 6 + i * 14 - scroll));

      choices.forEach((ch, i) => {
        const av = choiceAvailable(ch, run);
        const by = y + descH + i * (btnH + 5) - scroll;
        if (by + btnH < y || by > y + h) return;
        const badge = ch.requiresRelic ? '★遗物 ' : ch.requiresGold ? `💰${ch.requiresGold} ` : ch.check ? `🎲检定 ` : '';
        this.clippedBtn(
          x + 8,
          by,
          w - 16,
          btnH,
          y + 2,
          h - 4,
          `${badge}${ch.text}`,
          {
            bg: av.ok ? (ch.requiresRelic ? '#3b1f5e' : '#1e2740') : '#141926',
            color: av.ok ? (ch.requiresRelic ? '#ffe14d' : '#ffffff') : '#6b7590',
            border: ch.requiresRelic && av.ok ? '#ffe14d' : '#0d0d14',
            sub: av.ok ? ch.hint : av.reason,
            disabled: !av.ok,
            size: 11,
          },
          () => game.chooseEvent(ch.id),
        );
      });
      ctx.restore();
    }
  }

  private drawEquipMiniCard(x: number, y: number, w: number, h: number, title: string, name: string, inst: ItemInstance | null): void {
    const ctx = this.ctx;
    const col = inst ? RARITY_COLORS[inst.rarity] : '#6b7590';
    this.box(x, y, w, h, '#151c2e', col, 2);
    ctx.font = `700 10px ${FONT}`;
    ctx.fillStyle = '#8a90a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + 6, y + 5);
    ctx.font = `900 12px ${FONT}`;
    ctx.fillStyle = col;
    ctx.fillText(this.clipText(name, w - 12), x + 6, y + 20);
    if (inst) {
      const aff = [fmtAffix(inst.mainStat), ...inst.affixes.map(fmtAffix)];
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = '#d0d4e4';
      aff.slice(0, 4).forEach((a, i) => ctx.fillText(a, x + 6, y + 40 + i * 14));
    }
  }

  private drawBottomNav(x: number, y: number, w: number, h: number): void {
    const { game } = this;
    const p = game.run!.player;
    const eqCnt = Object.values(p.equipment).filter(Boolean).length;
    const tabs: Array<{ id: Exclude<typeof game.drawerTab, null>; label: string }> = [
      { id: 'equipment', label: `⚔装备/${eqCnt}` },
      { id: 'consumables', label: `🎒道具/${p.consumables.length}` },
      { id: 'relics', label: `💎遗物/${p.relics.length}` },
      { id: 'synergy', label: '🔗羁绊' },
      { id: 'companion', label: '🐾跟班' },
    ];
    this.box(x, y, w, h, '#0d111d', '#0d0d14', 2);
    const gap = 3;
    const bw = Math.floor((w - 8 - gap * (tabs.length - 1)) / tabs.length);
    tabs.forEach((t, i) => {
      const active = game.drawerTab === t.id;
      this.btn(x + 4 + i * (bw + gap), y + 4, bw, h - 8, t.label, { bg: active ? '#324066' : '#182035', color: active ? '#ffe14d' : '#c8cde0', size: 10 }, () => {
        game.drawerTab = active ? null : t.id;
      });
    });
  }

  private drawDrawerOverlay(x: number, y: number, w: number, h: number): void {
    const { ctx, game } = this;
    const run = game.run!;
    const p = run.player;
    const stats = getStats(run);

    this.box(x, y, w, h, '#0e1322', '#22d3ee', 2);
    this.addHit(x, y, w, h, () => {});
    this.btn(x + w - 36, y + 6, 30, 26, '✕', { bg: '#242c44', color: '#ffffff', size: 12 }, () => {
      game.drawerTab = null;
    });
    ctx.font = `700 10px ${FONT}`;
    ctx.fillStyle = '#22d3ee';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.clipText(`ATK ${stats.atk} · DEF ${stats.def} · SPD ${stats.spd} · 暴击${Math.round(stats.crit * 100)}% · 闪避${Math.round(stats.dodge * 100)}%`, w - 48), x + 8, y + 19);

    const cy = y + 38;
    const ch = h - 44;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 4, cy, w - 8, ch);
    ctx.clip();

    if (game.drawerTab === 'equipment') {
      const origin = getOrigin(p.origin);
      const heatDef = getHeatLevel(run.heat ?? 0);
      const dm = getDailyModifier(run.dailyMod);
      const totalEqH = 318;
      const scroll = this.addScrollZone('drawerEquip', x, cy, w, ch, totalEqH - ch);

      const cardY = cy - scroll;
      this.box(x + 8, cardY, w - 16, 56, '#141b2e', '#2a3555', 1.5);
      drawSpriteCentered(ctx, origin.spriteId, x + 28, cardY + 28, 1.85);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `900 11px ${FONT}`;
      ctx.fillStyle = '#22d3ee';
      ctx.fillText(this.clipText(`🎭 ${origin.name}`, w - 164), x + 48, cardY + 14);
      const heatCol = heatDef.level === 0 ? '#8a90a8' : heatDef.level <= 2 ? '#fbbf24' : '#ff6b6b';
      this.box(x + w - 110, cardY + 5, 96, 17, '#1d2438', heatCol, 1);
      ctx.font = `700 9px ${FONT}`;
      ctx.fillStyle = heatCol;
      ctx.textAlign = 'center';
      ctx.fillText(`🔥 内卷 Lv.${heatDef.level}`, x + w - 62, cardY + 13.5);
      ctx.textAlign = 'left';
      ctx.font = `700 9px ${FONT}`;
      ctx.fillStyle = '#b8c0d8';
      ctx.fillText(this.clipText(`${origin.title} · ${heatDef.name}`, w - 64), x + 48, cardY + 30);
      ctx.fillStyle = dm ? '#ffe14d' : '#7b849e';
      ctx.fillText(this.clipText(dm ? `📅 每日词缀：${dm.emoji} ${dm.name} · ${dm.desc}` : '📅 当前模式：常规撞大运', w - 64), x + 48, cardY + 45);

      const slots: Array<{ id: EquipSlot; label: string }> = [
        { id: 'weapon', label: '武器' },
        { id: 'armor', label: '防具' },
        { id: 'accessory', label: '饰品' },
      ];
      slots.forEach((sl, i) => {
        const inst = p.equipment[sl.id];
        const base = inst ? getItem(inst.baseId) : null;
        this.drawEquipMiniCard(x + 8, cy + 62 + i * 70 - scroll, w - 16, 64, sl.label, base?.name ?? '空槽位', inst);
      });
      const btnY = cy + 276 - scroll;
      const halfW = (w - 22) / 2;
      this.clippedBtn(x + 8, btnY, halfW, 34, cy, ch, '🏠 保存回主页', { bg: '#1e2740', color: '#22d3ee', size: 12 }, () => game.goTitle());
      this.clippedBtn(x + 14 + halfW, btnY, halfW, 34, cy, ch, '🪣 提桶跑路', { bg: '#3b1822', color: '#ff6b6b', size: 12 }, () => game.quitRun());
    } else if (game.drawerTab === 'consumables') {
      const headerH = 22;
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = '#b8c0d8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`🎒 随身梗道具 (${p.consumables.length}/${CONSUMABLE_MAX}) · 可直接使用或非战斗半价变卖`, x + 8, cy + 4);

      const ly = cy + headerH;
      const lh = ch - headerH;
      const rowH = 88;
      const gap = 8;
      const scroll = this.addScrollZone('drawerCons', x, ly, w, lh, p.consumables.length * (rowH + gap) - lh);
      if (p.consumables.length === 0) {
        ctx.font = `700 11px ${FONT}`;
        ctx.fillStyle = '#6b7590';
        ctx.textAlign = 'center';
        ctx.fillText('暂无随身道具 · 黑市商店 / 奇遇 / 出身天赋均可获取', x + w / 2, ly + 40);
      }
      const inCombat = !!game.combat;
      const locked = !!game.outro || run.phase === 'dead' || run.phase === 'victory' || (inCombat && game.combat?.phase !== 'running');
      p.consumables.forEach((cid, i) => {
        const cdef = getConsumable(cid);
        if (!cdef) return;
        const ry = ly + i * (rowH + gap) - scroll;
        if (ry + rowH < ly || ry > ly + lh) return;
        const sellPrice = Math.max(1, Math.round(cdef.price * 0.5));
        this.box(x + 8, ry, w - 16, rowH, '#161e33', RARITY_COLORS[cdef.rarity], 1.5);
        drawSpriteCentered(ctx, cdef.spriteId, x + 28, ry + 26, 2.2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = `900 12px ${FONT}`;
        ctx.fillStyle = RARITY_COLORS[cdef.rarity];
        ctx.fillText(this.clipText(cdef.name, w - 126), x + 50, ry + 8);
        ctx.font = `700 9px ${FONT}`;
        ctx.textAlign = 'right';
        ctx.fillStyle = cdef.usableInExplore ? '#4ade80' : '#fbbf24';
        ctx.fillText(cdef.usableInExplore ? '探索/战斗可用' : '限战斗使用', x + w - 16, ry + 10);

        const descLines = this.wrap(cdef.desc, w - 68, `700 10px ${FONT}`);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#d0d4e4';
        descLines.slice(0, 2).forEach((l, li) => ctx.fillText(l, x + 50, ry + 26 + li * 13));

        const halfW = Math.floor((w - 30) / 2);
        const canTapUse = !locked;
        const useLabel = locked ? '演出中锁定' : !inCombat && !cdef.usableInExplore ? '⚔ 限战中' : '✨ 立即使用';
        this.clippedBtn(
          x + 8,
          ry + rowH - 30,
          halfW,
          24,
          ly,
          lh,
          useLabel,
          {
            bg: !canTapUse ? '#1a2033' : !inCombat && !cdef.usableInExplore ? '#1b2236' : '#1e3a2f',
            color: !canTapUse ? '#565e78' : !inCombat && !cdef.usableInExplore ? '#8a90a8' : '#4ade80',
            disabled: !canTapUse,
            size: 10,
          },
          () => {
            const used = game.useConsumable(i);
            if (used && game.combat) game.drawerTab = null;
          },
        );
        this.clippedBtn(
          x + 14 + halfW,
          ry + rowH - 30,
          w - 22 - halfW,
          24,
          ly,
          lh,
          inCombat ? '战时不可卖' : `💰 半价变卖 +${sellPrice}`,
          {
            bg: inCombat ? '#1a2033' : '#242c44',
            color: inCombat ? '#565e78' : '#ffe14d',
            disabled: inCombat,
            size: 10,
          },
          () => game.discardConsumable(i),
        );
      });
    } else if (game.drawerTab === 'relics') {
      const rowH = 44;
      const scroll = this.addScrollZone('drawerRelics', x, cy, w, ch, p.relics.length * (rowH + 6) - ch);
      if (p.relics.length === 0) {
        ctx.font = `700 12px ${FONT}`;
        ctx.fillStyle = '#6b7590';
        ctx.textAlign = 'center';
        ctx.fillText('暂无梗遗物 · 宝箱 / 精英 / 商店均可掉落', x + w / 2, cy + 40);
      }
      p.relics.forEach((id, i) => {
        const it = getItem(id);
        if (!it) return;
        const ry = cy + i * (rowH + 6) - scroll;
        if (ry + rowH < cy || ry > cy + ch) return;
        this.box(x + 8, ry, w - 16, rowH, '#161e33', RARITY_COLORS[it.rarity], 1);
        drawSpriteCentered(ctx, it.spriteId, x + 28, ry + rowH / 2, 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `900 12px ${FONT}`;
        ctx.fillStyle = RARITY_COLORS[it.rarity];
        ctx.fillText(it.name, x + 50, ry + 14);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = '#b8c0d8';
        ctx.fillText(this.clipText(it.desc, w - 64), x + 50, ry + 30);
      });
    } else if (game.drawerTab === 'synergy') {
      const active = activeCombos(stats);
      const comboHdrH = 26;
      const comboRowH = 48;
      const comboGap = 5;
      const synHdrH = 24;
      const synRowH = 54;
      const synGap = 6;
      const totalH =
        comboHdrH +
        COMBO_SYNERGIES.length * (comboRowH + comboGap) +
        6 +
        synHdrH +
        SYNERGY_TAGS.length * (synRowH + synGap);
      const scroll = this.addScrollZone('drawerSyn', x, cy, w, ch, totalH - ch);

      // 1. 双羁绊共鸣头部 + 全部 6 种共鸣
      const chY = cy - scroll;
      if (chY + comboHdrH >= cy && chY <= cy + ch) {
        this.box(x + 8, chY, w - 16, 22, active.length > 0 ? '#261f3b' : '#141a2b', active.length > 0 ? '#ffe14d' : '#2a3555', 1);
        ctx.font = `900 11px ${FONT}`;
        ctx.fillStyle = active.length > 0 ? '#ffe14d' : '#8a90a8';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const activeTxt = active.length > 0 ? active.map((c) => `${c.emoji}${c.name}`).join(' · ') : '任二羁绊均达 ≥2 件同时激活';
        ctx.fillText(this.clipText(`✨ 双羁绊共鸣 (${active.length}/${COMBO_SYNERGIES.length})：${activeTxt}`, w - 28), x + 14, chY + 11);
      }

      let cursorY = cy + comboHdrH;
      COMBO_SYNERGIES.forEach((combo) => {
        const ry = cursorY - scroll;
        cursorY += comboRowH + comboGap;
        if (ry + comboRowH < cy || ry > cy + ch) return;
        const isOn = stats.combos.includes(combo.id);
        this.box(x + 8, ry, w - 16, comboRowH, isOn ? '#1a233d' : '#121829', isOn ? combo.color : '#222b44', isOn ? 2 : 1);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = `900 11px ${FONT}`;
        ctx.fillStyle = isOn ? combo.color : '#8a90a8';
        const pairTitle = `${SYNERGY_INFO[combo.pair[0]].name}+${SYNERGY_INFO[combo.pair[1]].name}`;
        ctx.fillText(this.clipText(`${combo.emoji} ${combo.name}（${pairTitle}）`, w - 82), x + 14, ry + 6);
        ctx.textAlign = 'right';
        ctx.font = `900 9px ${FONT}`;
        ctx.fillStyle = isOn ? '#4ade80' : '#5e6680';
        ctx.fillText(isOn ? '✓ 共鸣中' : '未激活', x + w - 14, ry + 7);
        const lines = this.wrap(combo.desc, w - 32, `700 9px ${FONT}`);
        ctx.textAlign = 'left';
        ctx.fillStyle = isOn ? '#e8eaf2' : '#6b7590';
        lines.slice(0, 2).forEach((l, li) => ctx.fillText(l, x + 14, ry + 22 + li * 12));
      });

      cursorY += 6;
      const shY = cursorY - scroll;
      if (shY + synHdrH >= cy && shY <= cy + ch) {
        ctx.font = `900 11px ${FONT}`;
        ctx.fillStyle = '#22d3ee';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔗 六大基础羁绊（2 件 / 3 件激活）', x + 10, shY + 12);
      }
      cursorY += synHdrH;

      SYNERGY_TAGS.forEach((tag) => {
        const info = SYNERGY_INFO[tag];
        const s = stats.synergies[tag];
        const ry = cursorY - scroll;
        cursorY += synRowH + synGap;
        if (ry + synRowH < cy || ry > cy + ch) return;
        this.box(x + 8, ry, w - 16, synRowH, '#161e33', s.tier >= 1 ? info.color : '#2a3555', 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = `900 12px ${FONT}`;
        ctx.fillStyle = info.color;
        ctx.fillText(`${info.emoji} ${info.name}  (${s.count}/3)`, x + 16, ry + 6);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = s.tier >= 1 ? '#e8eaf2' : '#6b7590';
        ctx.fillText(this.clipText(`(2) ${info.tier2}`, w - 32), x + 16, ry + 22);
        ctx.fillStyle = s.tier >= 2 ? '#ffe14d' : '#6b7590';
        ctx.fillText(this.clipText(`(3) ${info.tier3}`, w - 32), x + 16, ry + 37);
      });
    } else if (game.drawerTab === 'companion') {
      const comp = getCompanion(p.companion);
      if (comp) {
        this.box(x + 8, cy, w - 16, 86, '#161e33', '#ff6ec7', 2);
        drawSpriteCentered(ctx, comp.spriteId, x + 42, cy + 43, 3);
        ctx.textAlign = 'left';
        ctx.font = `900 13px ${FONT}`;
        ctx.fillStyle = '#ff6ec7';
        ctx.fillText(comp.name, x + 78, cy + 20);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = '#8a90a8';
        ctx.fillText(comp.title, x + 78, cy + 36);
        const descLines = this.wrap(comp.desc, w - 92, `700 10px ${FONT}`);
        ctx.fillStyle = '#d0d4e4';
        descLines.slice(0, 2).forEach((l, i) => ctx.fillText(l, x + 78, cy + 54 + i * 14));
      } else {
        ctx.font = `700 12px ${FONT}`;
        ctx.fillStyle = '#8a90a8';
        ctx.textAlign = 'center';
        ctx.fillText('暂无跟班 · 首次通关任意位面可解锁「赛博大黄」', x + w / 2, cy + 40);
        ctx.fillText('局内极稀有奇遇也可招募位面专属跟班！', x + w / 2, cy + 62);
      }
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ 4. 首次通关大黄剧情弹窗
  private drawStarterDogModal(): void {
    const { ctx, metrics, game } = this;
    const { width: w, height: h } = metrics;
    const mx = 16;
    const mw = w - 32;
    const mh = 390;
    const my = Math.max(metrics.safeTop + 20, Math.round((h - mh) / 2));

    ctx.fillStyle = 'rgba(5,6,10,0.9)';
    ctx.fillRect(0, 0, w, h);
    this.addHit(0, 0, w, h, () => {});
    this.box(mx, my, mw, mh, '#121828', '#ff6ec7', 3);
    this.outlined('✨ 首次通关奇遇 · 永久解锁跟班！', w / 2, my + 24, '#ffe14d', 15);
    drawSpriteCentered(ctx, 'cp_dog', w / 2, my + 78, 4);
    this.outlined('眼神清澈的赛博大黄', w / 2, my + 124, '#ff6ec7', 16);

    const story =
      '你刚把位面 Boss 按在地上摩擦完，路边的「大运重卡」车底突然钻出一只眼神清澈的大黄狗，嘴里叼着半根烤肠：\n「汪！老铁，以后垃圾桶归你管，烤肠分我一半，带我一起撞大运呗？」\n从此每局开局都会自动同行（战后 50% 概率叼回 1~3 块钱 + 全程嘴替吐槽）！';
    const lines = this.wrap(story, mw - 28, `700 12px ${FONT}`);
    ctx.font = `700 12px ${FONT}`;
    ctx.fillStyle = '#e8eaf2';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, mx + 14, my + 144 + i * 18));

    this.btn(mx + 14, my + mh - 96, mw - 28, 40, '🌭 行吧，跟我混！（收编赛博大黄）', { bg: '#ff6ec7', color: '#0d0d14', size: 13 }, () => {
      game.showStarterCompanionStory = false;
    });
    this.btn(mx + 14, my + mh - 48, mw - 28, 36, '🐶 谁能拒绝一只清澈的狗子呢', { bg: '#1e2740', color: '#22d3ee', size: 12 }, () => {
      game.showStarterCompanionStory = false;
    });
  }

  // ------------------------------------------------------------------ 4.5 抖音首页侧边栏入口奖励弹窗（必接能力）
  private drawSidebarModal(): void {
    const { ctx, metrics, game } = this;
    const { width: w, height: h } = metrics;
    const mx = 16;
    const mw = w - 32;
    const mh = 340;
    const my = Math.max(metrics.safeTop + 24, Math.round((h - mh) / 2));
    const claimed = game.isSidebarClaimedToday();

    ctx.fillStyle = 'rgba(5,6,10,0.9)';
    ctx.fillRect(0, 0, w, h);
    this.addHit(0, 0, w, h, () => {});
    this.box(mx, my, mw, mh, '#121828', '#ffe14d', 3);
    this.btn(mx + mw - 34, my + 8, 26, 26, '✕', { bg: '#242c44', color: '#ffffff', size: 12 }, () => {
      game.showSidebarModal = false;
    });
    this.outlined('🎁 首页侧边栏入口奖励', w / 2, my + 24, '#ffe14d', 16);

    drawSpriteCentered(ctx, 'icon_chest', w / 2, my + 74, 4);

    this.box(mx + 14, my + 112, mw - 28, 46, '#0b101d', '#22d3ee', 2);
    this.outlined('⚡ 梗能量 × 50（每日限领 1 次）', w / 2, my + 128, '#ffe14d', 14);
    ctx.font = `700 10px ${FONT}`;
    ctx.fillStyle = '#b8c0d8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('可用于天赋树永久强化初始血量、攻防与初始货币', w / 2, my + 146);

    const guide = game.fromSidebar
      ? '✅ 已检测到你从抖音首页侧边栏进入！点击下方按钮即可直接领取今日奖励。'
      : '领取步骤：\n① 点击下方「去首页侧边栏」跳转到抖音首页侧边栏\n② 在侧边栏「游戏 / 最近使用」中重新点击《快来撞大运》进入即可领奖！';
    const lines = this.wrap(guide, mw - 32, `700 11px ${FONT}`);
    ctx.font = `700 11px ${FONT}`;
    ctx.fillStyle = '#e8eaf2';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, mx + 16, my + 170 + i * 18));

    if (claimed) {
      this.btn(mx + 14, my + mh - 56, mw - 28, 42, '✅ 今日奖励已领取（明天再来）', { bg: '#1a2033', color: '#8a90a8', disabled: true, size: 13 }, () => {});
    } else if (game.fromSidebar) {
      this.btn(mx + 14, my + mh - 56, mw - 28, 42, '🎁 立即领奖（+50 梗能量）', { bg: '#4ade80', color: '#0d0d14', size: 14 }, () => game.claimSidebarReward());
    } else {
      this.btn(mx + 14, my + mh - 56, mw - 28, 42, '🚀 去首页侧边栏', { bg: '#ff6ec7', color: '#0d0d14', size: 14 }, () => game.goToSidebar());
    }
  }

  // ------------------------------------------------------------------ 4.8 出身选择弹窗（6 选 1）
  private drawOriginModal(): void {
    const { ctx, metrics, game } = this;
    const { width: w, height: h, safeTop, safeBottom } = metrics;
    const meta = game.meta;
    const mx = 12;
    const my = safeTop + 14;
    const mw = w - 24;
    const mh = h - safeTop - safeBottom - 28;

    ctx.fillStyle = 'rgba(5,6,10,0.92)';
    ctx.fillRect(0, 0, w, h);
    this.addHit(0, 0, w, h, () => {
      this.showOriginModal = false;
    });
    this.box(mx, my, mw, mh, '#0e1322', '#22d3ee', 2);
    this.addHit(mx, my, mw, mh, () => {});

    this.outlined(`🎭 选择开局出身（${ORIGINS.length} 选 1）`, mx + 12, my + 22, '#22d3ee', 14, 'left');
    this.btn(mx + mw - 36, my + 8, 28, 28, '✕', { bg: '#242c44', color: '#ffffff', size: 12 }, () => {
      this.showOriginModal = false;
    });

    const cy = my + 44;
    const ch = mh - 52;
    const rowH = 90;
    const gap = 7;
    const scroll = this.addScrollZone('originList', mx, cy, mw, ch, ORIGINS.length * (rowH + gap) - ch);

    ctx.save();
    ctx.beginPath();
    ctx.rect(mx + 4, cy, mw - 8, ch);
    ctx.clip();

    ORIGINS.forEach((o, i) => {
      const ry = cy + i * (rowH + gap) - scroll;
      if (ry + rowH < cy || ry > cy + ch) return;
      const unlocked = isOriginUnlocked(o.id, meta);
      const selected = meta.selectedOrigin === o.id;
      const borderCol = selected ? '#22d3ee' : unlocked ? '#2e3b5e' : '#f59e0b';
      const bgCol = selected ? '#162840' : unlocked ? '#131929' : '#1d141a';

      this.box(mx + 8, ry, mw - 16, rowH, bgCol, borderCol, selected || !unlocked ? 2 : 1.5);
      drawSpriteCentered(ctx, o.spriteId, mx + 30, ry + 32, 2, { alpha: unlocked ? 1 : 0.6 });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `900 12px ${FONT}`;
      ctx.fillStyle = selected ? '#22d3ee' : unlocked ? '#ffffff' : '#fbbf24';
      ctx.fillText(this.clipText(o.name, mw - 134), mx + 52, ry + 8);

      ctx.font = `700 9px ${FONT}`;
      ctx.fillStyle = '#8a90a8';
      ctx.fillText(this.clipText(o.title, mw - 134), mx + 52, ry + 23);

      // 右上状态角标（未解锁高亮提示）
      const badgeW = 62;
      const badgeBg = selected ? '#22d3ee' : unlocked ? '#1e2740' : '#4a2511';
      const badgeCol = selected ? '#0d0d14' : unlocked ? '#4ade80' : '#fbbf24';
      this.box(mx + mw - badgeW - 14, ry + 7, badgeW, 18, badgeBg, unlocked ? '#0d0d14' : '#f59e0b', 1);
      ctx.font = `900 9px ${FONT}`;
      ctx.fillStyle = badgeCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(selected ? '✓ 已选' : unlocked ? '点击选择' : '🔒 未解锁', mx + mw - badgeW / 2 - 14, ry + 16);

      const descLines = this.wrap(o.desc, mw - 70, `700 9.5px ${FONT}`);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = unlocked ? '#d0d4e4' : '#9aa3bd';
      descLines.slice(0, 2).forEach((l, li) => ctx.fillText(l, mx + 52, ry + 38 + li * 13));

      ctx.font = `700 9px ${FONT}`;
      ctx.fillStyle = unlocked ? '#6b7590' : '#fbbf24';
      ctx.fillText(this.clipText(unlocked ? o.memeQuote : `🔒 解锁条件：${o.unlockHint}`, mw - 70), mx + 52, ry + 68);

      this.addClippedHit(mx + 8, ry, mw - 16, rowH, cy, ch, () => {
        if (game.selectOrigin(o.id)) {
          this.showOriginModal = false;
        }
      });
    });

    ctx.restore();
  }

  // ------------------------------------------------------------------ 5. 结算战报卡
  private drawSummaryCard(): void {
    const { ctx, metrics, game } = this;
    const run = game.run!;
    const { width: w, height: h, safeTop, safeBottom } = metrics;
    const won = run.phase === 'victory';
    const ep = generateEpitaph(run);
    const world = getWorld(run.worldId);
    const origin = getOrigin(run.player.origin);
    const heatDef = getHeatLevel(run.heat ?? 0);
    const dm = getDailyModifier(run.dailyMod);

    const mx = 14;
    const my = safeTop + 14;
    const mw = w - 28;
    const mh = h - safeTop - safeBottom - 28;

    ctx.fillStyle = 'rgba(5,6,10,0.88)';
    ctx.fillRect(0, 0, w, h);
    this.addHit(0, 0, w, h, () => {});
    this.box(mx, my, mw, mh, '#111726', won ? '#ffe14d' : '#ff4d4f', 3);

    this.outlined('撞大运战报 · LUCKY REPORT', w / 2, my + 16, '#22d3ee', 12);

    // 出身 / 内卷等级 / 每日挑战标签条
    const tags: Array<{ text: string; color: string; bg: string }> = [
      { text: `🎭 ${origin.name}`, color: '#22d3ee', bg: '#16243d' },
      { text: `🔥 内卷 Lv.${heatDef.level}`, color: heatDef.level > 0 ? '#fb923c' : '#9aa3bd', bg: heatDef.level > 0 ? '#2b1920' : '#181f30' },
    ];
    if (run.dailyDate && dm) {
      tags.push({ text: `📅 ${dm.emoji}${dm.name}`, color: '#ffe14d', bg: '#2b2412' });
    }
    ctx.font = `900 9px ${FONT}`;
    const tagGap = 5;
    const tagPad = 12;
    const tagWidths = tags.map((t) => Math.min(Math.floor((mw - 24) / tags.length), Math.ceil(ctx.measureText(t.text).width + tagPad)));
    const totalTagW = tagWidths.reduce((a, b) => a + b, 0) + tagGap * (tags.length - 1);
    let tx = Math.round(w / 2 - totalTagW / 2);
    const ty = my + 29;
    tags.forEach((t, idx) => {
      const tw = tagWidths[idx];
      this.box(tx, ty, tw, 18, t.bg, t.color, 1);
      ctx.font = `900 9px ${FONT}`;
      ctx.fillStyle = t.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.clipText(t.text, tw - 6), tx + tw / 2, ty + 9);
      tx += tw + tagGap;
    });

    drawSpriteCentered(ctx, won ? world.bossId : 'emo_dead', w / 2, my + 78, 3);
    this.outlined(this.clipText(ep.title, mw - 20), w / 2, my + 114, won ? '#ffe14d' : '#ff4d4f', 16);

    const detailLines = this.wrap(ep.detail, mw - 28, `700 10.5px ${FONT}`).slice(0, 3);
    ctx.font = `700 10.5px ${FONT}`;
    ctx.fillStyle = '#b8c0d8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    detailLines.forEach((l, i) => ctx.fillText(l, w / 2, my + 130 + i * 14));

    const sy = my + 130 + detailLines.length * 14 + 10;
    const p = run.player;
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#e8eaf2';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.clipText(`第 ${run.floor} 层 · 击杀 ${p.kills} · 奇遇 ${p.eventsTriggered} · 总伤害 ${p.damageDealt}`, mw - 16), w / 2, sy);

    const by = my + mh - 54;
    const contentTop = sy + 14;
    const availH = Math.max(80, by - 8 - contentTop);
    const hasNewAch = run.newAchievements.length > 0;
    const chains = completedChains(run);

    // 梗能量明细
    let nextY = contentTop;
    if (run.settlement) {
      const achReserve = hasNewAch ? Math.min(160, Math.max(88, Math.floor(availH * 0.45))) : chains.length > 0 ? 34 : 0;
      const boxH = Math.min(Math.max(84, 34 + run.settlement.lines.length * 16), Math.max(76, availH - achReserve - (achReserve > 0 ? 6 : 0)));
      this.box(mx + 12, nextY, mw - 24, boxH, '#090c14', '#2a3555', 2);

      const listY = nextY + 6;
      const listH = boxH - 30;
      const lineH = 16;
      const scroll = this.addScrollZone('summaryPoints', mx + 12, listY, mw - 24, listH, run.settlement.lines.length * lineH - listH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(mx + 14, listY, mw - 28, listH);
      ctx.clip();
      ctx.font = `700 10.5px ${FONT}`;
      ctx.textBaseline = 'top';
      run.settlement.lines.forEach((l, i) => {
        const ly = listY + i * lineH - scroll;
        if (ly + lineH < listY || ly > listY + listH) return;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#c8cde0';
        ctx.fillText(this.clipText(l.label, mw - 90), mx + 20, ly);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffe14d';
        ctx.fillText(`+${l.value}`, mx + mw - 20, ly);
      });
      ctx.restore();

      this.outlined(`获得梗能量 +${run.settlement.total}（余额 ${game.meta.memePoints}）`, w / 2, nextY + boxH - 13, '#ffe14d', 12);
      nextY += boxH + 6;
    }

    // 新解锁成就列表
    if (hasNewAch && by - 8 - nextY >= 56) {
      const achH = by - 8 - nextY;
      const achDefs = run.newAchievements.map((id) => getAchievement(id)).filter((a): a is NonNullable<typeof a> => !!a);
      const achPts = achDefs.reduce((s, a) => s + a.rewardPoints, 0);
      this.box(mx + 12, nextY, mw - 24, achH, '#151e32', '#ffe14d', 2);

      ctx.font = `900 11px ${FONT}`;
      ctx.fillStyle = '#ffe14d';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.clipText(`🏆 新解锁成就 (${achDefs.length}) · 额外奖励 +⚡${achPts}`, mw - 36), mx + 20, nextY + 13);

      const listY = nextY + 24;
      const listH = achH - 28;
      const rowH = 34;
      const gap = 4;
      const scroll = this.addScrollZone('summaryAch', mx + 12, listY, mw - 24, listH, achDefs.length * (rowH + gap) - listH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(mx + 14, listY, mw - 28, listH);
      ctx.clip();
      achDefs.forEach((a, i) => {
        const ry = listY + i * (rowH + gap) - scroll;
        if (ry + rowH < listY || ry > listY + listH) return;
        this.box(mx + 18, ry, mw - 36, rowH, '#0e1424', '#4ade80', 1);
        drawSpriteCentered(ctx, a.spriteId, mx + 34, ry + rowH / 2, 1.5);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = `900 10.5px ${FONT}`;
        ctx.fillStyle = '#ffe14d';
        ctx.fillText(this.clipText(a.title, mw - 120), mx + 50, ry + 4);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#4ade80';
        ctx.fillText(`+⚡${a.rewardPoints}`, mx + mw - 24, ry + 4);
        ctx.textAlign = 'left';
        ctx.font = `700 9px ${FONT}`;
        ctx.fillStyle = '#b8c0d8';
        ctx.fillText(this.clipText(a.desc, mw - 78), mx + 50, ry + 19);
      });
      ctx.restore();
    } else if (chains.length > 0 && by - 8 - nextY >= 24) {
      const chH = Math.min(34, by - 8 - nextY);
      this.box(mx + 12, nextY, mw - 24, chH, '#0d1322', '#2a3555', 1);
      ctx.font = `700 9.5px ${FONT}`;
      ctx.fillStyle = '#a78bfa';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.clipText(`剧情线：${chains.join(' · ')}`, mw - 34), w / 2, nextY + chH / 2);
    }

    const bw = Math.floor((mw - 28) / 3);
    this.btn(mx + 8, by, bw, 44, '🚚 再撞一次', { bg: '#ff6ec7', color: '#0d0d14', size: 12 }, () => game.startIntro('random'));
    this.btn(mx + 14 + bw, by, bw, 44, '✨ 局外加点', { bg: '#1e2740', color: '#22d3ee', size: 12 }, () => {
      this.scrolls['talents'] = 0;
      game.metaTab = 'talents';
    });
    this.btn(mx + 20 + bw * 2, by, bw, 44, '🏠 换个位面', { bg: '#1e2740', color: '#c8cde0', size: 12 }, () => game.goTitle());
  }

  // ------------------------------------------------------------------ 6. 天赋树 / 图鉴 / 成就弹窗
  private drawMetaModal(): void {
    const { ctx, metrics, game } = this;
    const { width: w, height: h, safeTop, safeBottom } = metrics;
    const meta = game.meta;
    const mx = 10;
    const my = safeTop + 10;
    const mw = w - 20;
    const mh = h - safeTop - safeBottom - 20;

    ctx.fillStyle = 'rgba(5,6,10,0.92)';
    ctx.fillRect(0, 0, w, h);
    this.addHit(0, 0, w, h, () => {});
    this.box(mx, my, mw, mh, '#0e1322', '#22d3ee', 2);

    // 头部 3 个主标签：天赋树 / 图鉴 / 成就
    this.btn(mx + 8, my + 8, 76, 30, '✨ 天赋树', { bg: game.metaTab === 'talents' ? '#22d3ee' : '#1b2236', color: game.metaTab === 'talents' ? '#0d0d14' : '#c8cde0', size: 11 }, () => {
      this.scrolls['talents'] = 0;
      game.metaTab = 'talents';
    });
    this.btn(mx + 88, my + 8, 66, 30, '📖 图鉴', { bg: game.metaTab === 'codex' ? '#ffe14d' : '#1b2236', color: game.metaTab === 'codex' ? '#0d0d14' : '#c8cde0', size: 11 }, () => {
      this.scrolls['codexList'] = 0;
      game.metaTab = 'codex';
    });
    this.btn(mx + 158, my + 8, 76, 30, '🏆 成就', { bg: game.metaTab === 'achievements' ? '#4ade80' : '#1b2236', color: game.metaTab === 'achievements' ? '#0d0d14' : '#c8cde0', size: 11 }, () => {
      this.scrolls['achievements'] = 0;
      game.metaTab = 'achievements';
    });
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#ffe14d';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⚡${meta.memePoints}`, mx + mw - 42, my + 23);
    this.btn(mx + mw - 36, my + 8, 28, 30, '✕', { bg: '#242c44', color: '#ffffff', size: 12 }, () => {
      game.metaTab = null;
    });

    const cy = my + 46;
    const ch = mh - 54;
    ctx.save();
    ctx.beginPath();
    ctx.rect(mx + 4, cy, mw - 8, ch);
    ctx.clip();

    if (game.metaTab === 'talents') {
      const totalLv = TALENTS.reduce((sum, t) => sum + talentLevel(meta.talents, t.id), 0);
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = '#22d3ee';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`✨ 全部 ${TALENTS.length} 项天赋 · 已强化 ${totalLv}/${TOTAL_TALENT_LEVELS} 级（上下滑动）`, mx + 10, cy + 10);

      const ly = cy + 22;
      const lh = ch - 22;
      const rowH = 84;
      const gap = 8;
      const scroll = this.addScrollZone('talents', mx, ly, mw, lh, TALENTS.length * (rowH + gap) - lh);
      TALENTS.forEach((t, i) => {
        const lv = talentLevel(meta.talents, t.id);
        const cost = talentUpgradeCost(t.id, meta.talents);
        const ry = ly + i * (rowH + gap) - scroll;
        if (ry + rowH < ly || ry > ly + lh) return;
        this.box(mx + 8, ry, mw - 16, rowH, '#151c2e', lv >= t.maxLevel ? '#fbbf24' : '#2a3555', 2);
        drawSpriteCentered(ctx, t.spriteId, mx + 34, ry + 32, 2.5);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `900 12px ${FONT}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${t.name}  Lv.${lv}/${t.maxLevel}`, mx + 60, ry + 17);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = '#b8c0d8';
        const subDesc = lv > 0 ? `${t.desc} · 当前${t.effectDesc(lv)}` : t.desc;
        ctx.fillText(this.clipText(subDesc, mw - 78), mx + 60, ry + 35);
        this.clippedBtn(
          mx + 60,
          ry + 49,
          mw - 76,
          26,
          ly,
          lh,
          cost === null ? '★ 已满级' : `升级 · ⚡${cost}`,
          {
            bg: cost === null ? '#1a2033' : meta.memePoints >= cost ? '#ffe14d' : '#1a2033',
            color: cost === null ? '#fbbf24' : meta.memePoints >= cost ? '#0d0d14' : '#8a90a8',
            disabled: cost === null || meta.memePoints < cost,
            size: 11,
          },
          () => game.upgradeTalent(t.id),
        );
      });
    } else if (game.metaTab === 'achievements') {
      const unlockedSet = new Set(meta.achievements);
      const earnedPts = ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).reduce((s, a) => s + a.rewardPoints, 0);
      const totalPts = ACHIEVEMENTS.reduce((s, a) => s + a.rewardPoints, 0);

      ctx.font = `900 10px ${FONT}`;
      ctx.fillStyle = '#4ade80';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🏆 成就进度 ${meta.achievements.length}/${ACHIEVEMENTS.length} · 已领⚡${earnedPts}/${totalPts}`, mx + 10, cy + 10);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#8a90a8';
      ctx.fillText(`图鉴${totalCodexCount(meta)}`, mx + mw - 10, cy + 10);

      const ly = cy + 24;
      const lh = ch - 24;
      const rowH = 56;
      const gap = 6;
      const scroll = this.addScrollZone('achievements', mx, ly, mw, lh, ACHIEVEMENTS.length * (rowH + gap) - lh);
      ACHIEVEMENTS.forEach((a, i) => {
        const ry = ly + i * (rowH + gap) - scroll;
        if (ry + rowH < ly || ry > ly + lh) return;
        const unlocked = unlockedSet.has(a.id);
        this.box(mx + 8, ry, mw - 16, rowH, unlocked ? '#162238' : '#111624', unlocked ? '#ffe14d' : '#26304a', unlocked ? 1.5 : 1);
        drawSpriteCentered(ctx, a.spriteId, mx + 28, ry + rowH / 2, 2, { alpha: unlocked ? 1 : 0.35 });

        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = `900 11.5px ${FONT}`;
        ctx.fillStyle = unlocked ? '#ffe14d' : '#9aa3bd';
        ctx.fillText(this.clipText(a.title, mw - 150), mx + 48, ry + 8);

        ctx.textAlign = 'right';
        ctx.font = `900 9.5px ${FONT}`;
        ctx.fillStyle = unlocked ? '#4ade80' : '#6b7590';
        ctx.fillText(unlocked ? `✓ 已解锁 +⚡${a.rewardPoints}` : `🔒 奖⚡${a.rewardPoints}`, mx + mw - 16, ry + 9);

        const descLines = this.wrap(a.desc, mw - 66, `700 9.5px ${FONT}`);
        ctx.textAlign = 'left';
        ctx.fillStyle = unlocked ? '#d0d4e4' : '#6b7590';
        descLines.slice(0, 2).forEach((l, li) => ctx.fillText(l, mx + 48, ry + 26 + li * 13));
      });
    } else {
      // 图鉴 4 个子标签
      const tabs: Array<{ id: typeof game.codexTab; label: string }> = [
        { id: 'items', label: `装备(${meta.codex.items.length}/${ALL_ITEMS.length})` },
        { id: 'endings', label: `结局(${meta.codex.endings.length}/${ALL_ENDINGS.length})` },
        { id: 'companions', label: `跟班(${meta.codex.companions.length}/${ALL_COMPANIONS.length})` },
        { id: 'deaths', label: `死因(${meta.codex.deaths.length}/${ALL_DEATHS.length})` },
      ];
      const bw = Math.floor((mw - 28) / 4);
      tabs.forEach((tb, i) => {
        const active = game.codexTab === tb.id;
        this.btn(mx + 8 + i * (bw + 4), cy, bw, 28, tb.label, { bg: active ? '#ffe14d' : '#1b2236', color: active ? '#0d0d14' : '#c8cde0', size: 9 }, () => {
          game.codexTab = tb.id;
          this.scrolls['codexList'] = 0;
        });
      });

      const subTitle =
        game.codexTab === 'items'
          ? `梗装备与遗物（共 ${ALL_ITEMS.length} 件 · 已收录 ${meta.codex.items.length}）`
          : game.codexTab === 'endings'
            ? `三十大结局图鉴（${ALL_ENDINGS.length} 结局：10 常规 + 20 隐藏 · 已解锁 ${meta.codex.endings.length}）`
            : game.codexTab === 'companions'
              ? `搞笑跟班图鉴（共 ${ALL_COMPANIONS.length} 名 · 已招募 ${meta.codex.companions.length}）`
              : `抽象死因图鉴（共 ${ALL_DEATHS.length} 种 · 已解锁 ${meta.codex.deaths.length}）`;
      ctx.font = `700 9.5px ${FONT}`;
      ctx.fillStyle = '#8a90a8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.clipText(subTitle, mw - 20), mx + 10, cy + 39);

      const ly = cy + 49;
      const lh = ch - 49;
      const entries = this.codexEntries(meta);
      const rowH = 38;
      const scroll = this.addScrollZone('codexList', mx, ly, mw, lh, entries.length * (rowH + 4) - lh);
      entries.forEach((en, i) => {
        const ry = ly + i * (rowH + 4) - scroll;
        if (ry + rowH < ly || ry > ly + lh) return;
        this.box(mx + 8, ry, mw - 16, rowH, '#151c2e', en.unlocked ? '#2a3555' : '#141826', 1);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = `900 11px ${FONT}`;
        ctx.fillStyle = en.unlocked ? '#ffe14d' : '#5e6680';
        ctx.fillText(this.clipText(en.unlocked ? en.title : '？？？', mw - 32), mx + 16, ry + 5);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = en.unlocked ? '#b8c0d8' : '#4a5168';
        ctx.fillText(this.clipText(en.unlocked ? en.sub : en.lockedHint, mw - 32), mx + 16, ry + 20);
      });
    }
    ctx.restore();
  }

  private codexEntries(meta: MetaState): Array<{ unlocked: boolean; title: string; sub: string; lockedHint: string }> {
    const c = meta.codex;
    if (this.game.codexTab === 'items') {
      return ALL_ITEMS.map((it) => ({
        unlocked: c.items.includes(it.id),
        title: `${it.name}（${it.kind === 'relic' ? '遗物' : '装备'}）`,
        sub: it.desc,
        lockedHint: '在探索掉落或商店中获取解锁',
      }));
    }
    if (this.game.codexTab === 'endings') {
      return ALL_ENDINGS.map((e) => {
        const info = endingInfo(e);
        return {
          unlocked: c.endings.includes(e),
          title: `${info.hidden ? '★隐藏 ' : ''}${info.title}`,
          sub: info.detail,
          lockedHint: info.hidden ? '完成对应位面隐藏连锁剧情解锁' : '通关对应位面解锁',
        };
      });
    }
    if (this.game.codexTab === 'companions') {
      return ALL_COMPANIONS.map((cp) => ({
        unlocked: c.companions.includes(cp.id),
        title: cp.name,
        sub: cp.desc,
        lockedHint: cp.id === 'cyber_dog' ? '首次通关任意位面触发专属剧情解锁' : '在对应位面极稀有奇遇中招募',
      }));
    }
    return ALL_DEATHS.map((d) => ({
      unlocked: c.deaths.includes(d.id),
      title: d.epitaph.title,
      sub: d.epitaph.detail,
      lockedHint: '解锁新的抽象死法后收录',
    }));
  }
}
