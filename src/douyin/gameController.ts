// =============================================================================
// 抖音小游戏纯 TS 状态控制器（零 React / DOM 依赖）
// -----------------------------------------------------------------------------
// 100% 复用 src/engine/* 与 src/data/* 全部核心逻辑，额外支持「局内自动存档续玩」。
// =============================================================================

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
import { TOTAL_FLOORS } from '../engine/types';
import { BASE_PLAYER, CONSUMABLE_MAX, getHeatLevel } from '../engine/config';
import { getStorage, STORAGE_KEYS } from '../platform/storage';
import { canClickTile, cloneGrid, findStart, generateAllFloors, updateReachable } from '../engine/mapGenerator';
import { applyMidChoice, castUlt as castUltEngine, createCombat, tickCombat, useConsumableInCombat } from '../engine/combatEngine';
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
import {
  appraiseGrants,
  blindBoxEquipment,
  generateLootOffers,
  generateShopOffers,
  grantBaseId,
  hasAppraiser,
  shopPriceOf,
  withChaosBox,
} from '../engine/loot';
import { chaosIntrudes, setChaosMode } from '../engine/chaosMode';
import { getItem } from '../data/items';
import { enemyGold, getEnemy } from '../data/enemies';
import { pickChaosEnemyId } from '../data/chaosMemePack';
import { getWorld, WORLD_IDS } from '../data/worlds';
import { flavorOf, pickLine } from '../data/flavor';
import { getOrigin, isOriginUnlocked } from '../data/origins';
import { getDailyChallenge, getDailyModifier, todayDateKey } from '../data/dailyModifiers';

const ACTIVE_RUN_KEY = 'mvr_active_run_v1';
const SIDEBAR_CLAIM_KEY = 'mvr_sidebar_claim_v1';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export type Screen = 'title' | 'intro' | 'run';
export type MetaTab = 'talents' | 'codex' | 'achievements' | null;
export type CodexTab = 'items' | 'endings' | 'companions' | 'deaths';
export type DrawerTab = 'equipment' | 'relics' | 'synergy' | 'companion' | 'consumables' | null;
export type StartMode = 'random' | 'direct';

export interface IntroState {
  worldId: WorldId;
  mode: StartMode;
  isDaily?: boolean;
  dailyDate?: string | null;
  dailyMod?: DailyModifierId | null;
  startedAt: number;
}

function loadMeta(): MetaState {
  return normalizeMeta(getStorage().get<Partial<MetaState>>(STORAGE_KEYS.meta));
}

function normalizeActiveRun(saved: RunState): RunState {
  return {
    ...saved,
    heat: saved.heat ?? 0,
    dailyDate: saved.dailyDate ?? null,
    dailyMod: saved.dailyMod ?? null,
    newAchievements: Array.isArray(saved.newAchievements) ? saved.newAchievements : [],
    player: {
      ...saved.player,
      origin: saved.player.origin ?? 'worker',
      consumables: Array.isArray(saved.player.consumables) ? saved.player.consumables : [],
      shopRerollsLeft: saved.player.shopRerollsLeft ?? 0,
      maxSingleHit: saved.player.maxSingleHit ?? 0,
      goldSpent: saved.player.goldSpent ?? 0,
      consumablesUsed: saved.player.consumablesUsed ?? 0,
      tookBossDamage: saved.player.tookBossDamage ?? false,
    },
  };
}

function bossDebuffsFromFlags(run: RunState): string[] {
  return Object.entries(BOSS_DEBUFF_FLAGS)
    .filter(([flag]) => run.player.flags.includes(flag))
    .map(([, d]) => d);
}

function endingFromDebuffs(debuffs: string[], worldId: WorldId): EndingKind {
  for (const [d, ending] of DEBUFF_ENDINGS) if (debuffs.includes(d)) return ending;
  return getWorld(worldId).endings.normal;
}

function revealLineFor(tile: MapTile, worldId: WorldId): string {
  const fl = flavorOf(worldId);
  if (tile.type === 'empty') return fl.reveal.empty[0] ?? '';
  const name = getEnemy(tile.payloadId)?.name ?? '未知生物';
  return pickLine(fl.reveal[tile.type], '').replace('{name}', name);
}

export class DouyinGameController {
  screen: Screen = 'title';
  intro: IntroState | null = null;
  meta: MetaState;
  run: RunState | null = null;
  combat: CombatState | null = null;
  outro: OutroState | null = null;
  metaTab: MetaTab = null;
  codexTab: CodexTab = 'items';
  drawerTab: DrawerTab = null;
  speed: 1 | 2 = 1;
  autoPaused = false;
  manualPaused = false;
  showStarterCompanionStory = false;
  toast = '';
  toastUntil = 0;
  hasSavedRun = false;
  /** 抖音侧边栏复访必接能力状态 */
  sidebarAvailable = false;
  fromSidebar = false;
  showSidebarModal = false;

  onVibrate?: (kind?: 'light' | 'medium') => void;
  onNavigateToSidebar?: () => void;

  constructor() {
    this.meta = loadMeta();
    setChaosMode(this.meta.chaosMode);
    this.hasSavedRun = !!getStorage().get<RunState>(ACTIVE_RUN_KEY);
  }

  showToast(msg: string, durationMs = 2200): void {
    this.toast = msg;
    this.toastUntil = Date.now() + durationMs;
  }

  setSidebarStatus(available: boolean, fromSidebar: boolean): void {
    this.sidebarAvailable = available;
    this.fromSidebar = fromSidebar;
  }

  isSidebarClaimedToday(): boolean {
    return getStorage().get<string>(SIDEBAR_CLAIM_KEY) === todayKey();
  }

  claimSidebarReward(): boolean {
    if (!this.fromSidebar) {
      this.showToast('请先从抖音首页侧边栏进入小游戏再领取！');
      return false;
    }
    if (this.isSidebarClaimedToday()) {
      this.showToast('今日侧边栏福利已领取，明天再来！');
      return false;
    }
    getStorage().set(SIDEBAR_CLAIM_KEY, todayKey());
    this.meta = { ...this.meta, memePoints: this.meta.memePoints + 50 };
    this.saveMeta();
    this.showSidebarModal = false;
    this.onVibrate?.('medium');
    this.showToast('🎁 侧边栏复访奖励：梗能量 +50！');
    return true;
  }

  goToSidebar(): void {
    this.showSidebarModal = false;
    if (this.onNavigateToSidebar) {
      this.onNavigateToSidebar();
    } else {
      this.showToast('请在抖音 App 首页侧边栏重新进入领取');
    }
  }

  private saveMeta(): void {
    getStorage().set(STORAGE_KEYS.meta, this.meta);
  }

  private saveActiveRun(): void {
    if (!this.run || this.run.phase === 'dead' || this.run.phase === 'victory') {
      getStorage().remove(ACTIVE_RUN_KEY);
      this.hasSavedRun = false;
      return;
    }
    // 战斗中断档时安全回到探索态，避免恢复后状态不一致
    const safeRun: RunState =
      this.run.phase === 'combat' || this.run.phase === 'midChoice'
        ? { ...this.run, phase: 'explore' }
        : this.run;
    getStorage().set(ACTIVE_RUN_KEY, safeRun);
    this.hasSavedRun = true;
  }

  private commit(next: RunState): void {
    if ((next.phase === 'dead' || next.phase === 'victory') && !next.settled) {
      const prevMeta = this.meta;
      const settlement = calcMemePoints(next);
      const { meta: nextMeta, newAchievements } = settleRunMeta(prevMeta, next, settlement);
      const firstClear = next.phase === 'victory' && !prevMeta.starterCompanionUnlocked && nextMeta.starterCompanionUnlocked;
      this.meta = nextMeta;
      this.saveMeta();
      this.run = { ...next, settled: true, settlement, newAchievements: newAchievements.map((a) => a.id) };
      this.combat = null;
      this.outro = null;
      this.drawerTab = null;
      if (firstClear) this.showStarterCompanionStory = true;
      if (newAchievements.length > 0) {
        this.onVibrate?.('medium');
        this.showToast(`🏆 解锁 ${newAchievements.length} 项新成就！`, 2800);
      }
      this.saveActiveRun();
      return;
    }
    this.run = next;
    this.saveActiveRun();
  }

  unlockCodex(kind: keyof MetaState['codex'], id: string): void {
    if (this.meta.codex[kind].includes(id)) return;
    this.meta = {
      ...this.meta,
      codex: { ...this.meta.codex, [kind]: [...this.meta.codex[kind], id] },
    };
    this.saveMeta();
  }

  setChaosMode(on: boolean): void {
    setChaosMode(on);
    this.meta = { ...this.meta, chaosMode: on };
    this.saveMeta();
  }

  setAutoPaused(paused: boolean): void {
    this.autoPaused = paused;
    if (paused) this.saveActiveRun();
  }

  togglePause(): void {
    this.manualPaused = !this.manualPaused;
  }

  toggleSpeed(): void {
    this.speed = this.speed === 1 ? 2 : 1;
  }

  goTitle(): void {
    this.saveActiveRun();
    this.screen = 'title';
    this.intro = null;
    this.combat = null;
    this.outro = null;
    this.drawerTab = null;
    this.metaTab = null;
    this.manualPaused = false;
  }

  selectOrigin(id: OriginId): boolean {
    if (!isOriginUnlocked(id, this.meta)) {
      this.showToast(`🔒 ${getOrigin(id).unlockHint}`);
      return false;
    }
    this.meta = { ...this.meta, selectedOrigin: id };
    this.saveMeta();
    return true;
  }

  selectHeat(level: number): void {
    const clamped = Math.max(0, Math.min(5, Math.floor(level)));
    this.meta = { ...this.meta, selectedHeat: clamped };
    this.saveMeta();
  }

  startDailyRun(): void {
    const spec = getDailyChallenge(todayDateKey(), WORLD_IDS);
    this.screen = 'intro';
    this.intro = {
      worldId: spec.worldId,
      mode: 'direct',
      isDaily: true,
      dailyDate: spec.dateKey,
      dailyMod: spec.modId,
      startedAt: performance.now(),
    };
    this.run = null;
    this.combat = null;
    this.outro = null;
    this.metaTab = null;
    this.drawerTab = null;
    this.showStarterCompanionStory = false;
  }

  resumeSavedRun(): boolean {
    const saved = getStorage().get<RunState>(ACTIVE_RUN_KEY);
    if (!saved || saved.phase === 'dead' || saved.phase === 'victory') {
      this.hasSavedRun = false;
      return false;
    }
    this.run = normalizeActiveRun(saved);
    this.combat = null;
    this.outro = null;
    this.drawerTab = null;
    this.metaTab = null;
    this.screen = 'run';
    return true;
  }

  startIntro(mode: StartMode, worldId?: WorldId): void {
    const direct = mode === 'direct' && !!worldId && worldUnlocked(this.meta, worldId);
    if (mode === 'direct' && !direct) {
      this.showToast('🔒 随机撞大运进入一次后解锁自选！');
      return;
    }
    const target: WorldId = direct && worldId ? worldId : pickRandomWorld(this.meta);
    this.screen = 'intro';
    this.intro = { worldId: target, mode: direct ? 'direct' : 'random', isDaily: false, dailyDate: null, dailyMod: null, startedAt: performance.now() };
    this.run = null;
    this.combat = null;
    this.outro = null;
    this.metaTab = null;
    this.drawerTab = null;
    this.showStarterCompanionStory = false;
  }

  finishIntro(): void {
    if (this.screen !== 'intro' || !this.intro) return;
    const { worldId, mode, isDaily, dailyDate, dailyMod } = this.intro;
    this.intro = null;
    const daily = isDaily && dailyDate && dailyMod ? { dateKey: dailyDate, modId: dailyMod } : null;
    this.newRun(worldId, mode, daily);
  }

  newRun(worldId: WorldId, mode: StartMode, daily: { dateKey: string; modId: DailyModifierId } | null = null): void {
    const world = getWorld(worldId);
    const cur = world.currency;
    const maps = generateAllFloors(world);
    const start = findStart(maps[0]);
    const bonus = talentStatBonus(this.meta.talents);
    const relic = startingRelic(this.meta.talents, worldId);
    const starterComp = this.meta.starterCompanionUnlocked ? 'cyber_dog' : null;
    const origin: OriginId = isOriginUnlocked(this.meta.selectedOrigin, this.meta) ? this.meta.selectedOrigin : 'worker';
    const heat = daily ? 0 : Math.max(0, Math.min(5, this.meta.selectedHeat ?? 0));
    const empty = createEmptyRun(worldId, {
      origin,
      heat,
      dailyDate: daily?.dateKey ?? null,
      dailyMod: daily?.modId ?? null,
    });

    let run: RunState = {
      ...empty,
      maps,
      bonus,
      player: {
        ...empty.player,
        x: start.x,
        y: start.y,
        gold: startingGold(this.meta.talents, BASE_PLAYER.gold),
        relics: relic ? [relic] : [],
        companion: starterComp,
      },
    };

    const mem = this.meta.lastRunMemory;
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

    let boxLine = '';
    if (mode === 'random' && !daily) {
      if (Math.random() < 0.5) {
        const amount = 20 + Math.floor(Math.random() * 11);
        run = addGold(run, amount);
        boxLine = `🎁 起手盲盒：${cur} +${amount}！开门红！`;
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
          boxLine = `🎁 起手盲盒：皱巴巴的 20 ${cur}。`;
        }
      }
    }

    run = applyRunStartPerks(run, this.meta.talents);
    run = enterFloor(run, 1);

    const originDef = getOrigin(origin);
    run = pushLog(run, `🎭 出身「${originDef.name}」：${originDef.title}`, 'system');
    if (heat > 0) {
      const hd = getHeatLevel(heat);
      run = pushLog(run, `🔥 内卷难度 Lv.${hd.level}「${hd.name}」`, 'danger');
    }
    if (daily) {
      const dm = getDailyModifier(daily.modId);
      run = pushLog(run, `📅 每日挑战（${daily.dateKey}）词缀「${dm?.emoji ?? ''} ${dm?.name ?? daily.modId}」`, 'synergy');
    }
    if (boxLine) run = pushLog(run, boxLine, 'loot');
    if (starterComp) run = pushLog(run, '🐕 眼神清澈的赛博大黄摇着尾巴跟了上来：「汪！」', 'meme');
    if (relic) run = pushLog(run, `🌟 天选玩梗人：开局获赠「${getItem(relic)?.name}」`, 'loot');
    for (const line of memoryNotes) run = pushLog(run, line, 'meme');

    this.screen = 'run';
    this.combat = null;
    this.outro = null;
    this.drawerTab = null;
    this.metaTab = null;
    this.manualPaused = false;
    this.commit(run);
  }

  upgradeTalent(id: string): boolean {
    const next = upgradeTalentCalc(this.meta, id);
    if (!next) return false;
    this.meta = next;
    this.saveMeta();
    return true;
  }

  // ------------------------------------------------------------------ 地图探索
  clickTile(x: number, y: number): void {
    const run = this.run;
    if (!run || run.phase !== 'explore') return;
    const grid = run.maps[run.floor - 1];
    const p = run.player;
    if (!canClickTile(grid, p.x, p.y, x, y)) return;
    const tile = grid[y][x];
    const world = getWorld(run.worldId);
    let g = cloneGrid(grid);
    let next: RunState = { ...run, player: { ...p, x, y } };

    if (tile.state === 'reachable') {
      g[y][x] = { ...tile, state: 'revealed' };
      next = { ...next, player: { ...next.player, tilesExplored: next.player.tilesExplored + 1 } };
      const line = revealLineFor(tile, run.worldId);
      if (line) next = pushLog(next, line, tile.type === 'trap' ? 'danger' : 'normal');
      if (tile.type !== 'monster' && tile.type !== 'elite') next = companionOnExplore(next);
    }
    g = updateReachable(g, x, y);
    next = withGrid(next, g);
    const cur = next.maps[next.floor - 1][y][x];
    if (cur.state === 'cleared') {
      this.commit(next);
      return;
    }

    switch (cur.type) {
      case 'monster':
      case 'elite': {
        let enemyId = cur.payloadId ?? world.monsterIds[0];
        let isElite = cur.type === 'elite';
        if (chaosIntrudes() || (run.dailyMod === 'daily_chaos_max' && Math.random() < 0.25)) {
          enemyId = pickChaosEnemyId();
          isElite = true;
          next = pushLog(next, '🌀 次元裂缝裂开！一只抽象乱入精英怪踩着弹幕走了出来……', 'danger');
        }
        this.startBattle(enemyId, isElite, [], next);
        return;
      }
      case 'event':
      case 'trap':
        this.openEvent(cur.type === 'trap' ? 'trap' : 'event', next);
        return;
      case 'shop':
        this.openShop(next);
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
    this.drawerTab = null;
    this.commit(next);
  }

  descend(): void {
    const run = this.run;
    if (!run || run.phase !== 'stairs') return;
    if (run.floor >= TOTAL_FLOORS) {
      this.openEvent('boss', run, getWorld(run.worldId).bossPreEventId);
      return;
    }
    const nextFloor = run.floor + 1;
    const start = findStart(run.maps[nextFloor - 1]);
    let next: RunState = {
      ...run,
      floor: nextFloor,
      phase: 'explore',
      player: { ...run.player, x: start.x, y: start.y },
    };
    next = enterFloor(next, nextFloor);
    this.commit(next);
  }

  stayHere(): void {
    const run = this.run;
    if (!run || run.phase !== 'stairs') return;
    this.commit({ ...run, phase: 'explore' });
  }

  // ------------------------------------------------------------------ 战斗循环
  startBattle(enemyId: string, isElite: boolean, bossDebuffs: string[] = [], baseRun?: RunState): void {
    const run = baseRun ?? this.run;
    if (!run) return;
    const stats = getStats(run);
    const enemy = getEnemy(enemyId);
    const combat = createCombat(run.player, stats, enemyId, isElite || !!enemy?.chaos, run.floor, bossDebuffs, null, {
      heat: run.heat,
      dailyMod: run.dailyMod,
      origin: run.player.origin,
    });
    this.unlockCodex('enemies', enemyId);
    let next: RunState = {
      ...run,
      phase: combat.phase === 'midChoice' ? 'midChoice' : 'combat',
      currentEvent: null,
      deathSource: enemyId,
    };
    if (enemy) next = pushLog(next, `⚔ 遭遇「${enemy.name}」：${enemy.trait}`, 'danger');
    this.combat = combat;
    this.outro = null;
    this.drawerTab = null;
    this.commit(next);
    if (combat.phase === 'won' || combat.phase === 'lost') this.beginOutro(combat);
  }

  tick(dt: number): void {
    if (this.screen !== 'run' || !this.combat || !this.run) return;
    if (this.autoPaused || this.manualPaused || dt <= 0) return;
    const effDt = Math.min(0.25, dt) * this.speed;

    if (this.outro) {
      const elapsed = this.outro.elapsed + effDt;
      if (elapsed >= this.outro.duration) {
        this.finishOutro();
        return;
      }
      this.outro = { ...this.outro, elapsed };
      return;
    }

    if (this.combat.phase === 'won' || this.combat.phase === 'lost') {
      this.beginOutro(this.combat);
      return;
    }
    if (this.combat.phase !== 'running') return;
    const next = tickCombat(this.combat, effDt);
    this.combat = next;
    this.run = {
      ...this.run,
      phase: next.phase === 'midChoice' ? 'midChoice' : this.run.phase === 'midChoice' ? 'combat' : this.run.phase,
      player: { ...this.run.player, hp: next.player.hp, energy: next.energy },
    };
    if (next.phase === 'won' || next.phase === 'lost') this.beginOutro(next);
  }

  private beginOutro(c: CombatState): void {
    if (this.outro) return;
    const kind = c.phase === 'won' ? 'won' : 'lost';
    this.outro = {
      kind,
      elapsed: 0,
      duration: kind === 'lost' ? 1.5 : c.isBoss ? 1.6 : 1.1,
      bannerAt: kind === 'lost' ? 0.5 : 0.6,
      boss: c.isBoss,
    };
    this.onVibrate?.(c.isBoss ? 'medium' : 'light');
  }

  skipOutro(): void {
    if (!this.outro) return;
    this.finishOutro();
  }

  private finishOutro(): void {
    if (!this.outro) return;
    const kind = this.outro.kind;
    this.outro = null;
    if (kind === 'won') this.onBattleWon();
    else this.onBattleLost();
  }

  private onBattleWon(): void {
    const c = this.combat;
    const run = this.run;
    if (!c || !run) return;
    const enemy = getEnemy(c.enemyId);
    const world = getWorld(run.worldId);
    const cur = world.currency;
    const { mul, notes } = battleGoldNotes(run);
    const gold = Math.round((enemyGold(enemy ?? getEnemy(world.monsterIds[0])!, c.floor, c.isElite) + c.goldGained) * mul);
    const p = run.player;
    const maxHp = getStats(run).maxHp;
    const healPct = postBattleHealPct(run);
    const extraHeal = healPct > 0 ? Math.round(maxHp * healPct) : 0;
    const healedHp = Math.min(maxHp, c.player.hp + extraHeal);

    let next: RunState = {
      ...run,
      player: {
        ...p,
        hp: healedHp,
        gold: p.gold + gold,
        energy: c.energy,
        kills: p.kills + 1,
        elitesKilled: p.elitesKilled + (c.isElite ? 1 : 0),
        bossesKilled: p.bossesKilled + (c.isBoss ? 1 : 0),
        damageDealt: p.damageDealt + c.damageDealt,
        maxSingleHit: Math.max(p.maxSingleHit ?? 0, c.maxSingleHit ?? 0),
        tookBossDamage: p.tookBossDamage || (c.isBoss && c.tookDamage),
      },
    };
    next = clearTile(next, p.x, p.y);
    next = pushLog(next, `🏆 击败「${enemy?.name ?? '敌人'}」！获得 ${gold} ${cur}`, 'good');
    for (const n of notes) next = pushLog(next, n, 'loot');
    if (enemy?.defeatLine) next = pushLog(next, `「${enemy.defeatLine}」`, 'meme');
    if (extraHeal > 0) next = pushLog(next, `🍜 战后回血 ${extraHeal} HP`, 'good');
    const dog = dogPickup(run);
    if (dog) {
      next = addGold(next, dog.amount);
      next = pushLog(next, `${dog.line} ${cur}`, 'meme');
    }

    this.combat = null;
    if (c.isBoss) {
      const ending = endingFromDebuffs(c.bossDebuffs, next.worldId);
      this.commit({ ...next, phase: 'victory', ending });
      return;
    }

    let offers = generateLootOffers(next.player, c.floor, next.worldId, c.isElite, false, { dailyMod: run.dailyMod });
    if (enemy?.chaos) {
      offers = withChaosBox(next.player, c.floor, offers);
      next = pushLog(next, '🎁 混沌盲盒掉落！次元裂缝的余韵凝成了一件抽象装备。', 'loot');
    }
    if (enemy?.winUpgrade) {
      const slots = (['weapon', 'armor', 'accessory'] as const).filter((s) => next.player.equipment[s]);
      if (slots.length > 0) {
        const slot = slots[Math.floor(Math.random() * slots.length)];
        const up = upgradeSlot(next, slot);
        if (up.ok) next = pushLog(up.run, `🔍 鉴宝升级：「${up.names.from}」→「${up.names.to}」`, 'good');
      }
    }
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
      if (app.gold > 0) next = addGold(next, app.gold);
    }
    this.commit({
      ...next,
      phase: 'loot',
      lootOffers: offers,
      lootSource: enemy?.chaos ? '🌀 次元裂缝混沌盲盒' : `${enemy?.name ?? '战利品'} 掉落`,
    });
  }

  private onBattleLost(): void {
    const c = this.combat;
    const run = this.run;
    if (!c || !run) return;
    let next: RunState = {
      ...run,
      phase: 'dead',
      deathSource: c.enemyId,
      player: {
        ...run.player,
        hp: 0,
        damageDealt: run.player.damageDealt + c.damageDealt,
        maxSingleHit: Math.max(run.player.maxSingleHit ?? 0, c.maxSingleHit ?? 0),
        tookBossDamage: run.player.tookBossDamage || (c.isBoss && c.tookDamage),
      },
    };
    next = pushLog(next, `💀 你倒在了「${c.enemy.name}」脚下……`, 'danger');
    this.combat = null;
    this.commit(next);
  }

  useConsumable(index: number): boolean {
    const run = this.run;
    if (!run || run.phase === 'dead' || run.phase === 'victory') return false;
    const id = run.player.consumables[index];
    if (!id) return false;

    if (this.combat) {
      if (this.outro || this.combat.phase !== 'running') return false;
      const res = useConsumableInCombat(this.combat, id);
      if (res.combat === this.combat) return false;
      this.onVibrate?.('light');
      const nextList = run.player.consumables.filter((_, i) => i !== index);
      const nextBonus = {
        ...run.bonus,
        hp: (run.bonus.hp ?? 0) + (res.permHp ?? 0),
        atk: (run.bonus.atk ?? 0) + (res.permAtk ?? 0),
      };
      this.combat = res.combat;
      this.run = pushLog(
        {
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
        },
        res.log,
        'combat',
      );
      if (res.combat.phase === 'won' || res.combat.phase === 'lost') this.beginOutro(res.combat);
      return true;
    }

    const res = useConsumableOutOfCombat(run, index);
    if (!res.used) {
      this.showToast(res.log);
      return false;
    }
    this.onVibrate?.('light');
    this.commit(res.run);
    return true;
  }

  discardConsumable(index: number): void {
    if (!this.run || this.combat || this.run.phase === 'dead' || this.run.phase === 'victory') return;
    this.commit(discardConsumableAction(this.run, index));
  }

  castUlt(): void {
    if (!this.combat || !this.run || this.outro) return;
    const next = castUltEngine(this.combat);
    if (next === this.combat) return;
    this.onVibrate?.('medium');
    this.combat = next;
    this.run = pushLog(
      {
        ...this.run,
        phase: next.phase === 'midChoice' ? 'midChoice' : this.run.phase,
        player: { ...this.run.player, hp: next.player.hp, energy: next.energy },
      },
      `⚡ 释放热梗大招「${next.ultName}」！`,
      'combat',
    );
    if (next.phase === 'won' || next.phase === 'lost') this.beginOutro(next);
  }

  chooseMidBattle(index: number): void {
    if (!this.combat || !this.run || this.outro) return;
    const opt = this.combat.midOptions[index];
    const next = applyMidChoice(this.combat, index);
    if (next === this.combat) return;
    this.combat = next;
    this.run = pushLog(
      { ...this.run, phase: 'combat' },
      `🗣️ 嘴炮：选择「${opt?.text ?? ''}」（${opt?.desc ?? ''}）`,
      'combat',
    );
    if (next.phase === 'won' || next.phase === 'lost') this.beginOutro(next);
  }

  chooseLoot(index: number): void {
    const run = this.run;
    if (!run || run.phase !== 'loot') return;
    const offer = run.lootOffers[index];
    if (!offer) return;
    const world = getWorld(run.worldId);
    let next: RunState = { ...run, phase: 'explore', lootOffers: [], returnPhase: 'explore' };
    if (offer.kind === 'heal') {
      const amount = Math.round(getStats(next).maxHp * ((offer.amount ?? 20) / 100));
      next = healPlayer(next, amount, `🎁 ${world.healName}：回复 ${amount} HP`);
    } else if (offer.item) {
      next = acquireItem(next, { kind: 'equipment', instance: offer.item });
      this.unlockCodex('items', offer.item.baseId);
    } else if (offer.relicId) {
      next = acquireItem(next, { kind: 'relic', relicId: offer.relicId });
      this.unlockCodex('items', offer.relicId);
    }
    this.drawerTab = null;
    this.commit(next);
  }

  resolveEquipment(decision: 'replace' | 'sell'): void {
    const run = this.run;
    if (!run || run.phase !== 'equipDecision' || !run.pendingItem) return;
    const baseId = grantBaseId(run.pendingItem);
    let next = resolveEquipDecision(run, decision);
    if (decision === 'replace' && baseId) this.unlockCodex('items', baseId);
    if (next.phase === 'explore') {
      next = withGrid(next, updateReachable(next.maps[next.floor - 1], next.player.x, next.player.y));
    }
    this.drawerTab = null;
    this.commit(next);
  }

  // ------------------------------------------------------------------ 事件与商店
  openEvent(pool: EventPool, baseRun?: RunState, eventId?: string): void {
    const run = baseRun ?? this.run;
    if (!run) return;
    const evt = eventId ? eventById(eventId) : pickEvent(pool, contextOf(run));
    const p = run.player;
    if (!evt) {
      this.commit(resolveEmptyTile(run, { x: p.x, y: p.y, type: 'empty', state: 'revealed' }));
      return;
    }
    const isBoss = (evt.pool ?? 'event') === 'boss';
    let next: RunState = { ...run, phase: 'event', currentEvent: evt, shopOffers: [] };
    next = pushLog(next, `${pool === 'trap' ? '‼ 陷阱' : isBoss ? '👑 Boss 门前' : '❓ 奇遇'}「${evt.title}」`, pool === 'trap' ? 'danger' : 'event');
    if (isBoss && run.player.flags.includes('memory_boss_grudge') && !run.player.flags.includes('boss_retorted')) {
      const world = getWorld(run.worldId);
      const boss = getEnemy(world.bossId);
      next = pushLog(next, `💢 ${boss?.name ?? 'Boss'}：「${world.bossTaunt}」`, 'danger');
    }
    this.drawerTab = null;
    this.commit(next);
  }

  chooseEvent(choiceId: string): void {
    const run = this.run;
    const evt = run?.currentEvent;
    if (!run || !evt || run.phase !== 'event') return;
    const choice = evt.choices.find((c) => c.id === choiceId);
    if (!choice || !choiceAvailable(choice, run).ok || choiceHidden(choice, run)) return;
    const p = run.player;
    const res = resolveChoice(run, evt, choice);
    let next = res.run;
    this.unlockCodex('events', evt.id);
    if (res.recruited) this.unlockCodex('companions', res.recruited);
    if (res.grantedBase) this.unlockCodex('items', res.grantedBase);
    if (res.rolled) next = pushLog(next, res.success ? '✦ 检定成功！' : '✗ 检定失败……', res.success ? 'good' : 'danger');
    if (next.phase === 'dead') {
      this.commit(next);
      return;
    }
    if (res.nextEventId) {
      const nx = eventById(res.nextEventId);
      if (nx) {
        next = { ...next, phase: 'event', currentEvent: nx, shopOffers: [] };
        next = pushLog(next, `❓ 「${nx.title}」`, 'event');
        this.commit(next);
        return;
      }
    }
    next = evt.keepTile ? revealTile(next, p.x, p.y) : clearTile(next, p.x, p.y);
    next = { ...next, currentEvent: null, shopOffers: [] };
    if (res.battleEnemyId) {
      const debuffs = (evt.pool ?? 'event') === 'boss' ? bossDebuffsFromFlags(next) : [];
      this.startBattle(res.battleEnemyId, false, debuffs, next);
      return;
    }
    if (next.phase === 'equipDecision') {
      this.commit(next);
      return;
    }
    this.commit({ ...next, phase: 'explore' });
  }

  openShop(baseRun?: RunState): void {
    const run = baseRun ?? this.run;
    if (!run) return;
    let next: RunState = {
      ...run,
      phase: 'shop',
      shopOffers: generateShopOffers(run.player, run.floor, run.worldId),
      currentEvent: null,
    };
    next = pushLog(next, flavorOf(run.worldId).shopEnter, 'system');
    this.drawerTab = null;
    this.commit(next);
  }

  buyShop(offerId: string): void {
    const run = this.run;
    if (!run || run.phase !== 'shop') return;
    const offer = run.shopOffers.find((o) => o.id === offerId);
    if (!offer || offer.sold) return;
    if (offer.kind === 'consumable' && run.player.consumables.length >= CONSUMABLE_MAX) {
      this.showToast(`🎒 道具栏已满（${CONSUMABLE_MAX}/${CONSUMABLE_MAX}），先用掉一个吧！`);
      return;
    }
    const price = shopPriceOf(offer.price, run.player, { heat: run.heat, dailyMod: run.dailyMod });
    if (run.player.gold < price) {
      this.showToast(`${currencyName(run)}不足！`);
      return;
    }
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
      next = acquireItem(next, { kind: 'equipment', instance: offer.item });
      this.unlockCodex('items', offer.item.baseId);
    } else if (offer.kind === 'item' && offer.relicId) {
      next = acquireItem(next, { kind: 'relic', relicId: offer.relicId });
      this.unlockCodex('items', offer.relicId);
    } else if (offer.kind === 'consumable' && offer.consumableId) {
      next = acquireConsumable(next, offer.consumableId).run;
    } else if (offer.kind === 'heal') {
      next = healPlayer(next, Math.round(getStats(next).maxHp * 0.35), `☕ ${getWorld(run.worldId).healNameBig}：回复 35% HP`);
    } else {
      next = addEnergy(next, 50);
      next = pushLog(next, `🥤 ${getWorld(run.worldId).drinkName}：大招能量 +50`, 'good');
    }
    next = { ...next, shopOffers: next.shopOffers.map((o) => (o.id === offerId ? { ...o, sold: true } : o)) };
    next = pushLog(next, `🛒 花费 ${price} ${cur}购入「${offer.label || grantName(next.pendingItem)}」`, 'loot');
    this.commit(next);
  }

  rerollShop(): boolean {
    const run = this.run;
    if (!run || run.phase !== 'shop') return false;
    const res = rerollShopOffers(run);
    if (!res.ok) {
      this.showToast(`${currencyName(run)}不足！`);
      return false;
    }
    this.onVibrate?.('light');
    this.commit(res.run);
    return true;
  }

  leaveShop(): void {
    const run = this.run;
    if (!run || run.phase !== 'shop') return;
    const p = run.player;
    let next: RunState = { ...run, phase: 'explore', shopOffers: [] };
    next = revealTile(next, p.x, p.y);
    next = pushLog(next, flavorOf(run.worldId).shopLeave, 'normal');
    this.commit(next);
  }

  quitRun(): void {
    const run = this.run;
    if (!run) return;
    let next: RunState = { ...run, phase: 'dead', deathSource: 'quit', currentEvent: null };
    next = pushLog(next, '你提桶跑路了。', 'danger');
    this.combat = null;
    this.outro = null;
    this.drawerTab = null;
    this.commit(next);
  }
}
