// =============================================================================
// 搞笑跟班配置（1 只全民初始 + 6 只极稀有事件跟班）
// =============================================================================

import type { CompanionDef, CompanionId } from '../engine/types';

const LIST: CompanionDef[] = [
  {
    id: 'cyber_dog',
    name: '眼神清澈的赛博大黄',
    title: '首次通关解锁 · 垃圾桶鉴赏家',
    spriteId: 'cp_dog',
    desc: '每场战斗结束有 50% 概率从地上叼回 1~3 块钱；你暴击或挨打时它都有话要说。',
    quotes: ['汪！', '尊重祝福', '你礼貌吗', '这波我站对面', '汪汪！', '眼神清澈，心地善良', '别打我主人，打我（不要真打）'],
    afterBattle: [
      '汪！刚在垃圾桶翻到 {n} 块，够吃半根烤肠了',
      '汪汪！地上捡到 {n} 块，已上交（勉强）',
      '叼回来 {n} 块，别问哪来的',
    ],
    world: 'common',
    rarity: 'common',
    codexLine: '它眼神清澈，是因为脑子里只有烤肠。',
  },
  {
    id: 'intern',
    name: '背锅侠实习生',
    title: '大厂深渊 · 极稀有',
    spriteId: 'cp_intern',
    desc: '每场战斗替你硬抗第 1 次致命或高额伤害，并给你回 15 能量。',
    quotes: ['哥，这锅我背了！', '我实习生，我能背', '转正之后再哭', '这不是我的 Bug，但我可以修'],
    world: 'world_corp',
    rarity: 'legendary',
    codexLine: '锅是他背的，功劳是你的，这是大厂食物链。',
  },
  {
    id: 'zen_ai',
    name: '赛博算命 AI 禅师',
    title: '大厂深渊 · 极稀有',
    spriteId: 'cp_zen_ai',
    desc: '每 2 回合随机给敌人贴 1 个抽象 Debuff（精神污染 / 降防 / 宕机）。',
    quotes: ['施主，你今天水逆', '我算你命中缺钱', '阿弥陀佛，Token 已充值', '缘分到了，Debuff 自然就来了'],
    world: 'world_corp',
    rarity: 'legendary',
    codexLine: '它用大模型算命，准确率和天气预报差不多，但更贵。',
  },
  {
    id: 'sword_spirit',
    name: '只会喊 666 的社牛剑灵',
    title: '抽象修仙界 · 极稀有',
    spriteId: 'cp_sword_spirit',
    desc: '主角每次行动后大喊「老铁 666」并追加 45% 攻击力的飞剑补刀。',
    quotes: ['老铁 666！', '这剑法，双击 666！', '家人们把「强」打在公屏上', '关注剑灵不迷路～'],
    world: 'world_xiuxian',
    rarity: 'legendary',
    codexLine: '修炼一千年，学会的只有弹幕文化。',
  },
  {
    id: 'pill_furnace',
    name: '摆烂丹尊（人形丹炉）',
    title: '抽象修仙界 · 极稀有',
    spriteId: 'cp_pill',
    desc: '每翻开 3 个格子随机吐出 1 颗丹药（回血 / 永久加攻 / 变成烤红薯）。',
    quotes: ['丹成了……大概', '火候全靠缘分', '炸了也是历练', '红薯要不要？'],
    world: 'world_xiuxian',
    rarity: 'legendary',
    codexLine: '丹尊炼丹，十炉九炸，剩下一炉是红薯。',
  },
  {
    id: 'megumin',
    name: '一天一发爆裂魔法的废柴法师',
    title: '日漫异世界 · 极稀有',
    spriteId: 'cp_megumin',
    desc: '战斗开始 3 秒后大喊中二咒语释放核爆级 AOE（220% 伤害），随后立刻躺平。',
    quotes: ['比黑色更黑……', '爆裂魔法！', '魔力耗尽，我先躺了', '爱称是爆裂·狂魔·终焉之诗'],
    world: 'world_isekai',
    rarity: 'legendary',
    codexLine: '一天只能放一发，放完就躺，异世界最诚实的法师。',
  },
  {
    id: 'aqua',
    name: '欠债一亿的废柴水之女神',
    title: '日漫异世界 · 极稀有',
    spriteId: 'cp_aqua',
    desc: '大招充能 +40%，每回合回血；但每次获胜会偷偷花掉你 10% 金币买酒。',
    quotes: ['本女神今天也超有用！', '这顿我请（用你的钱）', '呜呜呜债主又来了', ' PARTY! （你付钱）'],
    world: 'world_isekai',
    rarity: 'legendary',
    codexLine: '女神的信仰值是负数，酒量是正无穷。',
  },
];

export const COMPANIONS: Record<CompanionId, CompanionDef> = Object.fromEntries(LIST.map((c) => [c.id, c])) as Record<
  CompanionId,
  CompanionDef
>;

export const ALL_COMPANIONS: CompanionDef[] = LIST;

export function getCompanion(id: CompanionId | string | null | undefined): CompanionDef | null {
  if (!id) return null;
  return (COMPANIONS as Record<string, CompanionDef>)[id] ?? null;
}
