// =============================================================================
// 《快来撞大运》抖音小游戏原生入口（编译为 dist-douyin/game.js）
// =============================================================================

import { initMiniGameRuntime } from './ttRuntime';
import { DouyinGameController } from './gameController';
import { DouyinCanvasRenderer } from './canvasRenderer';

const runtime = initMiniGameRuntime();
const game = new DouyinGameController();
game.onVibrate = (kind) => runtime.vibrate(kind);
game.onNavigateToSidebar = () =>
  runtime.navigateToSidebar((ok) => {
    if (!ok) game.showToast('跳转侧边栏失败，请手动从抖音首页侧边栏进入');
  });
runtime.onSidebarStatus(({ available, fromSidebar }) => game.setSidebarStatus(available, fromSidebar));

const renderer = new DouyinCanvasRenderer(runtime.ctx, runtime.metrics, game);

runtime.onTap((x, y) => renderer.handleTap(x, y));
runtime.onDrag((x, y, dy) => renderer.handleDrag(x, y, dy));
runtime.onVisibility((hidden) => game.setAutoPaused(hidden));

let lastNow = 0;
function loop(now: number): void {
  const dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : 0;
  lastNow = now;
  game.tick(dt);
  renderer.render(now, dt);
  runtime.raf(loop);
}

runtime.raf(loop);
