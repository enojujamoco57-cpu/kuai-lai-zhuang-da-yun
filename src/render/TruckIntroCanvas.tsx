import { useEffect, useRef } from 'react';
import { drawSprite } from './pixelSprites';
import { getWorld } from '../data/worlds';
import { WORLD_IDS } from '../data/worlds';
import type { WorldId } from '../engine/types';
import { playSfx } from '../platform/audio';

const FONT = '"Zpix","Fusion Pixel 12px Proportional SC","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';

/** 时间轴（毫秒） */
const T_HEADLIGHT = 420;
const T_IMPACT = 1120;
const T_SLOT = 1280;
const T_LAND = 1700;
const T_END = 1880;

interface Props {
  worldId: WorldId;
  /** 定向自选：车头挂目的地牌子 */
  mode: 'random' | 'direct';
  /** 每局唯一 key，变化时从头播放 */
  introKey: number;
  onFinish: () => void;
}

function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  color: string,
  size: number,
  align: CanvasTextAlign = 'center',
  stroke = 3,
): void {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = stroke;
  ctx.strokeStyle = '#0d0d14';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/**
 * 「大运重卡・创飞穿越」像素开场动画（约 1.9 秒，点击任意处跳过）：
 * 1. 夜路 + 主角碎碎念 → 远光灯从左侧逼近
 * 2. 车头写「大运」的红色重卡冲出，震屏渐强（定向自选时车头挂目的地牌）
 * 3. 白闪 + 主角创飞 → 「💥 恭喜撞大运！正在分配转生位面…」
 * 4. 老虎机滚动三位面名，定格目标位面
 */
export default function TruckIntroCanvas({ worldId, mode, introKey, onFinish }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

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

    const target = getWorld(worldId);
    const truckScale = Math.max(3, Math.floor(Math.min(w / 64, h / 110)));
    const truckW = 40 * truckScale;
    const truckH = 16 * truckScale;
    const heroScale = Math.max(3, truckScale);
    const heroPx = 16 * heroScale;
    const roadY = Math.round(h * 0.72);
    let raf = 0;
    let start = 0;
    let done = false;
    let honked = false;
    let crashed = false;
    let landedSfx = false;
    let lastTickSlot = -1;

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      finishRef.current();
    };

    const draw = (now: number) => {
      if (!start) start = now;
      const t = now - start;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      // ---- 阶段 4：老虎机分配位面 ----
      if (t >= T_SLOT) {
        ctx.fillStyle = '#05060a';
        ctx.fillRect(0, 0, w, h);
        const landed = t >= T_LAND;
        if (landed && !landedSfx) {
          landedSfx = true;
          playSfx('slotLand');
        }
        const rollT = clamp01((t - T_SLOT) / (T_LAND - T_SLOT));
        const slotW = Math.min(w - 32, 300);
        const slotH = 64;
        const sx = (w - slotW) / 2;
        const sy = h * 0.46 - slotH / 2;
        text(ctx, '💥 恭喜撞大运！', w / 2, h * 0.2, '#ffe14d', 24);
        text(ctx, landed ? '已锁定转生位面' : '正在分配转生位面…', w / 2, h * 0.2 + 30, '#c8cde0', 13);

        // 卷轴：三位面名循环滚动，逐渐减速定格
        const itemH = 26;
        const spins = 10 * (1 - easeOutCubic(rollT));
        const tickSlot = Math.floor(spins);
        if (!landed && tickSlot !== lastTickSlot) {
          lastTickSlot = tickSlot;
          playSfx('slotTick');
        }
        const targetIdx = WORLD_IDS.indexOf(worldId);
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
          text(ctx, `${wd.currencyEmoji} ${wd.shortName}`, w / 2, y + itemH / 2, isTarget ? wd.accent : '#8a90a8', isTarget ? 18 : 14, 'center', 2);
        }
        ctx.restore();
        ctx.strokeStyle = landed ? target.accent : '#2a3555';
        ctx.lineWidth = 4;
        ctx.strokeRect(sx - 2, sy - 2, slotW + 4, slotH + 4);
        // 中线
        ctx.fillStyle = landed ? target.accent : '#ffe14d';
        ctx.fillRect(sx - 8, sy + slotH / 2 - 1, 6, 3);
        ctx.fillRect(sx + slotW + 2, sy + slotH / 2 - 1, 6, 3);
        if (landed) {
          text(ctx, target.name, w / 2, sy + slotH + 36, target.accent, 14);
          text(ctx, `货币：${target.currency} · Boss：${target.bossTaunt ? '已在终点等你' : ''}`, w / 2, sy + slotH + 58, '#b8c0d8', 12);
        }
        text(ctx, '点击跳过 ›', w - 8, h - 14, '#6b7590', 11, 'right', 2);
        if (t >= T_END) {
          finish();
          return;
        }
        raf = requestAnimationFrame(draw);
        return;
      }

      // ---- 阶段 1–3：夜路 / 重卡 / 创飞 ----
      if (!honked && t >= T_HEADLIGHT) {
        honked = true;
        playSfx('honk');
      }
      if (!crashed && t >= T_IMPACT) {
        crashed = true;
        playSfx('crash');
      }
      const speed = clamp01((t - T_HEADLIGHT) / (T_IMPACT - T_HEADLIGHT));
      const flash = t >= T_IMPACT ? Math.max(0, 1 - (t - T_IMPACT) / 260) : 0;
      const shakeAmp = t < T_IMPACT ? speed * 6 : flash * 16;

      ctx.fillStyle = '#070910';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate((Math.random() - 0.5) * shakeAmp, (Math.random() - 0.5) * shakeAmp);

      // 远景楼群 + 星
      ctx.fillStyle = '#0d1322';
      for (let bx = 0; bx < w; bx += 22) {
        const bh = 30 + ((bx * 7) % 50);
        ctx.fillRect(bx, roadY - bh, 16, bh);
      }
      ctx.fillStyle = '#ffe14d';
      for (let i = 0; i < 14; i++) {
        const twinkle = Math.floor(now / 400 + i) % 2 === 0 ? 1 : 0.5;
        ctx.globalAlpha = twinkle;
        ctx.fillRect(((i * 97) % w), ((i * 53) % (roadY - 90)) + 6, 2, 2);
      }
      ctx.globalAlpha = 1;
      // 路面
      ctx.fillStyle = '#141a28';
      ctx.fillRect(0, roadY, w, h - roadY);
      ctx.fillStyle = '#2a3555';
      for (let dx = -((t / 6) % 40); dx < w; dx += 40) ctx.fillRect(dx, roadY + 22, 22, 4);

      // 远光灯（重卡车头朝左，从右侧冲来；灯光在车头前方，越逼近主角越亮）
      if (t >= 120) {
        const glow = clamp01((t - 120) / (T_IMPACT - 120));
        const lx = w * 0.3 + 20 + (w * 0.7) * (1 - glow);
        const ly = roadY - 5 * truckScale;
        const rad = 30 + 100 * glow;
        const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
        grad.addColorStop(0, `rgba(255,255,255,${0.85 * glow})`);
        grad.addColorStop(0.3, `rgba(255,241,180,${0.35 * glow})`);
        grad.addColorStop(1, 'rgba(255,241,180,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(lx - rad, ly - rad, rad * 2, rad * 2);
      }

      // 主角（被撞前站在左侧；被撞后沿车身方向旋转飞出）
      const heroX = w * 0.3;
      const heroGround = roadY + 24;
      if (t < T_IMPACT) {
        const bob = Math.round(Math.sin(t / 180)) * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(heroX, heroGround + 2, heroPx * 0.32, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        drawSprite(ctx, 'hero', heroX - heroPx / 2, heroGround - heroPx + bob, heroScale);
        // 碎碎念气泡
        if (t < T_IMPACT - 120) {
          const bw = 150;
          const bh = 34;
          const bx = heroX + heroPx / 2 - 10;
          const by = heroGround - heroPx - bh - 10;
          ctx.fillStyle = '#0d0d14';
          ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
          ctx.fillStyle = '#e8eaf2';
          ctx.fillRect(bx, by, bw, bh);
          ctx.fillRect(bx + 14, by + bh, 10, 8);
          ctx.font = `700 12px ${FONT}`;
          ctx.fillStyle = '#0d0d14';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(t < 260 ? '今天也要元气满满地摸鱼…' : '诶？这灯怎么越来越大', bx + bw / 2, by + bh / 2);
        }
      } else {
        const fly = clamp01((t - T_IMPACT) / 300);
        const fx = heroX - fly * w * 0.22;
        const fy = heroGround - heroPx - fly * h * 0.5;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(-fly * Math.PI * 3);
        drawSprite(ctx, 'hero', -heroPx / 2, -heroPx / 2, heroScale);
        ctx.restore();
        // 撞飞拖尾
        ctx.fillStyle = 'rgba(255,225,77,0.5)';
        for (let i = 1; i <= 3; i++) ctx.fillRect(fx + i * 14, fy + i * 10, 8, 3);
      }

      // 大运重卡（车头朝左，从右侧高速冲入，车头撞上主角）
      if (t >= T_HEADLIGHT - 60) {
        const enter = easeOutCubic(speed);
        const stopX = heroX - truckW * 0.1;
        const tx = w + 20 - enter * (w + 20 - stopX);
        const ty = heroGround - truckH + 6;
        // 速度线（车尾拖尾）
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        for (let i = 0; i < 6; i++) {
          const ly2 = ty + 8 + i * (truckH / 7);
          const len = 30 + speed * 60;
          ctx.fillRect(tx + truckW + 6 + ((i * 13) % 10), ly2, len, 2);
        }
        // 车头远光灯锥
        const lampY = ty + 7 * truckScale;
        const cone = ctx.createLinearGradient(tx, lampY, tx - 110 * truckScale, lampY);
        cone.addColorStop(0, 'rgba(255,255,255,0.6)');
        cone.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(tx, lampY - 2);
        ctx.lineTo(tx, lampY + 2);
        ctx.lineTo(tx - 110 * truckScale, lampY - 18 * truckScale);
        ctx.lineTo(tx - 110 * truckScale, lampY + 18 * truckScale);
        ctx.closePath();
        ctx.fill();
        drawSprite(ctx, 'truck', tx, ty, truckScale);
        // 车身「大运」
        ctx.font = `900 ${4.6 * truckScale}px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#7a1016';
        const brandX = tx + 30 * truckScale;
        const brandY = ty + 8.5 * truckScale;
        ctx.strokeText('大运', brandX, brandY);
        ctx.fillStyle = '#ffe14d';
        ctx.fillText('大运', brandX, brandY);
        // 定向自选：车头挂目的地牌
        if (mode === 'direct') {
          const sw = Math.min(190, 30 + target.truckSign.length * 14);
          const sxh = tx + 2;
          const syh = ty - 28;
          ctx.fillStyle = '#0d0d14';
          ctx.fillRect(sxh - 3, syh - 3, sw + 6, 30);
          ctx.fillStyle = '#ffe14d';
          ctx.fillRect(sxh, syh, sw, 24);
          text(ctx, `🪧 ${target.truckSign}`, sxh + sw / 2, syh + 12, '#0d0d14', 14, 'center', 0);
        }
      }

      // 白闪
      if (flash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${flash})`;
        ctx.fillRect(-20, -20, w + 40, h + 40);
      }
      if (t >= T_IMPACT && t < T_SLOT) {
        text(ctx, '💥 轰！！', w / 2, h * 0.3, '#ffe14d', 32);
      } else if (t >= 200) {
        text(ctx, '🚚 大运重卡・创飞穿越中……', w / 2, 24, '#22d3ee', 14);
      }
      text(ctx, '点击跳过 ›', w - 8, h - 14, '#6b7590', 11, 'right', 2);
      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [worldId, mode, introKey]);

  return (
    <div ref={wrapRef} className="relative h-full w-full cursor-pointer" onClick={() => finishRef.current()}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} />
    </div>
  );
}
