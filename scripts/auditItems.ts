// =============================================================================
// 装备预算校验脚本：批量生成 1000 件实例化装备，校验「预算超标 = 0、预算不足 = 0」
// -----------------------------------------------------------------------------
// 运行：npm run audit:items   （等价 npx tsx scripts/auditItems.ts [数量] [--sim]）
// 校验口径（与 engine/itemGenerator.ts 的 auditInstance 一致）：
//   1. 实际使用预算 used ∈ [95% 预算, 100% 预算]
//   2. 词条花费之和 + 特效花费 = used
//   3. 主属性占总预算 40%–50%，且在槽位主属性池内
//   4. 副词条数量 / 唯一性 / 池合法 / 多词条时单词条 ≤ 剩余额 60%
// =============================================================================

import { ALL_ITEMS, EQUIPMENT_ITEMS, itemsOfWorld, RELIC_ITEMS } from '../src/data/items';
import { WORLD_IDS } from '../src/data/worlds';
import { generateItem, auditInstance, budgetRatio, RARITY_BUDGET } from '../src/engine/itemGenerator';
import { computeStats } from '../src/engine/synergyCalc';
import { applyMidChoice, castUlt, createCombat, tickCombat } from '../src/engine/combatEngine';
import { normalEnemiesOfWorld } from '../src/data/enemies';
import type { EquipSlot, ItemInstance, PlayerState, Rarity, WorldId } from '../src/engine/types';

const args = process.argv.slice(2);
const TOTAL = Number(args.find((a) => /^\d+$/.test(a)) ?? 1000);
const RUN_SIM = args.includes('--sim');
const RARITIES: Rarity[] = ['common', 'rare', 'epic', 'legendary'];
const SLOTS: EquipSlot[] = ['weapon', 'armor', 'accessory'];

// 确定性种子，保证每次运行结果可复现
let seed = 20261227;
const nextSeed = () => (seed = (seed * 1664525 + 1013904223) >>> 0);

interface Row {
  inst: ItemInstance;
  issues: string[];
}

const rows: Row[] = [];
let failedGen = 0;
const started = Date.now();

for (let i = 0; i < TOTAL; i++) {
  const base = EQUIPMENT_ITEMS[i % EQUIPMENT_ITEMS.length];
  // 品质按楼层权重分布（1 大厂 / 2 修仙 / 0 异世界 轮换的楼层），保证四档品质都有足量样本
  const r = nextSeed() % 100;
  const rarity: Rarity = r < 30 ? 'common' : r < 60 ? 'rare' : r < 85 ? 'epic' : 'legendary';
  const inst = generateItem(base.id, { rarity, seed: nextSeed() });
  if (!inst) {
    failedGen++;
    continue;
  }
  rows.push({ inst, issues: auditInstance(inst).issues });
}

const over = rows.filter((x) => x.issues.some((s) => s.startsWith('over'))).length;
const under = rows.filter((x) => x.issues.some((s) => s.startsWith('under'))).length;
const otherIssues = rows.flatMap((x) => x.issues.filter((s) => !s.startsWith('over') && !s.startsWith('under')));
const ok = rows.filter((x) => x.issues.length === 0).length;

// 统计：品质分布 / 预算使用率 / 词条分布 / 组合重复率
const byRarity: Record<string, number> = {};
const ratios: number[] = [];
const statCount: Record<string, number> = {};
const combos = new Map<string, number>();
let affixTotal = 0;
for (const { inst } of rows) {
  byRarity[inst.rarity] = (byRarity[inst.rarity] ?? 0) + 1;
  ratios.push(budgetRatio(inst));
  for (const a of [inst.mainStat, ...inst.affixes]) statCount[a.stat] = (statCount[a.stat] ?? 0) + 1;
  affixTotal += inst.affixes.length;
  const key = `${inst.baseId}|${inst.rarity}|${[inst.mainStat, ...inst.affixes].map((a) => a.stat).join(',')}`;
  combos.set(key, (combos.get(key) ?? 0) + 1);
}
const dup = [...combos.values()].filter((n) => n > 1).reduce((a, n) => a + n - 1, 0);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

const line = '='.repeat(64);

console.log(line);
console.log('《快来撞大运》装备预算校验 · scripts/auditItems.ts');
console.log(line);
console.log(`全量物品基底总数：${ALL_ITEMS.length}（装备 ${EQUIPMENT_ITEMS.length} 件走预算 / 遗物 ${RELIC_ITEMS.length} 件不走预算）`);
console.log(`已注册位面总数：${WORLD_IDS.length}（目标 10 位面 + 混沌扩展包）`);
let worldTotalItems = 0;
for (const w of WORLD_IDS) {
  const eq = itemsOfWorld(w, 'equipment').length;
  const rel = itemsOfWorld(w, 'relic').length;
  const audited = rows.filter((r) => EQUIPMENT_ITEMS.find((e) => e.id === r.inst.baseId)?.world === w).length;
  worldTotalItems += eq + rel;
  console.log(`  - ${w.padEnd(16)}: 装备 ${String(eq).padStart(2)} / 遗物 ${String(rel).padStart(2)}（共 ${String(eq + rel).padStart(2)} 件）· 本轮审计实例 ${audited} 件`);
}
const chaosEq = itemsOfWorld('chaos', 'equipment');
const chaosRel = itemsOfWorld('chaos', 'relic');
const chaosTotal = chaosEq.length + chaosRel.length;
const chaosRows = rows.filter((r) => r.inst.baseId.startsWith('chaos_')).length;
console.log(`  - ${'chaos'.padEnd(16)}: 装备 ${String(chaosEq.length).padStart(2)} / 遗物 ${String(chaosRel.length).padStart(2)}（共 ${String(chaosTotal).padStart(2)} 件）· 本轮审计实例 ${chaosRows} 件`);
console.log(`合计各池物品：${worldTotalItems}（10 位面）+ ${chaosTotal}（混沌）= ${worldTotalItems + chaosTotal} / 总表 ${ALL_ITEMS.length}`);
const poolErrors: string[] = [];
if (WORLD_IDS.length !== 10) poolErrors.push(`位面数应为 10，实际 ${WORLD_IDS.length}`);
if (ALL_ITEMS.length !== 220) poolErrors.push(`全量物品应为 220 件，实际 ${ALL_ITEMS.length}`);
if (chaosTotal !== 36) poolErrors.push(`混沌包物品应为 36 件，实际 ${chaosTotal}`);
if (chaosEq.length === 0 || chaosRel.length === 0 || chaosRows === 0) poolErrors.push('混沌包装备/遗物/实例数量异常');
if (worldTotalItems + chaosTotal !== ALL_ITEMS.length) poolErrors.push('各池物品之和与 ALL_ITEMS 不一致');
if (poolErrors.length > 0) {
  console.log(`🔴 物品池完整性校验失败：${poolErrors.join('；')}`);
  process.exitCode = 1;
}
console.log(`生成数量：${TOTAL}（实际 ${rows.length}，生成失败 ${failedGen}）· 用时 ${Date.now() - started}ms`);
console.log(`品质预算：${RARITIES.map((r) => `${r}=${RARITY_BUDGET[r]}`).join('  ')}`);
console.log(`品质分布：${RARITIES.map((r) => `${r}:${byRarity[r] ?? 0}`).join('  ')}`);
console.log(line);
console.log(`✅ 预算合格：${ok}/${rows.length}（${((ok / rows.length) * 100).toFixed(2)}%）`);
console.log(`🔴 预算超标（used > budget）：${over}`);
console.log(`🔵 预算不足（used < 95% budget）：${under}`);
console.log(`🟠 其他结构问题：${otherIssues.length}${otherIssues.length ? ' → ' + [...new Set(otherIssues)].join(', ') : ''}`);
console.log(line);
console.log(`预算使用率：平均 ${(avg(ratios) * 100).toFixed(2)}% · 最低 ${(Math.min(...ratios) * 100).toFixed(2)}% · 最高 ${(Math.max(...ratios) * 100).toFixed(2)}%`);
console.log(`平均副词条数：${(affixTotal / rows.length).toFixed(2)} 条/件`);
console.log(`词条出现次数：${Object.entries(statCount)
  .sort((a, b) => b[1] - a[1])
  .map(([k, v]) => `${k}:${v}`)
  .join('  ')}`);
console.log(`词条组合：${combos.size} 种唯一组合（同基底同品质下），重复 ${dup} 件，重复率 ${((dup / rows.length) * 100).toFixed(2)}%`);

// 样例展示
console.log(line);
console.log('随机样例：');
const samples = rows.filter((_, i) => i % Math.ceil(rows.length / 4) === 0).slice(0, 4);
for (const { inst } of samples) {
  const fmt = (a: { stat: string; value: number; cost: number }) => `${a.stat}+${a.value}(${a.cost})`;
  console.log(`  [${inst.rarity}] ${inst.baseId} · 预算 ${inst.budget} / 已用 ${inst.used} · 主 ${fmt(inst.mainStat)} · 副 ${inst.affixes.map(fmt).join(' ')}`);
}

// 可选：战斗模拟 —— 看四档品质的战力曲线是否单调
if (RUN_SIM) {
  console.log(line);
  console.log('战斗模拟（每档品质 3 件同品质装备 × 200 场，对手：本位面普通怪，第 2 层）：');
  const world: WorldId = 'world_corp';
  const enemies = normalEnemiesOfWorld(world);
  for (const rarity of RARITIES) {
    let wins = 0;
    let turns = 0;
    const N = 200;
    for (let i = 0; i < N; i++) {
      const equipment: Record<EquipSlot, ItemInstance | null> = { weapon: null, armor: null, accessory: null };
      for (const slot of SLOTS) {
        const pool = itemsOfWorld(world, 'equipment').filter((it) => it.slot === slot);
        const inst = generateItem(pool[nextSeed() % pool.length].id, { rarity, seed: nextSeed() });
        if (inst) equipment[slot] = inst;
      }
      const player: PlayerState = {
        x: 0, y: 0, hp: 100, gold: 0, energy: 0, equipment, relics: [], companion: 'cyber_dog',
        flags: [], kills: 0, tilesExplored: 0, eventsTriggered: 0, elitesKilled: 0, bossesKilled: 0, damageDealt: 0, collectedMemes: [],
        origin: 'worker', consumables: [], shopRerollsLeft: 0, maxSingleHit: 0, goldSpent: 0, consumablesUsed: 0, tookBossDamage: false,
      };
      const stats = computeStats(player, { hp: 20, atk: 2, def: 2 });
      let c = createCombat({ ...player, hp: stats.maxHp }, stats, enemies[nextSeed() % enemies.length].id, false, 2, []);
      let steps = 0;
      while (c.phase === 'running' || c.phase === 'midChoice') {
        if (c.phase === 'midChoice') {
          c = applyMidChoice(c, 0);
          continue;
        }
        if (c.energy >= 100) c = castUlt(c);
        c = tickCombat(c, 0.1);
        steps++;
        if (steps > 6000) break;
      }
      if (c.phase === 'won') wins++;
      turns += steps;
    }
    console.log(`  ${rarity.padEnd(10)} 胜率 ${((wins / N) * 100).toFixed(1).padStart(5)}% · 平均 ${((turns / N) / 10).toFixed(1)} 秒`);
  }
}

console.log(line);
const pass = over === 0 && under === 0 && failedGen === 0 && otherIssues.length === 0 && poolErrors.length === 0;
console.log(pass ? '🎉 校验通过：预算超标 0 · 预算不足 0 · 结构问题 0' : '❌ 校验未通过，请检查上方统计');
console.log(line);
process.exit(pass ? 0 : 1);
