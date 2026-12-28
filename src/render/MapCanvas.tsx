import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { drawSprite, drawSpriteCentered, getSpriteSize } from './pixelSprites';
import { MAP_SIZE, type TileType } from '../engine/types';
import { countExplored } from '../engine/mapGenerator';
import { getWorld } from '../data/worlds';
import { getCompanion } from '../data/companions';

/** 跟班闲聊气泡：每隔 6~10 秒冒出一次，持续 2.6 秒 */
const QUIP_INTERVAL = 7000;
const QUIP_DURATION = 2600;

const TILE_ICON: Record<TileType, string | null> = {
  start: 'icon_start',
  empty: null,
  monster: 'icon_monster',
  elite: 'icon_elite',
  event: 'icon_question',
  chest: 'icon_chest',
  shop: 'icon_tea',
  trap: 'icon_trap',
  stairs: 'icon_elevator',
};

const FONT = '"Zpix","Fusion Pixel 12px Proportional SC","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
const MOVE_MS = 220;

interface Layout {
  tile: number;
  ox: number;
  oy: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * 5×5 迷雾翻格交互画布：
 * - 迷雾砖块 / 可探索高亮脉冲 / 已翻开图标 / 已处理变暗打勾
 * - 主角像素小人移动缓动 + 待机呼吸抖动
 * - devicePixelRatio 适配 + 关闭平滑，像素锐利
 */
export default function MapCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layoutRef = useRef<Layout>({ tile: 0, ox: 0, oy: 0 });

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

    const layout = (): Layout => {
      const titleH = 24;
      const tile = Math.max(24, Math.floor(Math.min((w - 12) / MAP_SIZE, (h - titleH - 10) / MAP_SIZE)));
      const ox = Math.round((w - tile * MAP_SIZE) / 2);
      const oy = Math.round(titleH + (h - titleH - tile * MAP_SIZE) / 2);
      const l = { tile, ox, oy };
      layoutRef.current = l;
      return l;
    };

    const anim = { curX: 0, curY: 0, fromX: 0, fromY: 0, toX: 0, toY: 0, t0: -1, floor: 1 };
    const quip = { nextAt: 2500, shownAt: -1, text: '', companion: '' };

    const draw = (now: number) => {
      const run = useGameStore.getState().run;
      const L = layout();
      const { tile, ox, oy } = L;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0b0f1a';
      ctx.fillRect(0, 0, w, h);

      const world = getWorld(run?.worldId);
      const accent = world.accent;
      const floor = run?.floor ?? 1;
      const info = world.floors[floor - 1] ?? world.floors[0];

      // 背景网格（位面配色）
      ctx.fillStyle = world.accentSoft;
      ctx.globalAlpha = 0.35;
      for (let gx = (ox % 16) + 0.5; gx < w; gx += 16) ctx.fillRect(gx, 0, 1, h);
      for (let gy = (oy % 16) + 0.5; gy < h; gy += 16) ctx.fillRect(0, gy, w, 1);
      ctx.globalAlpha = 1;

      // 顶部标题
      ctx.font = `700 12px ${FONT}`;
      ctx.textBaseline = 'top';
      ctx.fillStyle = accent;
      ctx.fillText(`${world.shortName} · 第${info.id}层 ${info.name}`, 8, 6);
      const explored = run ? countExplored(run.maps[floor - 1]) : 0;
      ctx.fillStyle = '#8a90a8';
      ctx.textAlign = 'right';
      ctx.fillText(`探索 ${explored}/${MAP_SIZE * MAP_SIZE}`, w - 8, 6);
      ctx.textAlign = 'left';

      if (!run) return;

      const grid = run.maps[floor - 1];
      const p = run.player;
      const pulse = 0.5 + 0.5 * Math.sin(now / 240);

      // 主角移动缓动
      if (anim.t0 < 0 || anim.floor !== floor) {
        anim.curX = p.x;
        anim.curY = p.y;
        anim.fromX = p.x;
        anim.fromY = p.y;
        anim.toX = p.x;
        anim.toY = p.y;
        anim.t0 = now;
        anim.floor = floor;
      } else if (anim.toX !== p.x || anim.toY !== p.y) {
        anim.fromX = anim.curX;
        anim.fromY = anim.curY;
        anim.toX = p.x;
        anim.toY = p.y;
        anim.t0 = now;
      }
      const t = Math.min(1, (now - anim.t0) / MOVE_MS);
      const e = easeOutCubic(t);
      anim.curX = anim.fromX + (anim.toX - anim.fromX) * e;
      anim.curY = anim.fromY + (anim.toY - anim.fromY) * e;

      const pad = 3;
      const inner = tile - pad * 2;
      const scale = Math.max(1, Math.floor(inner / 12));
      const spritePx = 12 * scale;

      for (let y = 0; y < MAP_SIZE; y++) {
        for (let x = 0; x < MAP_SIZE; x++) {
          const c = grid[y]?.[x];
          if (!c) continue;
          const px = ox + x * tile;
          const py = oy + y * tile;
          const sx = px + pad + Math.floor((inner - spritePx) / 2);
          const sy = py + pad + Math.floor((inner - spritePx) / 2);
          const cx = px + tile / 2;
          const cy = py + tile / 2;

          if (c.state === 'hidden') {
            drawSprite(ctx, world.fogSprite, sx, sy, scale, { alpha: 0.92 });
            continue;
          }
          if (c.state === 'reachable') {
            drawSprite(ctx, world.fogSprite, sx, sy, scale, { alpha: 0.4 });
            ctx.fillStyle = `rgba(255,225,77,${0.08 + 0.1 * pulse})`;
            ctx.fillRect(px + 2, py + 2, tile - 4, tile - 4);
            ctx.strokeStyle = `rgba(255,225,77,${0.55 + 0.45 * pulse})`;
            ctx.lineWidth = 3;
            ctx.strokeRect(px + 1.5, py + 1.5, tile - 3, tile - 3);
            drawSpriteCentered(ctx, 'icon_question', cx, cy, Math.max(1, scale - 2), { alpha: 0.55 + 0.45 * pulse });
            continue;
          }

          // revealed / cleared
          drawSprite(ctx, world.floorSprite, sx, sy, scale);
          const icon = TILE_ICON[c.type];
          if (icon) {
            const dim = c.state === 'cleared' ? 0.28 : 1;
            drawSpriteCentered(ctx, icon, cx, cy, Math.max(1, scale - (c.type === 'stairs' ? 0 : 1)), { alpha: dim });
          }
          if (c.state === 'revealed' && c.type !== 'start' && c.type !== 'empty') {
            ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.35 * pulse})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 2, py + 2, tile - 4, tile - 4);
          }
          if (c.state === 'cleared' && (c.type === 'monster' || c.type === 'elite' || c.type === 'event' || c.type === 'trap' || c.type === 'chest')) {
            // 右下角小绿勾
            ctx.fillStyle = '#4ade80';
            const gx = px + tile - 14;
            const gy = py + tile - 12;
            ctx.fillRect(gx + 2, gy + 4, 3, 3);
            ctx.fillRect(gx + 4, gy + 6, 3, 3);
            ctx.fillRect(gx + 6, gy + 4, 3, 3);
            ctx.fillRect(gx + 8, gy + 2, 3, 3);
            ctx.fillRect(gx + 10, gy, 3, 3);
          }
          // 当前所在格：脚下高亮
          if (p.x === x && p.y === y) {
            ctx.fillStyle = 'rgba(255,255,255,0.12)';
            ctx.fillRect(px + 2, py + 2, tile - 4, tile - 4);
          }
        }
      }

      // 主角（戴耳机打工人），带待机呼吸
      const hs = Math.max(1, Math.floor((tile - 2) / 16));
      const heroPx = 16 * hs;
      const bob = Math.round(Math.sin(now / 320)) * Math.max(1, Math.floor(hs / 3));
      const hx = ox + anim.curX * tile + (tile - heroPx) / 2;
      const hy = oy + anim.curY * tile + (tile - heroPx) / 2 - bob;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(ox + anim.curX * tile + tile / 2, oy + anim.curY * tile + tile - 6, heroPx * 0.3, hs * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      drawSprite(ctx, 'hero', hx, hy, hs);

      // 跟班：蹲在主角右下角，偶尔冒一句吐槽气泡
      const comp = getCompanion(p.companion);
      if (comp) {
        const cs = Math.max(1, hs - 1);
        const cw = getSpriteSize(comp.spriteId);
        const cxp = hx + heroPx - cw.w * cs * 0.45;
        const cyp = hy + heroPx - cw.h * cs + bob;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(cxp + (cw.w * cs) / 2, cyp + cw.h * cs, cw.w * cs * 0.3, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        drawSprite(ctx, comp.spriteId, cxp, cyp, cs, { flipX: true });

        // 闲聊气泡调度
        if (quip.companion !== comp.id) {
          quip.companion = comp.id;
          quip.nextAt = now + 2200;
          quip.shownAt = -1;
        }
        if (quip.shownAt < 0 && now >= quip.nextAt && comp.quotes.length > 0) {
          quip.shownAt = now;
          quip.text = comp.quotes[Math.floor(Math.random() * comp.quotes.length)];
        }
        if (quip.shownAt >= 0 && now - quip.shownAt > QUIP_DURATION) {
          quip.shownAt = -1;
          quip.nextAt = now + QUIP_INTERVAL - 1500 + Math.random() * 3000;
        }
        if (quip.shownAt >= 0) {
          const age = now - quip.shownAt;
          const a = age < 200 ? age / 200 : age > QUIP_DURATION - 300 ? Math.max(0, (QUIP_DURATION - age) / 300) : 1;
          ctx.globalAlpha = a;
          ctx.font = `700 11px ${FONT}`;
          const tw = Math.min(w - 16, ctx.measureText(quip.text).width + 16);
          const bx = Math.max(4, Math.min(w - tw - 4, cxp + (cw.w * cs) / 2 - tw / 2));
          const by = Math.max(26, cyp - 26);
          ctx.fillStyle = '#0d0d14';
          ctx.fillRect(bx - 2, by - 2, tw + 4, 22);
          ctx.fillStyle = '#e8eaf2';
          ctx.fillRect(bx, by, tw, 18);
          ctx.fillRect(bx + tw / 2 - 4, by + 18, 8, 5);
          ctx.fillStyle = '#0d0d14';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(quip.text, bx + tw / 2, by + 9);
          ctx.globalAlpha = 1;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
        }
      }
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

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const { tile, ox, oy } = layoutRef.current;
    if (tile <= 0) return;
    const x = Math.floor((e.clientX - rect.left - ox) / tile);
    const y = Math.floor((e.clientY - rect.top - oy) / tile);
    if (x < 0 || y < 0 || x >= MAP_SIZE || y >= MAP_SIZE) return;
    useGameStore.getState().clickTile(x, y);
  };

  return (
    <div ref={wrapRef} className="relative h-full w-full">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-manipulation" style={{ imageRendering: 'pixelated' }} onPointerDown={onPointerDown} />
    </div>
  );
}
