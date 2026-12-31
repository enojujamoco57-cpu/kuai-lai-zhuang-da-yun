// =============================================================================
// 全局数值与展示常量（纯 TS，无 React / DOM）
// =============================================================================

import type { Rarity, SynergyTag } from './types';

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
