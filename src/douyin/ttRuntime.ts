// =============================================================================
// 抖音小游戏（tt.*）原生运行时适配层（零 DOM 依赖，同时兼容 Web Canvas 本地预览）
// =============================================================================

import { createDouyinStorage, setStorageAdapter } from '../platform/storage';
import { setCanvasFactory } from '../render/pixelSprites';

export interface TtTouch {
  identifier: number;
  clientX: number;
  clientY: number;
}

export interface TtTouchEvent {
  touches: TtTouch[];
  changedTouches: TtTouch[];
}

export interface TtSystemInfo {
  screenWidth: number;
  screenHeight: number;
  windowWidth?: number;
  windowHeight?: number;
  pixelRatio: number;
  statusBarHeight?: number;
  safeArea?: { top: number; bottom: number; left: number; right: number; width: number; height: number };
}

export interface TtShowRes {
  launch_from?: string;
  location?: string;
  scene?: string;
  showFrom?: number;
  query?: Record<string, string>;
}

export interface TtApi {
  createCanvas(): HTMLCanvasElement;
  getSystemInfoSync(): TtSystemInfo;
  onTouchStart(cb: (e: TtTouchEvent) => void): void;
  onTouchMove(cb: (e: TtTouchEvent) => void): void;
  onTouchEnd(cb: (e: TtTouchEvent) => void): void;
  onHide?(cb: () => void): void;
  onShow?(cb: (res?: TtShowRes) => void): void;
  checkScene?(opts: {
    scene: 'sidebar';
    success?: (res: { isExist: boolean }) => void;
    fail?: (err: unknown) => void;
    complete?: () => void;
  }): void;
  navigateToScene?(opts: {
    scene: 'sidebar';
    success?: (res: unknown) => void;
    fail?: (err: unknown) => void;
    complete?: () => void;
  }): void;
  getStorageSync(key: string): unknown;
  setStorageSync(key: string, value: unknown): void;
  removeStorageSync(key: string): void;
  vibrateShort?(opts: { type?: 'light' | 'medium' | 'heavy' }): void;
  showShareMenu?(opts?: { withShareTicket?: boolean }): void;
  onShareAppMessage?(cb: () => { title: string; desc?: string }): void;
  getMenuButtonBoundingClientRect?(): { top: number; bottom: number; left: number; right: number; width: number; height: number };
}

export interface ScreenMetrics {
  width: number;
  height: number;
  dpr: number;
  /** 顶部安全区（避开刘海与抖音右上角胶囊按钮） */
  safeTop: number;
  /** 底部安全区（避开全面屏手势横条） */
  safeBottom: number;
}

export interface MiniGameRuntime {
  isDouyin: boolean;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  metrics: ScreenMetrics;
  vibrate(kind?: 'light' | 'medium'): void;
  onTap(cb: (x: number, y: number) => void): void;
  onDrag(cb: (x: number, y: number, dy: number) => void): void;
  onVisibility(cb: (hidden: boolean) => void): void;
  /** 侧边栏复访必接能力：入口是否可用 / 最新 onShow 是否来自侧边栏 / 跳转侧边栏 */
  onSidebarStatus(cb: (status: { available: boolean; fromSidebar: boolean }) => void): void;
  navigateToSidebar(cb?: (ok: boolean) => void): void;
  raf(cb: (now: number) => void): number;
}

function getTt(): TtApi | null {
  const g = globalThis as unknown as { tt?: TtApi };
  return g.tt && typeof g.tt.createCanvas === 'function' ? g.tt : null;
}

export function initMiniGameRuntime(): MiniGameRuntime {
  const tt = getTt();
  const tapListeners: Array<(x: number, y: number) => void> = [];
  const dragListeners: Array<(x: number, y: number, dy: number) => void> = [];
  const visListeners: Array<(hidden: boolean) => void> = [];
  const sidebarListeners: Array<(status: { available: boolean; fromSidebar: boolean }) => void> = [];
  let sidebarAvailable = false;
  let fromSidebar = false;
  const emitSidebar = () => sidebarListeners.forEach((fn) => fn({ available: sidebarAvailable, fromSidebar }));
  const isSidebarShow = (res?: TtShowRes): boolean => {
    if (!res) return false;
    if (res.launch_from === 'homepage' && (res.location === 'sidebar_card' || res.location === 'homepage_expand')) return true;
    return res.scene === '021036' || res.scene === '101036' || res.scene === '181036' || res.scene === '261036';
  };

  let canvas: HTMLCanvasElement;
  let metrics: ScreenMetrics;

  if (tt) {
    // 抖音小游戏原生环境：首次 createCanvas 返回上屏主画布，后续返回离屏画布
    setStorageAdapter(createDouyinStorage(tt));
    canvas = tt.createCanvas();
    setCanvasFactory(() => tt.createCanvas());

    const sys = tt.getSystemInfoSync();
    const width = sys.windowWidth || sys.screenWidth || 375;
    const height = sys.windowHeight || sys.screenHeight || 667;
    const dpr = Math.min(sys.pixelRatio || 2, 3);
    let safeTop = sys.safeArea?.top ?? sys.statusBarHeight ?? 20;
    try {
      const cap = tt.getMenuButtonBoundingClientRect?.();
      if (cap && cap.bottom > safeTop) {
        // 避开抖音右上角胶囊，留出极简安全顶部
        safeTop = Math.min(84, Math.max(safeTop, cap.top));
      }
    } catch {
      /* ignore */
    }
    const safeBottom = sys.safeArea ? Math.max(0, height - sys.safeArea.bottom) : 0;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    metrics = { width, height, dpr, safeTop, safeBottom };

    // 开启抖音小游戏原生分享菜单
    try {
      tt.showShareMenu?.({ withShareTicket: false });
      tt.onShareAppMessage?.(() => ({
        title: '快来撞大运！被大运重卡创飞穿越三大抽象位面 🚚',
        desc: '大厂深渊 · 抽象修仙 · 日漫异世界，百梗像素文字 Roguelike！',
      }));
    } catch {
      /* ignore */
    }

    // 触摸识别：轻点触发 onTap，上下拖动触发 onDrag
    let downX = 0;
    let downY = 0;
    let lastY = 0;
    let moved = false;
    tt.onTouchStart((e) => {
      const t = e.touches[0] ?? e.changedTouches[0];
      if (!t) return;
      downX = t.clientX;
      downY = t.clientY;
      lastY = t.clientY;
      moved = false;
    });
    tt.onTouchMove((e) => {
      const t = e.touches[0] ?? e.changedTouches[0];
      if (!t) return;
      const dy = t.clientY - lastY;
      lastY = t.clientY;
      if (Math.hypot(t.clientX - downX, t.clientY - downY) > 10) moved = true;
      if (moved && Math.abs(dy) > 0.5) {
        for (const fn of dragListeners) fn(t.clientX, t.clientY, dy);
      }
    });
    tt.onTouchEnd((e) => {
      const t = e.changedTouches[0] ?? e.touches[0];
      if (!t) return;
      if (!moved) {
        for (const fn of tapListeners) fn(t.clientX, t.clientY);
      }
    });

    tt.onHide?.(() => visListeners.forEach((fn) => fn(true)));
    // 必接能力要求：游戏启动时同步注册 tt.onShow，且每次以最新回调判断侧边栏来源
    tt.onShow?.((res?: TtShowRes) => {
      fromSidebar = isSidebarShow(res);
      emitSidebar();
      visListeners.forEach((fn) => fn(false));
    });
    // 必接能力：检查当前宿主是否支持首页侧边栏入口
    try {
      if (typeof tt.checkScene === 'function') {
        tt.checkScene({
          scene: 'sidebar',
          success: (res) => {
            sidebarAvailable = Boolean(res?.isExist);
            emitSidebar();
          },
          fail: () => {
            sidebarAvailable = false;
            emitSidebar();
          },
        });
      }
    } catch {
      sidebarAvailable = false;
    }
  } else {
    // 浏览器本地调试兜底（便于用 Vite/浏览器直接预览抖音版纯 Canvas 壳）
    const existing = document.getElementById('douyin-preview-canvas') as HTMLCanvasElement | null;
    canvas = existing ?? document.createElement('canvas');
    if (!existing) {
      canvas.id = 'douyin-preview-canvas';
      document.body.style.margin = '0';
      document.body.style.background = '#05060a';
      document.body.style.display = 'flex';
      document.body.style.justifyContent = 'center';
      document.body.appendChild(canvas);
    }
    const width = Math.min(430, window.innerWidth || 390);
    const height = window.innerHeight || 844;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.style.imageRendering = 'pixelated';
    metrics = { width, height, dpr, safeTop: 6, safeBottom: 6 };

    let down = false;
    let downX = 0;
    let downY = 0;
    let lastY = 0;
    let moved = false;
    const pos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    canvas.addEventListener('pointerdown', (e) => {
      const p = pos(e);
      down = true;
      downX = p.x;
      downY = p.y;
      lastY = p.y;
      moved = false;
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!down) return;
      const p = pos(e);
      const dy = p.y - lastY;
      lastY = p.y;
      if (Math.hypot(p.x - downX, p.y - downY) > 8) moved = true;
      if (moved) dragListeners.forEach((fn) => fn(p.x, p.y, dy));
    });
    canvas.addEventListener('pointerup', (e) => {
      if (!down) return;
      down = false;
      const p = pos(e);
      if (!moved) tapListeners.forEach((fn) => fn(p.x, p.y));
    });
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const r = canvas.getBoundingClientRect();
        dragListeners.forEach((fn) => fn(e.clientX - r.left, e.clientY - r.top, -e.deltaY * 0.5));
      },
      { passive: false },
    );
    document.addEventListener('visibilitychange', () => visListeners.forEach((fn) => fn(document.hidden)));
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法初始化 2D Canvas 上下文');

  return {
    isDouyin: !!tt,
    canvas,
    ctx,
    metrics,
    vibrate(kind = 'light') {
      try {
        tt?.vibrateShort?.({ type: kind });
      } catch {
        /* ignore */
      }
    },
    onTap: (cb) => tapListeners.push(cb),
    onDrag: (cb) => dragListeners.push(cb),
    onVisibility: (cb) => visListeners.push(cb),
    onSidebarStatus: (cb) => {
      sidebarListeners.push(cb);
      cb({ available: sidebarAvailable, fromSidebar });
    },
    navigateToSidebar: (cb) => {
      if (tt && typeof tt.navigateToScene === 'function') {
        tt.navigateToScene({
          scene: 'sidebar',
          success: () => cb?.(true),
          fail: () => cb?.(false),
        });
      } else {
        cb?.(false);
      }
    },
    raf: (cb) => requestAnimationFrame(cb),
  };
}
