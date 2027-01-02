// =============================================================================
// 每日挑战：8 大全局词缀 + 确定性每日挑战生成器（纯 TS，无 React / DOM）
// =============================================================================

import type { DailyModifierDef, DailyModifierId, WorldId } from '../engine/types';

export const DAILY_MODIFIERS: DailyModifierDef[] = [
  {
    id: 'daily_glass_cannon',
    name: '玻璃大炮日',
    emoji: '💥',
    color: '#ff4d4f',
    desc: '敌我伤害均 +60%，但你的最大 HP -30%',
  },
  {
    id: 'daily_chaos_max',
    name: '彻底发疯日',
    emoji: '🌀',
    color: '#e879f9',
    desc: '强制满浓度混沌弹幕；你的暴击率 +15%、大招充能 +25%',
  },
  {
    id: 'daily_half_shop',
    name: '黑市骨折大促',
    emoji: '🏷️',
    color: '#4ade80',
    desc: '黑市商店全场 5 折，且开局额外 +2 次免费刷新机会',
  },
  {
    id: 'daily_double_chest',
    name: '盲盒双倍暴击',
    emoji: '🎁',
    color: '#ffe14d',
    desc: '开宝箱额外获得双份惊喜（额外货币 / 随身道具），战利品品质整体提升',
  },
  {
    id: 'daily_crit_fest',
    name: '红温暴击节',
    emoji: '🔥',
    color: '#fb923c',
    desc: '玩家暴击率 +35%、暴击伤害 +40%（敌人也 +20% 暴击）',
  },
  {
    id: 'daily_thorn_world',
    name: '刺猬反伤宇宙',
    emoji: '🌵',
    color: '#fb7185',
    desc: '敌我每次攻击命中后均承受 20% 反伤；玩家开局自带 +25 护盾',
  },
  {
    id: 'daily_speed_demon',
    name: '二倍速狂魔日',
    emoji: '⚡',
    color: '#22d3ee',
    desc: '全场速度 +40%，你每次行动额外获得 +6 大招能量',
  },
  {
    id: 'daily_rich_start',
    name: '天降横财开局',
    emoji: '💰',
    color: '#facc15',
    desc: '开局获赠 +120 货币与 2 个随机随身梗道具，但全员怪物血量 +25%',
  },
];

export const DAILY_MODIFIER_MAP: Record<DailyModifierId, DailyModifierDef> = Object.fromEntries(
  DAILY_MODIFIERS.map((m) => [m.id, m]),
) as Record<DailyModifierId, DailyModifierDef>;

export function getDailyModifier(id?: DailyModifierId | string | null): DailyModifierDef | null {
  if (!id) return null;
  return (DAILY_MODIFIER_MAP as Record<string, DailyModifierDef>)[id] ?? null;
}

/** 全部 10 个位面 ID（每日挑战确定性抽取池默认值） */
export const DAILY_WORLD_IDS: readonly WorldId[] = [
  'world_corp',
  'world_xiuxian',
  'world_isekai',
  'world_campus',
  'world_sanguo',
  'world_cthulhu',
  'world_palace',
  'world_apocalypse',
  'world_cyber',
  'world_fairy',
];

export interface DailyChallengeSpec {
  dateKey: string;
  worldId: WorldId;
  modId: DailyModifierId;
  seed: number;
}

function fnv1a(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 获取 YYYY-MM-DD 格式的日期键 */
export function todayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 根据日期键确定性生成今日挑战（同一天全球玩家抽到相同位面、词缀与种子）。
 */
export function getDailyChallenge(
  dateKey: string = todayDateKey(),
  worldIds: readonly WorldId[] = DAILY_WORLD_IDS,
): DailyChallengeSpec {
  const pool = worldIds.length > 0 ? worldIds : DAILY_WORLD_IDS;
  const seed = fnv1a(`mvr_daily_v3:${dateKey}`);
  const hWorld = fnv1a(`world:${dateKey}:${seed}`);
  const hMod = fnv1a(`mod:${dateKey}:${seed ^ 0x5bd1e995}`);
  const worldId = pool[hWorld % pool.length];
  const modId = DAILY_MODIFIERS[hMod % DAILY_MODIFIERS.length].id;
  return { dateKey, worldId, modId, seed };
}
