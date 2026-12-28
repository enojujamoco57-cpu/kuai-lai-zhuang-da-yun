// =============================================================================
// 装备属性汇总与五大羁绊激活计算（纯 TS）
// =============================================================================

import type { ComputedStats, ItemDef, ItemInstance, PlayerState, StatBonus, SynergyTag, SynergyTier } from './types';
import { BASE_PLAYER, SYNERGY_TAGS } from './config';
import { getItem } from '../data/items';
import { fmtAffix } from './itemGenerator';

/** 统计玩家身上（3 装备槽 + 无限遗物）各羁绊标签的件数 */
export function synergyCounts(player: PlayerState): Record<SynergyTag, number> {
  const counts: Record<SynergyTag, number> = { moyu: 0, hongwen: 0, chouxiang: 0, dugou: 0, kaigua: 0 };
  for (const inst of Object.values(player.equipment)) {
    const item = inst ? getItem(inst.baseId) : null;
    if (item) counts[item.synergy] += 1;
  }
  for (const id of player.relics) {
    const item = getItem(id);
    if (item) counts[item.synergy] += 1;
  }
  return counts;
}

export function tierFor(count: number): 0 | 1 | 2 {
  if (count >= 3) return 2;
  if (count >= 2) return 1;
  return 0;
}

/** 实时汇总：基础属性 + 局外天赋 + 全部装备实例/遗物 + 羁绊加成 */
export function computeStats(player: PlayerState, extra: StatBonus = {}): ComputedStats {
  const bonus: StatBonus = { ...extra };
  const specials: string[] = [];
  const addStat = (s: StatBonus) => {
    bonus.hp = (bonus.hp ?? 0) + (s.hp ?? 0);
    bonus.atk = (bonus.atk ?? 0) + (s.atk ?? 0);
    bonus.def = (bonus.def ?? 0) + (s.def ?? 0);
    bonus.spd = (bonus.spd ?? 0) + (s.spd ?? 0);
    bonus.crit = (bonus.crit ?? 0) + (s.crit ?? 0);
    bonus.critDmg = (bonus.critDmg ?? 0) + (s.critDmg ?? 0);
    bonus.dodge = (bonus.dodge ?? 0) + (s.dodge ?? 0);
    bonus.energyGain = (bonus.energyGain ?? 0) + (s.energyGain ?? 0);
  };
  const addSpecial = (item: ItemDef) => {
    if (item.specialEffectId && !specials.includes(item.specialEffectId)) specials.push(item.specialEffectId);
  };

  for (const inst of Object.values(player.equipment)) {
    if (!inst) continue;
    const item = getItem(inst.baseId);
    if (!item) continue;
    addStat(inst.stats);
    addSpecial(item);
  }
  for (const id of player.relics) {
    const item = getItem(id);
    if (!item) continue;
    addStat(item.stats);
    addSpecial(item);
  }

  // 装备特效自带的固定属性
  if (specials.includes('goddess_scarf')) bonus.crit = (bonus.crit ?? 0) + 0.1;
  if (specials.includes('ult_crit_energy')) bonus.critDmg = (bonus.critDmg ?? 0) + 0.15;
  // v1.3 混沌装备特效自带的固定属性
  if (specials.includes('cx_overalls')) bonus.dodge = (bonus.dodge ?? 0) + 0.14;
  if (specials.includes('cx_shark_shoes')) {
    bonus.spd = (bonus.spd ?? 0) + 6;
    bonus.dodge = (bonus.dodge ?? 0) + 0.18;
  }
  if (specials.includes('cx_yujiro_belt')) {
    bonus.hp = (bonus.hp ?? 0) + 40;
    bonus.def = (bonus.def ?? 0) + 5;
  }

  const counts = synergyCounts(player);
  const synergies = {} as Record<SynergyTag, SynergyTier>;
  for (const tag of SYNERGY_TAGS) synergies[tag] = { count: counts[tag], tier: tierFor(counts[tag]) };

  // 羁绊 2 件套属性加成
  if (synergies.moyu.tier >= 1) bonus.dodge = (bonus.dodge ?? 0) + 0.18;
  if (synergies.hongwen.tier >= 1) {
    bonus.crit = (bonus.crit ?? 0) + 0.2;
    bonus.critDmg = (bonus.critDmg ?? 0) + 0.35;
  }
  if (synergies.chouxiang.tier >= 1) bonus.energyGain = (bonus.energyGain ?? 0) + 0.35;

  return {
    maxHp: BASE_PLAYER.hp + (bonus.hp ?? 0),
    atk: BASE_PLAYER.atk + (bonus.atk ?? 0),
    def: BASE_PLAYER.def + (bonus.def ?? 0),
    spd: BASE_PLAYER.spd + (bonus.spd ?? 0),
    crit: Math.min(1, BASE_PLAYER.crit + (bonus.crit ?? 0)),
    critDmg: BASE_PLAYER.critDmg + (bonus.critDmg ?? 0),
    dodge: Math.min(0.75, BASE_PLAYER.dodge + (bonus.dodge ?? 0)),
    energyGain: bonus.energyGain ?? 0,
    synergies,
    specials,
  };
}

/** 当前激活的羁绊列表（tier ≥ 1） */
export function activeSynergies(stats: ComputedStats): { tag: SynergyTag; tier: 1 | 2; count: number }[] {
  return SYNERGY_TAGS.filter((t) => stats.synergies[t].tier >= 1).map((t) => ({
    tag: t,
    tier: stats.synergies[t].tier as 1 | 2,
    count: stats.synergies[t].count,
  }));
}

/** 把 StatBonus 渲染成短标签数组，如 ["ATK+8", "暴击+5%"]（遗物用） */
export function formatStatBonus(b: StatBonus): string[] {
  const out: string[] = [];
  if (b.hp) out.push(`HP+${b.hp}`);
  if (b.atk) out.push(`ATK+${b.atk}`);
  if (b.def) out.push(`DEF+${b.def}`);
  if (b.spd) out.push(`SPD+${b.spd}`);
  if (b.crit) out.push(`暴击+${Math.round(b.crit * 100)}%`);
  if (b.critDmg) out.push(`暴伤+${Math.round(b.critDmg * 100)}%`);
  if (b.dodge) out.push(`闪避+${Math.round(b.dodge * 100)}%`);
  if (b.energyGain) out.push(`充能+${Math.round(b.energyGain * 100)}%`);
  return out;
}

/** 实例化装备的全部属性行（主属性 + 副词条），如「暴击率 +4%」 */
export function instanceStatLines(inst: ItemInstance): string[] {
  return [inst.mainStat, ...inst.affixes].map(fmtAffix);
}

export const SPECIAL_EFFECT_DESC: Record<string, string> = {
  steal_gold: '普攻 20% 概率偷取 3 货币',
  ult_charge: '每次行动 +15 大招充能；普攻 40% 概率施加精神污染',
  ult_v50: '大招变为「V我50天降炸鸡」（280%）',
  immune_first_debuff: '免疫首次负面状态',
  energy_on_hit: '受击时 +12 大招能量',
  cheat_death: '濒死锁血 1 HP 并回血 30%（每场 1 次）',
  early_haste: '战斗前 2 次行动攻速 +50%',
  shop_discount: '黑市购物 8 折',
  heal_on_crit: '暴击回复 4 HP',
  ai_followup: '行动后追加 40% 攻击的 AI 代打',
  crit_gold: '暴击时额外掉落 2 货币',
  ai_clicker: '普攻 15% 概率追加 50% 连击',
  key_v50: '剧情钥匙：可贿赂 NPC；每层开始 +15 货币',
  heal_on_empty: '剧情钥匙：翻开空地 +3 HP',
  key_pdd: '剧情钥匙：Boss 血量砍一刀 -12%',
  combat_start_shield: '进入战斗获得 15 护盾与 +10 能量',
  post_battle_heal: '战后回复 15% HP',
  key_noodle: '剧情钥匙：解锁「天台夜谈」',
  lucky_carp: '每层开始 30% 概率 +30 货币',
  auto_script: '战斗开始行动条 +50',
  wild_swing: '攻击伤害在 30% ~ 230% 间剧烈波动',
  hedong: '生命低于 50% 时攻击 +25%',
  ult_gatling: '大招变为「大人时代变了」六连射',
  fasting: '每次翻开空地额外回复 3 HP',
  thick_dao_heart: '受击时 +15 大招能量',
  lightning_rod: '受击 25% 概率把伤害反弹成天雷',
  muyu_beads: '进入战斗 +15 能量',
  crit_heal_plus: '暴击时回复 8 HP',
  grandpa_ring: '每回合追加 50% 攻击的「桀桀桀」魂力',
  key_xx_pdd: '剧情钥匙：渡劫事件可拉道友砍一刀减伤',
  key_xx_tuihun: '剧情钥匙：解锁退婚流专属打脸分支',
  key_xx_physics: '剧情钥匙：解锁「科学修仙」隐藏结局',
  pill_furnace: '翻开空地：50% 炼出回血丹（+5 HP），20% 炸炉（-2 HP）',
  key_xx_666: '黑市打折 + 解锁宗门八卦事件',
  key_xx_godeye: '战斗可「溜了溜了」不掉血，并顺手摸 5 灵石',
  pan: '攻击 15% 概率把敌人拍晕 0.6 秒',
  chuunibyou: '攻击附加「社死易伤」：敌人受到伤害 +15%',
  ult_excalibur: '大招 50% 毁天灭地（380%）/ 50% 剑断砸人（180% + 眩晕）',
  jelly: '免疫首次负面状态',
  goddess_scarf: '暴击率 +10%，但每次行动 8% 概率把自己绊倒',
  max_hero_hoodie: '开局自带 30 厚盾，首次行动必连击',
  guild_bronze: '战后金币 +30%',
  ult_crit_energy: '暴击伤害 +15%，大招充能翻倍',
  isekai_pass: '濒死时召唤「大运重卡」撞飞敌人（250%，每场 1 次）',
  key_truck: '剧情钥匙：解锁「送魔王回地球打工」真结局',
  key_jar: '剧情钥匙：可合法洗劫罐子；宝箱金币 +50%',
  key_konbini: '剧情钥匙：解锁「与魔王合伙开店」隐藏结局',
  slime_bottle: '战后回复 10% HP',
  cheat_manual: '每层开始随机获得一项离谱正/负 Buff',
  boss_bgm: 'Boss 战自动开启「BGM 压制」，全属性 +12%',
  // ----- v1.3 混沌抽象扩展包 -----
  cx_yixiafanshang: '血量比例低于敌人（或打精英 / Boss）伤害 +35%；大招追加 260% 以下犯上斩杀',
  cx_tieshankao: '每 2.5 秒自动铁山靠（180%，穿背带裤 220%）',
  cx_wulianbian: '普攻 30% 连抽 5 下（每下 35%）',
  cx_sahur_bat: '普攻第 3 下双倍并破防（防御 -30%）',
  cx_dianxiaoji: '攻击刻字 典→孝→急→乐→麻，5 层引爆 160% 真伤',
  cx_overalls: '闪避 +14%；闪避回 10 能量',
  cx_shark_shoes: '速度 +6、闪避 +18%；闪避反击 120% 速度伤害',
  cx_yujiro_belt: 'HP +40、DEF +5；免疫前 2 次击退 / 降防',
  cx_sigua_soup: '受暴击回 12% 血并给敌人降攻 20%',
  cx_how_about: '免疫眩晕与精神污染；受击 30% 减伤 25%',
  cx_look_eyes: '大招狂吼：敌人防御 -30% 并眩晕 1 回合',
  cx_mamba: '血量首次低于 30%：攻击 +45%、充能 +50',
  cx_kskbl_radio: '第 2 回合充能 +25；第 4 回合狂热：攻速 +40%、暴击 +25%',
  cx_67_curse: '攻击 25% 触发 67 魔咒：67 点真伤 + 眩晕 1 回合',
  cx_114514_tea: '进战 50% 攻速 +45% / 50% 昏睡 1.2 秒得 35 护盾；尾数梗爆金币',
  cx_wuziqi: '每 3 回合随机拼贴：飞剑 / 炸鸡 / 铁山靠 / 天雷 / 回血',
  cx_jianbao_glass: '宝箱 / 战利品鉴定：25% 品质 +1 档，25% 折成金币',
  cx_manbo_tape: '每回合随机：速度 +10% 或 回血 5%',
  cx_base_formula: '装备品质不全相同时最终伤害 +22%',
  cx_xuebao_vape: '嘴炮选项免费强化（暴击 +15%、能量 +20）；开场沉默敌人 2 秒',
};
