import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { drawSprite, getSpriteSize } from './pixelSprites';
import type { CombatFx, CombatState, OutroState } from '../engine/types';
import { GAUGE_MAX } from '../engine/combatEngine';
import { getWorld } from '../data/worlds';
import { getCompanion } from '../data/companions';
import { playSfx } from '../platform/audio';

const FONT = '"Zpix","Fusion Pixel 12px Proportional SC","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';

/** Boss 削弱 ID → 舞台上的中文标签 */
const DEBUFF_LABEL: Record<string, string> = {
  power_cut: '电源被切',
  takeover: '已被收购',
  moyu_utopia: '全员摸鱼',
  physics_nuke: '被核弹警告',
  tuihun_ecom: '电商碾压',
  pdd: '被砍一刀',
  konbini_deal: '合伙开店',
  truck: '泥头车警告',
  campus_gpa4: '满绩碾压',
  campus_dropout: '反向招聘',
  sanguo_dance: '洗脑奏乐',
  sanguo_unify: '空城疑兵',
  cthulhu_rule_master: '改写规则',
  cthulhu_alg_god: '拔掉网线',
  palace_empress: '女帝威压',
  palace_milktea: '奶茶摸鱼',
  apocalypse_fusion: '聚变过载',
  apocalypse_livestream: '带货分心',
  cyber_burn: '烧塔震慑',
  cyber_pet: '驯成萌宠',
  fairy_charter: '劳动法制裁',
  fairy_apple_corp: '苹果上市',
  retort: '被回怼破防',
};

/** 跟班闲聊气泡间隔（毫秒） */
const COMPANION_QUIP_INTERVAL = 8000;
const COMPANION_BUBBLE_MS = 2400;
/** 像素大手势特写时长（秒）与精灵边长（24×24） */
const GESTURE_SEC = 0.9;
const GESTURE_SPRITE = 24;
/** 弹幕雨：最大同屏条数 / 轨道数 */
const DANMAKU_MAX = 30;
const DANMAKU_LANES = 5;
const CONFETTI_COLORS = ['#ffe14d', '#ff6ec7', '#22d3ee', '#4ade80', '#a78bfa', '#ff9f1c', '#ff4d4f'];
const DANMAKU_COLORS = ['#ffe14d', '#ff6ec7', '#22d3ee', '#4ade80', '#a78bfa', '#ff9f1c', '#f472b6'];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

interface Particle {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
  max: number;
  color: string;
  big: boolean;
  banner?: boolean;
}

/** 像素碎屑：敌人消散 / Boss 礼花 */
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
  max: number;
  color: string;
  size: number;
  gravity: number;
}

/** 抽象弹幕雨：从右侧飘向左侧 */
interface Danmaku {
  text: string;
  x: number;
  y: number;
  vx: number;
  color: string;
  size: number;
}

interface UnitAnim {
  flash: number;
  lunge: number;
}

function outlinedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size: number,
  align: CanvasTextAlign = 'center',
  stroke = '#0d0d14',
): void {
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

/**
 * 半自动像素战斗舞台：
 * 待机呼吸 / 受击白闪 / 攻击冲刺 / 屏幕微震 / 像素飘字 / ATB 行动条 / 状态标签 / 嘴炮气泡
 * + v1.3：像素大手势特写 / 抽象弹幕雨 / 终结演出（倒地消散・欢呼・胜利横幅・礼花 / 倒地变灰・「寄了」）
 */
export default function BattleCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 1;
    let h = 1;
    let dpr = 1;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const particles: Particle[] = [];
    const sparks: Spark[] = [];
    const danmaku: Danmaku[] = [];
    const anim: Record<'player' | 'enemy', UnitAnim> = {
      player: { flash: 0, lunge: 0 },
      enemy: { flash: 0, lunge: 0 },
    };
    let shake = 0;
    let lastFxId = 0;
    let lastFxSeq = 0;
    let lastNow = 0;
    /** 跟班气泡：文本 / 消失时刻 / 颜色；下一次闲聊时刻 */
    const bubble = { text: '', until: 0, color: '#e8eaf2', nextQuipAt: 0 };
    /** 像素大手势特写：精灵 / 大字 / 出现时刻 */
    let gesture: { spriteId: string; caption: string; since: number; color: string } | null = null;
    /** 终结演出的一次性触发标记（消散碎屑 / 横幅震屏） */
    let outroPrev: OutroState | null = null;
    let outroDissolved = false;
    let outroBannerShaken = false;

    const spawnDanmaku = (text: string) => {
      if (!text) return;
      const lane = Math.floor(Math.random() * DANMAKU_LANES);
      danmaku.push({
        text,
        x: w + 8,
        y: 12 + lane * 15 + (Math.random() * 4 - 2),
        vx: -(70 + Math.random() * 90),
        color: pick(DANMAKU_COLORS),
        size: 11 + Math.floor(Math.random() * 4),
      });
      if (danmaku.length > DANMAKU_MAX) danmaku.splice(0, danmaku.length - DANMAKU_MAX);
    };

    /** 敌人消散：从身体矩形里炸出像素碎屑 */
    const spawnDissolve = (left: number, top: number, size: number, scale: number) => {
      for (let i = 0; i < 28; i++) {
        sparks.push({
          x: left + Math.random() * size * scale,
          y: top + Math.random() * size * scale,
          vx: (Math.random() - 0.5) * 90,
          vy: -40 - Math.random() * 90,
          ttl: 0.6 + Math.random() * 0.4,
          max: 1,
          color: pick(['#ffffff', '#ffe14d', '#ff9f1c', '#a78bfa']),
          size: 2 + Math.random() * 3,
          gravity: 220,
        });
      }
    };

    const unitPos = (c: CombatState, who: 'player' | 'enemy') => {
      // 同时受画布宽/高约束，避免竖屏长视口下角色和跟班放大到互相重叠
      const scale = Math.max(3, Math.min(6, Math.floor(Math.min(h / 46, w / 54))));
      const bossScale = Math.max(3, Math.min(7, scale + 1));
      const isBoss = who === 'enemy' && c.isBoss;
      const s = isBoss ? bossScale : scale;
      const groundY = Math.round(h * 0.76);
      const cx = Math.round(w * (who === 'player' ? 0.31 : 0.74));
      const dir = who === 'player' ? 1 : -1;
      const lungeOff = Math.sin(anim[who].lunge * Math.PI) * 20 * dir;
      const bob = Math.round(Math.sin((lastNow / 300) * (who === 'player' ? 1 : -1.3))) * 2;
      return { cx: cx + lungeOff, bottomY: groundY + bob, scale: s, groundY, dir };
    };

    const handleFx = (fx: CombatFx, c: CombatState) => {
      const pos = unitPos(c, fx.target);
      const topY = pos.bottomY - 16 * pos.scale;
      switch (fx.type) {
        case 'float':
          if (fx.text?.includes('MISS') || fx.text?.includes('闪避')) playSfx('dodge');
          else if (fx.big) playSfx('crit');
          else if (fx.text?.includes('-')) playSfx('hit');
          particles.push({
            text: fx.text ?? '',
            x: pos.cx + (Math.random() - 0.5) * 30,
            y: topY - 8,
            vx: (Math.random() - 0.5) * 30,
            vy: -46,
            ttl: fx.big ? 1.3 : 0.95,
            max: fx.big ? 1.3 : 0.95,
            color: fx.color ?? '#ffffff',
            big: !!fx.big,
          });
          break;
        case 'ult':
          playSfx('ult');
          particles.push({
            text: fx.text ?? '',
            x: w / 2,
            y: h * 0.26,
            vx: 0,
            vy: -10,
            ttl: 1.5,
            max: 1.5,
            color: fx.color ?? '#ffe14d',
            big: true,
            banner: true,
          });
          shake = Math.max(shake, 10);
          break;
        case 'gesture':
          playSfx('gesture');
          // 像素大手势特写：中央闪现 0.9 秒 + 震屏，下方金红大字
          gesture = { spriteId: fx.text ?? 'gesture_67', caption: fx.caption ?? '', since: lastNow, color: fx.color ?? '#ffe14d' };
          shake = Math.max(shake, 14);
          break;
        case 'danmaku':
          spawnDanmaku(fx.text ?? '');
          break;
        case 'flash':
          anim[fx.target].flash = 0.12;
          break;
        case 'lunge':
          anim[fx.target].lunge = 1;
          break;
        case 'shake':
          shake = Math.max(shake, 7);
          break;
        case 'companion':
          // 跟班吐槽 / 技能台词气泡
          bubble.text = fx.text ?? '';
          bubble.until = lastNow + COMPANION_BUBBLE_MS;
          bubble.color = fx.color ?? '#e8eaf2';
          if (fx.big) {
            shake = Math.max(shake, 9);
            playSfx('crit');
          }
          break;
        case 'heal':
        case 'shield':
          playSfx('heal');
          particles.push({
            text: fx.text ?? '',
            x: pos.cx,
            y: topY - 14,
            vx: 0,
            vy: -22,
            ttl: 1.4,
            max: 1.4,
            color: fx.color ?? '#ffffff',
            big: !!fx.big,
          });
          break;
        case 'status':
          particles.push({
            text: fx.text ?? '',
            x: pos.cx,
            y: topY - 14,
            vx: 0,
            vy: -22,
            ttl: 1.4,
            max: 1.4,
            color: fx.color ?? '#ffffff',
            big: !!fx.big,
          });
          break;
        default:
          break;
      }
    };

    const drawBar = (
      x: number,
      y: number,
      width: number,
      height: number,
      ratio: number,
      fill: string,
      label?: string,
      labelColor = '#ffffff',
    ) => {
      ctx.fillStyle = '#0d0d14';
      ctx.fillRect(x - 2, y - 2, width + 4, height + 4);
      ctx.fillStyle = '#1a0f14';
      ctx.fillRect(x, y, width, height);
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, Math.round(width * Math.max(0, Math.min(1, ratio))), height);
      // 像素高光线
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(x, y, Math.round(width * Math.max(0, Math.min(1, ratio))), 2);
      if (label) {
        ctx.font = `700 10px ${FONT}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0d0d14';
        ctx.strokeText(label, x + width - 3, y + height / 2 + 0.5);
        ctx.fillStyle = labelColor;
        ctx.fillText(label, x + width - 3, y + height / 2 + 0.5);
      }
    };

    /** 演出横幅：深色底条 + 彩色描边 + 弹入缩放 */
    const drawBanner = (text: string, age: number, fill: string, stroke: string) => {
      const pop = age < 0.25 ? easeOut(age / 0.25) : 1;
      const size = Math.round(Math.min(34, Math.max(22, w / 11)) * (0.5 + 0.5 * pop));
      ctx.font = `900 ${size}px ${FONT}`;
      const bw = Math.min(w - 16, ctx.measureText(text).width + 44);
      const y = h * 0.44;
      ctx.fillStyle = 'rgba(13,13,20,0.82)';
      ctx.fillRect(w / 2 - bw / 2, y - size * 0.95, bw, size * 1.9);
      ctx.lineWidth = 3;
      ctx.strokeStyle = stroke;
      ctx.strokeRect(w / 2 - bw / 2 + 1.5, y - size * 0.95 + 1.5, bw - 3, size * 1.9 - 3);
      // 金红大字：红描边 + 金黄填充
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4, Math.floor(size / 3));
      ctx.strokeStyle = '#0d0d14';
      ctx.strokeText(text, w / 2, y);
      ctx.lineWidth = Math.max(2, Math.floor(size / 6));
      ctx.strokeStyle = stroke;
      ctx.strokeText(text, w / 2, y);
      ctx.fillStyle = fill;
      ctx.fillText(text, w / 2, y);
    };

    const draw = (now: number) => {
      const dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : 0;
      lastNow = now;
      const { combat: c, run, outro } = useGameStore.getState();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);

      const floor = run?.floor ?? c?.floor ?? 1;
      const world = getWorld(run?.worldId);
      const info = world.floors[floor - 1] ?? world.floors[0];
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#070910');
      grad.addColorStop(1, info.tint);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (!c) return;

      // 新战斗检测：fxSeq 回退 → 重置特效
      if (c.fxSeq < lastFxSeq) {
        lastFxId = 0;
        particles.length = 0;
        sparks.length = 0;
        danmaku.length = 0;
        shake = 0;
        gesture = null;
        bubble.text = '';
        bubble.until = 0;
        bubble.nextQuipAt = now + 2200;
        outroPrev = null;
        outroDissolved = false;
        outroBannerShaken = false;
      }
      lastFxSeq = c.fxSeq;
      for (const fx of c.fx) {
        if (fx.id > lastFxId) {
          lastFxId = fx.id;
          handleFx(fx, c);
        }
      }
      // 新一轮终结演出：重置一次性触发标记
      if (outro && (!outroPrev || outro.elapsed < outroPrev.elapsed - 0.01)) {
        outroDissolved = false;
        outroBannerShaken = false;
      }
      outroPrev = outro;
      // 跟班闲聊：战斗进行中每隔几秒随机冒一句
      const compDef = c.companion ? getCompanion(c.companion.id) : null;
      if (compDef && c.phase === 'running' && compDef.quotes.length > 0) {
        if (bubble.nextQuipAt === 0) bubble.nextQuipAt = now + 2200;
        if (now >= bubble.nextQuipAt && now >= bubble.until) {
          bubble.text = compDef.quotes[Math.floor(Math.random() * compDef.quotes.length)];
          bubble.until = now + COMPANION_BUBBLE_MS;
          bubble.color = '#e8eaf2';
          bubble.nextQuipAt = now + COMPANION_QUIP_INTERVAL - 2000 + Math.random() * 4000;
        }
      }

      anim.player.flash = Math.max(0, anim.player.flash - dt);
      anim.enemy.flash = Math.max(0, anim.enemy.flash - dt);
      anim.player.lunge = Math.max(0, anim.player.lunge - dt * 4);
      anim.enemy.lunge = Math.max(0, anim.enemy.lunge - dt * 4);
      shake = Math.max(0, shake - dt * 40);

      // 终结演出进度（秒）
      const e = outro?.elapsed ?? 0;
      const won = outro?.kind === 'won';
      const lost = outro?.kind === 'lost';
      // 胜利：敌人 0.15s 起倒下 → 0.35s 起消散；主角与跟班 0.45s 起原地跳跃欢呼
      const enemyFall = won ? clamp01((e - 0.15) / 0.5) : 0;
      const enemyFade = won ? 1 - clamp01((e - 0.35) / 0.55) : 1;
      const cheer = won && e > 0.45 ? Math.abs(Math.sin((e - 0.45) * Math.PI * 3)) : 0;
      // 战败：主角 0.1s 起倒地，0.5s 变灰
      const heroFall = lost ? clamp01((e - 0.1) / 0.4) : 0;
      const heroGrey = lost && e >= 0.5;

      const pp = unitPos(c, 'player');
      const ep = unitPos(c, 'enemy');
      const heroJump = cheer * 12;
      const pp2 = { ...pp, bottomY: pp.bottomY - heroJump };

      // 敌人消散碎屑（一次性）
      if (won && !outroDissolved && e >= 0.3) {
        outroDissolved = true;
        spawnDissolve(ep.cx - 8 * ep.scale, ep.bottomY - 16 * ep.scale, 16, ep.scale);
      }
      // Boss 礼花：持续从顶部撒落
      if (won && outro?.boss) {
        for (let i = 0; i < 3 && sparks.length < 150; i++) {
          sparks.push({
            x: Math.random() * w,
            y: -6,
            vx: (Math.random() - 0.5) * 60,
            vy: 110 + Math.random() * 160,
            ttl: 1.6,
            max: 1.6,
            color: pick(CONFETTI_COLORS),
            size: 3 + Math.random() * 3,
            gravity: 120,
          });
        }
      }
      // 横幅弹出瞬间震屏 + 胜负音效
      if (outro && !outroBannerShaken && e >= outro.bannerAt) {
        outroBannerShaken = true;
        shake = Math.max(shake, lost ? 10 : 8);
        if (won) playSfx(outro.boss ? 'bossVictory' : 'victory');
        else playSfx('defeat');
      }

      const sx = shake > 0 ? (Math.random() - 0.5) * shake * 1.6 : 0;
      const sy = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      ctx.save();
      ctx.translate(sx, sy);

      // 地面
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(0, pp.groundY + 6, w, h - pp.groundY - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, pp.groundY + 6, w, 2);
      for (let gx = 0; gx < w; gx += 24) {
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        ctx.fillRect(gx, pp.groundY + 8, 12, h);
      }

      // 单位绘制
      const drawUnit = (who: 'player' | 'enemy') => {
        const u = who === 'player' ? c.player : c.enemy;
        const pos = who === 'player' ? pp2 : ep;
        const a = anim[who];
        // 终结演出：倒下（绕脚底旋转 90°）+ 消散透明度 / 变灰
        const fall = who === 'enemy' ? enemyFall : heroFall;
        const alpha = who === 'enemy' ? enemyFade : lost ? 1 : 1;
        const grey = who === 'player' && heroGrey;
        const size = getSpriteSize(u.spriteId);
        const left = pos.cx - (size.w * pos.scale) / 2;
        const top = pos.bottomY - size.h * pos.scale;
        // 影子
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.ellipse(pos.cx, pos.bottomY + 4, size.w * pos.scale * 0.42, pos.scale * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
        // 护盾圈
        if (u.shield > 0) {
          ctx.strokeStyle = 'rgba(34,211,238,0.8)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(left - 8, top - 8, size.w * pos.scale + 16, size.h * pos.scale + 16);
          ctx.setLineDash([]);
        }
        // 带薪拉屎免疫标记
        if (u.blockNext) {
          ctx.strokeStyle = 'rgba(74,222,128,0.9)';
          ctx.lineWidth = 3;
          ctx.strokeRect(left - 4, top - 4, size.w * pos.scale + 8, size.h * pos.scale + 8);
        }
        const opts = { flipX: who === 'enemy', alpha };
        ctx.save();
        if (fall > 0) {
          // 倒下：敌人向后（右）倒，主角向前（左）倒，绕脚底一角旋转
          const pivotX = who === 'enemy' ? pos.cx + (size.w * pos.scale) / 2 : pos.cx - (size.w * pos.scale) / 2;
          const pivotY = pos.bottomY;
          ctx.translate(pivotX, pivotY);
          ctx.rotate((who === 'enemy' ? 1 : -1) * fall * Math.PI * 0.5);
          ctx.translate(-pivotX, -pivotY);
        }
        if (grey) drawSprite(ctx, u.spriteId, left, top, pos.scale, { ...opts, tint: '#6b7590' });
        else if (a.flash > 0) drawSprite(ctx, u.spriteId, left, top, pos.scale, { ...opts, tint: '#ffffff' });
        else drawSprite(ctx, u.spriteId, left, top, pos.scale, opts);
        ctx.restore();
        // 眩晕标记
        if (u.stunTimer > 0 && !outro) {
          ctx.font = `900 16px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#a78bfa';
          const t = now / 150;
          for (let i = 0; i < 3; i++) {
            const ang = t + (i * Math.PI * 2) / 3;
            ctx.fillText('✦', pos.cx + Math.cos(ang) * 14, top - 10 + Math.sin(ang) * 5);
          }
        }
      };
      // 跟班小人：娇小尺寸站在主角左后方（先画，绝不遮挡主角与敌人）；胜利时一起跳；战败时黯淡
      let compTop = 0;
      let compCx = 0;
      if (compDef) {
        const cs = Math.max(2, Math.floor(pp2.scale * 0.55));
        const cSize = getSpriteSize(compDef.spriteId);
        const cw = cSize.w * cs;
        const ch = cSize.h * cs;
        const cBob = Math.round(Math.sin(now / 300 + 1) * 2);
        const heroHalfW = (16 * pp2.scale) / 2;
        compCx = Math.max(cw / 2 + 6, pp2.cx - heroHalfW - cw * 0.32);
        const cBottom = pp2.groundY + 2 + cBob - (won ? Math.abs(Math.sin((e - 0.45) * Math.PI * 3 + 0.6)) * 10 : 0);
        compTop = cBottom - ch;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(compCx, cBottom, cw * 0.34, Math.max(2, cs), 0, 0, Math.PI * 2);
        ctx.fill();
        drawSprite(ctx, compDef.spriteId, compCx - cw / 2, compTop, cs, { alpha: lost ? 0.45 : 1 });
        // 名牌小字
        ctx.font = `700 9px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0d0d14';
        ctx.strokeText(compDef.name.replace(/^眼神清澈的/, ''), compCx, cBottom + 2);
        ctx.fillStyle = '#ff6ec7';
        ctx.fillText(compDef.name.replace(/^眼神清澈的/, ''), compCx, cBottom + 2);
      }
      drawUnit('player');
      drawUnit('enemy');
      if (compDef && bubble.text && now < bubble.until && !outro) {
        const age = bubble.until - now;
        const a = age > COMPANION_BUBBLE_MS - 200 ? (COMPANION_BUBBLE_MS - age) / 200 : age < 300 ? age / 300 : 1;
        ctx.globalAlpha = Math.max(0, Math.min(1, a));
        ctx.font = `700 11px ${FONT}`;
        const bw = Math.min(w - 16, ctx.measureText(bubble.text).width + 16);
        const bx = Math.max(4, Math.min(w - bw - 4, compCx - bw / 2));
        const by = Math.max(28, compTop - 30);
        ctx.fillStyle = '#0d0d14';
        ctx.fillRect(bx - 2, by - 2, bw + 4, 24);
        ctx.fillStyle = bubble.color;
        ctx.fillRect(bx, by, bw, 20);
        ctx.fillRect(Math.max(bx + 6, Math.min(bx + bw - 14, compCx - 4)), by + 20, 8, 5);
        ctx.fillStyle = '#0d0d14';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bubble.text, bx + bw / 2, by + 10);
        ctx.globalAlpha = 1;
      }

      // 名牌 / HP / 行动条
      const barW = Math.max(110, Math.min(150, w * 0.38));
      const drawHud = (who: 'player' | 'enemy') => {
        const u = who === 'player' ? c.player : c.enemy;
        const pos = who === 'player' ? pp2 : ep;
        const topY = pos.bottomY - 16 * pos.scale;
        const x = who === 'player' ? Math.max(6, pos.cx - barW / 2) : Math.min(w - barW - 6, pos.cx - barW / 2);
        const y = Math.max(26, topY - 38);
        outlinedText(ctx, u.name, x + barW / 2, y - 12, who === 'player' ? '#22d3ee' : c.isBoss ? '#ffe14d' : '#ff6ec7', 12);
        const hpRatio = u.hp / u.maxHp;
        drawBar(x, y, barW, 14, hpRatio, who === 'player' ? '#4ade80' : '#ff4d4f', `${u.hp}/${u.maxHp}`);
        if (u.shield > 0) {
          ctx.fillStyle = 'rgba(34,211,238,0.75)';
          ctx.fillRect(x, y - 4, Math.round(barW * Math.min(1, u.shield / u.maxHp)), 3);
        }
        // ATB
        const gY = pos.groundY + 14;
        drawBar(x, gY, barW, 8, u.gauge / GAUGE_MAX, u.gauge >= GAUGE_MAX - 0.5 && Math.floor(now / 150) % 2 === 0 ? '#ffe14d' : who === 'player' ? '#22d3ee' : '#ff9f1c');
        // 状态
        if (u.statuses.length > 0) {
          ctx.font = `700 10px ${FONT}`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          let tx = x;
          for (const s of u.statuses) {
            const label = s.remaining > 100 ? s.name : `${s.name} ${Math.ceil(s.remaining)}s`;
            const tw = ctx.measureText(label).width + 8;
            ctx.fillStyle = s.kind === 'buff' ? 'rgba(74,222,128,0.2)' : s.kind === 'dot' ? 'rgba(167,139,250,0.25)' : 'rgba(255,77,79,0.22)';
            ctx.fillRect(tx, gY + 12, tw, 14);
            ctx.fillStyle = s.kind === 'buff' ? '#4ade80' : s.kind === 'dot' ? '#a78bfa' : '#ff6b6b';
            ctx.fillText(label, tx + 4, gY + 14);
            tx += tw + 4;
          }
        }
      };
      drawHud('player');
      drawHud('enemy');

      // 顶部敌人信息
      ctx.font = `700 11px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#ffe14d';
      const chaosEnemy = c.enemyId.startsWith('chaos_enemy_');
      const tag = c.isBoss ? 'BOSS' : chaosEnemy ? '🌀 乱入' : c.isElite ? '精英' : '';
      if (tag) {
        const tw = ctx.measureText(tag).width + 10;
        ctx.fillStyle = '#0d0d14';
        ctx.fillRect(6, 6, tw, 16);
        ctx.fillStyle = c.isBoss ? '#ffe14d' : '#ff6ec7';
        ctx.fillText(tag, 11, 8);
        if (c.bossDebuffs.length > 0) {
          ctx.fillStyle = '#4ade80';
          ctx.fillText('削弱：' + c.bossDebuffs.map((b) => DEBUFF_LABEL[b] ?? b).join(' '), 6 + tw + 6, 8);
        }
      } else if (c.bossDebuffs.length > 0) {
        ctx.fillStyle = '#4ade80';
        ctx.fillText('削弱：' + c.bossDebuffs.map((b) => DEBUFF_LABEL[b] ?? b).join(' '), 8, 8);
      }

      // 粒子
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.ttl -= dt;
        if (p.ttl <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.banner) p.vy *= 0.9;
        const alpha = Math.min(1, p.ttl / 0.3);
        ctx.globalAlpha = alpha;
        // 飘字不越出画布左右边缘（长句靠近敌人一侧时居中收拢）
        ctx.font = `900 ${p.big ? 20 : 14}px ${FONT}`;
        const tw = ctx.measureText(p.text).width;
        const px = tw > w - 8 ? w / 2 : Math.max(tw / 2 + 4, Math.min(w - tw / 2 - 4, p.x));
        outlinedText(ctx, p.text, px, p.y, p.color, p.big ? 20 : 14);
        ctx.globalAlpha = 1;
      }

      // 像素碎屑（消散 / 礼花）
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.ttl -= dt;
        if (s.ttl <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = Math.min(1, s.ttl / 0.35);
        ctx.fillStyle = s.color;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), Math.round(s.size), Math.round(s.size));
        ctx.globalAlpha = 1;
      }

      // 抽象弹幕雨：战斗顶部横向飘过
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      for (let i = danmaku.length - 1; i >= 0; i--) {
        const d = danmaku[i];
        d.x += d.vx * dt;
        ctx.font = `900 ${d.size}px ${FONT}`;
        const tw = ctx.measureText(d.text).width;
        if (d.x + tw < 0) {
          danmaku.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#0d0d14';
        ctx.strokeText(d.text, d.x, d.y);
        ctx.fillStyle = d.color;
        ctx.fillText(d.text, d.x, d.y);
        ctx.globalAlpha = 1;
      }

      // 嘴炮时刻：压暗 + 标题（台词与选项显示在下方选项区，避免遮挡单位名牌）
      if (c.phase === 'midChoice') {
        ctx.fillStyle = 'rgba(5,6,10,0.45)';
        ctx.fillRect(0, 0, w, h);
        outlinedText(ctx, '🗣️ 嘴炮时刻！', w / 2, 26, '#ffe14d', 20);
      }

      // 终结演出：横幅 + 跳过提示
      if (outro && e >= outro.bannerAt) {
        drawBanner(
          won ? (outro.boss ? '🏆 位面击破！!' : '✦ 胜利！KO!!') : '💀 寄了…',
          e - outro.bannerAt,
          won ? '#ffe14d' : '#ff4d4f',
          won ? '#ff4d4f' : '#a78bfa',
        );
        ctx.font = `700 10px ${FONT}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillText('点击画面跳过 ▸', w - 8, h - 6);
      }

      // 像素大手势特写：压暗 + 中央闪现 0.9 秒 + 金红大字
      if (gesture) {
        const age = (now - gesture.since) / 1000;
        if (age >= GESTURE_SEC || outro) {
          gesture = null;
        } else {
          ctx.fillStyle = 'rgba(5,6,10,0.55)';
          ctx.fillRect(-sx, -sy, w, h);
          const pop = age < 0.12 ? easeOut(age / 0.12) : 1;
          const fade = age > 0.7 ? 1 - (age - 0.7) / 0.2 : 1;
          const scale = Math.max(2, Math.floor((Math.min(w, h) * 0.62) / GESTURE_SPRITE)) * (0.6 + 0.4 * pop);
          const size = GESTURE_SPRITE * scale;
          ctx.globalAlpha = Math.max(0, Math.min(1, fade));
          drawSprite(ctx, gesture.spriteId, w / 2 - size / 2, h * 0.4 - size / 2, scale, {});
          ctx.globalAlpha = 1;
          if (gesture.caption) {
            const csize = Math.round(Math.min(24, Math.max(16, w / 15)) * (0.7 + 0.3 * pop));
            const lines = gesture.caption.split('\n');
            lines.forEach((line, i) => {
              outlinedText(ctx, line, w / 2, h * 0.4 + size / 2 + 18 + i * (csize + 4), i === 0 ? gesture!.color : '#ffffff', i === 0 ? csize : csize - 4, 'center', i === 0 ? '#ff4d4f' : '#0d0d14');
            });
          }
        }
      }

      ctx.restore();
    };

    let raf = 0;
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-full w-full">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} />
    </div>
  );
}
