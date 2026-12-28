// =============================================================================
// 抽象浓度开关（纯 TS：不依赖 React / DOM）
// -----------------------------------------------------------------------------
// normal  = 文明打工人：混沌抽象扩展包（装备 / 乱入精英 / 奇遇）不进入任何池子
// chaos   = 彻底发疯（默认）：三大位面均可掉混沌装备、12% 遭遇乱入精英、抽象奇遇入池
// 持久化由 store 负责（meta.chaosMode），加载与切换时调用 setChaosMode 同步到引擎。
// =============================================================================

let chaosEnabled = true;

export function setChaosMode(on: boolean): void {
  chaosEnabled = on;
}

export function isChaosMode(): boolean {
  return chaosEnabled;
}

/** 混沌装备在每次随机抽基底时「乱入」位面掉落池的概率 */
export const CHAOS_ITEM_INTRUSION = 0.35;

/** 混沌精英怪乱入概率（任意怪物格 / 精英格遭遇战） */
export const CHAOS_ENEMY_INTRUSION = 0.12;

/** 判定一次遭遇是否被次元裂缝乱入 */
export function chaosIntrudes(roll: number = Math.random()): boolean {
  return chaosEnabled && roll < CHAOS_ENEMY_INTRUSION;
}
