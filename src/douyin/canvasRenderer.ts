// =============================================================================
// 抖音小游戏全量纯 Canvas 渲染器 + 触控命中引擎（零 React / DOM 依赖）
// =============================================================================

import type { CombatFx, CombatState, EquipSlot, ItemInstance, LogKind, MetaState, SynergyTag } from '../engine/types';
import { MAP_SIZE, TOTAL_FLOORS } from '../engine/types';
import { RARITY_COLORS, SYNERGY_INFO, SYNERGY_TAGS } from '../engine/config';
import { GAUGE_MAX } from '../engine/combatEngine';
import { choiceAvailable, choiceHidden } from '../engine/eventEngine';
import { fmtAffix } from '../engine/itemGenerator';
import { grantSellPrice, shopPriceOf } from '../engine/loot';
import { ALL_DEATHS, generateEpitaph, talentLevel, talentUpgradeCost, worldUnlocked } from '../engine/metaSystem';
import { getStats } from '../engine/runActions';
import { ALL_COMPANIONS, getCompanion } from '../data/companions';
import { ALL_ITEMS, getItem } from '../data/items';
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
    } else if (this.game.screen === 'intro') {
      this.drawIntro(now);
    } else {
      this.drawRun(now, dt);
    }

    // 浮层弹窗（按优先级从低到高）
    if (this.game.run && (this.game.run.phase === 'dead' || this.game.run.phase === 'victory')) {
      this.drawSummaryCard();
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
    let y = safeTop + 10;
    const compact = h - safeTop - safeBottom < 700 || game.hasSavedRun;

    // 顶部徽标 + 适龄提示（抖音公开上线合规必需）+ 侧边栏入口有奖按钮
    this.box(14, y, 34, 22, '#1f7a3a', '#4ade80', 2);
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('8+', 31, y + 11);

    if (game.sidebarAvailable) {
      const claimed = game.isSidebarClaimedToday();
      this.btn(
        54,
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
      this.box(w / 2 - 96, y, 192, 22, '#131826', '#22d3ee', 2);
      ctx.font = `700 10px ${FONT}`;
      ctx.fillStyle = '#22d3ee';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('无限流 · 抽象像素 ROGUELIKE', w / 2, y + 11);
    }
    y += 26;

    // 主角 + 大运重卡插画
    const bob = Math.round(Math.sin(now / 320)) * 2;
    const heroScale = compact ? 2.4 : 2.8;
    const truckScale = compact ? 3.2 : 3.6;
    drawSprite(ctx, 'hero', w / 2 - (compact ? 96 : 112), y + (compact ? 8 : 10) + bob, heroScale);
    drawSprite(ctx, 'truck', w / 2 - (compact ? 44 : 54), y + 4, truckScale);
    y += compact ? 54 : 66;

    this.outlined('快来撞大运', w / 2, y + 12, '#ffe14d', compact ? 26 : 30);
    y += compact ? 28 : 34;
    ctx.font = `700 11px ${FONT}`;
    ctx.fillStyle = '#ff6ec7';
    ctx.textAlign = 'center';
    ctx.fillText(`「被大运重卡创飞，随机转生到${WORLD_IDS.length}个抽象位面」`, w / 2, y + 7);
    y += compact ? 18 : 22;

    // 若有上次中断的局内存档，显示续玩按钮
    if (game.hasSavedRun) {
      this.btn(14, y, w - 28, 32, '▶ 继续上次撞大运（已自动存档）', { bg: '#1e3a2f', border: '#4ade80', color: '#4ade80', size: 12 }, () => {
        game.resumeSavedRun();
      });
      y += 38;
    }

    // 底部操作区锚点（含抖音过审必需《健康游戏忠告》）
    const bottomY = h - safeBottom - 148;
    const chaosY = bottomY - 32;

    // 六大位面卡片（2 列 × 3 行紧凑网格）
    ctx.font = `700 10px ${FONT}`;
    ctx.fillStyle = '#8a90a8';
    ctx.textAlign = 'left';
    ctx.fillText('定向撞大运 · 到访过即可自选', 14, y + 5);
    ctx.fillStyle = '#4ade80';
    ctx.textAlign = 'right';
    ctx.fillText('未到访位面权重 ×5', w - 14, y + 5);
    y += 14;

    const colGap = 6;
    const rowGap = 5;
    const cardW = Math.floor((w - 28 - colGap) / 2);
    const cardH = Math.min(54, Math.max(38, Math.floor((chaosY - 6 - y - rowGap * 2) / 3)));

    WORLD_IDS.forEach((id, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 14 + col * (cardW + colGap);
      const cy = y + row * (cardH + rowGap);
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

    // 抽象浓度开关
    const chaos = meta.chaosMode;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `900 11px ${FONT}`;
    ctx.fillStyle = '#ff6ec7';
    ctx.fillText('抽象浓度', 14, chaosY + 13);
    this.btn(w - 196, chaosY, 88, 26, '🌀 彻底发疯', { bg: chaos ? '#ff6ec7' : '#1b2236', color: chaos ? '#0d0d14' : '#8a90a8', size: 11 }, () => game.setChaosMode(true));
    this.btn(w - 102, chaosY, 88, 26, '🙂 文明打工', { bg: !chaos ? '#22d3ee' : '#1b2236', color: !chaos ? '#0d0d14' : '#8a90a8', size: 11 }, () => game.setChaosMode(false));

    // 底部操作区文字 & 按钮
    ctx.font = `700 11px ${FONT}`;
    ctx.fillStyle = '#b8c0d8';
    ctx.textAlign = 'center';
    ctx.fillText(
      `⚡梗能量 ${meta.memePoints}  ·  🏆通关 ${meta.wins}/${meta.runs}  ·  🌍位面 ${meta.visitedWorlds.length}/${WORLD_IDS.length}  ·  🎬结局 ${meta.codex.endings.length}/${ALL_ENDINGS.length}`,
      w / 2,
      bottomY + 6,
    );
    this.btn(14, bottomY + 18, w - 28, 44, '🚚  快 来 撞 大 运 ！', { bg: '#ff6ec7', color: '#0d0d14', size: 17 }, () => game.startIntro('random'));
    const halfW = (w - 36) / 2;
    this.btn(14, bottomY + 68, halfW, 38, '✨ 天赋树', { bg: '#1e2740', color: '#22d3ee', size: 14 }, () => {
      game.metaTab = 'talents';
    });
    this.btn(22 + halfW, bottomY + 68, halfW, 38, '📖 热梗图鉴', { bg: '#1e2740', color: '#ffe14d', size: 14 }, () => {
      game.metaTab = 'codex';
    });
    ctx.font = `400 8px ${FONT}`;
    ctx.fillStyle = '#5c647d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。', w / 2, bottomY + 120);
    ctx.fillText('适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。', w / 2, bottomY + 132);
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
      if (intro.mode === 'direct') {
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
    const quickH = 38;
    const navH = 46;
    const usableH = h - safeTop - safeBottom;
    const stageH = Math.round(Math.min(usableH * 0.4, w * 0.86));
    const choiceH = run.phase === 'explore' ? 54 : Math.max(150, Math.round(usableH * 0.28));
    const logH = Math.max(60, usableH - topH - stageH - quickH - choiceH - navH);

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
      ctx.fillText(`${u.hp}/${u.maxHp}`, bx + barW - 3, by + 6);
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

    // 24×24 像素大手势特写
    if (this.gesture) {
      const age = (now - this.gesture.since) / 1000;
      if (age >= 0.9 || outro) {
        this.gesture = null;
      } else {
        ctx.fillStyle = 'rgba(5,6,10,0.55)';
        ctx.fillRect(x, y, w, h);
        const gs = Math.max(2, Math.floor((Math.min(w, h) * 0.58) / 24));
        drawSpriteCentered(ctx, this.gesture.spriteId, x + w / 2, y + h * 0.42, gs);
        if (this.gesture.caption) {
          this.outlined(this.gesture.caption.split('\n')[0], x + w / 2, y + h * 0.82, this.gesture.color, 18, 'center', '#ff4d4f');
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
    const { game } = this;
    const run = game.run!;
    const c = game.combat;
    const energy = Math.round(run.player.energy);
    const ready = !!c && c.phase === 'running' && !game.outro && energy >= 100;
    const blink = ready && Math.floor(now / 200) % 2 === 0;

    this.box(x, y, w, h, '#0e1320', '#0d0d14', 2);
    const ultLabel = ready ? `⚡ 点击释放「${c?.ultName ?? '热梗大招'}」！` : `⚡ 大招充能 ${energy}%`;
    this.btn(
      x + 6,
      y + 4,
      w - 94,
      h - 8,
      ultLabel,
      {
        bg: ready ? (blink ? '#ffe14d' : '#ff9f1c') : '#1a2033',
        color: ready ? '#0d0d14' : '#8a90a8',
        size: 12,
        disabled: !ready,
      },
      () => game.castUlt(),
    );
    this.btn(x + w - 82, y + 4, 34, h - 8, game.manualPaused ? '▶' : '⏸', { bg: '#1e2740', color: '#ffe14d', size: 12 }, () => game.togglePause());
    this.btn(x + w - 44, y + 4, 38, h - 8, `${game.speed}x`, { bg: game.speed === 2 ? '#22d3ee' : '#1e2740', color: game.speed === 2 ? '#0d0d14' : '#ffffff', size: 12 }, () => game.toggleSpeed());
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
      const offers = run.shopOffers;
      const rowH = Math.min(34, Math.floor((h - 46) / Math.max(1, offers.length)) - 3);
      offers.forEach((o, i) => {
        const price = shopPriceOf(o.price, run.player);
        const can = !o.sold && run.player.gold >= price;
        this.btn(
          x + 8,
          y + 6 + i * (rowH + 3),
          w - 16,
          rowH,
          o.sold ? `已售罄 · ${o.label}` : `${o.label}  (${price}${getWorld(run.worldId).currencyEmoji})`,
          { bg: can ? '#1d2742' : '#141926', color: can ? '#ffe14d' : '#6b7590', disabled: !can, size: 11 },
          () => game.buyShop(o.id),
        );
      });
      this.btn(x + 8, y + h - 36, w - 16, 30, '🚪 离开商店', { bg: '#242c44', color: '#c8cde0', size: 12 }, () => game.leaveShop());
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
        this.btn(
          x + 8,
          by,
          w - 16,
          btnH,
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
      { id: 'equipment', label: `🎒装备/${eqCnt}` },
      { id: 'relics', label: `💎遗物/${p.relics.length}` },
      { id: 'synergy', label: '🔗羁绊' },
      { id: 'companion', label: '🐾跟班' },
    ];
    this.box(x, y, w, h, '#0d111d', '#0d0d14', 2);
    const bw = Math.floor((w - 20) / 4);
    tabs.forEach((t, i) => {
      const active = game.drawerTab === t.id;
      this.btn(x + 4 + i * (bw + 4), y + 4, bw, h - 8, t.label, { bg: active ? '#324066' : '#182035', color: active ? '#ffe14d' : '#c8cde0', size: 11 }, () => {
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
    this.btn(x + w - 36, y + 6, 30, 26, '✕', { bg: '#242c44', color: '#ffffff', size: 12 }, () => {
      game.drawerTab = null;
    });
    ctx.font = `700 10px ${FONT}`;
    ctx.fillStyle = '#22d3ee';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`ATK ${stats.atk} · DEF ${stats.def} · SPD ${stats.spd} · 暴击${Math.round(stats.crit * 100)}% · 闪避${Math.round(stats.dodge * 100)}%`, x + 8, y + 19);

    const cy = y + 38;
    const ch = h - 44;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 4, cy, w - 8, ch);
    ctx.clip();

    if (game.drawerTab === 'equipment') {
      const slots: Array<{ id: EquipSlot; label: string }> = [
        { id: 'weapon', label: '武器' },
        { id: 'armor', label: '防具' },
        { id: 'accessory', label: '饰品' },
      ];
      slots.forEach((sl, i) => {
        const inst = p.equipment[sl.id];
        const base = inst ? getItem(inst.baseId) : null;
        this.drawEquipMiniCard(x + 8, cy + i * 74, w - 16, 68, sl.label, base?.name ?? '空槽位', inst);
      });
      this.btn(x + 8, cy + 230, (w - 22) / 2, 34, '🏠 保存回主页', { bg: '#1e2740', color: '#22d3ee', size: 12 }, () => game.goTitle());
      this.btn(x + 14 + (w - 22) / 2, cy + 230, (w - 22) / 2, 34, '🪣 提桶跑路', { bg: '#3b1822', color: '#ff6b6b', size: 12 }, () => game.quitRun());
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
        this.box(x + 8, ry, w - 16, rowH, '#161e33', RARITY_COLORS[it.rarity], 1);
        drawSpriteCentered(ctx, it.spriteId, x + 28, ry + rowH / 2, 2);
        ctx.textAlign = 'left';
        ctx.font = `900 12px ${FONT}`;
        ctx.fillStyle = RARITY_COLORS[it.rarity];
        ctx.fillText(it.name, x + 50, ry + 14);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = '#b8c0d8';
        ctx.fillText(this.clipText(it.desc, w - 64), x + 50, ry + 30);
      });
    } else if (game.drawerTab === 'synergy') {
      const rowH = 54;
      const scroll = this.addScrollZone('drawerSyn', x, cy, w, ch, SYNERGY_TAGS.length * (rowH + 6) - ch);
      SYNERGY_TAGS.forEach((tag, i) => {
        const info = SYNERGY_INFO[tag];
        const s = stats.synergies[tag];
        const ry = cy + i * (rowH + 6) - scroll;
        this.box(x + 8, ry, w - 16, rowH, '#161e33', s.tier >= 1 ? info.color : '#2a3555', 2);
        ctx.textAlign = 'left';
        ctx.font = `900 12px ${FONT}`;
        ctx.fillStyle = info.color;
        ctx.fillText(`${info.emoji} ${info.name}  (${s.count}/3)`, x + 16, ry + 15);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = s.tier >= 1 ? '#e8eaf2' : '#6b7590';
        ctx.fillText(this.clipText(`(2) ${info.tier2}`, w - 32), x + 16, ry + 31);
        ctx.fillStyle = s.tier >= 2 ? '#ffe14d' : '#6b7590';
        ctx.fillText(this.clipText(`(3) ${info.tier3}`, w - 32), x + 16, ry + 45);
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

  // ------------------------------------------------------------------ 5. 结算战报卡
  private drawSummaryCard(): void {
    const { ctx, metrics, game } = this;
    const run = game.run!;
    const { width: w, height: h, safeTop, safeBottom } = metrics;
    const won = run.phase === 'victory';
    const ep = generateEpitaph(run);
    const world = getWorld(run.worldId);
    const mx = 14;
    const my = safeTop + 14;
    const mw = w - 28;
    const mh = h - safeTop - safeBottom - 28;

    ctx.fillStyle = 'rgba(5,6,10,0.88)';
    ctx.fillRect(0, 0, w, h);
    this.box(mx, my, mw, mh, '#111726', won ? '#ffe14d' : '#ff4d4f', 3);

    this.outlined('撞大运战报 · LUCKY REPORT', w / 2, my + 20, '#22d3ee', 12);
    drawSpriteCentered(ctx, won ? world.bossId : 'emo_dead', w / 2, my + 68, 3.5);
    this.outlined(ep.title, w / 2, my + 114, won ? '#ffe14d' : '#ff4d4f', 18);

    const detailLines = this.wrap(ep.detail, mw - 28, `700 11px ${FONT}`);
    ctx.font = `700 11px ${FONT}`;
    ctx.fillStyle = '#b8c0d8';
    ctx.textAlign = 'center';
    detailLines.slice(0, 3).forEach((l, i) => ctx.fillText(l, w / 2, my + 138 + i * 16));

    // 数据格
    const sy = my + 194;
    const p = run.player;
    ctx.font = `900 12px ${FONT}`;
    ctx.fillStyle = '#e8eaf2';
    ctx.fillText(`第 ${run.floor} 层  ·  击杀 ${p.kills}  ·  奇遇 ${p.eventsTriggered}  ·  总伤害 ${p.damageDealt}`, w / 2, sy);

    // 梗能量明细
    if (run.settlement) {
      const boxY = sy + 20;
      const boxH = Math.min(130, mh - 280);
      this.box(mx + 12, boxY, mw - 24, boxH, '#090c14', '#2a3555', 2);
      ctx.font = `700 11px ${FONT}`;
      run.settlement.lines.slice(0, 5).forEach((l, i) => {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#c8cde0';
        ctx.fillText(l.label, mx + 20, boxY + 14 + i * 17);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffe14d';
        ctx.fillText(`+${l.value}`, mx + mw - 20, boxY + 14 + i * 17);
      });
      this.outlined(`获得梗能量 +${run.settlement.total}（余额 ${game.meta.memePoints}）`, w / 2, boxY + boxH - 16, '#ffe14d', 13);
    }

    const by = my + mh - 56;
    const bw = Math.floor((mw - 28) / 3);
    this.btn(mx + 8, by, bw, 46, '🚚 再撞一次', { bg: '#ff6ec7', color: '#0d0d14', size: 12 }, () => game.startIntro('random'));
    this.btn(mx + 14 + bw, by, bw, 46, '✨ 局外加点', { bg: '#1e2740', color: '#22d3ee', size: 12 }, () => {
      game.metaTab = 'talents';
    });
    this.btn(mx + 20 + bw * 2, by, bw, 46, '🏠 换个位面', { bg: '#1e2740', color: '#c8cde0', size: 12 }, () => game.goTitle());
  }

  // ------------------------------------------------------------------ 6. 天赋树 / 图鉴弹窗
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
    this.box(mx, my, mw, mh, '#0e1322', '#22d3ee', 2);

    // 头部标签
    this.btn(mx + 8, my + 8, 92, 32, '✨ 天赋树', { bg: game.metaTab === 'talents' ? '#22d3ee' : '#1b2236', color: game.metaTab === 'talents' ? '#0d0d14' : '#c8cde0', size: 12 }, () => {
      game.metaTab = 'talents';
    });
    this.btn(mx + 106, my + 8, 92, 32, '📖 图鉴', { bg: game.metaTab === 'codex' ? '#ffe14d' : '#1b2236', color: game.metaTab === 'codex' ? '#0d0d14' : '#c8cde0', size: 12 }, () => {
      game.metaTab = 'codex';
    });
    ctx.font = `900 12px ${FONT}`;
    ctx.fillStyle = '#ffe14d';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⚡${meta.memePoints}`, mx + mw - 46, my + 24);
    this.btn(mx + mw - 38, my + 8, 30, 32, '✕', { bg: '#242c44', color: '#ffffff', size: 13 }, () => {
      game.metaTab = null;
    });

    const cy = my + 48;
    const ch = mh - 56;
    ctx.save();
    ctx.beginPath();
    ctx.rect(mx + 4, cy, mw - 8, ch);
    ctx.clip();

    if (game.metaTab === 'talents') {
      const rowH = 82;
      const scroll = this.addScrollZone('talents', mx, cy, mw, ch, TALENTS.length * (rowH + 8) - ch);
      TALENTS.forEach((t, i) => {
        const lv = talentLevel(meta.talents, t.id);
        const cost = talentUpgradeCost(t.id, meta.talents);
        const ry = cy + i * (rowH + 8) - scroll;
        this.box(mx + 8, ry, mw - 16, rowH, '#151c2e', '#2a3555', 2);
        drawSpriteCentered(ctx, t.spriteId, mx + 34, ry + 32, 2.5);
        ctx.textAlign = 'left';
        ctx.font = `900 13px ${FONT}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${t.name}  Lv.${lv}/${t.maxLevel}`, mx + 60, ry + 18);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = '#b8c0d8';
        ctx.fillText(this.clipText(t.desc, mw - 80), mx + 60, ry + 36);
        this.btn(
          mx + 60,
          ry + 48,
          mw - 76,
          26,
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
        });
      });

      const ly = cy + 34;
      const lh = ch - 34;
      const entries = this.codexEntries(meta);
      const rowH = 38;
      const scroll = this.addScrollZone('codexList', mx, ly, mw, lh, entries.length * (rowH + 4) - lh);
      entries.forEach((en, i) => {
        const ry = ly + i * (rowH + 4) - scroll;
        if (ry + rowH < ly || ry > ly + lh) return;
        this.box(mx + 8, ry, mw - 16, rowH, '#151c2e', en.unlocked ? '#2a3555' : '#141826', 1);
        ctx.textAlign = 'left';
        ctx.font = `900 11px ${FONT}`;
        ctx.fillStyle = en.unlocked ? '#ffe14d' : '#5e6680';
        ctx.fillText(this.clipText(en.unlocked ? en.title : '？？？', mw - 32), mx + 16, ry + 13);
        ctx.font = `700 10px ${FONT}`;
        ctx.fillStyle = en.unlocked ? '#b8c0d8' : '#4a5168';
        ctx.fillText(this.clipText(en.unlocked ? en.sub : en.lockedHint, mw - 32), mx + 16, ry + 28);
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
