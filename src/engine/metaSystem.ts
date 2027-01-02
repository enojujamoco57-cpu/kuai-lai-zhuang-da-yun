// =============================================================================
// 局外系统：天赋加成、梗能量结算、图鉴记录、抽象死因 / 结局生成、跨局记忆（纯 TS）
// =============================================================================

import type {
  AchievementDef,
  ConsumableId,
  EndingKind,
  ItemGrant,
  MetaState,
  OriginId,
  PointsLine,
  RunMemory,
  RunState,
  Settlement,
  StatBonus,
  TalentState,
  WorldId,
} from './types';
import { getHeatLevel } from './config';
import { TALENT_MAP, TALENTS } from '../data/talents';
import { ALL_ITEMS, RELIC_ITEMS, getItem } from '../data/items';
import { ALL_EVENTS, CODEX_EVENT_IDS as EVENT_IDS } from '../data/events';
import { ALL_ENEMIES, getEnemy } from '../data/enemies';
import { ALL_COMPANIONS } from '../data/companions';
import { CHAOS_DEATHS } from '../data/chaosMemePack';
import { ALL_ENDINGS, WORLD_IDS, endingInfo, getWorld } from '../data/worlds';
import { checkAchievements } from '../data/achievements';
import { rollRandomConsumable } from '../data/consumables';
import { rarityRank } from './loot';

// ---------------------------------------------------------------------------
// 默认局外存档 & v1/v2 → v3 安全合并迁移（供 Web store / 抖音控制器共用）
// ---------------------------------------------------------------------------

const EMPTY_CODEX = { items: [], events: [], deaths: [], enemies: [], endings: [], companions: [] };

export const DEFAULT_META: MetaState = {
  memePoints: 0,
  talents: {},
  codex: { ...EMPTY_CODEX },
  runs: 0,
  wins: 0,
  bestFloor: 0,
  totalKills: 0,
  visitedWorlds: [],
  clearedWorlds: [],
  lastRunMemory: null,
  chaosMode: true,
  starterCompanionUnlocked: false,
  achievements: [],
  selectedOrigin: 'worker',
  selectedHeat: 0,
  maxHeatCleared: 0,
  dailyCompletedDate: null,
  totalGoldSpent: 0,
  maxSingleHit: 0,
};

const VALID_ORIGINS: ReadonlySet<string> = new Set<OriginId>([
  'worker',
  'gambler',
  'cultivator',
  'streamer',
  'hacker',
  'boss_heir',
]);

/** 将任意旧版 / 残缺存档安全归一化为完整的 v3.0 MetaState */
export function normalizeMeta(raw: Partial<MetaState> | null | undefined): MetaState {
  if (!raw) {
    return {
      ...DEFAULT_META,
      talents: {},
      visitedWorlds: [],
      clearedWorlds: [],
      achievements: [],
      codex: { items: [], events: [], deaths: [], enemies: [], endings: [], companions: [] },
    };
  }
  const codex = raw.codex ?? ({} as Partial<MetaState['codex']>);
  const legacyWorlds: WorldId[] = (raw.runs ?? 0) > 0 ? ['world_corp'] : [];
  const selectedOrigin: OriginId =
    raw.selectedOrigin && VALID_ORIGINS.has(raw.selectedOrigin) ? raw.selectedOrigin : 'worker';
  const selectedHeat = Math.max(0, Math.min(5, Math.floor(raw.selectedHeat ?? 0)));
  return {
    ...DEFAULT_META,
    ...raw,
    talents: { ...(raw.talents ?? {}) },
    visitedWorlds: Array.isArray(raw.visitedWorlds) ? [...raw.visitedWorlds] : legacyWorlds,
    clearedWorlds: Array.isArray(raw.clearedWorlds)
      ? [...raw.clearedWorlds]
      : (raw.wins ?? 0) > 0
        ? ['world_corp']
        : [],
    lastRunMemory: raw.lastRunMemory ?? null,
    chaosMode: raw.chaosMode ?? true,
    starterCompanionUnlocked: raw.starterCompanionUnlocked ?? (raw.wins ?? 0) > 0,
    achievements: Array.isArray(raw.achievements) ? [...raw.achievements] : [],
    selectedOrigin,
    selectedHeat,
    maxHeatCleared: Math.max(0, Math.min(5, Math.floor(raw.maxHeatCleared ?? 0))),
    dailyCompletedDate: raw.dailyCompletedDate ?? null,
    totalGoldSpent: Math.max(0, raw.totalGoldSpent ?? 0),
    maxSingleHit: Math.max(0, raw.maxSingleHit ?? 0),
    codex: {
      items: Array.isArray(codex.items) ? [...codex.items] : [],
      events: Array.isArray(codex.events) ? [...codex.events] : [],
      deaths: Array.isArray(codex.deaths) ? [...codex.deaths] : [],
      enemies: Array.isArray(codex.enemies) ? [...codex.enemies] : [],
      endings: Array.isArray(codex.endings) ? [...codex.endings] : [],
      companions: Array.isArray(codex.companions) ? [...codex.companions] : [],
    },
  };
}

/** 全 10 位面 Boss 门前事件 flag → Boss 战削弱 ID 映射（单一事实源） */
export const BOSS_DEBUFF_FLAGS: Record<string, string> = {
  boss_power_cut: 'power_cut',
  boss_takeover: 'takeover',
  boss_moyu_utopia: 'moyu_utopia',
  boss_xx_nuke: 'physics_nuke',
  boss_xx_ecom: 'tuihun_ecom',
  boss_xx_pdd: 'pdd',
  boss_ik_deal: 'konbini_deal',
  boss_ik_truck: 'truck',
  boss_cp_gpa4: 'campus_gpa4',
  boss_cp_dropout: 'campus_dropout',
  boss_sg_dance: 'sanguo_dance',
  boss_sg_unify: 'sanguo_unify',
  boss_ct_rule: 'cthulhu_rule_master',
  boss_ct_unplug: 'cthulhu_alg_god',
  boss_pl_empress: 'palace_empress',
  boss_pl_milktea: 'palace_milktea',
  boss_ap_fusion: 'apocalypse_fusion',
  boss_ap_livestream: 'apocalypse_livestream',
  boss_cy_burn: 'cyber_burn',
  boss_cy_pet: 'cyber_pet',
  boss_ft_charter: 'fairy_charter',
  boss_ft_apple: 'fairy_apple_corp',
  boss_retorted: 'retort',
};

/** 全部 20 个隐藏结局的削弱 ID → 结局 ID 映射 */
export const DEBUFF_ENDINGS: [string, EndingKind][] = [
  ['takeover', 'corp_takeover'],
  ['moyu_utopia', 'corp_moyu_utopia'],
  ['physics_nuke', 'xiuxian_physics'],
  ['tuihun_ecom', 'xiuxian_tuihun'],
  ['konbini_deal', 'isekai_konbini'],
  ['truck', 'isekai_truck'],
  ['campus_gpa4', 'campus_gpa4'],
  ['campus_dropout', 'campus_dropout'],
  ['sanguo_dance', 'sanguo_dance'],
  ['sanguo_unify', 'sanguo_unify'],
  ['cthulhu_rule_master', 'cthulhu_rule_master'],
  ['cthulhu_alg_god', 'cthulhu_alg_god'],
  ['palace_empress', 'palace_empress'],
  ['palace_milktea', 'palace_milktea'],
  ['apocalypse_fusion', 'apocalypse_fusion'],
  ['apocalypse_livestream', 'apocalypse_livestream'],
  ['cyber_burn', 'cyber_burn'],
  ['cyber_pet', 'cyber_pet'],
  ['fairy_charter', 'fairy_charter'],
  ['fairy_apple_corp', 'fairy_apple_corp'],
];

// ---------------------------------------------------------------------------
// 天赋
// ---------------------------------------------------------------------------

export function talentLevel(talents: TalentState, id: string): number {
  return Math.max(0, talents[id] ?? 0);
}

/** 天赋带来的局内属性加成（HP / ATK / DEF / CRIT / SPD / ENERGY_GAIN） */
export function talentStatBonus(talents: TalentState): StatBonus {
  return {
    hp: talentLevel(talents, 't_liver') * 10,
    atk: talentLevel(talents, 't_sarcasm') * 2,
    def: talentLevel(talents, 't_face') * 2,
    crit: talentLevel(talents, 't_crit') * 0.03,
    spd: talentLevel(talents, 't_speed') * 1,
    energyGain: talentLevel(talents, 't_energy') * 0.08,
  };
}

export function startingGold(talents: TalentState, base: number): number {
  return base + talentLevel(talents, 't_moyu') * 15;
}

/** 摸鱼百宝袋：开局随机赠送 1 个随身梗道具 */
export function startingConsumable(talents: TalentState): ConsumableId | null {
  if (talentLevel(talents, 't_pocket') <= 0) return null;
  return rollRandomConsumable().id;
}

/** 黑市熟客券：开局免费刷新商店次数 */
export function startingRerolls(talents: TalentState): number {
  return talentLevel(talents, 't_reroll');
}

/** 天选玩梗人：开局随机 1 件本位面蓝/白梗遗物 */
export function startingRelic(talents: TalentState, worldId: WorldId): string | null {
  if (talentLevel(talents, 't_chosen') <= 0) return null;
  const pool = RELIC_ITEMS.filter((r) => r.world === worldId && (r.rarity === 'rare' || r.rarity === 'common'));
  return pool[Math.floor(Math.random() * pool.length)]?.id ?? null;
}

export function talentUpgradeCost(id: string, talents: TalentState): number | null {
  const def = TALENT_MAP[id];
  if (!def) return null;
  const level = talentLevel(talents, id);
  if (level >= def.maxLevel) return null;
  return def.cost(level);
}

export function upgradeTalent(meta: MetaState, id: string): MetaState | null {
  const cost = talentUpgradeCost(id, meta.talents);
  if (cost === null || meta.memePoints < cost) return null;
  return {
    ...meta,
    memePoints: meta.memePoints - cost,
    talents: { ...meta.talents, [id]: (meta.talents[id] ?? 0) + 1 },
  };
}

// ---------------------------------------------------------------------------
// 位面抽取：未到访位面 5 倍权重（保底撞进新世界）
// ---------------------------------------------------------------------------

export const UNVISITED_WORLD_WEIGHT = 5;

export function worldWeight(meta: MetaState, worldId: WorldId): number {
  return meta.visitedWorlds.includes(worldId) ? 1 : UNVISITED_WORLD_WEIGHT;
}

/** 随机撞大运：加权抽取位面；上局去过的位面若还有未到访位面则降权 */
export function pickRandomWorld(meta: MetaState): WorldId {
  const last = meta.lastRunMemory?.worldId ?? null;
  const total = WORLD_IDS.reduce((a, w) => a + worldWeight(meta, w), 0);
  let r = Math.random() * total;
  for (const w of WORLD_IDS) {
    r -= worldWeight(meta, w);
    if (r < 0) {
      // 连续两次撞进同一位面且仍有未到访位面：再摇一次（保底尝鲜）
      if (w === last && WORLD_IDS.some((x) => !meta.visitedWorlds.includes(x)) && Math.random() < 0.5) return pickRandomWorld(meta);
      return w;
    }
  }
  return 'world_corp';
}

/** 定向自选：大厂深渊默认解锁，其余位面到访一次后解锁 */
export function worldUnlocked(meta: MetaState, worldId: WorldId): boolean {
  return worldId === 'world_corp' || meta.visitedWorlds.includes(worldId);
}

export interface BlindBox {
  kind: 'gold' | 'item';
  amount: number;
  grant: ItemGrant | null;
  line: string;
}

// ---------------------------------------------------------------------------
// 梗能量结算
// ---------------------------------------------------------------------------

export type { PointsLine, Settlement };

function isHiddenEnding(kind: EndingKind): boolean {
  return kind !== 'none' && (!kind.endsWith('_normal') || endingInfo(kind).hidden);
}

/** 每局结束按探索层数、击杀数、收集梗数、每日挑战与内卷倍率发放梗能量 */
export function calcMemePoints(run: RunState): Settlement {
  const p = run.player;
  const lines: PointsLine[] = [
    { label: `到达 ${getWorld(run.worldId).shortName} 第 ${run.floor} 层`, value: run.floor * 15 },
    { label: `击杀 ${p.kills}`, value: p.kills * 4 },
    { label: `触发奇遇 ${p.eventsTriggered}`, value: p.eventsTriggered * 3 },
    { label: `收集梗 ${p.collectedMemes.length}`, value: p.collectedMemes.length * 2 },
  ];
  if (p.bossesKilled > 0) lines.push({ label: '击败位面 Boss', value: 100 });
  if (isHiddenEnding(run.ending)) lines.push({ label: `隐藏结局 · ${endingInfo(run.ending).title}`, value: 50 });
  if (run.dailyDate && run.phase === 'victory') lines.push({ label: '每日挑战通关奖励', value: 60 });

  const subtotal = lines.reduce((a, l) => a + l.value, 0);
  const heatDef = getHeatLevel(run.heat ?? 0);
  if (heatDef.level > 0 && heatDef.pointsMul > 1) {
    const bonus = Math.round(subtotal * (heatDef.pointsMul - 1));
    lines.push({ label: `内卷 Lv.${heatDef.level} 加成（×${heatDef.pointsMul}）`, value: bonus });
    return { total: subtotal + bonus, lines };
  }
  return { total: subtotal, lines };
}

/** 本局的标志性装备：品质最高 → 槽位优先（武器 > 防具 > 饰品）→ 遗物 */
export function signatureItemOf(run: RunState): string | null {
  const order = ['weapon', 'armor', 'accessory'] as const;
  let best: { id: string; rank: number } | null = null;
  for (const slot of order) {
    const inst = run.player.equipment[slot];
    if (!inst) continue;
    const rank = rarityRank(inst.rarity);
    if (!best || rank > best.rank) best = { id: inst.baseId, rank };
  }
  for (const id of run.player.relics) {
    const rank = rarityRank(getItem(id)?.rarity ?? 'common');
    if (!best || rank > best.rank) best = { id, rank };
  }
  return best?.id ?? null;
}

/** 生成上局记忆（跨局因果） */
export function makeMemory(run: RunState): RunMemory {
  const enemy = run.phase === 'dead' ? getEnemy(run.deathSource) : null;
  return {
    worldId: run.worldId,
    outcome: run.phase === 'victory' ? 'victory' : 'dead',
    ending: run.phase === 'victory' ? run.ending : 'none',
    deathSource: run.phase === 'dead' ? run.deathSource : null,
    signatureItem: signatureItemOf(run),
    killer: enemy?.id ?? null,
    epitaph: generateEpitaph(run).title,
  };
}

export interface RunMetaSettlement {
  meta: MetaState;
  newAchievements: AchievementDef[];
  achievementPoints: number;
}

/** 结算一局写入局外存档并检测 24 项成就、发放成就奖励梗能量 */
export function settleRunMeta(prevMeta: MetaState, run: RunState, settlement: Settlement): RunMetaSettlement {
  const meta = normalizeMeta(prevMeta);
  const dead = run.phase === 'dead';
  const victory = run.phase === 'victory';
  const deaths = dead && run.deathSource ? [run.deathSource] : [];
  const endings = victory && run.ending !== 'none' ? [run.ending] : [];
  const companions = run.player.companion ? [run.player.companion] : [];
  const unlockStarter = victory && !meta.starterCompanionUnlocked;
  if (unlockStarter && !companions.includes('cyber_dog')) companions.push('cyber_dog');

  const prelim: MetaState = {
    ...meta,
    memePoints: meta.memePoints + settlement.total,
    runs: meta.runs + 1,
    wins: meta.wins + (victory ? 1 : 0),
    bestFloor: Math.max(meta.bestFloor, run.floor),
    totalKills: meta.totalKills + run.player.kills,
    visitedWorlds: [...new Set([...meta.visitedWorlds, run.worldId])],
    clearedWorlds: victory ? [...new Set([...meta.clearedWorlds, run.worldId])] : meta.clearedWorlds,
    lastRunMemory: makeMemory(run),
    starterCompanionUnlocked: meta.starterCompanionUnlocked || victory,
    maxHeatCleared: victory ? Math.max(meta.maxHeatCleared, run.heat ?? 0) : meta.maxHeatCleared,
    dailyCompletedDate: victory && run.dailyDate ? run.dailyDate : meta.dailyCompletedDate,
    totalGoldSpent: meta.totalGoldSpent + (run.player.goldSpent ?? 0),
    maxSingleHit: Math.max(meta.maxSingleHit, run.player.maxSingleHit ?? 0),
    codex: {
      ...meta.codex,
      deaths: [...new Set([...meta.codex.deaths, ...deaths])],
      endings: [...new Set([...meta.codex.endings, ...endings])],
      companions: [...new Set([...meta.codex.companions, ...companions])],
    },
  };

  const newAchievements = checkAchievements(prelim, run, meta);
  const achievementPoints = newAchievements.reduce((sum, a) => sum + a.rewardPoints, 0);
  const finalMeta: MetaState =
    newAchievements.length > 0
      ? {
          ...prelim,
          memePoints: prelim.memePoints + achievementPoints,
          achievements: [...new Set([...prelim.achievements, ...newAchievements.map((a) => a.id)])],
        }
      : prelim;

  return { meta: finalMeta, newAchievements, achievementPoints };
}

/** 把一局结果写入局外存档（梗能量、成就奖励、局数、最高层、内卷记录、图鉴、位面解锁、上局记忆） */
export function applyRunResult(meta: MetaState, run: RunState, settlement: Settlement): MetaState {
  return settleRunMeta(meta, run, settlement).meta;
}

// ---------------------------------------------------------------------------
// 抽象死因 / 通关标题
// ---------------------------------------------------------------------------

export interface Epitaph {
  title: string;
  detail: string;
}

const DEATH_TABLE: Record<string, Epitaph> = {
  // v1.3 混沌抽象扩展包：12 条新抽象死因（乱入精英怪 + 可致死奇遇）
  ...CHAOS_DEATHS,
  req_change: { title: '死于需求改到第 18 版', detail: 'PRD 还在改，你已经不在了。最后一行写着「最终版（绝不再改）」。' },
  ppt_monster: { title: '被「赋能闭环」绕晕致死', detail: '你的遗言是：「这个逻辑要再对齐一下」。' },
  alarm_monster: { title: '凌晨三点被 Ding 到心梗', detail: '「在吗？」是你听到的最后两个字。你没来得及回。' },
  shit_mountain: { title: '在祖传屎山里窒息', detail: '注释写着 TODO：以后再优化。你成了那个 TODO。' },
  juan_king: { title: '卷输了', detail: '对方一天只睡 3 小时，你睡了 7 个。差距就在这里。' },
  hr_puppet: { title: '被微笑 PUA 致死', detail: '死因鉴定：「我们是一家人」。' },
  boss_p10: { title: '被画饼撑死', detail: '总监说年底就兑现。你信了，并且吃饱了。' },
  evt_pdd_box: { title: '被拼多多砍死', detail: '进度条永远停在了 99.99%。就差你 0.01%。' },
  evt_dingtalk: { title: '被 18 条 Ding 拍死在工位上', detail: '你手抖回的那句「收到你*」成了大群年度热梗。' },
  trap_meeting: { title: '死于一场没有议程的会', detail: '会议唯一的结论是：下周再开一次。' },
  trap_p0: { title: 'P0 告警响的那刻，你先 P0 了', detail: '17 个语音通话邀请同时响起，你的心脏选择了拒绝接听。' },
  trap_at_all: { title: '在团建的才艺表演中社死', detail: '你表演了「打工人的一天」，台下老板给了 0 分。' },
  trap_kpi: { title: '被 KPI 复盘当场问倒', detail: '「具体数据呢？」——这是你人生最后听见的一句话。' },
  evt_coffee_god: { title: '喝下了那杯酱油色的东西', detail: '咖啡机屏幕显示：「已知问题，下版本修复」。' },
  evt_takeout_thief: { title: '一杯隔夜苦瓜美式带走了你', detail: '取餐码是你的工号。这是命中注定。' },
  evt_bug_shrine: { title: '重构屎山失败，被 Bug 淹没', detail: '你改了 3 行，崩了 3000 行。' },
  evt_vending_ai: { title: '被觉醒的贩卖机电阻', detail: '它说的对：生命的意义是摸鱼。可惜你摸到了高压电。' },
  evt_intern_help: { title: '帮实习生改需求，把自己改没了', detail: '好人卡的背面写着：「辛苦了」。' },
  evt_meeting_loop: { title: '对齐会开到天荒地老', detail: '第 8 轮、第 9 轮……你在第 12 轮闭上了眼。' },
  evt_filler_radio: { title: '关掉了《大悲咒》Remix', detail: '几个同事同时睁开了眼。你没能走出茶水间。' },
  evt_filler_printer: { title: '打印机碳粉吸入过量', detail: 'B 门打不开，你也再没打开。' },
  evt_ppt_master: { title: '被反向赋能', detail: '你的颗粒度最终还是没对齐。' },
  evt_toilet_1: { title: '敲错了暗号', detail: '三长两短。你敲成了两长三短。' },
  evt_resign_2: { title: '被温柔地杀死', detail: '她的咖啡是热的，话是凉的。' },
  chest_trap: { title: '拆快递拆出了惊喜（惊的那种）', detail: '签收之前，谁也不知道里面是什么。' },
  pill_furnace: { title: '被自己的丹炉炸死', detail: '丹尊说这是历练。你没能历练过去。' },
  quit: { title: '提桶跑路', detail: '桶里装着半杯冰美式和没写完的周报。这是一种活法。' },
};

/** 由怪物 / 事件数据自动生成死因（保证每个致命来源都有图鉴条目） */
function autoEpitaph(sourceId: string): Epitaph | null {
  const enemy = getEnemy(sourceId);
  if (enemy) return { title: `被「${enemy.name}」送走`, detail: enemy.defeatLine || enemy.codexLine };
  const evt = ALL_EVENTS.find((e) => e.id === sourceId);
  if (evt) return { title: `死于「${evt.title}」`, detail: evt.codexLine ?? '命运没有给出解释。' };
  return null;
}

export function epitaphOf(sourceId: string): Epitaph {
  return DEATH_TABLE[sourceId] ?? autoEpitaph(sourceId) ?? {
    title: '离奇暴毙',
    detail: '监控没拍到，群里的「收到」也没人回。',
  };
}

/** 全部可收集的死因（图鉴）：手写条目 + 全部怪物 + 全部可致死事件 */
export const ALL_DEATHS: { id: string; epitaph: Epitaph }[] = (() => {
  const ids = new Set<string>(Object.keys(DEATH_TABLE));
  for (const e of ALL_ENEMIES) ids.add(e.id);
  for (const e of ALL_EVENTS) {
    const lethal = e.choices.some((c) => (c.onSuccess.hpDelta ?? 0) < 0 || (c.onFail?.hpDelta ?? 0) < 0);
    if (lethal) ids.add(e.id);
  }
  return [...ids].map((id) => ({ id, epitaph: epitaphOf(id) }));
})();

export function generateEpitaph(run: RunState): Epitaph {
  if (run.phase === 'victory') {
    const info = endingInfo(run.ending);
    return { title: `${getWorld(run.worldId).shortName} · ${info.title}`, detail: info.detail };
  }
  if (run.deathSource) return epitaphOf(run.deathSource);
  return {
    title: `离奇暴毙于 ${getWorld(run.worldId).shortName}第 ${run.floor} 层`,
    detail: '监控没拍到，群里的「收到」也没人回。',
  };
}

/** 本局完成的连锁剧情线（用于战报展示） */
export function completedChains(run: RunState): string[] {
  const f = run.player.flags;
  const out: string[] = [];
  const line = (start: string, done: string, name: string) => {
    if (f.includes(start)) out.push(f.includes(done) ? `${name}（完整）` : `${name}（起点）`);
  };
  line('toilet_alliance', 'toilet_code', '🚽 带薪拉屎暗网线');
  line('kfc_believer', 'kfc_blessed', '🍗 疯狂星期四教派线');
  line('resign_doc', 'hr_cleared', '📄 离职审批修罗场线');
  line('xx_physics_doc', 'xx_physics_ready', '🔬 科学修仙证道线');
  line('xx_tuihun', 'xx_tuihun_ready', '💍 退婚流打脸线');
  line('ik_konbini_met', 'ik_konbini_ready', '🏪 魔王便利店合伙线');
  line('ik_truck_seen', 'ik_truck_ready', '🚚 大运重卡车驾照线');
  line('cp_gpa_start', 'cp_gpa_ready', '🎓 满绩保研刷题线');
  line('cp_startup_start', 'cp_startup_ready', '🚀 退学创业反向招师线');
  line('sg_dance_start', 'sg_dance_ready', '🪩 接着奏乐接着舞线');
  line('sg_empty_start', 'sg_empty_ready', '🪕 空城计兴复汉室线');
  line('ct_rule_start', 'ct_rule_ready', '📜 撕碎守则成神线');
  line('ct_unplug_start', 'ct_unplug_ready', '🔌 拔网线断流线');
  line('pl_empress_start', 'pl_empress_ready', '👑 赏赐一丈红・女帝登基线');
  line('pl_milktea_start', 'pl_milktea_ready', '🧋 御茶房奶茶帝国线');
  line('ap_fusion_start', 'ap_fusion_ready', '☢️ 手搓核聚变反应堆线');
  line('ap_live_start', 'ap_live_ready', '📡 废土荒野带货之王线');
  line('cy_burn_start', 'cy_burn_ready', '🔥 烧毁巨企高塔传奇线');
  line('cy_pet_start', 'cy_pet_ready', '🐱 巨企 AI 电子宠物线');
  line('ft_charter_start', 'ft_charter_ready', '📜 童话劳动法宪章线');
  line('ft_apple_start', 'ft_apple_ready', '🍎 毒苹果集团上市线');
  if (f.includes('memory_grave_done')) out.push('🪦 前世墓碑（已祭拜）');
  if (f.includes('boss_retorted')) out.push('💢 Boss 嘲讽 · 已回怼');
  return out;
}

// ---------------------------------------------------------------------------
// 图鉴元数据
// ---------------------------------------------------------------------------

export const CODEX_ITEM_IDS = ALL_ITEMS.map((i) => i.id);
export const CODEX_ENEMY_IDS = ALL_ENEMIES.map((e) => e.id);
export const CODEX_EVENT_IDS: string[] = EVENT_IDS;
export const CODEX_DEATH_IDS = ALL_DEATHS.map((d) => d.id);
export const CODEX_ENDING_IDS: EndingKind[] = ALL_ENDINGS;
export const CODEX_COMPANION_IDS = ALL_COMPANIONS.map((c) => c.id);
export const CODEX_WORLD_IDS = WORLD_IDS;

export const TOTAL_TALENT_LEVELS = TALENTS.reduce((a, t) => a + t.maxLevel, 0);
export const TOTAL_CORE_EVENTS = CODEX_EVENT_IDS.length;

/** 图鉴用：位面一句话 */
export function worldCodexLine(id: WorldId): string {
  const w = getWorld(id);
  return `${w.name} · Boss：${getEnemy(w.bossId)?.name ?? '?'} · 货币：${w.currency}`;
}
