// =============================================================================
// 24 项局外成就配置与检测引擎（纯 TS，无 React / DOM）
// -----------------------------------------------------------------------------
// 覆盖：首死、首胜、隐藏结局、10 位面探索与通关、3 件套、双羁绊共鸣、单发高伤、
// 内卷难度通关、无伤过 Boss、消费/消耗品、每日挑战、图鉴里程碑、稀有跟班招募。
// =============================================================================

import type { AchievementDef, ComputedStats, MetaState, RunState } from '../engine/types';
import { computeStats } from '../engine/synergyCalc';

interface AchievementEntry extends AchievementDef {
  check: (ctx: AchievementCheckCtx) => boolean;
}

export interface AchievementCheckCtx {
  meta: MetaState;
  run: RunState | null;
  stats: ComputedStats | null;
}

function hiddenEndingsCount(meta: MetaState): number {
  return (meta.codex?.endings ?? []).filter((e) => e && e !== 'none' && !e.endsWith('_normal')).length;
}

export function totalCodexCount(meta: MetaState): number {
  const c = meta.codex;
  if (!c) return 0;
  return (
    (c.items?.length ?? 0) +
    (c.enemies?.length ?? 0) +
    (c.events?.length ?? 0) +
    (c.deaths?.length ?? 0) +
    (c.endings?.length ?? 0) +
    (c.companions?.length ?? 0)
  );
}

const ENTRIES: AchievementEntry[] = [
  // ---------------- 里程碑 milestone (5) ----------------
  {
    id: 'ach_first_death',
    title: '初尝大运',
    desc: '首次阵亡：欢迎来到抽象多元宇宙',
    spriteId: 'ach_milestone',
    rewardPoints: 30,
    category: 'milestone',
    check: ({ meta, run }) => run?.phase === 'dead' || meta.runs > meta.wins,
  },
  {
    id: 'ach_first_win',
    title: '顺利下班',
    desc: '首次通关任意位面',
    spriteId: 'ach_milestone',
    rewardPoints: 50,
    category: 'milestone',
    check: ({ meta, run }) => meta.wins >= 1 || run?.phase === 'victory',
  },
  {
    id: 'ach_hidden_ending',
    title: '不走寻常路',
    desc: '解锁任意 1 个隐藏结局',
    spriteId: 'ach_milestone',
    rewardPoints: 80,
    category: 'milestone',
    check: ({ meta }) => hiddenEndingsCount(meta) >= 1,
  },
  {
    id: 'ach_5_hidden_endings',
    title: '热梗编剧大师',
    desc: '累计解锁 5 个不同隐藏结局',
    spriteId: 'ach_milestone',
    rewardPoints: 120,
    category: 'milestone',
    check: ({ meta }) => hiddenEndingsCount(meta) >= 5,
  },
  {
    id: 'ach_kill_100',
    title: '百斩热梗王',
    desc: '历史累计击败 100 名敌人',
    spriteId: 'ach_milestone',
    rewardPoints: 60,
    category: 'milestone',
    check: ({ meta }) => meta.totalKills >= 100,
  },

  // ---------------- 探索 explore (5) ----------------
  {
    id: 'ach_visit_5_worlds',
    title: '跨界旅游团',
    desc: '被大运撞进过 5 个不同位面',
    spriteId: 'ach_explore',
    rewardPoints: 50,
    category: 'explore',
    check: ({ meta }) => (meta.visitedWorlds?.length ?? 0) >= 5,
  },
  {
    id: 'ach_visit_10_worlds',
    title: '十界大运司机',
    desc: '探索过全部 10 个抽象位面',
    spriteId: 'ach_explore',
    rewardPoints: 100,
    category: 'explore',
    check: ({ meta }) => (meta.visitedWorlds?.length ?? 0) >= 10,
  },
  {
    id: 'ach_clear_5_worlds',
    title: '五界制霸',
    desc: '通关 5 个不同位面',
    spriteId: 'ach_explore',
    rewardPoints: 90,
    category: 'explore',
    check: ({ meta }) => (meta.clearedWorlds?.length ?? 0) >= 5,
  },
  {
    id: 'ach_clear_10_worlds',
    title: '全宇宙销冠',
    desc: '通关全部 10 个位面',
    spriteId: 'ach_explore',
    rewardPoints: 150,
    category: 'explore',
    check: ({ meta }) => (meta.clearedWorlds?.length ?? 0) >= 10,
  },
  {
    id: 'ach_rare_companion',
    title: '最强抽象搭子',
    desc: '招募任意 1 名位面极稀有跟班（非赛博大黄）',
    spriteId: 'ach_explore',
    rewardPoints: 50,
    category: 'explore',
    check: ({ meta, run }) =>
      (meta.codex?.companions ?? []).some((c) => c !== 'cyber_dog') ||
      (!!run?.player.companion && run.player.companion !== 'cyber_dog'),
  },

  // ---------------- 战斗 combat (5) ----------------
  {
    id: 'ach_synergy_tier3',
    title: '三件套成神',
    desc: '单局激活任意 1 个 3 件套羁绊',
    spriteId: 'ach_combat',
    rewardPoints: 50,
    category: 'combat',
    check: ({ stats }) => !!stats && Object.values(stats.synergies).some((s) => s.tier >= 2),
  },
  {
    id: 'ach_combo_synergy',
    title: '双羁绊共鸣',
    desc: '单局同时激活任意 1 个双羁绊共鸣组合',
    spriteId: 'ach_combat',
    rewardPoints: 70,
    category: 'combat',
    check: ({ stats }) => !!stats && stats.combos.length >= 1,
  },
  {
    id: 'ach_hit_200',
    title: '一拳超梗',
    desc: '单次伤害达到 ≥200',
    spriteId: 'ach_combat',
    rewardPoints: 50,
    category: 'combat',
    check: ({ meta, run }) => Math.max(meta.maxSingleHit ?? 0, run?.player.maxSingleHit ?? 0) >= 200,
  },
  {
    id: 'ach_hit_350',
    title: '数值策划看了沉默',
    desc: '单次伤害达到 ≥350',
    spriteId: 'ach_combat',
    rewardPoints: 100,
    category: 'combat',
    check: ({ meta, run }) => Math.max(meta.maxSingleHit ?? 0, run?.player.maxSingleHit ?? 0) >= 350,
  },
  {
    id: 'ach_no_hit_boss',
    title: '满血羞辱 Boss',
    desc: '击败位面 Boss 且 Boss 战全程未受生命伤害',
    spriteId: 'ach_combat',
    rewardPoints: 120,
    category: 'combat',
    check: ({ run }) => !!run && run.phase === 'victory' && run.player.bossesKilled > 0 && !run.player.tookBossDamage,
  },

  // ---------------- 挑战 challenge (5) ----------------
  {
    id: 'ach_heat_1',
    title: '996 福报认证',
    desc: '在内卷难度 Lv.1 及以上通关',
    spriteId: 'ach_challenge',
    rewardPoints: 60,
    category: 'challenge',
    check: ({ meta, run }) => (meta.maxHeatCleared ?? 0) >= 1 || (run?.phase === 'victory' && (run.heat ?? 0) >= 1),
  },
  {
    id: 'ach_heat_3',
    title: '狼性文化卷王',
    desc: '在内卷难度 Lv.3 及以上通关',
    spriteId: 'ach_challenge',
    rewardPoints: 100,
    category: 'challenge',
    check: ({ meta, run }) => (meta.maxHeatCleared ?? 0) >= 3 || (run?.phase === 'victory' && (run.heat ?? 0) >= 3),
  },
  {
    id: 'ach_heat_5',
    title: '地狱内卷终结者',
    desc: '在内卷最高难度 Lv.5 通关',
    spriteId: 'ach_challenge',
    rewardPoints: 150,
    category: 'challenge',
    check: ({ meta, run }) => (meta.maxHeatCleared ?? 0) >= 5 || (run?.phase === 'victory' && (run.heat ?? 0) >= 5),
  },
  {
    id: 'ach_daily_clear',
    title: '今日份撞大运',
    desc: '通关任意 1 次每日挑战',
    spriteId: 'ach_challenge',
    rewardPoints: 80,
    category: 'challenge',
    check: ({ meta, run }) => !!meta.dailyCompletedDate || (run?.phase === 'victory' && !!run.dailyDate),
  },
  {
    id: 'ach_consumable_5',
    title: '随身百宝箱',
    desc: '单局使用 ≥5 个随身梗道具',
    spriteId: 'ach_challenge',
    rewardPoints: 50,
    category: 'challenge',
    check: ({ run }) => (run?.player.consumablesUsed ?? 0) >= 5,
  },

  // ---------------- 收集 collection (4) ----------------
  {
    id: 'ach_big_spender',
    title: '黑市 VIP 大佬',
    desc: '单局消费货币 ≥200',
    spriteId: 'ach_collection',
    rewardPoints: 60,
    category: 'collection',
    check: ({ run }) => (run?.player.goldSpent ?? 0) >= 200,
  },
  {
    id: 'ach_codex_50',
    title: '玩梗入门',
    desc: '图鉴累计解锁 ≥50 条目',
    spriteId: 'ach_collection',
    rewardPoints: 50,
    category: 'collection',
    check: ({ meta }) => totalCodexCount(meta) >= 50,
  },
  {
    id: 'ach_codex_100',
    title: '十级玩梗学者',
    desc: '图鉴累计解锁 ≥100 条目',
    spriteId: 'ach_collection',
    rewardPoints: 90,
    category: 'collection',
    check: ({ meta }) => totalCodexCount(meta) >= 100,
  },
  {
    id: 'ach_codex_150',
    title: '抽象百科全书',
    desc: '图鉴累计解锁 ≥150 条目',
    spriteId: 'ach_collection',
    rewardPoints: 140,
    category: 'collection',
    check: ({ meta }) => totalCodexCount(meta) >= 150,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = ENTRIES.map(({ check: _check, ...def }) => def);

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

export function getAchievement(id?: string | null): AchievementDef | null {
  if (!id) return null;
  return ACHIEVEMENT_MAP[id] ?? null;
}

/**
 * 检测本局 / 当前存档新解锁的全部成就。
 * prevMeta 若传入，则以 prevMeta.achievements 作为已解锁集合，避免重复发放。
 */
export function checkAchievements(
  meta: MetaState,
  run: RunState | null,
  prevMeta?: MetaState,
): AchievementDef[] {
  const already = new Set<string>((prevMeta ?? meta).achievements ?? []);
  const stats = run ? computeStats(run.player, run.bonus, { dailyMod: run.dailyMod }) : null;
  const ctx: AchievementCheckCtx = { meta, run, stats };
  const unlocked: AchievementDef[] = [];
  for (const entry of ENTRIES) {
    if (already.has(entry.id)) continue;
    if (entry.check(ctx)) {
      unlocked.push(ACHIEVEMENT_MAP[entry.id]);
    }
  }
  return unlocked;
}
