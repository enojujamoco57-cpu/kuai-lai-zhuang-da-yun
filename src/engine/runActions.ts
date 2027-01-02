// =============================================================================
// 局内（RunState）通用纯操作：日志 / 格子 / 扣血回血 / 获得物品 / 进层 / 宝箱 / 跟班
// 全部为不可变更新，不依赖 React / DOM。
// =============================================================================

import type {
  ConsumableId,
  DailyModifierId,
  EquipSlot,
  ItemGrant,
  ItemInstance,
  LogKind,
  MapTile,
  OriginId,
  RunState,
  SynergyTag,
  TalentState,
  WorldId,
} from './types';
import { TOTAL_FLOORS } from './types';
import { BASE_PLAYER, COMBO_SYNERGY_MAP, CONSUMABLE_MAX, LOG_MAX, SHOP_REROLL_BASE_COST, SYNERGY_INFO, getHeatLevel } from './config';
import { cloneGrid, findStart, updateReachable } from './mapGenerator';
import { combosForCounts, computeStats, synergyCounts, tierFor } from './synergyCalc';
import {
  appraiseGrants,
  generateShopOffers,
  grantBaseId,
  grantRarity,
  grantSellPrice,
  hasAppraiser,
  itemSellPrice,
  rollGrant,
  rollRandomItem,
  shopPriceOf,
  RARITY_ORDER,
} from './loot';
import { getCompanion } from '../data/companions';
import { getConsumable, rollRandomConsumable } from '../data/consumables';
import { getOrigin } from '../data/origins';
import { getItem } from '../data/items';
import { getEvent } from '../data/events';
import { getWorld } from '../data/worlds';
import { flavorOf, pickLine } from '../data/flavor';

export interface CreateRunOptions {
  origin?: OriginId;
  heat?: number;
  dailyDate?: string | null;
  dailyMod?: DailyModifierId | null;
  consumables?: ConsumableId[];
  shopRerollsLeft?: number;
}

/** 创建一局新游戏的初始 RunState（地图由调用方注入） */
export function createEmptyRun(worldId: WorldId = 'world_corp', opts: CreateRunOptions = {}): RunState {
  const equipment: Record<EquipSlot, ItemInstance | null> = {
    weapon: null,
    armor: null,
    accessory: null,
  };
  const heat = Math.max(0, Math.min(5, Math.floor(opts.heat ?? 0)));
  return {
    worldId,
    floor: 1,
    maps: [],
    player: {
      x: 0,
      y: 0,
      hp: BASE_PLAYER.hp,
      gold: BASE_PLAYER.gold,
      energy: 0,
      equipment,
      relics: [],
      companion: null,
      flags: [],
      kills: 0,
      tilesExplored: 0,
      eventsTriggered: 0,
      elitesKilled: 0,
      bossesKilled: 0,
      damageDealt: 0,
      collectedMemes: [],
      origin: opts.origin ?? 'worker',
      consumables: [...(opts.consumables ?? [])].slice(0, CONSUMABLE_MAX),
      shopRerollsLeft: Math.max(0, opts.shopRerollsLeft ?? 0),
      maxSingleHit: 0,
      goldSpent: 0,
      consumablesUsed: 0,
      tookBossDamage: false,
    },
    phase: 'explore',
    bonus: {},
    settled: false,
    settlement: null,
    log: [],
    logSeq: 0,
    currentEvent: null,
    returnPhase: 'explore',
    lootOffers: [],
    lootSource: '',
    pendingItem: null,
    shopOffers: [],
    triggeredEvents: [],
    deathSource: null,
    ending: 'none',
    memory: null,
    heat,
    dailyDate: opts.dailyDate ?? null,
    dailyMod: opts.dailyMod ?? null,
    newAchievements: [],
    startedAt: Date.now(),
  };
}

/** 统一应用出身、局外天赋（百宝袋 / 熟客券）、每日词缀与内卷开局 HP 缩放 */
export function applyRunStartPerks(run: RunState, talents: TalentState = {}): RunState {
  let next = run;
  const originDef = getOrigin(next.player.origin);

  if (originDef.startGoldDelta) next = addGold(next, originDef.startGoldDelta);
  if (originDef.startEnergy) next = addEnergy(next, originDef.startEnergy);
  if (originDef.extraRerolls) {
    next = { ...next, player: { ...next.player, shopRerollsLeft: next.player.shopRerollsLeft + originDef.extraRerolls } };
  }
  if (originDef.startConsumables?.length) {
    for (const cid of originDef.startConsumables) {
      if (next.player.consumables.length < CONSUMABLE_MAX) {
        next = { ...next, player: { ...next.player, consumables: [...next.player.consumables, cid] } };
      }
    }
  }

  // 天赋：黑市熟客券 + 摸鱼百宝袋
  const rerollLv = Math.max(0, talents.t_reroll ?? 0);
  if (rerollLv > 0) {
    next = { ...next, player: { ...next.player, shopRerollsLeft: next.player.shopRerollsLeft + rerollLv } };
  }
  if ((talents.t_pocket ?? 0) > 0 && next.player.consumables.length < CONSUMABLE_MAX) {
    const c = rollRandomConsumable();
    next = { ...next, player: { ...next.player, consumables: [...next.player.consumables, c.id] } };
  }

  // 每日词缀开局奖励
  if (next.dailyMod === 'daily_half_shop') {
    next = { ...next, player: { ...next.player, shopRerollsLeft: next.player.shopRerollsLeft + 2 } };
  }
  if (next.dailyMod === 'daily_rich_start') {
    next = addGold(next, 120);
    for (let i = 0; i < 2 && next.player.consumables.length < CONSUMABLE_MAX; i++) {
      const c = rollRandomConsumable();
      next = { ...next, player: { ...next.player, consumables: [...next.player.consumables, c.id] } };
    }
  }

  // 按最终 maxHp 与内卷等级缩放开局 HP
  const maxHp = getStats(next).maxHp;
  const startHp = Math.max(1, Math.round(maxHp * getHeatLevel(next.heat).startHpMul));
  next = { ...next, player: { ...next.player, hp: startHp } };
  return next;
}

/** 追加一条日志 */
export function pushLog(run: RunState, text: string, kind: LogKind = 'normal'): RunState {
  const id = run.logSeq + 1;
  const log = [...run.log, { id, text, kind }];
  return { ...run, log: log.length > LOG_MAX ? log.slice(log.length - LOG_MAX) : log, logSeq: id };
}

/** 替换某楼层的地图 */
export function withGrid(run: RunState, grid: MapTile[][], floor = run.floor): RunState {
  return { ...run, maps: run.maps.map((f, i) => (i === floor - 1 ? grid : f)) };
}

/** 把某楼层某格标记为已处理 */
export function clearTile(run: RunState, x: number, y: number, floor = run.floor): RunState {
  const grid = cloneGrid(run.maps[floor - 1]);
  if (grid[y]?.[x]) grid[y][x] = { ...grid[y][x], state: 'cleared' };
  return withGrid(run, grid, floor);
}

/** 把某楼层某格标记为已翻开但未处理（可再次交互） */
export function revealTile(run: RunState, x: number, y: number, floor = run.floor): RunState {
  const grid = cloneGrid(run.maps[floor - 1]);
  if (grid[y]?.[x]) grid[y][x] = { ...grid[y][x], state: 'revealed' };
  return withGrid(run, grid, floor);
}

/** 实时属性（供 UI 显示）：出身 + 装备/遗物/羁绊 + 局外天赋 + 每日词缀 */
export function getStats(run: RunState | null) {
  const base = run?.player ?? createEmptyRun().player;
  return computeStats(base, run?.bonus ?? {}, { dailyMod: run?.dailyMod ?? null });
}

export function currencyName(run: RunState | null | undefined): string {
  return getWorld(run?.worldId).currency;
}

export function hasFlag(run: RunState, flag: string): boolean {
  return run.player.flags.includes(flag);
}

export function setFlag(run: RunState, flag: string, on: boolean): RunState {
  const has = run.player.flags.includes(flag);
  if (on && !has) return { ...run, player: { ...run.player, flags: [...run.player.flags, flag] } };
  if (!on && has) return { ...run, player: { ...run.player, flags: run.player.flags.filter((f) => f !== flag) } };
  return run;
}

/** 扣血并处理死亡 */
export function damagePlayer(run: RunState, amount: number, sourceId: string, line?: string): RunState {
  const hp = Math.max(0, run.player.hp - amount);
  let next: RunState = { ...run, player: { ...run.player, hp } };
  if (line) next = pushLog(next, line, 'danger');
  if (hp <= 0) {
    next = { ...next, phase: 'dead', deathSource: sourceId, currentEvent: null };
    next = pushLog(next, flavorOf(run.worldId).deathLine, 'danger');
  }
  return next;
}

/** 回复生命（不超过上限） */
export function healPlayer(run: RunState, amount: number, line?: string): RunState {
  const max = getStats(run).maxHp;
  const before = run.player.hp;
  const hp = Math.min(max, run.player.hp + amount);
  let next: RunState = { ...run, player: { ...run.player, hp } };
  if (line && hp > before) next = pushLog(next, line, 'good');
  return next;
}

export function addGold(run: RunState, amount: number): RunState {
  return { ...run, player: { ...run.player, gold: Math.max(0, run.player.gold + amount) } };
}

export function addEnergy(run: RunState, amount: number): RunState {
  return { ...run, player: { ...run.player, energy: Math.max(0, Math.min(100, run.player.energy + amount)) } };
}

/** 比较获得物品前后的羁绊与双羁绊共鸣，输出激活日志 */
export function logSynergyChanges(
  before: Record<SynergyTag, number>,
  after: Record<SynergyTag, number>,
  run: RunState,
): RunState {
  let next = run;
  (Object.keys(after) as SynergyTag[]).forEach((tag) => {
    const t0 = tierFor(before[tag]);
    const t1 = tierFor(after[tag]);
    if (t1 > t0) {
      const info = SYNERGY_INFO[tag];
      if (t1 >= 2 && t0 < 2) next = pushLog(next, `[羁绊触发] ${info.name}(${after[tag]})：${info.tier3}`, 'synergy');
      else if (t1 >= 1 && t0 < 1) next = pushLog(next, `[羁绊触发] ${info.name}(${after[tag]})：${info.tier2}`, 'synergy');
    }
  });
  const beforeCombos = new Set(combosForCounts(before));
  for (const cid of combosForCounts(after)) {
    if (!beforeCombos.has(cid)) {
      const def = COMBO_SYNERGY_MAP[cid];
      if (def) next = pushLog(next, `✨ [双羁绊共鸣] ${def.emoji} ${def.name}：${def.desc}`, 'synergy');
    }
  }
  return next;
}

/** 获得 1 件随身梗道具；背包满（3/3）时可指定 replaceIndex 替换，或自动折算为 50% 货币并提示 */
export function acquireConsumable(
  run: RunState,
  id: ConsumableId,
  replaceIndex?: number,
): { run: RunState; added: boolean; full: boolean } {
  const def = getConsumable(id);
  if (!def) return { run, added: false, full: false };
  const list = run.player.consumables ?? [];
  const cur = currencyName(run);

  if (list.length < CONSUMABLE_MAX) {
    let next: RunState = { ...run, player: { ...run.player, consumables: [...list, id] } };
    next = pushLog(next, `🎒 获得随身梗道具「${def.name}」：${def.desc}`, 'loot');
    return { run: next, added: true, full: false };
  }
  if (replaceIndex !== undefined && replaceIndex >= 0 && replaceIndex < list.length) {
    const oldDef = getConsumable(list[replaceIndex]);
    const refund = Math.max(1, Math.round((oldDef?.price ?? 16) * 0.5));
    const nextList = list.slice();
    nextList[replaceIndex] = id;
    let next: RunState = { ...run, player: { ...run.player, consumables: nextList } };
    next = addGold(next, refund);
    next = pushLog(next, `🎒 替换随身道具：「${oldDef?.name ?? ''}」折现 +${refund} ${cur}，收入「${def.name}」`, 'loot');
    return { run: next, added: true, full: false };
  }
  const refund = Math.max(1, Math.round(def.price * 0.5));
  let next = addGold(run, refund);
  next = pushLog(next, `🎒 随身道具栏已满（${CONSUMABLE_MAX}/${CONSUMABLE_MAX}），「${def.name}」折算为 +${refund} ${cur}`, 'loot');
  return { run: next, added: false, full: true };
}

/** 丢弃/变卖指定槽位的随身梗道具 */
export function discardConsumable(run: RunState, index: number): RunState {
  const list = run.player.consumables ?? [];
  if (index < 0 || index >= list.length) return run;
  const def = getConsumable(list[index]);
  const refund = Math.max(1, Math.round((def?.price ?? 16) * 0.5));
  const nextList = list.filter((_, i) => i !== index);
  let next: RunState = { ...run, player: { ...run.player, consumables: nextList } };
  next = addGold(next, refund);
  return pushLog(next, `🎒 变卖「${def?.name ?? ''}」+${refund} ${currencyName(run)}`, 'loot');
}

/** 探索阶段（局外非战斗）使用随身梗道具 */
export function useConsumableOutOfCombat(
  run: RunState,
  index: number,
): { run: RunState; used: boolean; log: string } {
  const list = run.player.consumables ?? [];
  const id = list[index];
  if (!id) return { run, used: false, log: '道具槽位为空。' };
  const def = getConsumable(id);
  if (!def) return { run, used: false, log: '未知道具。' };
  if (!def.usableInExplore) {
    return { run, used: false, log: `「${def.name}」只能在战斗中释放！` };
  }

  const nextList = list.filter((_, i) => i !== index);
  let next: RunState = {
    ...run,
    player: {
      ...run.player,
      consumables: nextList,
      consumablesUsed: (run.player.consumablesUsed ?? 0) + 1,
    },
  };
  let log = '';
  if (id === 'cons_americano') {
    const amt = Math.round(getStats(next).maxHp * 0.3);
    next = healPlayer(next, amt);
    next = addEnergy(next, 25);
    log = `☕ 喝下「${def.name}」：回复 ${amt} HP，大招能量 +25！`;
  } else if (id === 'cons_v50_bucket') {
    const amt = Math.round(getStats(next).maxHp * 0.45);
    next = { ...next, bonus: { ...next.bonus, atk: (next.bonus.atk ?? 0) + 2 } };
    next = healPlayer(next, amt);
    log = `🍗 炫完「${def.name}」：回复 ${amt} HP，本局永久 ATK +2！`;
  } else if (id === 'cons_coffee_bean') {
    next = { ...next, bonus: { ...next.bonus, hp: (next.bonus.hp ?? 0) + 15 } };
    next = healPlayer(next, 15);
    log = `🫘 嚼完「${def.name}」：本局永久最大 HP +15 并回复 15 HP！`;
  }
  if (getStats(next).specials.includes('ft_potion_heal')) {
    next = healPlayer(next, 12);
    log += '（童话药剂额外 +12 HP）';
  }
  next = pushLog(next, log, 'good');
  return { run: next, used: true, log };
}

/** 计算当前黑市刷新费用（有免费次数时为 0） */
export function shopRerollCost(run: RunState): number {
  if ((run.player.shopRerollsLeft ?? 0) > 0) return 0;
  return shopPriceOf(SHOP_REROLL_BASE_COST, run.player, { heat: run.heat, dailyMod: run.dailyMod });
}

/** 刷新黑市货架（优先消耗免费刷新，否则消耗货币并记录消费额） */
export function rerollShopOffers(run: RunState): { run: RunState; ok: boolean; cost: number } {
  if (run.phase !== 'shop') return { run, ok: false, cost: 0 };
  const cost = shopRerollCost(run);
  if (cost > 0 && run.player.gold < cost) return { run, ok: false, cost };
  const offers = generateShopOffers(run.player, run.floor, run.worldId);
  let next: RunState = {
    ...run,
    shopOffers: offers,
    player: {
      ...run.player,
      gold: run.player.gold - cost,
      goldSpent: (run.player.goldSpent ?? 0) + cost,
      shopRerollsLeft: cost === 0 ? Math.max(0, run.player.shopRerollsLeft - 1) : run.player.shopRerollsLeft,
    },
  };
  next = pushLog(
    next,
    cost === 0
      ? `🔄 使用免费券刷新黑市货架！（剩余免费 ${next.player.shopRerollsLeft} 次）`
      : `🔄 花费 ${cost} ${currencyName(run)}刷新黑市货架！`,
    'system',
  );
  return { run: next, ok: true, cost };
}

function ownedSet(run: RunState): Set<string> {
  const s = new Set<string>();
  for (const inst of Object.values(run.player.equipment)) if (inst) s.add(inst.baseId);
  for (const id of run.player.relics) s.add(id);
  return s;
}

/** 实例装备的一行描述：名字（品质色由 UI 决定） */
export function grantName(grant: ItemGrant | null | undefined): string {
  return getItem(grantBaseId(grant))?.name ?? '';
}

/**
 * 获得一件物品：遗物直接生效；装备槽为空则穿上，否则进入「替换 / 分解」抉择。
 * 若该基底已拥有（不可叠加），改为同位面随机掉落一件替代品。
 */
export function acquireItem(run: RunState, grant: ItemGrant | null): RunState {
  if (!grant) return run;
  const baseId = grantBaseId(grant);
  const item = getItem(baseId);
  if (!item) return run;
  let next = run;
  let target: ItemGrant = grant;
  if (baseId !== null && ownedSet(run).has(baseId)) {
    const alt = rollGrant(run.player, run.floor, run.worldId, {
      kind: item.kind === 'relic' ? 'relic' : 'equipment',
      forceRarity: grantRarity(grant),
    });
    if (!alt) {
      const refund = grantSellPrice(grant);
      next = addGold(run, refund);
      return pushLog(next, `「${item.name}」已拥有，折算 +${refund} ${currencyName(run)}。`, 'loot');
    }
    target = alt;
    next = pushLog(next, `「${item.name}」已拥有，命运为你换成了别的。`, 'loot');
  }
  const targetBase = getItem(grantBaseId(target));
  if (!targetBase) return next;
  const before = synergyCounts(next.player);
  const collected = next.player.collectedMemes.includes(targetBase.id)
    ? next.player.collectedMemes
    : [...next.player.collectedMemes, targetBase.id];
  next = { ...next, player: { ...next.player, collectedMemes: collected } };

  if (target.kind === 'relic') {
    next = { ...next, player: { ...next.player, relics: [...next.player.relics, target.relicId] } };
    next = pushLog(next, `🎁 获得梗遗物「${targetBase.name}」：${targetBase.desc}`, 'loot');
    return logSynergyChanges(before, synergyCounts(next.player), next);
  }

  const slot = targetBase.slot ?? 'weapon';
  const current = next.player.equipment[slot];
  if (!current) {
    next = { ...next, player: { ...next.player, equipment: { ...next.player.equipment, [slot]: target.instance } } };
    next = pushLog(next, `🎁 装备上「${targetBase.name}」：${targetBase.desc}`, 'loot');
    return logSynergyChanges(before, synergyCounts(next.player), next);
  }
  const old = getItem(current.baseId);
  next = { ...next, phase: 'equipDecision', pendingItem: target, returnPhase: run.phase === 'shop' ? 'shop' : 'explore' };
  next = pushLog(
    next,
    `🎁 获得「${targetBase.name}」，但「${old?.name ?? '旧装备'}」已占用该槽位。替换 or 分解？`,
    'loot',
  );
  return next;
}

/** 处理「替换 / 分解」抉择 */
export function resolveEquipDecision(run: RunState, decision: 'replace' | 'sell'): RunState {
  const pending = run.pendingItem;
  const back = run.returnPhase;
  if (!pending || pending.kind !== 'equipment') {
    return { ...run, phase: back, pendingItem: null };
  }
  const item = getItem(pending.instance.baseId);
  const slot = item?.slot ?? 'weapon';
  const old = getItem(run.player.equipment[slot]?.baseId ?? null);
  const cur = currencyName(run);
  const before = synergyCounts(run.player);
  let next: RunState = { ...run, phase: back, pendingItem: null };
  if (decision === 'replace') {
    const refund = old ? itemSellPrice({ rarity: run.player.equipment[slot]!.rarity }) : 0;
    next = {
      ...next,
      player: {
        ...next.player,
        gold: next.player.gold + refund,
        equipment: { ...next.player.equipment, [slot]: pending.instance },
      },
    };
    next = logSynergyChanges(before, synergyCounts(next.player), next);
    next = pushLog(next, `🎁 替换装备：穿上「${item?.name ?? ''}」，分解「${old?.name ?? ''}」+${refund} ${cur}`, 'loot');
  } else {
    const refund = grantSellPrice(pending);
    next = { ...next, player: { ...next.player, gold: next.player.gold + refund } };
    next = pushLog(next, `🎁 分解「${item?.name ?? ''}」+${refund} ${cur}`, 'loot');
  }
  // 替换后最大生命可能下降
  const max = getStats(next).maxHp;
  if (next.player.hp > max) next = { ...next, player: { ...next.player, hp: max } };
  return next;
}

/** 把某槽位装备升一档品质（同一基底重新生成更高预算的实例）；空槽则给一件白装 */
export function upgradeSlot(run: RunState, slot: EquipSlot): { run: RunState; ok: boolean; names: { from: string; to: string } } {
  const cur = run.player.equipment[slot];
  const fromName = cur ? getItem(cur.baseId)?.name ?? cur.baseId : '空手';
  const curRank = cur ? RARITY_ORDER.indexOf(cur.rarity) : -1;
  const nextRarity = RARITY_ORDER[Math.min(3, curRank + 1)];
  if (curRank >= 3) {
    return { run: pushLog(run, `「${fromName}」已是金色，祭坛表示无法再升。`, 'event'), ok: false, names: { from: fromName, to: fromName } };
  }
  // 同位面、同槽位：优先同基底，空槽则随机白装基底
  const grant = cur
    ? rollGrant(run.player, run.floor, run.worldId, { kind: 'equipment', slot, forceRarity: nextRarity })
    : rollGrant(run.player, run.floor, run.worldId, { kind: 'equipment', slot, forceRarity: 'common' });
  if (!grant || grant.kind !== 'equipment') return { run, ok: false, names: { from: fromName, to: '' } };
  const base = getItem(grant.instance.baseId);
  const before = synergyCounts(run.player);
  let next: RunState = { ...run, player: { ...run.player, equipment: { ...run.player.equipment, [slot]: grant.instance } } };
  next = logSynergyChanges(before, synergyCounts(next.player), next);
  // 新实例的生命加成可能更低：钳制当前生命
  const max = getStats(next).maxHp;
  if (next.player.hp > max) next = { ...next, player: { ...next.player, hp: max } };
  return { run: next, ok: true, names: { from: fromName, to: base?.name ?? '' } };
}

/** 进入某楼层：站在出生点、翻开相邻格、输出开场白与遗物效果 */
export function enterFloor(run: RunState, floor: number): RunState {
  const grid = cloneGrid(run.maps[floor - 1]);
  const start = findStart(grid);
  grid[start.y][start.x].state = 'cleared';
  const updated = updateReachable(grid, start.x, start.y);
  let next: RunState = {
    ...run,
    floor,
    phase: 'explore',
    currentEvent: null,
    shopOffers: [],
    player: { ...run.player, x: start.x, y: start.y },
  };
  next = withGrid(next, updated, floor);
  const world = getWorld(run.worldId);
  const cur = world.currency;
  next = pushLog(next, world.floors[floor - 1]?.intro ?? '', 'system');

  const specials = getStats(next).specials;
  if (specials.includes('key_v50')) {
    next = addGold(next, 15);
    next = pushLog(next, `V我50 优惠券生效：+15 ${cur}`, 'good');
  }
  if (specials.includes('cp_fake_sign')) {
    next = addGold(next, 20);
    next = pushLog(next, `📝 伪造签名章生效：白嫖 +20 ${cur}`, 'good');
  }
  if (specials.includes('cx_xue_pear')) {
    const pearHeal = Math.round(getStats(next).maxHp * 0.25);
    next = healPlayer(next, pearHeal, `🍐 绝绝子冰糖雪梨：入层回血 +${pearHeal} HP`);
    next = addEnergy(next, 15);
  }
  // v3.0 入层特效
  if (specials.includes('pl_edict_buff')) {
    next = { ...next, bonus: { ...next.bonus, atk: (next.bonus.atk ?? 0) + 2, hp: (next.bonus.hp ?? 0) + 8 } };
    next = healPlayer(next, 8, '📜 奉天承运诏书：永久 ATK +2、最大 HP +8！');
  }
  if (specials.includes('key_ap_livestream')) {
    next = addGold(next, 25);
    next = pushLog(next, `📡 废土带货打赏：入层 +25 ${cur}`, 'good');
  }
  if (specials.includes('ft_goose_gold')) {
    next = addGold(next, 30);
    next = pushLog(next, `🪿 金鹅下蛋：入层 +30 ${cur}`, 'good');
  }
  if (specials.includes('cy_loan_discount')) {
    next = { ...next, player: { ...next.player, shopRerollsLeft: (next.player.shopRerollsLeft ?? 0) + 1 } };
    next = pushLog(next, '💳 赛博黑卡：本层获赠 +1 次免费商店刷新', 'good');
  }
  if (specials.includes('cx_pinhaofan_box')) {
    const c = rollRandomConsumable();
    next = acquireConsumable(next, c.id).run;
  }
  if (specials.includes('lucky_carp')) {
    if (Math.random() < 0.3) {
      next = addGold(next, 30);
      next = pushLog(next, `🐟 锦鲤附体！+30 ${cur}`, 'good');
    } else {
      next = pushLog(next, '🐟 锦鲤翻了个白眼：今天不 lucky。', 'normal');
    }
  }
  if (specials.includes('cheat_manual')) {
    const roll = Math.floor(Math.random() * 6);
    const b = { ...next.bonus };
    let line = '';
    if (roll === 0) {
      b.atk = (b.atk ?? 0) + 3;
      line = '📖 作弊手册第 1 页：「攻击力 +3」。这页看起来很正经。';
    } else if (roll === 1) {
      b.hp = (b.hp ?? 0) + 15;
      line = '📖 作弊手册第 2 页：「最大生命 +15」。页边有一行小字：副作用自负。';
    } else if (roll === 2) {
      b.spd = (b.spd ?? 0) + 2;
      line = '📖 作弊手册第 3 页：「速度 +2」。你感觉自己快得像是在赶deadline。';
    } else if (roll === 3) {
      b.atk = (b.atk ?? 0) - 2;
      line = '📖 作弊手册第 4 页：「攻击 -2」。这一页是用红笔写的。';
    } else if (roll === 4) {
      b.hp = (b.hp ?? 0) - 10;
      line = '📖 作弊手册第 5 页：「最大生命 -10」。它管这叫「减重训练」。';
    } else {
      b.spd = (b.spd ?? 0) - 1;
      line = '📖 作弊手册第 6 页：「速度 -1」。作者说这是为了让你欣赏沿途风景。';
    }
    next = { ...next, bonus: b };
    next = pushLog(next, line, 'meme');
    const max = getStats(next).maxHp;
    if (next.player.hp > max) next = { ...next, player: { ...next.player, hp: max } };
  }
  return next;
}

/** 翻开宝箱/储物袋/带锁宝箱 */
export function openChest(run: RunState, tile: MapTile): RunState {
  let next = clearTile(run, tile.x, tile.y);
  const world = getWorld(run.worldId);
  const fl = flavorOf(run.worldId);
  const cur = world.currency;
  const specials = getStats(next).specials;
  const roll = Math.random();
  const applyDoubleChest = (r: RunState): RunState => {
    if (r.dailyMod !== 'daily_double_chest' || r.phase === 'dead') return r;
    let d = addGold(r, 20);
    d = pushLog(d, `🎁 盲盒双倍暴击：额外掉出 +20 ${cur}！`, 'loot');
    if (Math.random() < 0.5) d = acquireConsumable(d, rollRandomConsumable().id).run;
    return d;
  };
  if (roll < 0.15) {
    const dmg = Math.max(1, Math.round((6 + run.floor * 3) * getHeatLevel(run.heat).trapDmgMul));
    return damagePlayer(next, dmg, 'chest_trap', fl.chestTrap.replace('{n}', String(dmg)));
  }
  if (roll < 0.4) {
    const amount = Math.round(getStats(next).maxHp * 0.2);
    return applyDoubleChest(healPlayer(next, amount, fl.chestHeal.replace('{n}', String(amount))));
  }
  if (roll < 0.6) {
    let gold = 25 + Math.floor(Math.random() * 16) * run.floor;
    if (specials.includes('key_jar')) {
      gold = Math.round(gold * 1.5);
      next = pushLog(next, '🏺 罐子收藏家：宝箱金币 +50%', 'good');
    }
    if (specials.includes('ft_goose_gold')) {
      gold = Math.round(gold * 1.3);
      next = pushLog(next, '🪿 金鹅加成：宝箱货币 +30%', 'good');
    }
    next = addGold(next, gold);
    return applyDoubleChest(pushLog(next, `🎁 ${world.chestName}里是一堆${cur}：+${gold}`, 'loot'));
  }
  const grant = rollRandomItem(next.player, next.floor, run.worldId);
  if (grant) {
    next = pushLog(next, `🎁 你拆开了${world.chestName}。`, 'loot');
    // 听泉鉴宝放大镜：开箱当场鉴定（25% 升档 / 25% 折金币）
    if (hasAppraiser(next.player)) {
      const app = appraiseGrants(next.player, [grant], cur);
      for (const line of app.lines) next = pushLog(next, line, 'loot');
      if (app.gold > 0) next = addGold(next, app.gold);
      const final = app.grants[0] ?? null;
      if (!final) return applyDoubleChest(pushLog(next, `🔍 赝品已折现：+${app.gold} ${cur}`, 'loot'));
      return applyDoubleChest(acquireItem(next, final));
    }
    return applyDoubleChest(acquireItem(next, grant));
  }
  const amount = Math.round(getStats(next).maxHp * 0.2);
  return applyDoubleChest(healPlayer(next, amount, `🎁 ${world.chestName}是空的。你气笑了，但回复了 ${amount} HP`));
}

/** 踩到空地：随机吐槽 + 摸鱼/废土/童话回血遗物 + 摆烂丹炉 */
export function resolveEmptyTile(run: RunState, tile: MapTile | null): RunState {
  let next = tile ? clearTile(run, tile.x, tile.y) : run;
  next = pushLog(next, pickLine(flavorOf(run.worldId).empty), 'meme');
  const specials = getStats(next).specials;
  if (specials.includes('heal_on_empty')) {
    next = healPlayer(next, 3, '翻开空地摸鱼回血 +3 HP');
  }
  if (specials.includes('cp_nap')) {
    next = healPlayer(next, 4, '图书馆占座折叠枕：小睡一下 +4 HP');
  }
  if (specials.includes('fasting')) {
    next = healPlayer(next, 3, '辟谷修仙：翻开空地再 +3 HP');
  }
  if (specials.includes('ap_spam_heal')) {
    next = healPlayer(next, 4, '🥫 废土午餐肉罐头：翻开空地 +4 HP');
  }
  if (specials.includes('ft_bread_trail')) {
    next = healPlayer(next, 4, '🍞 面包屑路标：翻开空地 +4 HP');
    if (Math.random() < 0.35) {
      next = addGold(next, 5);
      next = pushLog(next, `🍞 顺着面包屑捡到 +5 ${currencyName(next)}！`, 'good');
    }
  }
  if (specials.includes('pill_furnace')) {
    const roll = Math.random();
    if (roll < 0.5) next = healPlayer(next, 5, '⚗ 人形丹炉开炉：回血丹 +5 HP');
    else if (roll < 0.7) next = damagePlayer(next, 2, 'pill_furnace', '⚗ 炸炉了！-2 HP（丹尊说这是历练）');
    else next = pushLog(next, '⚗ 丹炉开炉……出来一个烤红薯。丹尊说这也是丹。', 'meme');
  }
  return next;
}

/** 跟班「摆烂丹尊」：每翻开 3 个格子吐一颗丹 */
export function companionOnExplore(run: RunState): RunState {
  if (run.player.companion !== 'pill_furnace' || run.player.tilesExplored % 3 !== 0 || run.phase !== 'explore') return run;
  const roll = Math.random();
  if (roll < 0.45) {
    const amount = Math.max(1, Math.round(getStats(run).maxHp * 0.12));
    return healPlayer(run, amount, `⚗ 丹尊随手丢来一颗回血丹：+${amount} HP`);
  }
  if (roll < 0.8) {
    const b = { ...run.bonus, atk: (run.bonus.atk ?? 0) + 2 };
    return pushLog({ ...run, bonus: b }, '⚗ 丹尊：「火候到了」—— 永久 ATK +2', 'good');
  }
  return pushLog(run, '⚗ 丹尊开炉……炸出一个烤红薯。你吃了，很甜，但没有效果。', 'meme');
}

/** 战斗奖励：公会铜牌 +30%，瓶盖磁铁 +25%，欠债女神 -10% */
export function battleGoldNotes(run: RunState): { mul: number; notes: string[] } {
  let mul = 1;
  const notes: string[] = [];
  const specials = getStats(run).specials;
  if (specials.includes('guild_bronze')) {
    mul *= 1.3;
    notes.push('🛡 公会铜牌：战后货币 +30%');
  }
  if (specials.includes('ap_cap_magnet')) {
    mul *= 1.25;
    notes.push('🧲 废土瓶盖磁铁：战后货币 +25%');
  }
  if (run.player.companion === 'aqua') {
    mul *= 0.9;
    notes.push('🐉 欠债女神顺走了 10% 的货币去买酒');
  }
  return { mul, notes };
}

/** 战后回复比例汇总（遗物最高档 + 摆烂修仙客出身 8%） */
export function postBattleHealPct(run: RunState): number {
  const specials = getStats(run).specials;
  let relicPct = 0;
  if (specials.includes('post_battle_heal')) relicPct = Math.max(relicPct, 0.15);
  if (specials.includes('pl_soup_heal')) relicPct = Math.max(relicPct, 0.14);
  if (specials.includes('cp_hotpot') || specials.includes('ap_spam_heal')) relicPct = Math.max(relicPct, 0.12);
  if (specials.includes('slime_bottle') || specials.includes('ft_wolf_cloak') || specials.includes('ft_potion_heal')) {
    relicPct = Math.max(relicPct, 0.1);
  }
  const originPct = run.player.origin === 'cultivator' ? 0.08 : 0;
  return relicPct + originPct;
}

/** 赛博大黄：战后 50% 叼回 1~3 货币 */
export function dogPickup(run: RunState): { amount: number; line: string } | null {
  if (run.player.companion !== 'cyber_dog') return null;
  if (Math.random() >= 0.5) return null;
  const amount = 1 + Math.floor(Math.random() * 3);
  const def = getCompanion('cyber_dog');
  const tpl = def?.afterBattle?.[Math.floor(Math.random() * (def.afterBattle.length || 1))] ?? '叼回来 {n} 块';
  return { amount, line: `🐕 ${tpl.replace('{n}', String(amount))}` };
}

/** 走到楼层出口；最后一层为 Boss 门前事件 */
export function reachStairs(run: RunState): RunState {
  if (run.floor >= TOTAL_FLOORS) {
    const evt = getEvent(getWorld(run.worldId).bossPreEventId);
    if (!evt) return { ...run, phase: 'stairs' };
    let next: RunState = { ...run, phase: 'event', currentEvent: evt };
    next = pushLog(next, flavorOf(run.worldId).bossDoor, 'danger');
    return next;
  }
  return { ...run, phase: 'stairs' };
}
