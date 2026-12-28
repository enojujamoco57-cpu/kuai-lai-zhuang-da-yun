// =============================================================================
// 装备预算随机词条引擎（纯 TS）
// -----------------------------------------------------------------------------
// 每件装备 = 固定热梗基底 + 主属性（占预算 40%–50%）+ 预算制随机副词条
//          + 固定扣预算的特殊热梗效果。总花费必须落在品质预算的 95%–100%。
// 预算单价与品质梯度见 EQUIPMENT_BALANCE_SPEC.md；支持传入随机种子。
// =============================================================================

import type { Affix, AffixStat, EquipSlot, ItemInstance, Rarity, StatBonus } from './types';
import { getItem } from '../data/items';

export const STAT_PRICE: Record<AffixStat, number> = {
  atk: 6,
  def: 5,
  hp: 4, // 每 +5 HP
  spd: 7,
  crit: 8, // 每 +2%
  critDmg: 6, // 每 +5%
  dodge: 9, // 每 +2%
  energyGain: 7, // 每 +5%
};

export const STAT_STEP: Record<AffixStat, number> = {
  atk: 1,
  def: 1,
  hp: 5,
  spd: 1,
  crit: 0.02,
  critDmg: 0.05,
  dodge: 0.02,
  energyGain: 0.05,
};

export const STAT_NAME: Record<AffixStat, string> = {
  atk: '攻击',
  def: '防御',
  hp: '生命',
  spd: '速度',
  crit: '暴击率',
  critDmg: '暴击伤害',
  dodge: '闪避率',
  energyGain: '充能效率',
};

const PERCENT_STATS: ReadonlySet<AffixStat> = new Set<AffixStat>(['crit', 'critDmg', 'dodge', 'energyGain']);

export const RARITY_BUDGET: Record<Rarity, number> = { common: 100, rare: 125, epic: 150, legendary: 180 };
export const SPECIAL_COST: Record<Rarity, number> = { common: 0, rare: 20, epic: 35, legendary: 50 };
export const SUB_AFFIX_COUNT: Record<Rarity, readonly [number, number]> = {
  common: [1, 1],
  rare: [1, 2],
  epic: [2, 2],
  legendary: [2, 3],
};
export const BUDGET_MIN_RATIO = 0.95;
export const MAIN_SHARE: readonly [number, number] = [0.4, 0.5];
export const SINGLE_AFFIX_CAP = 0.6;

export const MAIN_POOL: Record<EquipSlot, readonly AffixStat[]> = {
  weapon: ['atk'],
  armor: ['def', 'hp'],
  accessory: ['spd', 'crit', 'energyGain'],
};

export const SUB_POOL: Record<EquipSlot, readonly AffixStat[]> = {
  weapon: ['spd', 'crit', 'critDmg', 'energyGain'],
  armor: ['hp', 'def', 'dodge', 'energyGain'],
  accessory: ['atk', 'def', 'hp', 'spd', 'crit', 'critDmg', 'dodge', 'energyGain'],
};

// ---------------------------------------------------------------------------
// 可种子化随机数（mulberry32）
// ---------------------------------------------------------------------------

export interface Rng {
  next(): number; // [0, 1)
  int(min: number, max: number): number; // 闭区间整数
  pick<T>(arr: readonly T[]): T;
}

export function makeRng(seed: number): Rng {
  let a = (seed >>> 0) || 0x9e3779b9;
  const next = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
  };
}

export function defaultRng(): Rng {
  return makeRng((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ---------------------------------------------------------------------------
// 词条工具
// ---------------------------------------------------------------------------

export function fmtAffixValue(stat: AffixStat, value: number): string {
  const digits = PERCENT_STATS.has(stat) ? Math.round(value * 100) + '%' : String(Math.round(value));
  return `+${digits}`;
}

/** 词条显示文本，如「速度 +3」「暴击率 +4%」 */
export function fmtAffix(a: Affix): string {
  return `${STAT_NAME[a.stat]} ${fmtAffixValue(a.stat, a.value)}`;
}

/** 把属性汇总折算成预算（分），用于校验：按步长逐单位计价 */
export function costOfBonus(b: StatBonus): number {
  let total = 0;
  (Object.keys(STAT_PRICE) as AffixStat[]).forEach((stat) => {
    const v = b[stat];
    if (!v) return;
    const steps = v / STAT_STEP[stat];
    total += steps * STAT_PRICE[stat];
  });
  return Math.round(total * 100) / 100;
}

function addToBonus(bonus: StatBonus, stat: AffixStat, value: number): void {
  bonus[stat] = Math.round(((bonus[stat] ?? 0) + value) * 1000) / 1000;
}

function instanceFrom(
  baseId: string,
  rarity: Rarity,
  specialCost: number,
  mainStat: Affix,
  affixes: Affix[],
  budget: number,
  uid: string,
): ItemInstance {
  const stats: StatBonus = {};
  addToBonus(stats, mainStat.stat, mainStat.value);
  for (const a of affixes) addToBonus(stats, a.stat, a.value);
  const used = Math.round((specialCost + mainStat.cost + affixes.reduce((s, a) => s + a.cost, 0)) * 100) / 100;
  return { uid, baseId, rarity, mainStat, affixes, budget, used, specialCost, stats };
}

let uidCounter = 0;

export interface GenerateOptions {
  /** 覆盖品质（默认取基底品质） */
  rarity?: Rarity;
  rng?: Rng;
  /** 种子（与 rng 二选一） */
  seed?: number;
}

interface Candidate {
  main: Affix;
  affixes: Affix[];
}

/**
 * 尝试构造一个落在预算窗口内的候选：
 * 1. 目标总花费 target ∈ [ceil(0.95B), B]
 * 2. 主属性步数 ∈ [ceil(0.4B/价), floor(0.5B/价)]
 * 3. 剩余 R = target − 特效 − 主属性；抽 L 条互不相同的副词条随机分配，再贪心补足
 */
function tryBuild(
  base: ReturnType<typeof getItem>,
  rarity: Rarity,
  specialCost: number,
  rng: Rng,
  forced?: { mainStat: AffixStat; mainSteps: number; allTargets: boolean },
): Candidate | null {
  if (!base || !base.slot) return null;
  const B = RARITY_BUDGET[rarity];
  const lo = Math.ceil(B * BUDGET_MIN_RATIO);
  const slot = base.slot;
  const mainStat = forced ? forced.mainStat : rng.pick(MAIN_POOL[slot]);
  const price = STAT_PRICE[mainStat];
  const minM = Math.max(1, Math.ceil((B * MAIN_SHARE[0]) / price));
  const maxM = Math.max(minM, Math.floor((B * MAIN_SHARE[1]) / price));
  const mainSteps = forced ? forced.mainSteps : rng.int(minM, maxM);
  if (mainSteps < minM || mainSteps > maxM) return null;
  const mainCost = mainSteps * price;
  const pool = SUB_POOL[slot].filter((s) => s !== mainStat);
  const [cntLo, cntHi] = SUB_AFFIX_COUNT[rarity];
  const L = Math.min(pool.length, rng.int(cntLo, cntHi));
  const poolCopy = [...pool];
  const types: AffixStat[] = [];
  while (types.length < L && poolCopy.length > 0) {
    types.push(poolCopy.splice(Math.floor(rng.next() * poolCopy.length), 1)[0]);
  }
  // 随机权重分配初始步数
  const weights = types.map(() => 0.2 + rng.next());
  const wSum = weights.reduce((a, b) => a + b, 0);
  const targets: number[] = forced?.allTargets ? Array.from({ length: B - lo + 1 }, (_, i) => lo + i) : [rng.int(lo, B)];
  for (const tgt of targets) {
    const R = tgt - specialCost - mainCost;
    if (R <= 0) continue;
    const cap = types.length === 1 ? R : Math.floor(R * SINGLE_AFFIX_CAP);
    const steps = types.map((s, i) => Math.floor(Math.min((weights[i] / wSum) * R, cap) / STAT_PRICE[s]));
    // 贪心补足：随机挑选还能加一步的词条
    let used = steps.reduce((acc, st, i) => acc + st * STAT_PRICE[types[i]], 0);
    for (let guard = 0; guard < 200; guard++) {
      const can = types
        .map((_, i) => i)
        .filter((i) => (steps[i] + 1) * STAT_PRICE[types[i]] <= cap && STAT_PRICE[types[i]] <= R - used);
      if (can.length === 0) break;
      const i = can[Math.floor(rng.next() * can.length)];
      steps[i] += 1;
      used += STAT_PRICE[types[i]];
    }
    const total = specialCost + mainCost + used;
    if (total < lo || total > B) continue;
    // 多条副词条时，按实际使用额复核 60% 上限
    if (types.length > 1) {
      const capActual = Math.floor(used * SINGLE_AFFIX_CAP);
      if (steps.some((st, i) => st > 0 && st * STAT_PRICE[types[i]] > capActual)) continue;
    }
    const affixes: Affix[] = types
      .map((s, i) => ({ stat: s, value: Math.round(steps[i] * STAT_STEP[s] * 1000) / 1000, cost: steps[i] * STAT_PRICE[s] }))
      .filter((a) => a.cost > 0);
    if (affixes.length < cntLo || affixes.length > cntHi) continue;
    return { main: { stat: mainStat, value: mainSteps * STAT_STEP[mainStat], cost: mainCost }, affixes };
  }
  return null;
}

/**
 * 从装备基底生成一件实例化装备。失败（理论上不会）返回 null。
 * 流程：随机尝试 → 失败后确定性穷举主属性步数与目标值兜底，保证预算合格率 100%。
 */
export function generateItem(baseId: string, opts: GenerateOptions = {}): ItemInstance | null {
  const base = getItem(baseId);
  if (!base || base.kind !== 'equipment' || !base.slot) return null;
  const rarity = opts.rarity ?? base.rarity;
  const rng = opts.rng ?? makeRng(opts.seed ?? hashString(`${baseId}:${Date.now()}:${uidCounter}`));
  const specialCost = base.specialEffectId ? SPECIAL_COST[rarity] : 0;
  const B = RARITY_BUDGET[rarity];
  const uid = `${baseId}#${(opts.seed ?? 0).toString(36)}#${++uidCounter}`;

  for (let i = 0; i < 400; i++) {
    const c = tryBuild(base, rarity, specialCost, rng);
    if (c) return instanceFrom(baseId, rarity, specialCost, c.main, c.affixes, B, uid);
  }
  // 确定性兜底：穷举主属性与步数 × 多次随机分配 × 全部目标值
  for (const mainStat of MAIN_POOL[base.slot]) {
    const price = STAT_PRICE[mainStat];
    const minM = Math.max(1, Math.ceil((B * MAIN_SHARE[0]) / price));
    const maxM = Math.max(minM, Math.floor((B * MAIN_SHARE[1]) / price));
    for (let m = maxM; m >= minM; m--) {
      for (let rep = 0; rep < 40; rep++) {
        const c = tryBuild(base, rarity, specialCost, rng, { mainStat, mainSteps: m, allTargets: true });
        if (c) return instanceFrom(baseId, rarity, specialCost, c.main, c.affixes, B, uid);
      }
    }
  }
  return null;
}

/** 实例所属基底 */
export function baseOf(instance: ItemInstance): ReturnType<typeof getItem> {
  return getItem(instance.baseId);
}

/** 预算使用率（0~1） */
export function budgetRatio(instance: ItemInstance): number {
  return instance.budget > 0 ? instance.used / instance.budget : 0;
}

/** 校验一件实例是否预算合格（95%–100% 且词条结构合规） */
export function auditInstance(instance: ItemInstance): { ok: boolean; issues: string[] } {
  const issues: string[] = [];
  const base = getItem(instance.baseId);
  const lo = Math.ceil(instance.budget * BUDGET_MIN_RATIO);
  if (instance.used < lo) issues.push(`under(${instance.used}<${lo})`);
  if (instance.used > instance.budget) issues.push(`over(${instance.used}>${instance.budget})`);
  if (costOfBonus(instance.stats) + instance.specialCost !== instance.used) {
    issues.push(`cost-mismatch(${costOfBonus(instance.stats) + instance.specialCost}!=${instance.used})`);
  }
  if (!base || !base.slot) issues.push('bad-base');
  else {
    if (!MAIN_POOL[base.slot].includes(instance.mainStat.stat)) issues.push('main-out-of-pool');
    const seen = new Set<AffixStat>();
    for (const a of instance.affixes) {
      if (seen.has(a.stat)) issues.push('dup-affix');
      if (a.stat === instance.mainStat.stat) issues.push('affix==main');
      if (!SUB_POOL[base.slot].includes(a.stat)) issues.push('affix-out-of-pool');
      seen.add(a.stat);
    }
    const [cntLo, cntHi] = SUB_AFFIX_COUNT[instance.rarity];
    if (instance.affixes.length < cntLo || instance.affixes.length > cntHi) issues.push('affix-count');
    const expectedSpecial = base.specialEffectId ? SPECIAL_COST[instance.rarity] : 0;
    if (instance.specialCost !== expectedSpecial) issues.push('special-cost');
  }
  const mainShare = instance.mainStat.cost / instance.budget;
  if (mainShare < MAIN_SHARE[0] - 1e-9 || mainShare > MAIN_SHARE[1] + 1e-9) issues.push('main-share');
  const R = instance.used - instance.specialCost - instance.mainStat.cost;
  if (instance.affixes.length > 1) {
    for (const a of instance.affixes) {
      if (a.cost > Math.floor(R * SINGLE_AFFIX_CAP) + 1e-9) issues.push('affix-cap');
    }
  }
  return { ok: issues.length === 0, issues };
}
