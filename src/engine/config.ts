// =============================================================================
// 全局数值与展示常量（纯 TS，无 React / DOM）
// =============================================================================

import type { ComboSynergyDef, ComboSynergyId, HeatLevelDef, Rarity, SynergyTag } from './types';

/** 玩家初始属性（未计入局外天赋） */
export const BASE_PLAYER = {
  hp: 100,
  atk: 12,
  def: 5,
  spd: 10,
  crit: 0.08,
  critDmg: 1.5,
  dodge: 0.05,
  gold: 30,
};

/** ATB 行动条速率：每秒增长 = SPD × ATB_RATE（满 100 行动） */
export const ATB_RATE = 5.5;

/** 大招能量上限与基础充能 */
export const ENERGY_MAX = 100;
export const ENERGY_PER_ACTION = 12;
export const ENERGY_PER_HIT = 8;

/** 未装备特殊武器、且无三件套时的默认大招 */
export const ULT_DEFAULT = { name: '发疯文学', multiplier: 2.0 };

export const RARITY_NAMES: Record<Rarity, string> = {
  common: '白',
  rare: '蓝',
  epic: '紫',
  legendary: '金',
};

export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#d4d4d8',
  rare: '#60a5fa',
  epic: '#c084fc',
  legendary: '#fbbf24',
};

export const RARITY_WEIGHTS_BY_FLOOR: Record<number, Record<Rarity, number>> = {
  1: { common: 60, rare: 32, epic: 8, legendary: 0 },
  2: { common: 35, rare: 42, epic: 18, legendary: 5 },
  3: { common: 20, rare: 40, epic: 28, legendary: 12 },
};

export const RARITY_PRICE: Record<Rarity, number> = {
  common: 25,
  rare: 45,
  epic: 70,
  legendary: 110,
};

export interface SynergyInfo {
  name: string;
  emoji: string;
  color: string;
  tier2: string;
  tier3: string;
}

export const SYNERGY_INFO: Record<SynergyTag, SynergyInfo> = {
  moyu: {
    name: '赛博摸鱼',
    emoji: '🐟',
    color: '#4ade80',
    tier2: '闪避率 +18%，每次闪避回复 5% 最大生命',
    tier3: '每第 3 次行动触发「带薪拉屎」：免疫下一次伤害并反击 150% 攻击力',
  },
  hongwen: {
    name: '红温爆击',
    emoji: '🔥',
    color: '#ff4d4f',
    tier2: '暴击率 +20%，暴击伤害 +35%',
    tier3: '血量每降低 10% 攻击 +8%；释放大招必暴击',
  },
  chouxiang: {
    name: '抽象嘴炮',
    emoji: '🗣️',
    color: '#a78bfa',
    tier2: '能量获取 +35%，普攻 30% 概率附加「精神污染」（持续掉血）',
    tier3: '释放大招附加 1 回合「宕机」（眩晕）并触发双倍文字弹幕伤害',
  },
  dugou: {
    name: '玄学赌狗',
    emoji: '🎲',
    color: '#ffe14d',
    tier2: '每次攻击伤害在 60% ~ 170% 间剧烈波动，暴击时额外掉落 3 货币',
    tier3: '每回合 25% 概率触发「天选欧皇」：免费追加 1 次满额大招或直接回满 20% 血量',
  },
  kaigua: {
    name: '开挂代打',
    emoji: '🤖',
    color: '#22d3ee',
    tier2: '普攻 30% 概率触发「二次连击 / 召唤代打」（额外 60% 伤害）',
    tier3: '战斗每经过 2 回合，自身全属性 +6%（可叠加，持续到本场结束）',
  },
  guaitan: {
    name: '规则献祭',
    emoji: '🕯️',
    color: '#fb7185',
    tier2: '受击反弹 22% 伤害给敌人；自身每损失 10% 血量，反伤加成 +10%',
    tier3: '进战献祭 12% 当前生命换取 25% 最大生命护盾；敌人每次出手额外承受自身 18% 攻击力的真实反噬且回血效果减半',
  },
};

export const SYNERGY_TAGS: SynergyTag[] = ['moyu', 'hongwen', 'chouxiang', 'dugou', 'kaigua', 'guaitan'];

/** 玄学赌狗 2 件套：伤害浮动区间 */
export const DUGOU_VARIANCE: readonly [number, number] = [0.6, 1.7];
/** 玄学赌狗 3 件套：天选欧皇触发率 */
export const DUGOU_LUCKY_CHANCE = 0.25;
/** 开挂代打 2 件套：连击触发率与倍率 */
export const KAIGUA_COMBO_CHANCE = 0.3;
export const KAIGUA_COMBO_MULT = 0.6;
/** 开挂代打 3 件套：每 N 回合全属性成长 */
export const KAIGUA_STACK_EVERY = 2;
export const KAIGUA_STACK_BONUS = 0.06;

/** 规则献祭 2 件套 & 3 件套参数 */
export const GUAITAN_THORNS = 0.22;
export const GUAITAN_LOW_HP_BONUS = 0.1;
export const GUAITAN_SACRIFICE_PCT = 0.12;
export const GUAITAN_SHIELD_PCT = 0.25;
export const GUAITAN_BACKLASH_PCT = 0.18;

export const LOG_MAX = 80;

/** 随身梗道具上限 & 黑市刷新基础费用 */
export const CONSUMABLE_MAX = 3;
export const SHOP_REROLL_BASE_COST = 15;

/** 内卷难度等级 0..5 */
export const HEAT_LEVELS: HeatLevelDef[] = [
  {
    level: 0,
    name: '轻松摸鱼',
    enemyHpMul: 1.0,
    enemyAtkMul: 1.0,
    bossHpMul: 1.0,
    shopPriceMul: 1.0,
    trapDmgMul: 1.0,
    startHpMul: 1.0,
    pointsMul: 1.0,
    desc: '标准难度：按时下班，体面摸鱼',
  },
  {
    level: 1,
    name: '996 福报',
    enemyHpMul: 1.15,
    enemyAtkMul: 1.12,
    bossHpMul: 1.15,
    shopPriceMul: 1.0,
    trapDmgMul: 1.15,
    startHpMul: 1.0,
    pointsMul: 1.25,
    desc: '怪物 HP +15%、ATK +12%，陷阱 +15%，梗能量 ×1.25',
  },
  {
    level: 2,
    name: '大小周冲刺',
    enemyHpMul: 1.3,
    enemyAtkMul: 1.22,
    bossHpMul: 1.3,
    shopPriceMul: 1.15,
    trapDmgMul: 1.3,
    startHpMul: 0.95,
    pointsMul: 1.5,
    desc: '怪物 HP +30%、ATK +22%，物价 +15%，开局 95% HP，梗能量 ×1.5',
  },
  {
    level: 3,
    name: '007 狼性文化',
    enemyHpMul: 1.48,
    enemyAtkMul: 1.34,
    bossHpMul: 1.5,
    shopPriceMul: 1.25,
    trapDmgMul: 1.5,
    startHpMul: 0.9,
    pointsMul: 1.85,
    desc: '怪物 HP +48%、ATK +34%、Boss +50%，物价 +25%，开局 90% HP，梗能量 ×1.85',
  },
  {
    level: 4,
    name: 'KPI 末位淘汰',
    enemyHpMul: 1.68,
    enemyAtkMul: 1.48,
    bossHpMul: 1.75,
    shopPriceMul: 1.35,
    trapDmgMul: 1.75,
    startHpMul: 0.85,
    pointsMul: 2.25,
    desc: '怪物 HP +68%、ATK +48%、Boss +75%，物价 +35%，开局 85% HP，梗能量 ×2.25',
  },
  {
    level: 5,
    name: '地狱终极内卷',
    enemyHpMul: 1.9,
    enemyAtkMul: 1.65,
    bossHpMul: 2.0,
    shopPriceMul: 1.5,
    trapDmgMul: 2.0,
    startHpMul: 0.8,
    pointsMul: 2.8,
    desc: '怪物 HP +90%、ATK +65%、Boss 双倍血量，物价 +50%，陷阱翻倍，开局 80% HP，梗能量 ×2.8',
  },
];

export function getHeatLevel(heat: number): HeatLevelDef {
  const idx = Math.max(0, Math.min(HEAT_LEVELS.length - 1, Math.floor(heat || 0)));
  return HEAT_LEVELS[idx];
}

/** 六大双羁绊共鸣组合（两种羁绊均达到 ≥2 件套时同时激活） */
export const COMBO_SYNERGIES: ComboSynergyDef[] = [
  {
    id: 'combo_moyu_hongwen',
    pair: ['moyu', 'hongwen'],
    name: '带薪暴走',
    emoji: '🐟🔥',
    color: '#fb923c',
    desc: '暴击时获得 8 点护盾；闪避成功时大招充能 +10',
  },
  {
    id: 'combo_hongwen_dugou',
    pair: ['hongwen', 'dugou'],
    name: '梭哈红温',
    emoji: '🔥🎲',
    color: '#f43f5e',
    desc: '暴击伤害波动下限锁定不低于 1.2×，且每次暴击追加 +15 真实伤害',
  },
  {
    id: 'combo_chouxiang_kaigua',
    pair: ['chouxiang', 'kaigua'],
    name: 'AI 键政机器人',
    emoji: '🗣️🤖',
    color: '#38bdf8',
    desc: '连击 / AI代打命中附加 2 秒精神污染；精神污染每跳额外 +3 大招能量',
  },
  {
    id: 'combo_moyu_guaitan',
    pair: ['moyu', 'guaitan'],
    name: '诡异摸鱼学',
    emoji: '🐟🕯️',
    color: '#34d399',
    desc: '闪避成功同样触发 120% 护甲真实反伤，并刷出嘲讽弹幕',
  },
  {
    id: 'combo_dugou_kaigua',
    pair: ['dugou', 'kaigua'],
    name: '外挂欧皇',
    emoji: '🎲🤖',
    color: '#facc15',
    desc: '连击触发率额外 +15%；触发天选欧皇免费大招后额外赚取 12 货币',
  },
  {
    id: 'combo_chouxiang_guaitan',
    pair: ['chouxiang', 'guaitan'],
    name: '不可名状弹幕',
    emoji: '🗣️🕯️',
    color: '#e879f9',
    desc: '敌人每次触发反伤/反噬额外加深 1 层易伤（+10% 受伤，最多 5 层）并刷出双倍弹幕',
  },
];

export const COMBO_SYNERGY_MAP: Record<ComboSynergyId, ComboSynergyDef> = Object.fromEntries(
  COMBO_SYNERGIES.map((c) => [c.id, c]),
) as Record<ComboSynergyId, ComboSynergyDef>;
