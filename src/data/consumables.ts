// =============================================================================
// 12 种随身梗道具（消耗品）配置（纯 TS，无 React / DOM）
// -----------------------------------------------------------------------------
// - 探索 + 战斗通用（usableInExplore: true）：cons_americano, cons_v50_bucket, cons_coffee_bean
// - 战斗专用（usableInExplore: false）：其余 9 种战术 / 恶搞爆发消耗品
// =============================================================================

import type { ConsumableDef, ConsumableId, Rarity } from '../engine/types';

export const CONSUMABLES: ConsumableDef[] = [
  {
    id: 'cons_americano',
    name: '浓缩冰美式',
    spriteId: 'cons_americano',
    rarity: 'common',
    price: 18,
    usableInExplore: true,
    desc: '立即回复 30% 最大 HP，大招能量 +25（探索 / 战斗均可用）',
    memeQuote: '「一口入魂，打工人重启系统专用」',
  },
  {
    id: 'cons_v50_bucket',
    name: 'V50 全家桶',
    spriteId: 'cons_v50_bucket',
    rarity: 'epic',
    price: 38,
    usableInExplore: true,
    desc: '立即回复 45% 最大 HP，且本局永久 ATK +2（探索 / 战斗均可用）',
    memeQuote: '「周四限定高能补给，吃完就能硬刚总监」',
  },
  {
    id: 'cons_coffee_bean',
    name: '深烘觉醒咖啡豆',
    spriteId: 'cons_coffee_bean',
    rarity: 'rare',
    price: 28,
    usableInExplore: true,
    desc: '本局永久最大 HP +15，并立即回复 15 HP（探索 / 战斗均可用）',
    memeQuote: '「干嚼一颗提神醒脑，干嚼两颗直通天灵盖」',
  },
  {
    id: 'cons_keyboard_bomb',
    name: '青轴键盘炸弹',
    spriteId: 'cons_keyboard_bomb',
    rarity: 'rare',
    price: 26,
    usableInExplore: false,
    desc: '战斗中投掷：造成 35 + 180% 攻击力真实伤害并眩晕敌人 1.2 秒',
    memeQuote: '「键帽乱飞，代码全删，大家一起重开」',
  },
  {
    id: 'cons_uno_reverse',
    name: 'UNO 反转神牌',
    spriteId: 'cons_uno_reverse',
    rarity: 'epic',
    price: 36,
    usableInExplore: false,
    desc: '战斗中使用：清除自身负面状态，免疫下次攻击并将 200% 伤害原路反成真伤（同时震碎敌方护盾）',
    memeQuote: '「反弹！反弹无效的反弹！」',
  },
  {
    id: 'cons_pdd_scissors',
    name: '拼多多玄学剪刀',
    spriteId: 'cons_pdd_scissors',
    rarity: 'epic',
    price: 40,
    usableInExplore: false,
    desc: '战斗中使用：砍掉敌人当前生命的 25%（Boss 为 15%，上限 250，保底留 1 HP），并降敌防 25%',
    memeQuote: '「就差 0.01% 了！再叫个好友就能砍死它！」',
  },
  {
    id: 'cons_redbull_iv',
    name: '红牛静脉点滴',
    spriteId: 'cons_redbull_iv',
    rarity: 'rare',
    price: 28,
    usableInExplore: false,
    desc: '战斗中使用：本场攻速 +45%、攻击 +25%，并立刻拉满你的行动条',
    memeQuote: '「心率 180 只是热身，挂完这袋能连熬三宿」',
  },
  {
    id: 'cons_smoke_bomb',
    name: '摸鱼烟雾弹',
    spriteId: 'cons_smoke_bomb',
    rarity: 'common',
    price: 22,
    usableInExplore: false,
    desc: '战斗中使用：获得 35% 最大 HP 护盾、免疫下次攻击，并推退敌方行动条 50 点',
    memeQuote: '「椅背搭件外套，人已经在茶水间了」',
  },
  {
    id: 'cons_muyu_turbo',
    name: '电动木鱼连点器',
    spriteId: 'cons_muyu_turbo',
    rarity: 'rare',
    price: 26,
    usableInExplore: false,
    desc: '战斗中使用：大招能量直接 +75、获得 20 护盾，并刷出功德弹幕',
    memeQuote: '「物理超度不如赛博连点，每秒敲击 120 下」',
  },
  {
    id: 'cons_dice_reroll',
    name: '玄学改命骰',
    spriteId: 'cons_dice_reroll',
    rarity: 'rare',
    price: 25,
    usableInExplore: false,
    desc: '战斗中使用：本场暴击率 +35%、暴击伤害 +40%，并清除所有负面状态与眩晕',
    memeQuote: '「刚才那把不算，风太大把骰子吹翻了」',
  },
  {
    id: 'cons_hot_search',
    name: '热搜强制置顶卡',
    spriteId: 'cons_hot_search',
    rarity: 'epic',
    price: 35,
    usableInExplore: false,
    desc: '战斗中使用：令敌人全网社死（易伤 +15%、攻 -25%、防 -30%、4 秒强精神污染 + 眩晕 1.5 秒）',
    memeQuote: '「已买断热搜第一，全网正在围观它的黑历史」',
  },
  {
    id: 'cons_grass_boat',
    name: '迷你草船偷金券',
    spriteId: 'cons_grass_boat',
    rarity: 'common',
    price: 20,
    usableInExplore: false,
    desc: '战斗中使用：射出 3 发 60% 攻击力的流矢，并顺手借走 20 + 5×楼层 的货币',
    memeQuote: '「大雾天借点钱花花，反正对面也看不清」',
  },
];

export const CONSUMABLE_MAP: Record<ConsumableId, ConsumableDef> = Object.fromEntries(
  CONSUMABLES.map((c) => [c.id, c]),
) as Record<ConsumableId, ConsumableDef>;

export function getConsumable(id?: ConsumableId | string | null): ConsumableDef | null {
  if (!id) return null;
  return (CONSUMABLE_MAP as Record<string, ConsumableDef>)[id] ?? null;
}

/** 随机抽取 1 件随身梗道具（可按稀有度 / 是否探索可用筛选） */
export function rollRandomConsumable(opts: { rarity?: Rarity; usableInExplore?: boolean } = {}): ConsumableDef {
  let pool = CONSUMABLES;
  if (opts.rarity) {
    const sub = pool.filter((c) => c.rarity === opts.rarity);
    if (sub.length > 0) pool = sub;
  }
  if (opts.usableInExplore !== undefined) {
    const sub = pool.filter((c) => c.usableInExplore === opts.usableInExplore);
    if (sub.length > 0) pool = sub;
  }
  return pool[Math.floor(Math.random() * pool.length)];
}
