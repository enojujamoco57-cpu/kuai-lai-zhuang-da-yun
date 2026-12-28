import { useEffect, useRef } from 'react';
import { drawSprite, getSpriteSize } from './pixelSprites';

interface Props {
  id: string;
  /** 容器边长（CSS px），内部按整数倍缩放居中 */
  size?: number;
  className?: string;
  flipX?: boolean;
}

/** 单个像素精灵的 React 封装：整数倍缩放 + DPR 适配 + 锐利绘制 */
export default function SpriteView({ id, size = 48, className, flipX }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const { w, h } = getSpriteSize(id);
    const scale = Math.max(1, Math.floor(Math.min(size / w, size / h)));
    const cw = w * scale;
    const ch = h * scale;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    c.width = cw * dpr;
    c.height = ch * dpr;
    c.style.width = `${cw}px`;
    c.style.height = `${ch}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cw, ch);
    drawSprite(ctx, id, 0, 0, scale, { flipX });
  }, [id, size, flipX]);

  return <canvas ref={ref} className={className} style={{ imageRendering: 'pixelated' }} aria-hidden />;
}
