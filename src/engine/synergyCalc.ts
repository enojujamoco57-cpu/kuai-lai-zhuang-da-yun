// =============================================================================
// 装备属性汇总、六大羁绊与双羁绊共鸣计算（纯 TS）
// =============================================================================

import type {
  ComboSynergyDef,
  ComboSynergyId,
  ComputedStats,
  DailyModifierId,
  ItemDef,
  ItemInstance,
  PlayerState,
  StatBonus,
  SynergyTag,
  SynergyTier,
} from './types';
import { BASE_PLAYER, COMBO_SYNERGIES, COMBO_SYNERGY_MAP, SYNERGY_TAGS } from './config';
import { getItem } from '../data/items';
import { getOrigin } from '../data/origins';
import { fmtAffix } from './itemGenerator';

/** 统计玩家身上（3 装备槽 + 无限遗物）各羁绊标签的件数 */
export function synergyCounts(player: PlayerState): Record<SynergyTag, number> {
  const counts: Record<SynergyTag, number> = { moyu: 0, hongwen: 0, chouxiang: 0, dugou: 0, kaigua: 0, guaitan: 0 };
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

/** 由羁绊件数映射出激活的双羁绊共鸣 ID 列表 */
export function combosForCounts(counts: Record<SynergyTag, number>): ComboSynergyId[] {
  return COMBO_SYNERGIES.filter((c) => tierFor(counts[c.pair[0]]) >= 1 && tierFor(counts[c.pair[1]]) >= 1).map((c) => c.id);
}

/** 实时汇总：基础属性 + 出身被动 + 局外天赋 + 全部装备实例/遗物 + 羁绊加成 + 每日词缀 */
export function computeStats(
  player: PlayerState,
  extra: StatBonus = {},
  opts: { dailyMod?: DailyModifierId | null } = {},
): ComputedStats {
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

  // 出身固定被动属性
  const originDef = getOrigin(player.origin);
  if (originDef?.stats) addStat(originDef.stats);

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
  // v2.0 新位面与混沌包特效自带固定属性
  if (specials.includes('cp_pe_dodge')) bonus.dodge = (bonus.dodge ?? 0) + 0.1;
  if (specials.includes('cp_redbull')) bonus.spd = (bonus.spd ?? 0) + 3;
  if (specials.includes('sg_cao_ambition')) bonus.atk = (bonus.atk ?? 0) + 10;
  if (specials.includes('ct_blue_cloak')) bonus.dodge = (bonus.dodge ?? 0) + 0.06;
  if (specials.includes('ct_eye_scan')) bonus.critDmg = (bonus.critDmg ?? 0) + 0.25;
  if (specials.includes('ct_noise_shield')) bonus.energyGain = (bonus.energyGain ?? 0) + 0.15;
  if (specials.includes('key_sg_unify')) bonus.dodge = (bonus.dodge ?? 0) + 0.08;
  if (specials.includes('cx_merit_hammer')) bonus.critDmg = (bonus.critDmg ?? 0) + 0.35;
  if (specials.includes('cx_luck_charm')) bonus.spd = (bonus.spd ?? 0) + 4;
  // v3.0 四大新位面与混沌扩展包特效自带固定属性
  if (specials.includes('pl_needle_crit')) bonus.critDmg = (bonus.critDmg ?? 0) + 0.25;
  if (specials.includes('pl_silk_dodge')) bonus.dodge = (bonus.dodge ?? 0) + 0.12;
  if (specials.includes('pl_gold_hairpin')) bonus.atk = (bonus.atk ?? 0) + 6;
  if (specials.includes('pl_cat_bell')) bonus.spd = (bonus.spd ?? 0) + 4;
  if (specials.includes('ap_scrap_thorns')) bonus.def = (bonus.def ?? 0) + 5;
  if (specials.includes('ap_geiger_crit')) bonus.crit = (bonus.crit ?? 0) + 0.1;
  if (specials.includes('ap_nuka_haste')) bonus.spd = (bonus.spd ?? 0) + 4;
  if (specials.includes('ap_solar_charge')) bonus.energyGain = (bonus.energyGain ?? 0) + 0.2;
  if (specials.includes('cy_subdermal_shield')) {
    bonus.def = (bonus.def ?? 0) + 4;
    bonus.hp = (bonus.hp ?? 0) + 20;
  }
  if (specials.includes('cy_optic_crit')) {
    bonus.crit = (bonus.crit ?? 0) + 0.12;
    bonus.critDmg = (bonus.critDmg ?? 0) + 0.2;
  }
  if (specials.includes('cy_overclock_spd')) bonus.spd = (bonus.spd ?? 0) + 6;
  if (specials.includes('key_cy_burn')) bonus.atk = (bonus.atk ?? 0) + 8;
  if (specials.includes('ft_glass_crit')) bonus.critDmg = (bonus.critDmg ?? 0) + 0.45;
  if (specials.includes('ft_wolf_cloak')) bonus.atk = (bonus.atk ?? 0) + 6;
  if (specials.includes('ft_ginger_dodge')) bonus.dodge = (bonus.dodge ?? 0) + 0.14;
  if (specials.includes('cx_pigeon_feather')) bonus.dodge = (bonus.dodge ?? 0) + 0.15;
  if (specials.includes('cx_cyber_monk_beads')) bonus.energyGain = (bonus.energyGain ?? 0) + 0.2;
  if (specials.includes('cx_thumbsup_glove')) bonus.crit = (bonus.crit ?? 0) + 0.1;
  if (specials.includes('cx_alarm_clock_v3')) bonus.spd = (bonus.spd ?? 0) + 3;

  const counts = synergyCounts(player);
  const synergies = {} as Record<SynergyTag, SynergyTier>;
  for (const tag of SYNERGY_TAGS) synergies[tag] = { count: counts[tag], tier: tierFor(counts[tag]) };
  const combos = combosForCounts(counts);

  // 羁绊 2 件套属性加成
  if (synergies.moyu.tier >= 1) bonus.dodge = (bonus.dodge ?? 0) + 0.18;
  if (synergies.hongwen.tier >= 1) {
    bonus.crit = (bonus.crit ?? 0) + 0.2;
    bonus.critDmg = (bonus.critDmg ?? 0) + 0.35;
  }
  if (synergies.chouxiang.tier >= 1) bonus.energyGain = (bonus.energyGain ?? 0) + 0.35;

  // 每日挑战词缀被动加成
  const dailyMod = opts.dailyMod ?? null;
  if (dailyMod === 'daily_chaos_max') {
    bonus.crit = (bonus.crit ?? 0) + 0.15;
    bonus.energyGain = (bonus.energyGain ?? 0) + 0.25;
  }
  if (dailyMod === 'daily_crit_fest') {
    bonus.crit = (bonus.crit ?? 0) + 0.35;
    bonus.critDmg = (bonus.critDmg ?? 0) + 0.4;
  }

  const rawMaxHp = Math.max(20, BASE_PLAYER.hp + (bonus.hp ?? 0));
  const maxHp = dailyMod === 'daily_glass_cannon' ? Math.max(20, Math.round(rawMaxHp * 0.7)) : rawMaxHp;
  const rawSpd = Math.max(1, BASE_PLAYER.spd + (bonus.spd ?? 0));
  const spd = dailyMod === 'daily_speed_demon' ? Math.round(rawSpd * 1.4) : rawSpd;

  return {
    maxHp,
    atk: Math.max(1, BASE_PLAYER.atk + (bonus.atk ?? 0)),
    def: Math.max(0, BASE_PLAYER.def + (bonus.def ?? 0)),
    spd,
    crit: Math.max(0, Math.min(1, BASE_PLAYER.crit + (bonus.crit ?? 0))),
    critDmg: Math.max(1.1, BASE_PLAYER.critDmg + (bonus.critDmg ?? 0)),
    dodge: Math.max(0, Math.min(0.75, BASE_PLAYER.dodge + (bonus.dodge ?? 0))),
    energyGain: Math.max(-0.5, bonus.energyGain ?? 0),
    synergies,
    combos,
    specials,
  };
}

/** 当前激活的双羁绊共鸣详情列表 */
export function activeCombos(stats: ComputedStats): ComboSynergyDef[] {
  return stats.combos.map((id) => COMBO_SYNERGY_MAP[id]).filter(Boolean);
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
  // ----- v2.0 三大新位面 & 规则献祭流 & 混沌包加料 -----
  cp_lucky_guess: '攻击 20% 概率触发「全选 C 蒙对」：必暴击并追加 50% 伤害',
  cp_math_thorns: '受击反伤 30% 防御 + 10 点伤害',
  ult_thesis: '大招变为「查重率 0.0%・学术轰炸」（320% 伤害并降敌防 35%）',
  cp_pe_dodge: '闪避 +10%，前 2 回合免疫减速',
  guaitan_start_shield: '进入战斗获得 25 护盾与 +10 能量',
  cp_degree_rage: '生命低于 60% 时攻击 +28%、暴击伤害 +25%',
  cp_redbull: '速度 +3，暴击回复 5 HP',
  cp_offer_shield: '每次释放大招获得 20% 最大生命护盾并回复 10% 血量',
  key_cp_gpa4: '剧情钥匙：解锁「满绩保研神人」隐藏结局',
  key_cp_dropout: '剧情钥匙：解锁「退学创业反向招老师」隐藏结局',
  cp_fake_sign: '每层开始 +20 学分，商店购物 8 折',
  cp_nap: '每次翻开空地回复 4 HP',
  cp_hotpot: '战后回复 12% HP；进战献祭 5 HP 换 +10 攻击',
  sg_cleave: '暴击追加敌人当前生命 8% 真实伤害（上限 45）',
  ult_lu_bu: '大招变为「辕门射戟・奉先附体」（300% 伤害，献祭 8% 血量并眩晕 1.5 秒）',
  sg_chain_thorns: '受击反弹 25% 伤害',
  sg_cao_ambition: '攻击 +10；每次暴击获得 8 点护盾',
  sg_arrow_rain: '开场射出 3 发 30% 攻击的借箭',
  sg_warm_wine: '战斗前 3 次行动攻速 +45%、暴击 +20%',
  sg_seal_summon: '每次行动后召唤草台兵补刀 45% 伤害，20% 概率爆 4 粮票',
  key_sg_dance: '剧情钥匙：解锁「接着奏乐接着舞」隐藏结局；进战 +20 能量',
  key_sg_unify: '剧情钥匙：解锁「空城计赛博兴复汉室」隐藏结局；闪避 +8%',
  sg_straw_decoy: '每场战斗开局获得 22 护盾',
  sg_curse_draft: '进战降敌暴击 10%；每次大招额外造成 35 点真实伤害',
  ct_reveal_weak: '攻击 20% 概率附加「社死易伤」（受到伤害 +15%）',
  ct_bell_echo: '受击 +14 能量，20% 概率把敌人行动条推退 25 点',
  ult_algorithm: '大招变为「信息茧房・精准推送」（280% 伤害并附加 3 秒高额精神污染）',
  ct_blue_cloak: '闪避 +6%；受击反伤 +15%',
  ct_void_thorns: '开局获得 35 护盾；持有护盾时反伤翻倍',
  ct_san_gamble: '每次行动 35% 回复 5% HP，15% 扣 3 HP 换 +15% 暴击',
  ct_eye_scan: '暴伤 +25%；每第 3 次攻击必定暴击',
  ct_madness: '生命低于 50% 时普攻附加 12% 吸血',
  key_ct_rule: '剧情钥匙：解锁「撕碎守则・我就是新规则」隐藏结局',
  key_ct_unplug: '剧情钥匙：解锁「拔掉网线・古神掉粉」隐藏结局',
  ct_salt_lamp: '免疫精神污染持续伤害',
  ct_mirror_thorns: '受击固定反弹 8 点真实伤害',
  ct_noise_shield: '充能效率 +15%，进战获得 18 护盾',
  cx_zoo_rules: '攻击叠加「违规标记」，满 3 层造成 140% 真伤并眩晕 0.8 秒',
  cx_404_card: '受击 25% 触发「404 Not Found」：伤害降为 1 点并反伤 18',
  cx_luck_charm: '速度 +4；开局献祭 10% 当前血换 30% 护盾；残血反伤翻倍',
  cx_palworld: '血量 > 30% 时每回合打工补刀 50% 伤害并赚 2 货币',
  cx_merit_hammer: '暴伤 +35%；暴击附加 3 秒精神污染并喊「功德 -1」',
  cx_xue_pear: '进入新楼层回复 25% 最大生命并 +15 能量',
  cx_reverse_pan: '敌人释放技能或回血时，铁锅反扣它 20 点真实伤害',
  cx_caotai_horn: '进战降敌攻 10%；每次大招追加 4 条弹幕并回 8 HP',
  // ----- v3.0 后宫宫斗（world_palace）-----
  ult_imperial: '大招变为「奉天承运・圣旨镇压」（300% 伤害，降敌攻 20% 并眩晕 1 秒）',
  pl_needle_crit: '暴伤 +25%；攻击 25% 概率扎针附加 3 秒流血真伤（每跳 18% 攻击）',
  pl_silk_dodge: '闪避 +12%；闪避成功回复 6 HP 并获得 8 护盾',
  pl_jade_shield: '进入战斗获得 28 护盾与 +10 能量；护盾存在时防御 +20%',
  pl_tea_thorns: '受击反弹 25% 伤害，并 30% 概率给敌人挂「绿茶内耗」（攻速 -20%）',
  pl_favor_rage: '生命低于 60% 时攻击 +25%、暴击率 +15%',
  pl_gold_hairpin: '攻击 +6；暴击时 50% 概率触发「赐一丈红」追加 22 点真实伤害',
  pl_incense_dot: '普攻 35% 概率附加 3 秒「麝香精神污染」；对带污染敌人伤害 +15%',
  pl_soup_heal: '战后回复 14% HP；战斗前 2 次行动每次回血 4 HP',
  key_pl_slap: '剧情钥匙：解锁「女帝登基」隐藏结局；开场先手甩巴掌（80% 伤害 + 降敌防 15%）',
  key_pl_milktea: '剧情钥匙：解锁「御茶房奶茶帝国」隐藏结局；暴击额外掉落 4 货币',
  pl_edict_buff: '进入新楼层永久 ATK +2、HP 上限 +8',
  pl_cat_bell: '速度 +4；开局行动条 +35，首次行动必定暴击',
  // ----- v3.0 废土求生（world_apocalypse）-----
  ult_nuke_can: '大招变为「核子可乐罐头爆破」（330% 伤害 + 3 秒辐射真伤，自身消耗 5% 当前血）',
  ap_crowbar_break: '物理学圣剑：攻击无视敌人 35% 防御，每第 3 次行动砸晕敌人 0.8 秒',
  ap_hazmat_immune: '免疫精神污染与降攻，受击伤害固定减免 4 点',
  ap_scrap_thorns: '防御 +5；受击反弹 35% 防御 + 12 点真实伤害',
  ap_geiger_crit: '暴击率 +10%；暴击触发「盖革狂响」额外充能 +12',
  ap_nuka_haste: '速度 +4；战斗前 3 次行动攻速 +40%',
  ap_duct_tape: '万能胶修一切：每次行动回复 4 HP 并获得 6 点护盾',
  ap_spam_heal: '每次翻开空地回复 4 HP；战后回复 12% HP',
  key_ap_fusion: '剧情钥匙：解锁「手搓聚变堆」隐藏结局；进战获得 25 护盾与 +20 能量',
  key_ap_livestream: '剧情钥匙：解锁「废土荒野带货王」隐藏结局；每层开始 +25 货币',
  ap_cap_magnet: '战后货币 +25%；普攻 20% 概率顺手吸取 3 货币',
  ap_solar_charge: '充能效率 +20%；战斗每经过 4 秒自动充能 +15',
  // ----- v3.0 赛博朋克（world_cyber）-----
  ult_sandevistan: '大招变为「时停义体・极速暴走」（4 段 85% 斩击 + 行动条 +60）',
  cy_mantis_bleed: '普攻 35% 概率叠加 3 秒「义体撕裂」流血并追加 35% 补刀',
  cy_subdermal_shield: '防御 +4、HP +20；进战获得 30 护盾，护盾击碎时反震 30 真伤',
  cy_optic_crit: '暴击率 +12%、暴伤 +20%；攻击无视敌方闪避',
  cy_ice_thorns: '黑冰防火墙：受击反弹 22% 伤害并 25% 推退敌方行动条 20 点',
  cy_overclock_spd: '速度 +6；进战消耗 8% 当前血换取本场攻速 +30%',
  cy_hack_steal: '普攻 25% 概率黑入钱包偷取 5 货币并降敌防 10%（5 秒）',
  cy_stim_heal: '血量首次低于 40% 自动注射兴奋剂：回复 25% HP 并攻速 +25%（每场 1 次）',
  key_cy_burn: '剧情钥匙：解锁「烧毁巨企高塔」隐藏结局；攻击 +8',
  key_cy_pet: '剧情钥匙：解锁「巨企 AI 电子宠物」隐藏结局；开场沉默敌人 1.5 秒并 +15 能量',
  cy_loan_discount: '黑市购物 75 折；每层开始免费刷新商店 +1 次',
  cy_backup_revive: '云端意识备份：濒死锁血 1 HP，回复 35% HP 并获 25 护盾（每场 1 次）',
  // ----- v3.0 暗黑童话（world_fairy）-----
  ult_pumpkin: '大招变为「午夜南瓜马车・重卡冲撞」（310% 伤害 + 眩晕 1.2 秒 + 25 护盾）',
  ft_glass_crit: '暴伤 +45%；暴击时 30% 概率触发「水晶鞋脆响」追加 55% 必暴斩击',
  ft_wolf_cloak: '攻击 +6；对血量低于 50% 敌人伤害 +25%；战后回复 10% HP',
  ft_ginger_dodge: '闪避 +14%；闪避成功回 8 能量并攻速 +8%（最多叠 3 层）',
  ft_spindle_thorns: '受击反弹 25% 伤害，并 25% 概率令敌人昏睡 0.7 秒',
  ft_bean_growth: '战斗每经过 2 回合，临时最大 HP +10、回血 10、攻击 +5%（最多 5 层）',
  ft_mirror_reflect: '魔镜魔镜：开局获得 20 护盾，首次受击时反弹 150% 真实伤害',
  ft_potion_heal: '使用随身梗道具额外回复 12 HP；战后回复 10% HP',
  key_ft_charter: '剧情钥匙：解锁「童话劳动法宪章」隐藏结局；开局免疫首次负面状态并 +15 护盾',
  key_ft_apple: '剧情钥匙：解锁「毒苹果集团上市」隐藏结局；暴击附加 2 秒毒苹果真伤',
  ft_bread_trail: '每次翻开空地回复 4 HP，并 35% 概率捡到 5 货币',
  ft_goose_gold: '每层开始下金蛋 +30 货币；开宝箱货币 +30%',
  // ----- v3.0 混沌抽象扩展包加料（chaos）-----
  cx_dama_speaker: '广场舞大妈音箱：每 3 秒轰出 110% 魔音 + 降敌攻 10% + 弹幕',
  cx_pigeon_feather: '鸽子王羽毛：闪避 +15%；闪避 40% 概率触发「下次一定」免疫下一次伤害',
  cx_cyber_monk_beads: '赛博高僧念珠：充能 +20%；每次放大招叠 1 层「功德圆满」（伤害 +15% 并回 10% HP）',
  cx_pinhaofan_box: '拼好饭餐盒：进战回复 12 HP；每层开始随机获赠 1 个随身梗道具',
  cx_thumbsup_glove: '尊重祝福大拇指手套：暴击 +10%；暴击 30% 触发 👍 尊重祝福特写（88 真伤 + 回 10 HP）',
  cx_doge_coin: '暴涨暴跌狗狗币：每回合 50% 暴涨（攻 +40% 且 +4 货币）/ 50% 暴跌（攻 -15% 得 15 护盾）',
  cx_bug_patch: '祖传热修复补丁：免疫眩晕；每 3 次行动清除 1 个负面状态并回复 8% HP',
  cx_alarm_clock_v3: '核弹级震动闹钟：速度 +3；开局行动条 +60 并惊醒敌人（敌防 -20%）',
};
