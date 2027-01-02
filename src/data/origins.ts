// =============================================================================
// 六大开局出身配置（纯 TS，无 React / DOM）
// -----------------------------------------------------------------------------
// worker / gambler / cultivator 默认解锁；
// streamer 通关 ≥1 局解锁；hacker 通关 ≥2 个不同位面解锁；boss_heir 解锁任意隐藏结局后解锁。
// =============================================================================

import type { MetaState, OriginDef, OriginId } from '../engine/types';

function hasHiddenEnding(meta: MetaState): boolean {
  return (meta.codex?.endings ?? []).some((e) => e && e !== 'none' && !e.endsWith('_normal'));
}

export const ORIGINS: OriginDef[] = [
  {
    id: 'worker',
    name: '标准打工人',
    title: '均衡稳健 · 社畜本色',
    spriteId: 'orig_worker',
    desc: 'HP +15、ATK +2、DEF +2；开局自带「浓缩冰美式」，每场战斗开局获得 10 点摸鱼护盾。',
    memeQuote: '「早九晚六是不可能的，但护盾我必须拉满」',
    unlockHint: '默认解锁',
    stats: { hp: 15, atk: 2, def: 2 },
    startConsumables: ['cons_americano'],
    isUnlocked: () => true,
  },
  {
    id: 'gambler',
    name: '梭哈赌狗',
    title: '高爆高风险 · 全靠玄学',
    spriteId: 'orig_gambler',
    desc: '暴击率 +12%、暴伤 +20%、HP -15；开局 +25 货币并自带「玄学改命骰」；暴击额外掉 2 货币，伤害波动扩大（75%~145%）。',
    memeQuote: '「赢了会所嫩模，输了天台排队」',
    unlockHint: '默认解锁',
    stats: { hp: -15, crit: 0.12, critDmg: 0.2 },
    startGoldDelta: 25,
    startConsumables: ['cons_dice_reroll'],
    isUnlocked: () => true,
  },
  {
    id: 'cultivator',
    name: '摆烂修仙客',
    title: '闪避续航 · 佛系发育',
    spriteId: 'orig_cultivator',
    desc: '闪避率 +10%、充能 +15%；开局自带「电动木鱼连点器」；闪避回血 4 HP，战后额外回复 8% 最大 HP。',
    memeQuote: '「只要我躺得够平，天劫就劈不到我」',
    unlockHint: '默认解锁',
    stats: { dodge: 0.1, energyGain: 0.15 },
    startConsumables: ['cons_muyu_turbo'],
    isUnlocked: () => true,
  },
  {
    id: 'streamer',
    name: '抽象带货主播',
    title: '大招弹幕 · 流量变现',
    spriteId: 'orig_streamer',
    desc: '充能 +30%、SPD +2；开局能量 +35 并自带「热搜强制置顶卡」；每次释放大招追加 25 真伤、刷弹幕并赚取 8 货币。',
    memeQuote: '「家人们把『破防』打在公屏上，三二一上链接！」',
    unlockHint: '通关 ≥1 局解锁',
    stats: { energyGain: 0.3, spd: 2 },
    startEnergy: 35,
    startConsumables: ['cons_hot_search'],
    isUnlocked: (meta) => meta.wins >= 1,
  },
  {
    id: 'hacker',
    name: '赛博黑客',
    title: '拆陷阱破甲 · 代码改命',
    spriteId: 'orig_hacker',
    desc: 'ATK +3、SPD +3；开局自带「青轴键盘炸弹」；遇陷阱 50% 黑入免伤反薅 15 货币；每第 3 次行动附加 60% 攻击力的代码穿透真伤。',
    memeQuote: '「只要我把 Boss 的血条变量改成 int8，它就溢出了」',
    unlockHint: '通关 ≥2 个不同位面解锁',
    stats: { atk: 3, spd: 3 },
    startConsumables: ['cons_keyboard_bomb'],
    isUnlocked: (meta) => (meta.clearedWorlds?.length ?? 0) >= 2,
  },
  {
    id: 'boss_heir',
    name: '老板的冤种少爷',
    title: '钞能力者 · 开局富豪',
    spriteId: 'orig_boss_heir',
    desc: '开局货币 +100、免费商店刷新 +2、自带「V50 全家桶」；HP -10、DEF -1；战斗中每持有 50 货币攻击 +3（上限 +24）。',
    memeQuote: '「我爸让我来基层历练，顺便给了张不限额副卡」',
    unlockHint: '解锁任意 1 个隐藏结局解锁',
    stats: { hp: -10, def: -1 },
    startGoldDelta: 100,
    extraRerolls: 2,
    startConsumables: ['cons_v50_bucket'],
    isUnlocked: (meta) => hasHiddenEnding(meta),
  },
];

export const ORIGIN_MAP: Record<OriginId, OriginDef> = Object.fromEntries(
  ORIGINS.map((o) => [o.id, o]),
) as Record<OriginId, OriginDef>;

export function getOrigin(id?: OriginId | string | null): OriginDef {
  return (id && ORIGIN_MAP[id as OriginId]) || ORIGIN_MAP.worker;
}

export function isOriginUnlocked(id: OriginId, meta: MetaState): boolean {
  return getOrigin(id).isUnlocked(meta);
}
