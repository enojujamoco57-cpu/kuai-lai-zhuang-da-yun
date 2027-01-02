// =============================================================================
// 战利品三选一 / 黑市货架 / 分解价格（纯 TS）
// 全部装备以 ItemInstance（实例）形式发放；基底取自所属位面的独立掉落池。
// =============================================================================

import type { DailyModifierId, EquipSlot, ItemGrant, LootOffer, PlayerState, Rarity, ShopOffer, WorldId } from './types';
import { RARITY_PRICE, getHeatLevel } from './config';
import { CHAOS_ITEM_INTRUSION, isChaosMode } from './chaosMode';
import { RELIC_ITEMS, getItem, itemsOfWorld, rollRarity } from '../data/items';
import { CHAOS_EQUIPMENT, CHAOS_RELICS } from '../data/chaosMemePack';
import { rollRandomConsumable } from '../data/consumables';
import { computeStats } from './synergyCalc';
import { generateItem } from './itemGenerator';
import { getWorld, healSpriteOf, drinkSpriteOf } from '../data/worlds';

export const RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary'];

export const SELL_PRICE: Record<Rarity, number> = {
  common: 10,
  rare: 20,
  epic: 35,
  legendary: 60,
};

export function rarityRank(r: Rarity): number {
  return RARITY_ORDER.indexOf(r);
}

export function maxRarity(a: Rarity, b: Rarity): Rarity {
  return rarityRank(a) >= rarityRank(b) ? a : b;
}

function withMin(rarity: Rarity, min?: Rarity): Rarity {
  if (!min) return rarity;
  return maxRarity(rarity, min);
}

/** 已拥有（不应重复掉落）的物品基底集合 */
export function ownedBaseIds(player: PlayerState): Set<string> {
  const s = new Set<string>();
  for (const inst of Object.values(player.equipment)) if (inst) s.add(inst.baseId);
  for (const id of player.relics) s.add(id);
  return s;
}

// ---------------------------------------------------------------------------
// 物品发放（ItemGrant）
// ---------------------------------------------------------------------------

/** 一次发放的基底 ID */
export function grantBaseId(grant: ItemGrant | null | undefined): string | null {
  if (!grant) return null;
  return grant.kind === 'equipment' ? grant.instance.baseId : grant.relicId;
}

/** 一次发放的实例 / 基底品质 */
export function grantRarity(grant: ItemGrant | null | undefined): Rarity {
  if (!grant) return 'common';
  if (grant.kind === 'equipment') return grant.instance.rarity;
  return getItem(grant.relicId)?.rarity ?? 'common';
}

/** 一次发放的 Sprite */
export function grantSpriteId(grant: ItemGrant | null | undefined): string {
  return getItem(grantBaseId(grant))?.spriteId ?? 'icon_question';
}

export function grantSellPrice(grant: ItemGrant | null | undefined): number {
  return SELL_PRICE[grantRarity(grant)];
}

export function itemSellPrice(item: { rarity: Rarity }): number {
  return SELL_PRICE[item.rarity] ?? SELL_PRICE.common;
}

/**
 * 从位面独立掉落池里随机抽一件：
 * 装备 → 生成实例（品质取「摇到的品质」与「基底品质」的较高者，避免金装特效白嫖）；
 * 遗物 → 直接发放基底。
 */
export function rollGrant(
  player: PlayerState,
  floor: number,
  worldId: WorldId,
  opts: { kind?: 'equipment' | 'relic'; minRarity?: Rarity; forceRarity?: Rarity; slot?: EquipSlot } = {},
): ItemGrant | null {
  const exclude = ownedBaseIds(player);
  const kind = opts.kind ?? (Math.random() < 0.55 ? 'equipment' : 'relic');
  const rarity = withMin(opts.forceRarity ?? rollRarity(floor, 1), opts.minRarity);
  const base = pickBase(worldId, kind, rarity, exclude, opts.slot) ?? pickBase(worldId, kind, rarity, new Set(), opts.slot);
  if (!base) return null;
  if (base.kind === 'relic') return { kind: 'relic', relicId: base.id };
  const inst = generateItem(base.id, { rarity: maxRarity(rarity, base.rarity) });
  return inst ? { kind: 'equipment', instance: inst } : null;
}

/** 优先同品质，逐级向高/低品质回退 */
function pickBase(
  worldId: WorldId,
  kind: 'equipment' | 'relic',
  rarity: Rarity,
  exclude: Set<string>,
  slot?: EquipSlot,
) {
  let pool = itemsOfWorld(worldId, kind).filter((i) => !exclude.has(i.id) && (!slot || i.slot === slot));
  // v1.3 混沌抽象扩展包：抽象浓度 = chaos 时，非白装抽取有概率整池乱入混沌装备 / 遗物（全位面可掉）
  if (isChaosMode() && rarity !== 'common' && Math.random() < CHAOS_ITEM_INTRUSION) {
    const chaosPool = (kind === 'equipment' ? CHAOS_EQUIPMENT : CHAOS_RELICS).filter((i) => !exclude.has(i.id) && (!slot || i.slot === slot));
    if (chaosPool.length > 0) pool = chaosPool;
  }
  const start = rarityRank(rarity);
  for (let i = start; i < RARITY_ORDER.length; i++) {
    const c = pool.filter((p) => p.rarity === RARITY_ORDER[i]);
    if (c.length > 0) return c[Math.floor(Math.random() * c.length)];
  }
  for (let i = start - 1; i >= 0; i--) {
    const c = pool.filter((p) => p.rarity === RARITY_ORDER[i]);
    if (c.length > 0) return c[Math.floor(Math.random() * c.length)];
  }
  return null;
}

// ---------------------------------------------------------------------------
// v1.3 混沌盲盒 & 听泉鉴宝
// ---------------------------------------------------------------------------

/** 混沌盲盒：从混沌装备池随机一件（品质 ≥ 蓝），击败乱入精英必掉 */
export function rollChaosBox(player: PlayerState, floor: number): ItemGrant | null {
  const exclude = ownedBaseIds(player);
  const rarity = maxRarity('rare', rollRarity(floor, 1));
  const start = rarityRank(rarity);
  let base = null as ReturnType<typeof getItem>;
  for (let i = start; i < RARITY_ORDER.length && !base; i++) {
    const c = CHAOS_EQUIPMENT.filter((p) => p.rarity === RARITY_ORDER[i] && !exclude.has(p.id));
    if (c.length > 0) base = c[Math.floor(Math.random() * c.length)];
  }
  for (let i = start - 1; i >= 0 && !base; i--) {
    const c = CHAOS_EQUIPMENT.filter((p) => p.rarity === RARITY_ORDER[i] && !exclude.has(p.id));
    if (c.length > 0) base = c[Math.floor(Math.random() * c.length)];
  }
  if (!base) return null;
  const inst = generateItem(base.id, { rarity: maxRarity(rarity, base.rarity) });
  return inst ? { kind: 'equipment', instance: inst } : null;
}

/** 把战利品首格替换为混沌盲盒（无可用混沌装备时原样返回） */
export function withChaosBox(player: PlayerState, floor: number, offers: LootOffer[]): LootOffer[] {
  const grant = rollChaosBox(player, floor);
  if (!grant || grant.kind !== 'equipment' || offers.length === 0) return offers;
  const next = offers.slice();
  next[0] = { kind: 'item', item: grant.instance, relicId: null, label: '' };
  return next;
}

export interface Appraisal {
  /** 与入参等长：装备可能被替换为升档实例，或被鉴定为赝品（null） */
  grants: (ItemGrant | null)[];
  /** 赝品折算的金币 */
  gold: number;
  lines: string[];
}

/** 是否持有听泉鉴宝放大镜（战利品 / 宝箱鉴定） */
export function hasAppraiser(player: PlayerState): boolean {
  return computeStats(player).specials.includes('cx_jianbao_glass');
}

/**
 * 听泉鉴宝放大镜：逐件鉴定装备发放物
 *   25%「一眼开门大博金！」品质 +1 档；25%「现代工艺品」折成额外金币（该件作废）
 */
export function appraiseGrants(player: PlayerState, grants: (ItemGrant | null)[], currency: string): Appraisal {
  const out: (ItemGrant | null)[] = [];
  let gold = 0;
  const lines: string[] = [];
  const active = hasAppraiser(player);
  for (const g of grants) {
    if (!active || !g || g.kind !== 'equipment') {
      out.push(g);
      continue;
    }
    const base = getItem(g.instance.baseId);
    const roll = Math.random();
    if (roll < 0.25 && rarityRank(g.instance.rarity) < 3) {
      const nextRarity = RARITY_ORDER[rarityRank(g.instance.rarity) + 1];
      const inst = generateItem(g.instance.baseId, { rarity: nextRarity });
      if (inst) {
        out.push({ kind: 'equipment', instance: inst });
        lines.push(`🔍 听泉鉴宝：一眼开门大博金！「${base?.name ?? g.instance.baseId}」升为${RARITY_NAME[nextRarity]}！`);
        continue;
      }
    } else if (roll < 0.5) {
      const price = itemSellPrice(g.instance) * 2;
      gold += price;
      out.push(null);
      lines.push(`🔍 听泉鉴宝：「${base?.name ?? g.instance.baseId}」……现代工艺品。折成 ${price} ${currency}。`);
      continue;
    }
    out.push(g);
  }
  return { grants: out, gold, lines };
}

const RARITY_NAME: Record<Rarity, string> = { common: '白装', rare: '蓝装', epic: '紫装', legendary: '金装' };

/** 剧情指定基底 → 发放（装备按基底固定品质生成实例；遗物直接发放） */
export function grantOfBase(baseId: string, rarity?: Rarity): ItemGrant | null {
  const base = getItem(baseId);
  if (!base) return null;
  if (base.kind === 'relic') return { kind: 'relic', relicId: base.id };
  const inst = generateItem(base.id, { rarity: rarity ?? base.rarity });
  return inst ? { kind: 'equipment', instance: inst } : null;
}

/** 随机盲盒：白件装备实例（起手福利） */
export function blindBoxEquipment(worldId: WorldId): ItemGrant | null {
  const bare: PlayerState = {
    x: 0,
    y: 0,
    hp: 0,
    gold: 0,
    energy: 0,
    equipment: { weapon: null, armor: null, accessory: null },
    relics: [],
    companion: 'cyber_dog',
    flags: [],
    kills: 0,
    tilesExplored: 0,
    eventsTriggered: 0,
    elitesKilled: 0,
    bossesKilled: 0,
    damageDealt: 0,
    collectedMemes: [],
    origin: 'worker',
    consumables: [],
    shopRerollsLeft: 0,
    maxSingleHit: 0,
    goldSpent: 0,
    consumablesUsed: 0,
    tookBossDamage: false,
  };
  return rollGrant(bare, 1, worldId, { kind: 'equipment', forceRarity: 'common' });
}

// ---------------------------------------------------------------------------
// 战利品三选一
// ---------------------------------------------------------------------------

function healOffer(amount: number, worldId: WorldId): LootOffer {
  const w = getWorld(worldId);
  return { kind: 'heal', item: null, relicId: null, amount, label: `${w.healName}：回复 ${amount}% HP` };
}

function offerOf(grant: ItemGrant): LootOffer {
  if (grant.kind === 'equipment') return { kind: 'item', item: grant.instance, relicId: null, label: '' };
  return { kind: 'item', item: null, relicId: grant.relicId, label: '' };
}

/**
 * 战斗胜利后的战利品三选一：至少 2 件物品，剩余用回血填充。
 * 精英掉落品质偏移；Boss 必有一件金色。
 */
export function generateLootOffers(
  player: PlayerState,
  floor: number,
  worldId: WorldId,
  isElite: boolean,
  isBoss: boolean,
  opts: { dailyMod?: DailyModifierId | null } = {},
): LootOffer[] {
  const exclude = ownedBaseIds(player);
  const offers: LootOffer[] = [];
  const used = new Set<string>(exclude);
  const bonus = (isElite ? 1 : 0) + (opts.dailyMod === 'daily_double_chest' ? 1 : 0);

  if (isBoss) {
    const gold = rollGrant(player, floor, worldId, { forceRarity: 'legendary' });
    if (gold) {
      const id = grantBaseId(gold)!;
      offers.push(offerOf(gold));
      used.add(id);
    }
  }

  const itemCount = isBoss ? 2 : Math.random() < 0.7 ? 2 : 3;
  let guard = 0;
  while (offers.length < itemCount && guard++ < 30) {
    const kind: 'equipment' | 'relic' = Math.random() < 0.55 ? 'equipment' : 'relic';
    const rarity = rollRarity(floor, bonus);
    const base = pickBase(worldId, kind, rarity, used) ?? pickBase(worldId, kind, rarity, new Set<string>());
    if (!base) continue;
    let grant: ItemGrant;
    if (base.kind === 'relic') grant = { kind: 'relic', relicId: base.id };
    else {
      const inst = generateItem(base.id, { rarity: maxRarity(rarity, base.rarity) });
      if (!inst) continue;
      grant = { kind: 'equipment', instance: inst };
    }
    used.add(base.id);
    offers.push(offerOf(grant));
  }
  while (offers.length < 3) offers.push(healOffer(isBoss ? 50 : 20, worldId));
  return offers.slice(0, 3);
}

/** 直接掉落一件（宝箱等）；等价于 rollGrant 的快捷方式 */
export function rollRandomItem(
  player: PlayerState,
  floor: number,
  worldId: WorldId,
  opts: { minRarity?: Rarity; kind?: 'equipment' | 'relic' } = {},
): ItemGrant | null {
  return rollGrant(player, floor, worldId, { ...opts, forceRarity: rollRarity(floor, 1) });
}

/** 黑市折扣系数（赛博贷 75 折 / 常规打折遗物 8 折） */
export function shopDiscountFactor(player: PlayerState): number {
  const specials = computeStats(player).specials;
  if (specials.includes('cy_loan_discount')) return 0.75;
  if (specials.includes('shop_discount') || specials.includes('key_xx_666') || specials.includes('cp_fake_sign')) return 0.8;
  return 1;
}

/** 玩家是否享有黑市折扣（外包临时工牌 / 宗门 666 长老令 / 校园代签章 / 赛博分期卡） */
export function hasShopDiscount(player: PlayerState): boolean {
  return shopDiscountFactor(player) < 1;
}

export function shopPriceOf(
  base: number,
  player: PlayerState,
  opts: { heat?: number; dailyMod?: DailyModifierId | null } = {},
): number {
  const heatMul = getHeatLevel(opts.heat ?? 0).shopPriceMul;
  const dailyMul = opts.dailyMod === 'daily_half_shop' ? 0.5 : 1;
  return Math.max(1, Math.round(base * shopDiscountFactor(player) * heatMul * dailyMul));
}

/** 黑市货架：装备 / 遗物 / 随身梗道具 / 回血 / 能量饮料 */
export function generateShopOffers(player: PlayerState, floor: number, worldId: WorldId): ShopOffer[] {
  const w = getWorld(worldId);
  const exclude = ownedBaseIds(player);
  const floorMul = 1 + 0.3 * (floor - 1);
  const offers: ShopOffer[] = [];

  const eq = rollGrant(player, floor, worldId, { kind: 'equipment', forceRarity: rollRarity(floor) });
  if (eq && eq.kind === 'equipment') {
    const base = getItem(eq.instance.baseId);
    exclude.add(eq.instance.baseId);
    offers.push({
      id: 'shop_eq',
      kind: 'item',
      item: eq.instance,
      relicId: null,
      price: Math.round(RARITY_PRICE[eq.instance.rarity] * floorMul),
      sold: false,
      label: base?.name ?? '',
      desc: base?.desc ?? '',
      spriteId: base?.spriteId ?? '',
    });
  }
  const relicBase = pickBase(worldId, 'relic', rollRarity(floor), exclude);
  if (relicBase) {
    offers.push({
      id: 'shop_relic',
      kind: 'item',
      item: null,
      relicId: relicBase.id,
      price: Math.round(RARITY_PRICE[relicBase.rarity] * floorMul * 1.2),
      sold: false,
      label: relicBase.name,
      desc: relicBase.desc,
      spriteId: relicBase.spriteId,
    });
  }
  const cons = rollRandomConsumable();
  offers.push({
    id: 'shop_cons',
    kind: 'consumable',
    item: null,
    relicId: null,
    consumableId: cons.id,
    price: Math.round(cons.price * floorMul),
    sold: false,
    label: cons.name,
    desc: cons.desc,
    spriteId: cons.spriteId,
  });
  offers.push({
    id: 'shop_heal',
    kind: 'heal',
    item: null,
    relicId: null,
    price: Math.round(20 * floorMul),
    sold: false,
    label: w.healNameBig,
    desc: '回复 35% 最大生命',
    spriteId: healSpriteOf(worldId),
  });
  offers.push({
    id: 'shop_energy',
    kind: 'buff',
    item: null,
    relicId: null,
    price: Math.round(15 * floorMul),
    sold: false,
    label: w.drinkName,
    desc: '大招能量 +50',
    spriteId: drinkSpriteOf(worldId),
  });
  return offers;
}

/** 全部遗物（供天赋/图鉴使用） */
export const ALL_RELICS = RELIC_ITEMS;
