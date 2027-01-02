// =============================================================================
// 位面一「赛博打工人・大厂深渊」装备与梗遗物（18 件设计文档基底 + 4 件赌狗/开挂补位）
// -----------------------------------------------------------------------------
// 装备的数值不再写死：由 engine/itemGenerator 按「品质预算 + 随机副词条」实例化生成。
// 这里只维护：基底身份、品质、羁绊、特殊热梗效果（占用固定预算）与文案。
// =============================================================================

import type { ItemDef, Rarity } from '../engine/types';
import { RARITY_WEIGHTS_BY_FLOOR } from '../engine/config';
import { XIUXIAN_ITEMS } from './itemsXiuxian';
import { ISEKAI_ITEMS } from './itemsIsekai';
import { CAMPUS_ITEMS } from './itemsCampus';
import { SANGUO_ITEMS } from './itemsSanguo';
import { CTHULHU_ITEMS } from './itemsCthulhu';
import { PALACE_ITEMS } from './itemsPalace';
import { APOCALYPSE_ITEMS } from './itemsApocalypse';
import { CYBER_ITEMS } from './itemsCyber';
import { FAIRY_ITEMS } from './itemsFairy';
import { CHAOS_ITEMS } from './chaosMemePack';

const CORP: ItemDef[] = [
  // ---------------- 武器 weapon ----------------
  {
    id: 'eq_keyboard',
    name: '机械键盘（青轴）',
    kind: 'equipment',
    slot: 'weapon',
    rarity: 'common',
    synergy: 'hongwen',
    spriteId: 'it_keyboard',
    desc: '敲击声震慑工位，白装里的良心',
    memeQuote: '「哒哒哒哒哒——不好意思，我敲的是周报」',
    stats: {},
    world: 'world_corp',
  },
  {
    id: 'eq_fish_rod',
    name: '摸鱼折叠钓竿',
    kind: 'equipment',
    slot: 'weapon',
    rarity: 'rare',
    synergy: 'moyu',
    spriteId: 'it_fish_rod',
    desc: '普攻有 20% 概率偷取 3 窝囊费',
    memeQuote: '「钓鱼要先打窝，摸鱼要先打开 IDE」',
    stats: {},
    specialEffectId: 'steal_gold',
    world: 'world_corp',
  },
  {
    id: 'eq_ppt_sword',
    name: '赋能闭环 PPT 之剑',
    kind: 'equipment',
    slot: 'weapon',
    rarity: 'epic',
    synergy: 'chouxiang',
    spriteId: 'it_ppt_sword',
    desc: '每次行动额外 +15 大招充能，普攻附带「颗粒度对齐」精神污染',
    memeQuote: '「这一剑，对齐了你的颗粒度」',
    stats: {},
    specialEffectId: 'ult_charge',
    world: 'world_corp',
  },
  {
    id: 'eq_kfc_blade',
    name: '疯狂星期四圣剑',
    kind: 'equipment',
    slot: 'weapon',
    rarity: 'legendary',
    synergy: 'hongwen',
    spriteId: 'it_kfc_blade',
    desc: '大招变为「V我50天降炸鸡」（280% 伤害并回血）',
    memeQuote: '「今天疯狂星期四，谁有 50？」',
    stats: {},
    specialEffectId: 'ult_v50',
    world: 'world_corp',
  },

  // ---------------- 防具 armor ----------------
  {
    id: 'eq_hoodie',
    name: '格子衫防弹衣',
    kind: 'equipment',
    slot: 'armor',
    rarity: 'common',
    synergy: 'moyu',
    spriteId: 'it_hoodie',
    desc: '程序员基础护甲',
    memeQuote: '「格子越密，防御越高」',
    stats: {},
    world: 'world_corp',
  },
  {
    id: 'eq_noise_cancel',
    name: '降噪耳机 Pro',
    kind: 'equipment',
    slot: 'armor',
    rarity: 'rare',
    synergy: 'moyu',
    spriteId: 'it_noise_cancel',
    desc: '免疫首次负面状态',
    memeQuote: '「听不见就是没需求」',
    stats: {},
    specialEffectId: 'immune_first_debuff',
    world: 'world_corp',
  },
  {
    id: 'eq_thick_face',
    name: '已读不回厚脸皮',
    kind: 'equipment',
    slot: 'armor',
    rarity: 'epic',
    synergy: 'chouxiang',
    spriteId: 'it_thick_face',
    desc: '受击时额外获得 +12 大招能量',
    memeQuote: '「已读。不回。你能拿我怎样？」',
    stats: {},
    specialEffectId: 'energy_on_hit',
    world: 'world_corp',
  },
  {
    id: 'eq_run_shoes',
    name: '提桶跑路神行靴',
    kind: 'equipment',
    slot: 'armor',
    rarity: 'legendary',
    synergy: 'moyu',
    spriteId: 'it_run_shoes',
    desc: '濒死时 1 次锁血 1 HP 并回血 30%',
    memeQuote: '「桶我都提好了，你还想让我改需求？」',
    stats: {},
    specialEffectId: 'cheat_death',
    world: 'world_corp',
  },

  // ---------------- 饰品 accessory ----------------
  {
    id: 'eq_iced_americano',
    name: '续命大杯冰美式',
    kind: 'equipment',
    slot: 'accessory',
    rarity: 'common',
    synergy: 'hongwen',
    spriteId: 'it_iced_americano',
    desc: '每场战斗前 2 次行动攻速提升 50%',
    memeQuote: '「冰美式续命，去冰去糖去班味」',
    stats: {},
    world: 'world_corp',
  },
  {
    id: 'eq_badge',
    name: '外包临时工牌',
    kind: 'equipment',
    slot: 'accessory',
    rarity: 'rare',
    synergy: 'chouxiang',
    spriteId: 'it_badge',
    desc: '茶水间黑市购物打 8 折',
    memeQuote: '「工牌是临时的，加班是永久的」',
    stats: {},
    specialEffectId: 'shop_discount',
    world: 'world_corp',
  },
  {
    id: 'eq_red_face',
    name: '红温蒸汽散热器',
    kind: 'equipment',
    slot: 'accessory',
    rarity: 'epic',
    synergy: 'hongwen',
    spriteId: 'it_red_face',
    desc: '暴击时为自己回复 4 HP',
    memeQuote: '「CPU 已红温，正在向外排气」',
    stats: {},
    specialEffectId: 'heal_on_crit',
    world: 'world_corp',
  },
  {
    id: 'eq_gpt_ring',
    name: '赛博替身戒指',
    kind: 'equipment',
    slot: 'accessory',
    rarity: 'legendary',
    synergy: 'chouxiang',
    spriteId: 'it_gpt_ring',
    desc: '每次行动自动追加 1 次 40% 攻击力的「AI代打」',
    memeQuote: '「本人已下班，以下由 AI 代为上班」',
    stats: {},
    specialEffectId: 'ai_followup',
    world: 'world_corp',
  },
  {
    id: 'eq_annual_lottery',
    name: '年会特等奖彩票',
    kind: 'equipment',
    slot: 'accessory',
    rarity: 'rare',
    synergy: 'dugou',
    spriteId: 'it_lottery',
    desc: '暴击时额外掉落 2 窝囊费',
    memeQuote: '「特等奖：与老板共进晚餐」',
    stats: {},
    specialEffectId: 'crit_gold',
    world: 'world_corp',
  },
  {
    id: 'eq_ai_mouse',
    name: 'AI 自动点击器',
    kind: 'equipment',
    slot: 'accessory',
    rarity: 'epic',
    synergy: 'kaigua',
    spriteId: 'it_ai_mouse',
    desc: '普攻 15% 概率追加一次 50% 连击',
    memeQuote: '「本挂不含恶意代码，只含恶意」',
    stats: {},
    specialEffectId: 'ai_clicker',
    world: 'world_corp',
  },

  // ---------------- 梗遗物 relic ----------------
  {
    id: 'rel_v50',
    name: 'V我50 优惠券',
    kind: 'relic',
    rarity: 'rare',
    synergy: 'chouxiang',
    spriteId: 'it_v50',
    desc: '剧情钥匙：可在多个事件中贿赂 NPC；每层开始获得 15 窝囊费',
    memeQuote: '「今天你 V 我，明天我 V 你」',
    stats: {},
    specialEffectId: 'key_v50',
    world: 'world_corp',
  },
  {
    id: 'rel_toilet_pass',
    name: '带薪拉屎 VIP 卡',
    kind: 'relic',
    rarity: 'rare',
    synergy: 'moyu',
    spriteId: 'it_toilet_pass',
    desc: '剧情钥匙：解锁厕所隐藏事件；每次翻开空地回复 3 HP',
    memeQuote: '「带薪如厕，是打工人最后的尊严」',
    stats: {},
    specialEffectId: 'heal_on_empty',
    world: 'world_corp',
  },
  {
    id: 'rel_pdd_knife',
    name: '拼多多砍一刀券',
    kind: 'relic',
    rarity: 'epic',
    synergy: 'chouxiang',
    spriteId: 'it_pdd_knife',
    desc: '剧情钥匙：Boss 血量强行砍掉 12%（但总差 0.01% 砍不死）',
    memeQuote: '「就差你了兄弟！帮忙砍一刀！」',
    stats: {},
    specialEffectId: 'key_pdd',
    world: 'world_corp',
  },
  {
    id: 'rel_luotuo',
    name: '祥子同款拉车绳',
    kind: 'relic',
    rarity: 'common',
    synergy: 'hongwen',
    spriteId: 'it_luotuo',
    desc: 'HP上限 +25，攻击 +4',
    memeQuote: '「体面的打工人，拉自己的车」',
    stats: { hp: 25, atk: 4 },
    world: 'world_corp',
  },
  {
    id: 'rel_muyu',
    name: '电子木鱼',
    kind: 'relic',
    rarity: 'epic',
    synergy: 'moyu',
    spriteId: 'it_muyu',
    desc: '每次进入战斗自动敲击 3 下，获得 15 护盾与 +10 功德（能量）',
    memeQuote: '「功德 +1，功德 +1，功德 +1」',
    stats: {},
    specialEffectId: 'combat_start_shield',
    world: 'world_corp',
  },
  {
    id: 'rel_noodle',
    name: '凌晨三点泡面碗',
    kind: 'relic',
    rarity: 'legendary',
    synergy: 'hongwen',
    spriteId: 'it_noodle',
    desc: '战后额外回复 15% HP；触发隐藏剧情「天台夜谈」',
    memeQuote: '「凌晨三点的泡面，是成年人最后的倔强」',
    stats: {},
    specialEffectId: 'post_battle_heal',
    world: 'world_corp',
  },
  {
    id: 'rel_lucky_carp',
    name: '转发这条锦鲤',
    kind: 'relic',
    rarity: 'rare',
    synergy: 'dugou',
    spriteId: 'it_carp',
    desc: '每层开始有 30% 概率天降 30 窝囊费',
    memeQuote: '「不转不是打工人」',
    stats: {},
    specialEffectId: 'lucky_carp',
    world: 'world_corp',
  },
  {
    id: 'rel_auto_script',
    name: '外挂脚本.py',
    kind: 'relic',
    rarity: 'epic',
    synergy: 'kaigua',
    spriteId: 'it_script',
    desc: '每场战斗开始时行动条 +50，先手概率大增',
    memeQuote: '「这不是外挂，这是自动化办公」',
    stats: {},
    specialEffectId: 'auto_script',
    world: 'world_corp',
  },
];

/** 全部基底：十大位面独立掉落池 + 混沌抽象扩展包（world: 'chaos'，全位面可掉） */
const LIST: ItemDef[] = [
  ...CORP,
  ...XIUXIAN_ITEMS,
  ...ISEKAI_ITEMS,
  ...CAMPUS_ITEMS,
  ...SANGUO_ITEMS,
  ...CTHULHU_ITEMS,
  ...PALACE_ITEMS,
  ...APOCALYPSE_ITEMS,
  ...CYBER_ITEMS,
  ...FAIRY_ITEMS,
  ...CHAOS_ITEMS,
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(LIST.map((i) => [i.id, i]));

export const ALL_ITEMS: ItemDef[] = LIST;
export const EQUIPMENT_ITEMS: ItemDef[] = LIST.filter((i) => i.kind === 'equipment');
export const RELIC_ITEMS: ItemDef[] = LIST.filter((i) => i.kind === 'relic');

/** 某位面的独立掉落池（不含混沌包；混沌包乱入见 engine/loot） */
export function itemsOfWorld(world: string, kind?: 'equipment' | 'relic'): ItemDef[] {
  return LIST.filter((i) => i.world === world && (!kind || i.kind === kind));
}

export function getItem(id: string | null | undefined): ItemDef | null {
  if (!id) return null;
  return ITEMS[id] ?? null;
}

/** 按权重随机一个品质；bonus>0 时向高品质偏移 */
export function rollRarity(floor: number, bonus = 0): Rarity {
  const w = { ...(RARITY_WEIGHTS_BY_FLOOR[floor] ?? RARITY_WEIGHTS_BY_FLOOR[1]) };
  if (bonus > 0) {
    for (let i = 0; i < bonus; i++) {
      const shift = w.common * 0.5;
      w.common -= shift;
      w.rare += shift * 0.4;
      w.epic += shift * 0.35;
      w.legendary += shift * 0.25;
    }
  }
  const total = w.common + w.rare + w.epic + w.legendary;
  let r = Math.random() * total;
  if ((r -= w.common) < 0) return 'common';
  if ((r -= w.rare) < 0) return 'rare';
  if ((r -= w.epic) < 0) return 'epic';
  return 'legendary';
}

/** 从指定位面、品质与类型中随机抽一个基底（排除已拥有），没有则向其他品质回退 */
export function rollBase(
  world: string,
  kind: 'equipment' | 'relic',
  rarity: Rarity,
  exclude: Set<string>,
): ItemDef | null {
  const order: Rarity[] = ['legendary', 'epic', 'rare', 'common'];
  const start = order.indexOf(rarity);
  const poolOf = (r: Rarity) => LIST.filter((it) => it.world === world && it.kind === kind && it.rarity === r && !exclude.has(it.id));
  for (let i = start; i < order.length; i++) {
    const pool = poolOf(order[i]);
    if (pool.length > 0) return pool[Math.floor(Math.random() * pool.length)];
  }
  for (let i = start - 1; i >= 0; i--) {
    const pool = poolOf(order[i]);
    if (pool.length > 0) return pool[Math.floor(Math.random() * pool.length)];
  }
  return null;
}
