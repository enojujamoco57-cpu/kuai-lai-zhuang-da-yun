// =============================================================================
// Zustand 桥接层：连接纯 TS 引擎（src/engine）与 React UI。
// 所有引擎调用都从这里发起，组件只读 store、调用 action。
// =============================================================================

import { create } from 'zustand';
import type {
  CombatState,
  DailyModifierId,
  EndingKind,
  EventPool,
  MapTile,
  MetaState,
  OriginId,
  OutroState,
  RunState,
  WorldId,
} from '../engine/types';
import type { CodexKind } from '../data/talents';
import { BASE_PLAYER, CONSUMABLE_MAX, getHeatLevel } from '../engine/config';
import { chaosIntrudes, setChaosMode } from '../engine/chaosMode';
import { getStorage, STORAGE_KEYS } from '../platform/storage';
import { playSfx } from '../platform/audio';
import { canClickTile, cloneGrid, findStart, generateAllFloors, updateReachable } from '../engine/mapGenerator';
import { applyMidChoice, castUlt, createCombat, fleeCombat, tickCombat, useConsumableInCombat } from '../engine/combatEngine';
import {
  acquireConsumable,
  acquireItem,
  addEnergy,
  addGold,
  applyRunStartPerks,
  battleGoldNotes,
  clearTile,
  companionOnExplore,
  createEmptyRun,
  currencyName,
  discardConsumable as discardConsumableAction,
  dogPickup,
  enterFloor,
  getStats,
  grantName,
  healPlayer,
  openChest,
  postBattleHealPct,
  pushLog,
  reachStairs,
  rerollShopOffers,
  resolveEmptyTile,
  resolveEquipDecision,
  revealTile,
  setFlag,
  upgradeSlot,
  useConsumableOutOfCombat,
  withGrid,
} from '../engine/runActions';
import { choiceAvailable, choiceHidden, contextOf, eventById, pickEvent, resolveChoice } from '../engine/eventEngine';
import {
  BOSS_DEBUFF_FLAGS,
  DEBUFF_ENDINGS,
  calcMemePoints,
  normalizeMeta,
  pickRandomWorld,
  settleRunMeta,
  startingGold,
  startingRelic,
  talentStatBonus,
  upgradeTalent as upgradeTalentCalc,
  worldUnlocked,
} from '../engine/metaSystem';
import { blindBoxEquipment, appraiseGrants, generateLootOffers, generateShopOffers, grantBaseId, hasAppraiser, shopPriceOf, withChaosBox } from '../engine/loot';
import { pickChaosEnemyId } from '../data/chaosMemePack';
import { getItem } from '../data/items';
import { enemyGold, getEnemy } from '../data/enemies';
import { getWorld, WORLD_IDS } from '../data/worlds';
import { flavorOf, pickLine } from '../data/flavor';
import { getOrigin, isOriginUnlocked } from '../data/origins';
import { getDailyChallenge, getDailyModifier, todayDateKey } from '../data/dailyModifiers';

export type Screen = 'title' | 'intro' | 'run';
export type StartMode = 'random' | 'direct';
export type MetaTab = 'talents' | 'codex' | 'achievements' | null;
export type DrawerTab = 'equipment' | 'relics' | 'synergy' | 'companion' | 'consumables' | null;
export type Speed = 1 | 2;

export interface IntroState {
  worldId: WorldId;
  mode: StartMode;
  /** 是否为每日挑战 */
  isDaily?: boolean;
  /** 每日挑战日期键 */
  dailyDate?: string | null;
  /** 每日挑战词缀 */
  dailyMod?: DailyModifierId | null;
  /** 每次开场动画的唯一 key（用于重置 Canvas 状态） */
  key: number;
}

export { getStats, pushLog };

function loadMeta(): MetaState {
  return normalizeMeta(getStorage().get<Partial<MetaState>>(STORAGE_KEYS.meta));
}

const INITIAL_META = loadMeta();
setChaosMode(INITIAL_META.chaosMode);

function revealLineFor(tile: MapTile, worldId: WorldId): string {
  const fl = flavorOf(worldId);
  if (tile.type === 'empty') return fl.reveal.empty[0] ?? '';
  const name = getEnemy(tile.payloadId)?.name ?? '未知生物';
  return pickLine(fl.reveal[tile.type], '').replace('{name}', name);
}

/** 根据 flags 汇总 Boss 战前置削弱 */
export function bossDebuffsFromFlags(run: RunState): string[] {
  return Object.entries(BOSS_DEBUFF_FLAGS).filter(([flag]) => run.player.flags.includes(flag)).map(([, debuff]) => debuff);
}

/** 结局：有隐藏线削弱 → 对应隐藏结局；否则本位面常规结局 */
export function endingFromDebuffs(debuffs: string[], worldId: WorldId): EndingKind {
  for (const [d, ending] of DEBUFF_ENDINGS) if (debuffs.includes(d)) return ending;
  return getWorld(worldId).endings.normal;
}

// ---------------------------------------------------------------------------
// 战斗循环：rAF + setTimeout 双驱动，统一按墙钟 dt 推进（谁先触发谁推进，不会重复计时）
// 切后台（visibilitychange）自动暂停：暂停期间不推进 dt，回到前台从 0 重新计时
// ---------------------------------------------------------------------------

const MAX_FRAME_DT = 1; // 秒
const FALLBACK_TICK_MS = 100;
let combatRaf = 0;
let combatTimer = 0;
let lastFrameTime = 0;

if (typeof document !== 'undefined') {
  // 切后台自动暂停：回到前台后从 0 重新计时，不会把后台时间一次性补进来
  document.addEventListener('visibilitychange', () => useGameStore.getState().setAutoPaused(document.hidden));
}

function stopCombatLoop(): void {
  if (combatRaf !== 0) {
    cancelAnimationFrame(combatRaf);
    combatRaf = 0;
  }
  if (combatTimer !== 0) {
    clearTimeout(combatTimer);
    combatTimer = 0;
  }
  lastFrameTime = 0;
}

/** 推进一帧战斗。forcedDt 仅供开发/自动化测试使用（忽略暂停）。 */
function pumpCombat(now: number, forcedDt?: number): void {
  const s = useGameStore.getState();
  const c = s.combat;
  const run = s.run;
  if (!c || !run) {
    stopCombatLoop();
    return;
  }
  const paused = s.autoPaused || s.manualPaused;
  const dt = forcedDt ?? (lastFrameTime && !paused ? Math.min(MAX_FRAME_DT, (now - lastFrameTime) / 1000) : 0);
  lastFrameTime = now;

  // 终结演出缓冲态：won / lost 判定后不立刻销毁画布，按 dt 累计播放时长，播完才结算（只结算一次）
  if (s.outro) {
    if (dt <= 0) return;
    const elapsed = s.outro.elapsed + dt * s.speed;
    if (elapsed >= s.outro.duration) {
      finishOutro();
      return;
    }
    useGameStore.setState({ outro: { ...s.outro, elapsed } });
    return;
  }

  if (c.phase === 'won' || c.phase === 'lost') {
    beginOutro(c);
    return;
  }
  if (c.phase !== 'running' || dt <= 0) return;
  const next = tickCombat(c, dt * s.speed);
  useGameStore.setState({
    combat: next,
    run: {
      ...run,
      phase: next.phase === 'midChoice' ? 'midChoice' : run.phase === 'midChoice' ? 'combat' : run.phase,
      player: { ...run.player, hp: next.player.hp, energy: next.energy },
    },
  });
  if (next.phase === 'won' || next.phase === 'lost') beginOutro(next);
}

/** 终结演出时长（秒，1 倍速）：普通战 1.1 / Boss 战 1.6 / 战败 1.5（倒地 0.5 + 「寄了」1.0） */
function outroFor(c: CombatState): OutroState {
  const kind = c.phase === 'won' ? 'won' : 'lost';
  return {
    kind,
    elapsed: 0,
    duration: kind === 'lost' ? 1.5 : c.isBoss ? 1.6 : 1.1,
    bannerAt: kind === 'lost' ? 0.5 : 0.6,
    boss: c.isBoss,
  };
}

/** 进入终结演出：锁大招 / 嘴炮，画布开始播放倒地 / 欢呼 / 横幅 */
function beginOutro(c: CombatState): void {
  if (useGameStore.getState().outro) return;
  useGameStore.setState({ outro: outroFor(c) });
}

/** 结束终结演出并真正结算（自然播完 / 点击上半屏跳过 共用；outro 置空保证只结算一次） */
function finishOutro(): void {
  const s = useGameStore.getState();
  if (!s.outro) return;
  useGameStore.setState({ outro: null });
  if (s.outro.kind === 'won') s.onBattleWon();
  else s.onBattleLost();
}

function ensureCombatLoop(): void {
  if (combatRaf !== 0 || combatTimer !== 0) return;
  lastFrameTime = 0;
  const schedule = () => {
    if (!useGameStore.getState().combat) return;
    if (combatRaf === 0) {
      combatRaf = requestAnimationFrame((t) => {
        combatRaf = 0;
        pumpCombat(t);
        schedule();
      });
    }
    if (combatTimer === 0) {
      combatTimer = window.setTimeout(() => {
        combatTimer = 0;
        pumpCombat(performance.now());
        schedule();
      }, FALLBACK_TICK_MS);
    }
  };
  schedule();
}

/** 开发/自动化：确定性步进战斗 dt 秒 */
export function devPumpCombat(dt: number): void {
  pumpCombat(0, dt);
}

interface GameStore {
  screen: Screen;
  intro: IntroState | null;
  metaTab: MetaTab;
  drawerTab: DrawerTab;
  speed: Speed;
  /** 切后台自动暂停 */
  autoPaused: boolean;
  /** 手动暂停 */
  manualPaused: boolean;
  meta: MetaState;
  run: RunState | null;
  combat: CombatState | null;
  /** 战斗终结演出缓冲态（won / lost 判定后、结算前） */
  outro: OutroState | null;
  /** 首次通关后弹出的「赛博大黄」收编剧情弹窗 */
  showStarterCompanionStory: boolean;
  dismissStarterCompanionStory: () => void;

  /** 由 visibilitychange 监听调用；也可供自动化测试直接触发 */
  setAutoPaused: (paused: boolean) => void;
  /** 抽象浓度开关：true = chaos（彻底发疯）/ false = normal（文明打工人），持久化并同步引擎 */
  setChaosMode: (on: boolean) => void;
  /** 选择开局出身（校验解锁并持久化） */
  selectOrigin: (id: OriginId) => void;
  /** 选择内卷难度等级（0..5，持久化） */
  selectHeat: (level: number) => void;
  /** 开启今日每日挑战（进入大运重卡开场） */
  startDailyRun: () => void;
  startIntro: (mode: StartMode, worldId?: WorldId) => void;
  finishIntro: () => void;
  goTitle: () => void;
  openMeta: (tab: Exclude<MetaTab, null>) => void;
  closeMeta: () => void;
  toggleDrawer: (tab: Exclude<DrawerTab, null>) => void;
  closeDrawer: () => void;
  toggleSpeed: () => void;
  togglePause: () => void;
  newRun: (worldId: WorldId, mode: StartMode, daily?: { dateKey: string; modId: DailyModifierId } | null) => void;
  upgradeTalent: (id: string) => void;
  unlockCodex: (kind: CodexKind, id: string) => void;

  clickTile: (x: number, y: number) => void;
  descend: () => void;
  stayHere: () => void;

  startBattle: (enemyId: string, isElite: boolean, bossDebuffs?: string[], baseRun?: RunState) => void;
  onBattleWon: () => void;
  onBattleLost: () => void;
  onBattleFled: () => void;
  flee: () => void;
  castUlt: () => void;
  chooseMidBattle: (index: number) => void;
  /** 使用随身梗道具（战斗中 / 探索阶段自适应） */
  useConsumable: (index: number) => void;
  /** 变卖随身梗道具 */
  discardConsumable: (index: number) => void;
  /** 点击上半屏跳过终结演出，立即结算 */
  skipOutro: () => void;
  chooseLoot: (index: number) => void;
  resolveEquipment: (decision: 'replace' | 'sell') => void;

  openEvent: (pool: EventPool, baseRun?: RunState, eventId?: string) => void;
  chooseEvent: (choiceId: string) => void;
  openShop: (baseRun?: RunState) => void;
  buyShop: (offerId: string) => void;
  /** 刷新黑市货架（优先消耗免费刷新券） */
  rerollShop: () => void;
  leaveShop: () => void;
  quitRun: () => void;
}

export const useGameStore = create<GameStore>()((set, get) => {
  /**
   * 统一提交 run：若本局在此结束（阵亡/通关）且尚未结算，则一次性发放梗能量、
   * 结算 24 项成就并写入局外存档（含位面解锁、上局记忆、结局 / 死因 / 跟班图鉴）。
   */
  const commit = (next: RunState) => {
    if ((next.phase === 'dead' || next.phase === 'victory') && !next.settled) {
      const prevMeta = get().meta;
      const settlement = calcMemePoints(next);
      const { meta, newAchievements } = settleRunMeta(prevMeta, next, settlement);
      const firstClearUnlock = next.phase === 'victory' && !prevMeta.starterCompanionUnlocked && meta.starterCompanionUnlocked;
      getStorage().set(STORAGE_KEYS.meta, meta);
      if (newAchievements.length > 0) playSfx('achievement');
      set({
        run: { ...next, settled: true, settlement, newAchievements: newAchievements.map((a) => a.id) },
        meta,
        combat: null,
        drawerTab: null,
        outro: null,
        showStarterCompanionStory: firstClearUnlock || get().showStarterCompanionStory,
      });
      stopCombatLoop();
      return;
    }
    set({ run: next });
  };

  return {
    screen: 'title',
    intro: null,
    metaTab: null,
    drawerTab: null,
    speed: 1,
    autoPaused: false,
    manualPaused: false,
    meta: INITIAL_META,
    run: null,
    combat: null,
    outro: null,
    showStarterCompanionStory: false,

    dismissStarterCompanionStory: () => set({ showStarterCompanionStory: false }),

    // ------------------------------------------------------------------ 开场
    selectOrigin: (id) => {
      const meta = get().meta;
      if (!isOriginUnlocked(id, meta)) return;
      playSfx('click');
      const next: MetaState = { ...meta, selectedOrigin: id };
      getStorage().set(STORAGE_KEYS.meta, next);
      set({ meta: next });
    },

    selectHeat: (level) => {
      const clamped = Math.max(0, Math.min(5, Math.floor(level)));
      playSfx('click');
      const next: MetaState = { ...get().meta, selectedHeat: clamped };
      getStorage().set(STORAGE_KEYS.meta, next);
      set({ meta: next });
    },

    startDailyRun: () => {
      playSfx('click');
      stopCombatLoop();
      const spec = getDailyChallenge(todayDateKey(), WORLD_IDS);
      set({
        screen: 'intro',
        intro: {
          worldId: spec.worldId,
          mode: 'direct',
          isDaily: true,
          dailyDate: spec.dateKey,
          dailyMod: spec.modId,
          key: Date.now(),
        },
        run: null,
        combat: null,
        outro: null,
        metaTab: null,
        drawerTab: null,
        showStarterCompanionStory: false,
      });
    },

    startIntro: (mode, worldId) => {
      playSfx('click');
      stopCombatLoop();
      const meta = get().meta;
      const direct = mode === 'direct' && !!worldId && worldUnlocked(meta, worldId);
      const target: WorldId = direct && worldId ? worldId : pickRandomWorld(meta);
      set({
        screen: 'intro',
        intro: { worldId: target, mode: direct ? 'direct' : 'random', isDaily: false, dailyDate: null, dailyMod: null, key: Date.now() },
        run: null,
        combat: null,
        outro: null,
        metaTab: null,
        drawerTab: null,
        showStarterCompanionStory: false,
      });
    },

    finishIntro: () => {
      const s = get();
      if (s.screen !== 'intro' || !s.intro) return;
      const daily = s.intro.isDaily && s.intro.dailyDate && s.intro.dailyMod
        ? { dateKey: s.intro.dailyDate, modId: s.intro.dailyMod }
        : null;
      get().newRun(s.intro.worldId, s.intro.mode, daily);
    },

    goTitle: () => {
      stopCombatLoop();
      set({ screen: 'title', intro: null, metaTab: null, drawerTab: null, run: null, combat: null, outro: null, manualPaused: false });
    },

    openMeta: (tab) => set({ metaTab: tab }),

    closeMeta: () => set({ metaTab: null }),

    toggleDrawer: (tab) => set((s) => ({ drawerTab: s.drawerTab === tab ? null : tab })),

    closeDrawer: () => set({ drawerTab: null }),

    toggleSpeed: () => set((s) => ({ speed: s.speed === 1 ? 2 : 1 })),

    setChaosMode: (on) => {
      setChaosMode(on);
      const meta = { ...get().meta, chaosMode: on };
      getStorage().set(STORAGE_KEYS.meta, meta);
      set({ meta });
    },

    setAutoPaused: (paused) => {
      lastFrameTime = 0;
      if (get().autoPaused === paused) return;
      set({ autoPaused: paused });
    },

    togglePause: () => {
      lastFrameTime = 0;
      set((s) => ({ manualPaused: !s.manualPaused }));
    },

    newRun: (worldId, mode, daily = null) => {
      stopCombatLoop();
      const meta = get().meta;
      const world = getWorld(worldId);
      const cur = world.currency;
      const maps = generateAllFloors(world);
      const start = findStart(maps[0]);
      const bonus = talentStatBonus(meta.talents);
      const relic = startingRelic(meta.talents, worldId);
      const starterComp = meta.starterCompanionUnlocked ? 'cyber_dog' : null;
      const origin: OriginId = isOriginUnlocked(meta.selectedOrigin, meta) ? meta.selectedOrigin : 'worker';
      const heat = daily ? 0 : Math.max(0, Math.min(5, meta.selectedHeat ?? 0));
      const baseRun = createEmptyRun(worldId, {
        origin,
        heat,
        dailyDate: daily?.dateKey ?? null,
        dailyMod: daily?.modId ?? null,
      });

      let run: RunState = {
        ...baseRun,
        maps,
        bonus,
        player: {
          ...baseRun.player,
          x: start.x,
          y: start.y,
          gold: startingGold(meta.talents, BASE_PLAYER.gold),
          relics: relic ? [relic] : [],
          companion: starterComp,
        },
      };

      // 跨局记忆：同位面 → 60% 出现前世墓碑；上局被本位面 Boss 干掉 → Boss 嘲讽 + 可回怼
      const mem = meta.lastRunMemory;
      const memoryNotes: string[] = [];
      if (mem && mem.worldId === worldId) {
        run = { ...run, memory: mem };
        if (Math.random() < 0.6) {
          run = setFlag(run, 'memory_grave', true);
          memoryNotes.push('🪦 你总觉得这一层的某个角落，埋着一位熟人。');
        }
        if (mem.outcome === 'dead' && mem.killer === world.bossId) {
          run = setFlag(run, 'memory_boss_grudge', true);
          memoryNotes.push('💢 你攥紧了拳头：这次见面，一定要怼回去。');
        }
      }

      // 随机撞大运专属：起手盲盒福利（一叠货币 或 一件白装）
      let boxLine = '';
      if (mode === 'random' && !daily) {
        if (Math.random() < 0.5) {
          const amount = 20 + Math.floor(Math.random() * 11);
          run = addGold(run, amount);
          boxLine = `🎁 起手盲盒：一叠${cur} +${amount}！开门红！`;
        } else {
          const grant = blindBoxEquipment(worldId);
          const base = grant && grant.kind === 'equipment' ? getItem(grant.instance.baseId) : null;
          if (grant && grant.kind === 'equipment' && base?.slot) {
            run = {
              ...run,
              player: { ...run.player, equipment: { ...run.player.equipment, [base.slot]: grant.instance } },
            };
            boxLine = `🎁 起手盲盒：白装「${base.name}」已穿上！`;
          } else {
            run = addGold(run, 20);
            boxLine = `🎁 起手盲盒：空盒底下一张皱巴巴的 20 ${cur}。`;
          }
        }
      }

      // 统一应用出身 / 新天赋（百宝袋・熟客券）/ 每日词缀 / 内卷开局 HP 缩放
      run = applyRunStartPerks(run, meta.talents);
      run = enterFloor(run, 1);

      const originDef = getOrigin(origin);
      run = pushLog(run, `🎭 出身「${originDef.name}」：${originDef.title}`, 'system');
      if (heat > 0) {
        const hd = getHeatLevel(heat);
        run = pushLog(run, `🔥 内卷难度 Lv.${hd.level}「${hd.name}」：${hd.desc}`, 'danger');
      }
      if (daily) {
        const dm = getDailyModifier(daily.modId);
        run = pushLog(run, `📅 每日挑战（${daily.dateKey}）词缀「${dm?.emoji ?? ''} ${dm?.name ?? daily.modId}」：${dm?.desc ?? ''}`, 'synergy');
      }
      if (boxLine) run = pushLog(run, boxLine, 'loot');
      if (starterComp) run = pushLog(run, '🐕 眼神清澈的赛博大黄摇着尾巴跟了上来：「汪！今天去哪翻垃圾桶？」', 'meme');
      if (relic) run = pushLog(run, `🌟 天选玩梗人：开局获赠「${getItem(relic)?.name}」`, 'loot');
      for (const line of memoryNotes) run = pushLog(run, line, 'meme');
      set({ screen: 'run', run, drawerTab: null, combat: null, outro: null, metaTab: null, intro: null, manualPaused: false });
    },

    upgradeTalent: (id) => {
      const next = upgradeTalentCalc(get().meta, id);
      if (!next) return;
      playSfx('loot');
      getStorage().set(STORAGE_KEYS.meta, next);
      set({ meta: next });
    },

    unlockCodex: (kind, id) => {
      const meta = get().meta;
      const list = meta.codex[kind];
      if (list.includes(id)) return;
      const next: MetaState = { ...meta, codex: { ...meta.codex, [kind]: [...list, id] } };
      getStorage().set(STORAGE_KEYS.meta, next);
      set({ meta: next });
    },

    // ------------------------------------------------------------------ 地图
    clickTile: (x, y) => {
      const s = get();
      const run = s.run;
      if (!run || run.phase !== 'explore') return;
      const grid = run.maps[run.floor - 1];
      const p = run.player;
      if (!canClickTile(grid, p.x, p.y, x, y)) return;
      const tile = grid[y][x];
      const world = getWorld(run.worldId);
      let g = cloneGrid(grid);
      let next: RunState = { ...run, player: { ...p, x, y } };
      if (tile.state === 'reachable') {
        playSfx('tileFlip');
        g[y][x] = { ...tile, state: 'revealed' };
        next = { ...next, player: { ...next.player, tilesExplored: next.player.tilesExplored + 1 } };
        const line = revealLineFor(tile, run.worldId);
        if (line) next = pushLog(next, line, tile.type === 'trap' ? 'danger' : 'normal');
        if (tile.type !== 'monster' && tile.type !== 'elite') next = companionOnExplore(next);
      }
      g = updateReachable(g, x, y);
      next = withGrid(next, g);
      const cur = next.maps[next.floor - 1][y][x];
      // 已清理的格子只用于走位（走回头路不会重复触发战斗 / 事件）
      if (cur.state === 'cleared') {
        commit(next);
        return;
      }

      switch (cur.type) {
        case 'monster':
        case 'elite': {
          // 次元裂缝：混沌精英怪 12% 概率全位面乱入（受抽象浓度开关控制，每日彻底发疯日提升至 25%）
          let enemyId = cur.payloadId ?? world.monsterIds[0];
          let isElite = cur.type === 'elite';
          if (chaosIntrudes() || (run.dailyMod === 'daily_chaos_max' && Math.random() < 0.25)) {
            enemyId = pickChaosEnemyId();
            isElite = true;
            next = pushLog(next, '🌀 次元裂缝裂开！一只抽象乱入精英怪踩着弹幕走了出来……', 'danger');
          }
          s.startBattle(enemyId, isElite, [], next);
          return;
        }
        case 'event':
        case 'trap':
          s.openEvent(cur.type === 'trap' ? 'trap' : 'event', next);
          return;
        case 'shop':
          s.openShop(next);
          return;
        case 'chest':
          next = openChest(next, cur);
          break;
        case 'stairs':
          next = reachStairs(next);
          break;
        default:
          next = resolveEmptyTile(next, cur);
      }
      commit(next);
      set({ drawerTab: null });
    },

    descend: () => {
      const run = get().run;
      if (!run || run.phase !== 'stairs') return;
      commit(enterFloor(run, run.floor + 1));
    },

    stayHere: () => {
      const run = get().run;
      if (!run || run.phase !== 'stairs') return;
      commit(pushLog({ ...run, phase: 'explore' }, '你决定再逛逛，把这一层薅干净。', 'normal'));
    },

    // ------------------------------------------------------------------ 战斗
    startBattle: (enemyId, isElite, bossDebuffs = [], baseRun) => {
      const run = baseRun ?? get().run;
      if (!run) return;
      const stats = getStats(run);
      const def = getEnemy(enemyId);
      // 混沌乱入怪一律按精英结算（触发半血嘴炮 + 必掉混沌盲盒）
      const combat = createCombat(run.player, stats, enemyId, isElite || !!def?.chaos, run.floor, bossDebuffs, null, {
        heat: run.heat,
        dailyMod: run.dailyMod,
        origin: run.player.origin,
      });
      let next: RunState = {
        ...run,
        phase: combat.phase === 'midChoice' ? 'midChoice' : 'combat',
        currentEvent: null,
      };
      const tag = combat.isBoss ? '⚔ BOSS 战' : def?.chaos ? '🌀 次元裂缝・乱入精英' : combat.isElite ? '⚔ 精英战' : '⚔ 遭遇';
      next = pushLog(next, `${tag}「${combat.enemy.name}」${def ? `：${def.trait}` : ''}`, 'combat');
      get().unlockCodex('enemies', enemyId);
      lastFrameTime = 0;
      set({ run: next, combat, drawerTab: null, outro: null, manualPaused: false });
      if (combat.phase === 'won' || combat.phase === 'lost') beginOutro(combat);
      ensureCombatLoop();
    },

    onBattleWon: () => {
      stopCombatLoop();
      const c = get().combat;
      const run = get().run;
      if (!c || !run) return;
      const def = getEnemy(c.enemyId);
      const world = getWorld(run.worldId);
      const cur = world.currency;
      const { mul, notes } = battleGoldNotes(run);
      const gold = Math.round((enemyGold(def ?? getEnemy(world.monsterIds[0])!, c.floor, c.isElite) + c.goldGained) * mul);
      // Boss 战 BGM 压制会临时抬高战斗内上限：写回局外时按局外上限钳制
      const hpAfter = Math.min(c.player.hp, getStats(run).maxHp);
      let p = {
        ...run.player,
        hp: hpAfter,
        energy: c.energy,
        gold: run.player.gold + gold,
        kills: run.player.kills + 1,
        elitesKilled: run.player.elitesKilled + (c.isElite ? 1 : 0),
        bossesKilled: run.player.bossesKilled + (c.isBoss ? 1 : 0),
        damageDealt: run.player.damageDealt + c.damageDealt,
        maxSingleHit: Math.max(run.player.maxSingleHit ?? 0, c.maxSingleHit ?? 0),
        tookBossDamage: run.player.tookBossDamage || (c.isBoss && c.tookDamage),
      };
      let next: RunState = { ...run, player: p, phase: 'loot', lootSource: c.enemyId };
      next = clearTile(next, p.x, p.y);
      next = pushLog(next, `✦ 击败「${c.enemy.name}」！获得 ${gold} ${cur}。${def?.defeatLine ?? ''}`, 'good');
      for (const n of notes) next = pushLog(next, n, 'loot');
      const dog = dogPickup(run);
      if (dog) {
        next = addGold(next, dog.amount);
        next = pushLog(next, `${dog.line} ${cur}`, 'meme');
      }
      const healPct = postBattleHealPct(next);
      if (healPct > 0) {
        const amount = Math.round(getStats(next).maxHp * healPct);
        p = { ...next.player, hp: Math.min(getStats(next).maxHp, next.player.hp + amount) };
        next = { ...next, player: p };
        next = pushLog(next, `🍜 战后回血 ${amount} HP`, 'good');
      }
      if (c.isBoss) {
        const ending = endingFromDebuffs(c.bossDebuffs, run.worldId);
        next = { ...next, phase: 'victory', ending, lootOffers: [] };
        next = pushLog(next, `🏆 你击败了「${c.enemy.name}」！${world.shortName}通关！`, 'good');
      } else {
        let offers = generateLootOffers(next.player, c.floor, run.worldId, c.isElite, false, { dailyMod: run.dailyMod });
        // 次元裂缝乱入精英：必掉混沌盲盒（首格替换为混沌装备）
        if (def?.chaos) {
          offers = withChaosBox(next.player, c.floor, offers);
          next = pushLog(next, '🎁 混沌盲盒掉落！次元裂缝的余韵凝成了一件抽象装备。', 'loot');
        }
        // 鉴宝连麦大师：打赢当场鉴定，随机升级 1 件已装备装备
        if (def?.winUpgrade) {
          const slots = (['weapon', 'armor', 'accessory'] as const).filter((s) => next.player.equipment[s]);
          if (slots.length > 0) {
            const slot = slots[Math.floor(Math.random() * slots.length)];
            const up = upgradeSlot(next, slot);
            next = up.ok
              ? pushLog(up.run, `🔍 鉴宝大师认输：「行，你这身开门！」「${up.names.from}」升为「${up.names.to}」`, 'good')
              : pushLog(next, `🔍 鉴宝大师端详半天：「${up.names.from}……不太开门啊老弟，不用升了。」`, 'meme');
          }
        }
        // 听泉鉴宝放大镜：战利品当场鉴定（升档 / 折金币）
        if (hasAppraiser(next.player)) {
          const grants = offers.map((o) => (o.item ? { kind: 'equipment' as const, instance: o.item } : o.relicId ? { kind: 'relic' as const, relicId: o.relicId } : null));
          const app = appraiseGrants(next.player, grants, cur);
          offers = offers.map((o, i) => {
            const g = app.grants[i];
            if (g === null) return { kind: 'heal' as const, item: null, relicId: null, amount: 30, label: `${world.healName}：回复 30% HP` };
            if (g?.kind === 'equipment') return { ...o, kind: 'item' as const, item: g.instance, relicId: null };
            return o;
          });
          for (const line of app.lines) next = pushLog(next, line, 'loot');
          if (app.gold > 0) {
            next = addGold(next, app.gold);
            next = pushLog(next, `🔍 赝品折现：+${app.gold} ${cur}`, 'loot');
          }
        }
        next = { ...next, lootOffers: offers };
      }
      set({ combat: null, drawerTab: null });
      commit(next);
    },

    onBattleLost: () => {
      stopCombatLoop();
      const c = get().combat;
      const run = get().run;
      if (!c || !run) return;
      let next: RunState = {
        ...run,
        player: {
          ...run.player,
          hp: 0,
          damageDealt: run.player.damageDealt + c.damageDealt,
          maxSingleHit: Math.max(run.player.maxSingleHit ?? 0, c.maxSingleHit ?? 0),
          tookBossDamage: run.player.tookBossDamage || (c.isBoss && c.tookDamage),
        },
        phase: 'dead',
        deathSource: c.enemyId,
      };
      next = pushLog(next, `‼ 你被「${c.enemy.name}」击倒了。`, 'danger');
      set({ combat: null, drawerTab: null });
      commit(next);
    },

    onBattleFled: () => {
      stopCombatLoop();
      const c = get().combat;
      const run = get().run;
      if (!c || !run) return;
      const cur = currencyName(run);
      let next: RunState = {
        ...run,
        phase: 'explore',
        player: {
          ...run.player,
          hp: Math.min(c.player.hp, getStats(run).maxHp),
          energy: c.energy,
          maxSingleHit: Math.max(run.player.maxSingleHit ?? 0, c.maxSingleHit ?? 0),
        },
      };
      next = revealTile(next, run.player.x, run.player.y);
      next = addGold(next, 5);
      next = pushLog(next, `🏃 溜了溜了！「${c.enemy.name}」还在原地懵着。你顺手摸走了 5 ${cur}`, 'good');
      set({ combat: null, drawerTab: null });
      commit(next);
    },

    flee: () => {
      const c = get().combat;
      if (!c || !c.specials.includes('key_xx_godeye')) return;
      const next = fleeCombat(c);
      if (next === c) return;
      set({ combat: next });
      get().onBattleFled();
    },

    castUlt: () => {
      const c = get().combat;
      const run = get().run;
      // 终结演出期间锁定大招，严禁重复结算
      if (!c || !run || get().outro) return;
      const next = castUlt(c);
      if (next === c) return;
      set({
        combat: next,
        run: {
          ...run,
          phase: next.phase === 'midChoice' ? 'midChoice' : run.phase === 'midChoice' ? 'combat' : run.phase,
          player: { ...run.player, energy: next.energy, hp: next.player.hp },
        },
      });
      // 大招可能直接终结战斗：进入终结演出，播完再结算
      if (next.phase === 'won' || next.phase === 'lost') beginOutro(next);
    },

    chooseMidBattle: (index) => {
      const c = get().combat;
      const run = get().run;
      // 终结演出期间锁定嘴炮，严禁重复结算
      if (!c || !run || get().outro) return;
      const next = applyMidChoice(c, index);
      if (next === c) return;
      const opt = c.midOptions[index];
      set({
        combat: next,
        run: pushLog({ ...run, phase: 'combat' }, `🗣️ 战中嘴炮：${c.midLine} → 你选择「${opt?.text ?? ''}」（${opt?.desc ?? ''}）`, 'combat'),
      });
      if (next.phase === 'won' || next.phase === 'lost') beginOutro(next);
    },

    useConsumable: (index) => {
      const s = get();
      const run = s.run;
      if (!run || run.phase === 'dead' || run.phase === 'victory') return;
      const id = run.player.consumables[index];
      if (!id) return;

      // 战斗中使用
      if (s.combat) {
        if (s.outro || s.combat.phase !== 'running') return;
        const res = useConsumableInCombat(s.combat, id);
        if (res.combat === s.combat) return;
        playSfx('consumable');
        const nextList = run.player.consumables.filter((_, i) => i !== index);
        const nextBonus = {
          ...run.bonus,
          hp: (run.bonus.hp ?? 0) + (res.permHp ?? 0),
          atk: (run.bonus.atk ?? 0) + (res.permAtk ?? 0),
        };
        let nextRun: RunState = {
          ...run,
          bonus: nextBonus,
          phase: res.combat.phase === 'midChoice' ? 'midChoice' : run.phase,
          player: {
            ...run.player,
            hp: res.combat.player.hp,
            energy: res.combat.energy,
            consumables: nextList,
            consumablesUsed: (run.player.consumablesUsed ?? 0) + 1,
            maxSingleHit: Math.max(run.player.maxSingleHit ?? 0, res.combat.maxSingleHit ?? 0),
          },
        };
        nextRun = pushLog(nextRun, res.log, 'combat');
        set({ combat: res.combat, run: nextRun });
        if (res.combat.phase === 'won' || res.combat.phase === 'lost') beginOutro(res.combat);
        return;
      }

      // 局外探索阶段使用
      const res = useConsumableOutOfCombat(run, index);
      if (!res.used) {
        commit(pushLog(run, res.log, 'normal'));
        return;
      }
      playSfx('consumable');
      commit(res.run);
    },

    discardConsumable: (index) => {
      const s = get();
      const run = s.run;
      if (!run || s.combat || run.phase === 'dead' || run.phase === 'victory') return;
      playSfx('click');
      commit(discardConsumableAction(run, index));
    },

    skipOutro: () => {
      if (!get().outro) return;
      finishOutro();
    },

    chooseLoot: (index) => {
      const run = get().run;
      if (!run || run.phase !== 'loot') return;
      const offer = run.lootOffers[index];
      if (!offer) return;
      const world = getWorld(run.worldId);
      let next: RunState = { ...run, phase: 'explore', lootOffers: [], returnPhase: 'explore' };
      if (offer.kind === 'heal') {
        playSfx('heal');
        const amount = Math.round(getStats(next).maxHp * ((offer.amount ?? 30) / 100));
        next = healPlayer(next, amount, `🎁 ${world.healName}：回复 ${amount} HP`);
      } else if (offer.item) {
        playSfx('loot');
        next = acquireItem(next, { kind: 'equipment', instance: offer.item });
        get().unlockCodex('items', offer.item.baseId);
      } else if (offer.relicId) {
        playSfx('loot');
        next = acquireItem(next, { kind: 'relic', relicId: offer.relicId });
        get().unlockCodex('items', offer.relicId);
      }
      set({ drawerTab: null });
      commit(next);
    },

    resolveEquipment: (decision) => {
      const run = get().run;
      if (!run || run.phase !== 'equipDecision' || !run.pendingItem) return;
      const baseId = grantBaseId(run.pendingItem);
      if (!baseId) {
        commit({ ...run, phase: run.returnPhase, pendingItem: null });
        return;
      }
      let next = resolveEquipDecision(run, decision);
      if (decision === 'replace') get().unlockCodex('items', baseId);
      // 回到探索时刷新可点击格（地图可能在商店期间变化）
      if (next.phase === 'explore') {
        next = withGrid(next, updateReachable(next.maps[next.floor - 1], next.player.x, next.player.y));
      }
      set({ drawerTab: null });
      commit(next);
    },

    // ------------------------------------------------------------------ 事件
    openEvent: (pool, baseRun, eventId) => {
      const run = baseRun ?? get().run;
      if (!run) return;
      const evt = eventId ? eventById(eventId) : pickEvent(pool, contextOf(run));
      const p = run.player;
      if (!evt) {
        set({ drawerTab: null });
        commit(resolveEmptyTile(run, { x: p.x, y: p.y, type: 'empty', state: 'revealed' }));
        return;
      }
      const isBoss = (evt.pool ?? 'event') === 'boss';
      let next: RunState = { ...run, phase: 'event', currentEvent: evt, shopOffers: [] };
      next = pushLog(next, `${pool === 'trap' ? '‼ 位面陷阱' : isBoss ? '👑 Boss 门前' : '❓ 触发奇遇'}「${evt.title}」`, pool === 'trap' ? 'danger' : 'event');
      // 上局被本位面 Boss 干掉：Boss 主动嘲讽
      if (isBoss && run.player.flags.includes('memory_boss_grudge') && !run.player.flags.includes('boss_retorted')) {
        const world = getWorld(run.worldId);
        const boss = getEnemy(world.bossId);
        next = pushLog(next, `💢 ${boss?.name ?? 'Boss'}：「${world.bossTaunt}」`, 'danger');
      }
      set({ drawerTab: null });
      commit(next);
    },

    chooseEvent: (choiceId) => {
      const run = get().run;
      const evt = run?.currentEvent;
      if (!run || !evt || run.phase !== 'event') return;
      const choice = evt.choices.find((c) => c.id === choiceId);
      if (!choice || !choiceAvailable(choice, run).ok || choiceHidden(choice, run)) return;
      const p = run.player;
      const res = resolveChoice(run, evt, choice);
      let next = res.run;
      get().unlockCodex('events', evt.id);
      if (res.recruited) {
        playSfx('companion');
        get().unlockCodex('companions', res.recruited);
      } else if (res.grantedBase) {
        playSfx('loot');
      } else {
        playSfx('click');
      }
      if (res.grantedBase) get().unlockCodex('items', res.grantedBase);
      if (res.rolled) next = pushLog(next, res.success ? '✦ 检定成功！' : '✗ 检定失败……', res.success ? 'good' : 'danger');
      if (next.phase === 'dead') {
        set({ drawerTab: null });
        commit(next);
        return;
      }
      // 多步博弈：直接进入下一个事件
      if (res.nextEventId) {
        const nx = eventById(res.nextEventId);
        if (nx) {
          next = { ...next, phase: 'event', currentEvent: nx, shopOffers: [] };
          next = pushLog(next, `❓ 「${nx.title}」`, 'event');
          set({ drawerTab: null });
          commit(next);
          return;
        }
      }
      next = evt.keepTile ? revealTile(next, p.x, p.y) : clearTile(next, p.x, p.y);
      next = { ...next, currentEvent: null, shopOffers: [] };
      if (res.battleEnemyId) {
        const debuffs = (evt.pool ?? 'event') === 'boss' ? bossDebuffsFromFlags(next) : [];
        get().startBattle(res.battleEnemyId, false, debuffs, next);
        return;
      }
      if (next.phase === 'equipDecision') {
        set({ drawerTab: null });
        commit(next);
        return;
      }
      next = { ...next, phase: 'explore' };
      set({ drawerTab: null });
      commit(next);
    },

    // ------------------------------------------------------------------ 商店
    openShop: (baseRun) => {
      const run = baseRun ?? get().run;
      if (!run) return;
      let next: RunState = { ...run, phase: 'shop', shopOffers: generateShopOffers(run.player, run.floor, run.worldId), currentEvent: null };
      next = pushLog(next, flavorOf(run.worldId).shopEnter, 'system');
      set({ drawerTab: null });
      commit(next);
    },

    buyShop: (offerId) => {
      const run = get().run;
      if (!run || run.phase !== 'shop') return;
      const offer = run.shopOffers.find((o) => o.id === offerId);
      if (!offer || offer.sold) return;
      if (offer.kind === 'consumable' && run.player.consumables.length >= CONSUMABLE_MAX) {
        commit(pushLog(run, `🎒 随身道具栏已满（${CONSUMABLE_MAX}/${CONSUMABLE_MAX}），请先使用或出售后再购买！`, 'normal'));
        return;
      }
      const price = shopPriceOf(offer.price, run.player, { heat: run.heat, dailyMod: run.dailyMod });
      if (run.player.gold < price) return;
      const cur = currencyName(run);
      let next: RunState = {
        ...run,
        player: {
          ...run.player,
          gold: run.player.gold - price,
          goldSpent: (run.player.goldSpent ?? 0) + price,
        },
      };
      if (offer.kind === 'item' && offer.item) {
        playSfx('loot');
        next = acquireItem(next, { kind: 'equipment', instance: offer.item });
        get().unlockCodex('items', offer.item.baseId);
      } else if (offer.kind === 'item' && offer.relicId) {
        playSfx('loot');
        next = acquireItem(next, { kind: 'relic', relicId: offer.relicId });
        get().unlockCodex('items', offer.relicId);
      } else if (offer.kind === 'consumable' && offer.consumableId) {
        playSfx('loot');
        next = acquireConsumable(next, offer.consumableId).run;
      } else if (offer.kind === 'heal') {
        playSfx('heal');
        next = healPlayer(next, Math.round(getStats(next).maxHp * 0.35), `☕ ${getWorld(run.worldId).healNameBig}：回复 35% HP`);
      } else {
        playSfx('loot');
        next = addEnergy(next, 50);
        next = pushLog(next, `🥤 ${getWorld(run.worldId).drinkName}：大招能量 +50`, 'good');
      }
      next = { ...next, shopOffers: next.shopOffers.map((o) => (o.id === offerId ? { ...o, sold: true } : o)) };
      next = pushLog(next, `🛒 花费 ${price} ${cur}购入「${offer.label || grantName(next.pendingItem)}」`, 'loot');
      set({ drawerTab: null });
      commit(next);
    },

    rerollShop: () => {
      const run = get().run;
      if (!run || run.phase !== 'shop') return;
      const res = rerollShopOffers(run);
      if (!res.ok) return;
      playSfx('click');
      commit(res.run);
    },

    leaveShop: () => {
      const run = get().run;
      if (!run || run.phase !== 'shop') return;
      const p = run.player;
      let next: RunState = { ...run, phase: 'explore', shopOffers: [] };
      next = revealTile(next, p.x, p.y);
      next = pushLog(next, flavorOf(run.worldId).shopLeave, 'normal');
      commit(next);
    },

    quitRun: () => {
      stopCombatLoop();
      const run = get().run;
      if (!run) return;
      let next: RunState = { ...run, phase: 'dead', deathSource: 'quit', currentEvent: null };
      next = pushLog(next, '你提桶跑路了。桶里装着半杯冰美式和没写完的周报。', 'danger');
      set({ combat: null, drawerTab: null });
      commit(next);
    },
  };
});
