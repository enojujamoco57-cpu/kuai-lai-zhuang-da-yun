// =============================================================================
// 标签驱动剧情引擎：事件池筛选（位面 / 楼层 / flags / 权重）、属性/概率检定、
// 遗物解锁选项、连锁 flags、多步博弈、跟班招募（纯 TS）
// =============================================================================

import type { CheckStat, EventChoice, EventOutcome, GameEventDef, EventPool, RunState, WorldId } from './types';
import { getHeatLevel } from './config';
import { ALL_EVENTS } from '../data/events';
import { isChaosMode } from './chaosMode';
import { getStats, hasFlag, setFlag, currencyName } from './runActions';
import { getItem } from '../data/items';
import { getCompanion } from '../data/companions';
import { rollRandomConsumable } from '../data/consumables';
import { grantOfBase, rollRandomItem } from './loot';
import { acquireConsumable, addEnergy, addGold, acquireItem, damagePlayer, healPlayer, pushLog, upgradeSlot } from './runActions';

/** 剧情占位：发放上局记忆中的标志性装备 */
export const MEMORY_SIGNATURE = '@memory_signature';

export interface EventContext {
  world: WorldId;
  floor: number;
  flags: string[];
  relics: string[];
  /** 已装备的基底 ID */
  equipment: string[];
  triggered: string[];
}

export function contextOf(run: RunState): EventContext {
  return {
    world: run.worldId,
    floor: run.floor,
    flags: run.player.flags,
    relics: run.player.relics,
    equipment: Object.values(run.player.equipment)
      .map((inst) => inst?.baseId)
      .filter((id): id is string => !!id),
    triggered: run.triggeredEvents,
  };
}

/** 事件是否满足出现条件 */
export function eventMatches(evt: GameEventDef, ctx: EventContext): boolean {
  const world = evt.world ?? 'world_corp';
  if (world !== 'all' && world !== ctx.world) return false;
  if (!evt.floors.includes(ctx.floor)) return false;
  // v1.3 混沌抽象扩展包：仅抽象浓度 = chaos 时进入事件池
  if (evt.chaos && !isChaosMode()) return false;
  if (evt.requiresFlags && !evt.requiresFlags.every((f) => ctx.flags.includes(f))) return false;
  if (evt.excludesFlags && evt.excludesFlags.some((f) => ctx.flags.includes(f))) return false;
  if (evt.requiresRelics && !evt.requiresRelics.every((r) => ctx.relics.includes(r))) return false;
  if (!evt.repeatable && ctx.triggered.includes(evt.id)) return false;
  return true;
}

const isChain = (e: GameEventDef) =>
  (e.requiresFlags && e.requiresFlags.length > 0) || (e.requiresRelics && e.requiresRelics.length > 0);

function weightedPick(list: GameEventDef[]): GameEventDef {
  const total = list.reduce((a, e) => a + (e.weight ?? 1), 0);
  let r = Math.random() * total;
  for (const e of list) {
    r -= e.weight ?? 1;
    if (r < 0) return e;
  }
  return list[list.length - 1];
}

/**
 * 从事件池抽取一个事件：
 * 1. 连锁后续（requiresFlags / requiresRelics）优先，保证剧情线不断；
 * 2. 其余按 weight 加权随机抽取；可重复的填充事件作为兜底。
 */
export function pickEvent(pool: EventPool, ctx: EventContext): GameEventDef | null {
  const candidates = ALL_EVENTS.filter((e) => (e.pool ?? 'event') === pool && eventMatches(e, ctx));
  if (candidates.length === 0) return null;
  const chained = candidates.filter(isChain);
  if (chained.length > 0 && Math.random() < 0.75) return weightedPick(chained);
  const primary = candidates.filter((e) => !e.repeatable);
  return weightedPick(primary.length > 0 ? primary : candidates);
}

/** 按 id 直接取事件（连锁 / Boss 门） */
export function eventById(id: string | null | undefined): GameEventDef | null {
  if (!id) return null;
  return ALL_EVENTS.find((e) => e.id === id) ?? null;
}

/** 计算检定成功率：luck 直接为概率；属性检定 = 50% ± 每点差值 4%，夹在 15%~95% */
export function checkChance(choice: EventChoice, run: RunState): number | null {
  if (!choice.check) return null;
  const { stat, difficulty } = choice.check;
  if (stat === 'luck') return Math.max(0.05, Math.min(0.95, difficulty));
  const value = getStats(run)[stat];
  return Math.max(0.15, Math.min(0.95, 0.5 + (value - difficulty) * 0.04));
}

export interface ChoiceAvailability {
  ok: boolean;
  /** 不可用原因（用于 UI 标注） */
  reason?: string;
  /** 检定成功率（0~1），无检定为 null */
  chance: number | null;
}

function ownsBase(run: RunState, baseId: string): boolean {
  if (run.player.relics.includes(baseId)) return true;
  return Object.values(run.player.equipment).some((inst) => inst?.baseId === baseId);
}

/** 选项是否可用（遗物 / 金币 / flag / 物品） */
export function choiceAvailable(choice: EventChoice, run: RunState): ChoiceAvailability {
  const chance = checkChance(choice, run);
  if (choice.requiresRelic && !run.player.relics.includes(choice.requiresRelic)) {
    return { ok: false, reason: `★ 遗物解锁：${getItem(choice.requiresRelic)?.name ?? choice.requiresRelic}`, chance };
  }
  if (choice.requiresItem && !ownsBase(run, choice.requiresItem)) {
    return { ok: false, reason: `需要：${getItem(choice.requiresItem)?.name ?? choice.requiresItem}`, chance };
  }
  if (choice.requiresFlag && !hasFlag(run, choice.requiresFlag)) {
    return { ok: false, reason: '条件未满足', chance };
  }
  if (choice.requiresGold && run.player.gold < choice.requiresGold) {
    return { ok: false, reason: `${currencyName(run)}不足（需 ${choice.requiresGold}）`, chance };
  }
  return { ok: true, chance };
}

/** 选项是否应隐藏（已使用过的一次性选项） */
export function choiceHidden(choice: EventChoice, run: RunState): boolean {
  return !!choice.hiddenByFlags && choice.hiddenByFlags.some((f) => hasFlag(run, f));
}

export interface EventResolution {
  run: RunState;
  /** 是否进入战斗 */
  battleEnemyId?: string;
  /** 是否有检定 */
  rolled: boolean;
  success: boolean;
  /** 多步博弈的下一个事件 */
  nextEventId?: string;
  /** 本次招募的跟班 */
  recruited?: string;
  /** 本次发放的物品基底（用于图鉴解锁） */
  grantedBase?: string;
}

function applyOutcome(
  run: RunState,
  outcome: EventOutcome,
  sourceId: string,
  isTrap: boolean,
): { run: RunState; recruited?: string; grantedBase?: string } {
  let next = pushLog(run, outcome.log, 'event');
  let recruited: string | undefined;
  let grantedBase: string | undefined;
  if (outcome.goldDelta) next = addGold(next, outcome.goldDelta);
  if (outcome.energyDelta) next = addEnergy(next, outcome.energyDelta);
  if (outcome.setFlag) next = setFlag(next, outcome.setFlag, true);
  if (outcome.clearFlag) next = setFlag(next, outcome.clearFlag, false);
  if (outcome.healPercent) {
    const amount = Math.round(getStats(next).maxHp * outcome.healPercent);
    next = healPlayer(next, amount);
  }
  if (outcome.hpDelta && outcome.hpDelta > 0) next = healPlayer(next, outcome.hpDelta);
  if (outcome.hpDelta && outcome.hpDelta < 0) {
    if (isTrap && next.player.origin === 'hacker' && Math.random() < 0.5) {
      next = addGold(next, 15);
      next = pushLog(next, `💻 赛博黑客成功黑入陷阱！免疫伤害并反薅 +15 ${currencyName(next)}！`, 'good');
    } else {
      const rawDmg = -outcome.hpDelta;
      const dmg = isTrap ? Math.max(1, Math.round(rawDmg * getHeatLevel(next.heat).trapDmgMul)) : rawDmg;
      next = damagePlayer(next, dmg, sourceId);
    }
  }
  // 致命伤害后不再发放奖励
  if (next.phase === 'dead') return { run: next };

  if (outcome.recruitCompanion) {
    const def = getCompanion(outcome.recruitCompanion);
    if (def) {
      next = { ...next, player: { ...next.player, companion: def.id } };
      next = pushLog(next, `🐾 「${def.name}」加入了队伍！${def.desc}`, 'good');
      recruited = def.id;
    }
  }
  if (outcome.grantConsumableId) {
    next = acquireConsumable(next, outcome.grantConsumableId).run;
  }
  if (outcome.grantRandomConsumable) {
    next = acquireConsumable(next, rollRandomConsumable().id).run;
  }
  if (outcome.grantItemId === MEMORY_SIGNATURE) {
    const sig = run.memory?.signatureItem;
    if (sig) {
      const grant = grantOfBase(sig);
      if (grant) {
        next = acquireItem(next, grant);
        grantedBase = sig;
      }
    } else {
      next = pushLog(next, '墓碑下什么也没有，只有一张过期的彩票。', 'event');
    }
  } else if (outcome.grantItemId) {
    const grant = grantOfBase(outcome.grantItemId);
    if (grant) {
      next = acquireItem(next, grant);
      grantedBase = outcome.grantItemId;
    }
  }
  if (outcome.grantRandomItem) {
    const grant = rollRandomItem(next.player, next.floor, run.worldId, outcome.grantRandomItem);
    if (grant) {
      next = acquireItem(next, grant);
      grantedBase = grant.kind === 'equipment' ? grant.instance.baseId : grant.relicId;
    } else {
      next = addGold(next, 30);
    }
  }
  if (outcome.upgradeSlot) {
    const up = upgradeSlot(next, outcome.upgradeSlot);
    next = up.run;
    if (up.ok) next = pushLog(next, `🔧 祭坛光芒一闪：「${up.names.from}」→「${up.names.to}」`, 'loot');
  }
  return { run: next, recruited, grantedBase };
}

/**
 * 结算玩家选择：支付金币 → 检定 → 应用成功/失败分支。
 * 不改变 phase（由 store 根据 battleEnemyId / 装备抉择 / 回到探索决定）。
 */
export function resolveChoice(run: RunState, evt: GameEventDef, choice: EventChoice): EventResolution {
  if (choice.requiresGold && run.player.gold < choice.requiresGold) {
    return { run, rolled: false, success: false };
  }
  let next = run;
  if (choice.requiresGold) {
    next = addGold(next, -choice.requiresGold);
    next = { ...next, player: { ...next.player, goldSpent: (next.player.goldSpent ?? 0) + choice.requiresGold } };
  }
  const chance = checkChance(choice, next);
  const success = chance === null ? true : Math.random() < chance;
  const outcome = success ? choice.onSuccess : choice.onFail ?? choice.onSuccess;
  const applied = applyOutcome(next, outcome, evt.id, (evt.pool ?? 'event') === 'trap');
  next = applied.run;
  // 可重复 / 可驻留（如 Boss 门）的事件不记入「已触发」，保证再次交互仍能抽到
  if (!evt.repeatable && !evt.keepTile && !next.triggeredEvents.includes(evt.id)) {
    next = { ...next, triggeredEvents: [...next.triggeredEvents, evt.id], player: { ...next.player, eventsTriggered: next.player.eventsTriggered + 1 } };
  }
  return {
    run: next,
    battleEnemyId: next.phase === 'dead' ? undefined : outcome.startBattleEnemyId,
    rolled: chance !== null,
    success,
    nextEventId: next.phase === 'dead' ? undefined : outcome.nextEventId,
    recruited: applied.recruited,
    grantedBase: applied.grantedBase,
  };
}

/** 属性检定的中文名 */
export const STAT_NAMES: Record<CheckStat, string> = {
  atk: '输出',
  def: '脸皮',
  spd: '敏捷',
  luck: '运气',
};
