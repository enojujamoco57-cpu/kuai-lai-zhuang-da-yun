// =============================================================================
// 混沌抽象扩展包（v1.3）统一出口：20 件混沌装备 / 8 只乱入精英怪 / 15 个抽象奇遇 / 文案包
// -----------------------------------------------------------------------------
// 具体内容拆分在同目录 chaos/ 下便于维护；业务代码一律从本文件导入。
// 全部内容仅「抽象浓度 = chaos」时生效（engine/chaosMode）。纯 TS 数据，无 React / DOM。
// =============================================================================

import { CHAOS_ENEMIES } from './chaos/chaosEnemies';
import { CHAOS_EQUIPMENT, CHAOS_ITEMS, CHAOS_RELICS } from './chaos/chaosItems';
import { CHAOS_EVENTS } from './chaos/chaosEvents';
import { CHAOS_DANMAKU, CHAOS_DANMAKU_COLORS, CHAOS_DEATHS, CHAOS_DEATH_IDS, CHAOS_FLOAT, pickChaosFloat, pickDanmaku } from './chaos/chaosText';

export { CHAOS_ITEMS, CHAOS_EQUIPMENT, CHAOS_RELICS, CHAOS_ENEMIES, CHAOS_EVENTS };
export { CHAOS_DANMAKU, CHAOS_DANMAKU_COLORS, CHAOS_DEATHS, CHAOS_DEATH_IDS, CHAOS_FLOAT, pickChaosFloat, pickDanmaku };
export type { ChaosEpitaph } from './chaos/chaosText';

/** 乱入精英怪 ID 列表（次元裂缝随机抽取用） */
export const CHAOS_ENEMY_IDS: string[] = CHAOS_ENEMIES.map((e) => e.id);

/** 混沌奇遇 ID 列表（顶层事件，不含链式步骤 _2 / _3） */
export const CHAOS_EVENT_IDS: string[] = CHAOS_EVENTS.filter((e) => e.chaos && !/_\d$/.test(e.id)).map((e) => e.id);

/** 随机一只乱入精英怪 ID（空包时返回空串，调用方回退到常规怪物） */
export function pickChaosEnemyId(): string {
  if (CHAOS_ENEMY_IDS.length === 0) return '';
  return CHAOS_ENEMY_IDS[Math.floor(Math.random() * CHAOS_ENEMY_IDS.length)];
}
