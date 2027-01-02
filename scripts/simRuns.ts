// =============================================================================
// 整局自动验证脚本：用 store 真实代码（zustand + 纯 TS 引擎）在 Node 里跑完整局
// -----------------------------------------------------------------------------
// 运行：npm run sim:runs                 （默认：每位面 God 40 局 + Mortal 100 局）
//      npx tsx scripts/simRuns.ts 20 40  （自定义局数；SIM_CHAOS=0 以 normal 模式跑对照）
// God 模式：属性拉满、优先走完连锁 / 隐藏结局 / 招募 / 回怼，验证全流程可达性与不变量；
// Mortal 模式：随机决策的凡人玩家，观察胜率 / 到达层数 / 死因分布（数值手感的粗参考）。
// 不变量：无异常、装备实例全部预算合格、结算只发生一次、结局与 flags 一致、上局记忆写入。
// =============================================================================

export {};

// ---- Node 下的浏览器 API 垫片：store 的 rAF 循环在此不驱动，改用 devPumpCombat 确定性步进 ----
(globalThis as unknown as { window: typeof globalThis }).window = globalThis;
(globalThis as unknown as { requestAnimationFrame: () => number }).requestAnimationFrame = () => 0;
(globalThis as unknown as { cancelAnimationFrame: () => void }).cancelAnimationFrame = () => {};
// 假 document：捕获 visibilitychange 监听器，用于验证「切后台自动暂停」的事件接线
const visibilityHandlers: (() => void)[] = [];
const fakeDocument = {
  hidden: false,
  addEventListener(type: string, fn: () => void) {
    if (type === 'visibilitychange') visibilityHandlers.push(fn);
  },
};
(globalThis as unknown as { document: typeof fakeDocument }).document = fakeDocument;

const { useGameStore, devPumpCombat, endingFromDebuffs, bossDebuffsFromFlags } = await import('../src/store/useGameStore');
const { choiceAvailable, choiceHidden } = await import('../src/engine/eventEngine');
const { auditInstance, generateItem } = await import('../src/engine/itemGenerator');
const {
  applyRunStartPerks,
  createEmptyRun,
  getStats,
  rerollShopOffers,
  shopRerollCost,
  useConsumableOutOfCombat,
} = await import('../src/engine/runActions');
const { computeStats, activeCombos } = await import('../src/engine/synergyCalc');
const { createCombat, castUlt, useConsumableInCombat } = await import('../src/engine/combatEngine');
const { COMBO_SYNERGIES, HEAT_LEVELS, getHeatLevel } = await import('../src/engine/config');
const { shopPriceOf } = await import('../src/engine/loot');
const { getItem, ALL_ITEMS } = await import('../src/data/items');
const { eventsOfWorld, ALL_EVENTS } = await import('../src/data/events');
const { DEFAULT_META, calcMemePoints, epitaphOf, normalizeMeta } = await import('../src/engine/metaSystem');
const { getCompanion, ALL_COMPANIONS } = await import('../src/data/companions');
const { WORLDS, WORLD_IDS, ALL_ENDINGS, endingInfo, healSpriteOf, drinkSpriteOf } = await import('../src/data/worlds');
const { CONSUMABLES } = await import('../src/data/consumables');
const { ORIGINS, isOriginUnlocked } = await import('../src/data/origins');
const { TALENTS } = await import('../src/data/talents');
const { ACHIEVEMENTS, checkAchievements } = await import('../src/data/achievements');
const { DAILY_MODIFIERS, getDailyChallenge } = await import('../src/data/dailyModifiers');
const { MAP_SIZE } = await import('../src/engine/types');
const chaosMode = await import('../src/engine/chaosMode');
const chaosPack = await import('../src/data/chaosMemePack');
const { getEnemy, ALL_ENEMIES, getEnemyStats } = await import('../src/data/enemies');
const { SPRITES, SPRITE_PALETTE, getSpriteSize } = await import('../src/render/pixelSprites');
type WorldId = (typeof WORLD_IDS)[number];
type EventChoice = import('../src/engine/types').EventChoice;
type GameEventDef = import('../src/engine/types').GameEventDef;
type MetaState = import('../src/engine/types').MetaState;
type RunState = import('../src/engine/types').RunState;

const args = process.argv.slice(2);
const GOD_RUNS = Number(args[0] ?? 40);
// v1.3：Mortal 默认 100 局/位面（通关率目标 50%–65%，样本量越大波动越小）
const MORTAL_RUNS = Number(args[1] ?? 100);
const STEP_LIMIT = 40000;
/** SIM_CHAOS=0 时以「文明打工人」模式跑（对照）；默认 chaos（与游戏默认一致） */
const CHAOS_ON = process.env.SIM_CHAOS !== '0';
chaosMode.setChaosMode(CHAOS_ON);
/** 终结演出观察计数：出现次数 / 时长异常 / 按钮锁定失败 */
const outroStats = { seen: 0, badDuration: 0, lockFail: 0 };

interface RunResult {
  world: WorldId;
  victory: boolean;
  ending: string;
  floor: number;
  deathSource: string | null;
  steps: number;
  events: string[];
  companion: string | null;
  flags: string[];
  errors: string[];
}

const rnd = Math.random;
const pick = <T,>(xs: T[]): T => xs[Math.floor(rnd() * xs.length)];
const pickOrNull = <T,>(xs: T[]): T | null => (xs.length > 0 ? pick(xs) : null);

/** God 策略：连锁 / 招募 / 回怼 优先，Boss 门前先用完所有准备项再开战（支持定向结局控制） */
function chooseGodChoice(
  evt: GameEventDef,
  run: ReturnType<typeof useGameStore.getState>['run'],
  opts?: { skipBossPrep?: boolean; preferBossFlag?: string },
): EventChoice | null {
  if (!run) return null;
  const avail = evt.choices.filter((c) => !choiceHidden(c, run) && choiceAvailable(c, run).ok);
  if (avail.length === 0) return null;
  const fight = avail.find((c) => c.onSuccess.startBattleEnemyId);
  if (evt.pool === 'boss') {
    const retort = avail.find((c) => c.id === 'retort');
    if (retort) return retort;
    if (opts?.skipBossPrep) return fight ?? avail[avail.length - 1];
    if (opts?.preferBossFlag) {
      const targetPrep = avail.find((c) => c.onSuccess.setFlag === opts.preferBossFlag);
      if (targetPrep) return targetPrep;
      return fight ?? avail[avail.length - 1];
    }
    const prep = avail.filter((c) => !c.onSuccess.startBattleEnemyId && c.id !== 'prepare');
    if (prep.length > 0) return prep[0];
    return fight ?? avail[avail.length - 1];
  }
  const prio = avail.find((c) => c.onSuccess.recruitCompanion || c.requiresFlag || c.requiresRelic || c.requiresItem || c.id === 'retort');
  return prio ?? pick(avail);
}

/**
 * BFS：沿已翻开（cleared / revealed）的格子行走，返回从玩家走向第一个满足目标条件格子的下一步。
 * 目标格本身可以是未翻开的格子（如相邻的隐藏格 / 出口）。
 */
type MapTileLike = { x: number; y: number; type: string; state: string };
function nextStepToward(
  grid: MapTileLike[][],
  p: { x: number; y: number },
  goal: (t: MapTileLike) => boolean,
): { x: number; y: number; type: string } | null {
  const key = (x: number, y: number) => y * MAP_SIZE + x;
  const startKey = key(p.x, p.y);
  const prev = new Map<number, number>([[startKey, -1]]);
  const queue = [startKey];
  const passable = (t: MapTileLike) => t.state === 'cleared' || t.state === 'revealed' || t.state === 'reachable';
  const firstStepOf = (node: number): { x: number; y: number; type: string } | null => {
    let n = node;
    while (prev.get(n) !== startKey && prev.get(n) !== -1) {
      if (prev.get(n) === undefined) return null;
      n = prev.get(n)!;
    }
    const t = grid[Math.floor(n / MAP_SIZE)][n % MAP_SIZE];
    return { x: n % MAP_SIZE, y: Math.floor(n / MAP_SIZE), type: t.type };
  };
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const cx = cur % MAP_SIZE;
    const cy = Math.floor(cur / MAP_SIZE);
    const here = grid[cy][cx];
    if (cur !== startKey && goal(here)) return firstStepOf(cur);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= MAP_SIZE || ny >= MAP_SIZE) continue;
      const n = grid[ny][nx];
      if (prev.has(key(nx, ny))) continue;
      if (goal(n)) {
        prev.set(key(nx, ny), cur);
        return firstStepOf(key(nx, ny));
      }
      if (!passable(n)) continue;
      prev.set(key(nx, ny), cur);
      queue.push(key(nx, ny));
    }
  }
  return null;
}

function playRun(
  world: WorldId,
  god: boolean,
  inject?: { flags?: string[]; relics?: string[]; gold?: number; memory?: unknown; skipBossPrep?: boolean; preferBossFlag?: string },
): RunResult {
  const res: RunResult = { world, victory: false, ending: 'none', floor: 1, deathSource: null, steps: 0, events: [], companion: '', flags: [], errors: [] };
  const st0 = useGameStore.getState();
  if (inject?.memory) useGameStore.setState({ meta: { ...st0.meta, lastRunMemory: inject.memory as never } });
  useGameStore.getState().startIntro('direct', world);
  useGameStore.getState().finishIntro();
  let run = useGameStore.getState().run;
  if (!run) {
    res.errors.push('newRun did not create run');
    return res;
  }
  if (god || inject) {
    const player = { ...run.player, gold: inject?.gold ?? (god ? 500 : run.player.gold), flags: [...run.player.flags, ...(inject?.flags ?? [])], relics: [...run.player.relics, ...(inject?.relics ?? [])] };
    useGameStore.setState({
      run: { ...run, bonus: god ? { ...run.bonus, hp: 900, atk: 60, def: 40, spd: 8 } : run.bonus, player: god ? { ...player, hp: 1000 } : player },
    });
  }

  const seenEvents = new Set<string>();
  const checkInvariants = (): void => {
    const r = useGameStore.getState().run;
    if (!r) return;
    for (const inst of Object.values(r.player.equipment)) {
      if (!inst) continue;
      const a = auditInstance(inst);
      if (!a.ok) res.errors.push(`bad instance ${inst.uid}: ${a.issues.join(',')}`);
    }
    // 战斗中 run.player.hp 只是战斗内血量的镜像（BGM 压制会临时抬高战斗内上限），战斗结束才会钳制回局外上限
    if (r.phase !== 'combat' && r.phase !== 'midChoice' && r.player.hp > getStats(r).maxHp && !god) {
      res.errors.push(`hp ${r.player.hp} > maxHp ${getStats(r).maxHp} @ ${r.worldId} f${r.floor} ${r.phase} relics=${r.player.relics.join(',')} eq=${Object.values(r.player.equipment).map((i) => i?.baseId ?? '-').join(',')}`);
    }
    if (r.player.gold < 0) res.errors.push('negative gold');
    if (r.phase === 'dead' && r.player.hp !== 0) res.errors.push('dead but hp > 0');
  };

  let steps = 0;
  const hist: string[] = [];
  const trace: string[] = [];
  while (steps++ < STEP_LIMIT) {
    const st = useGameStore.getState();
    run = st.run;
    if (!run) {
      res.errors.push('run is null');
      break;
    }
    if (god && run.phase !== 'dead' && run.player.hp < 600) {
      run = { ...run, player: { ...run.player, hp: 1000 } };
      useGameStore.setState({ run });
    }
    const phase = run.phase;
    if (phase === 'dead' || phase === 'victory') break;
    const key = `${phase}${run.currentEvent ? `:${run.currentEvent.id}` : ''}${st.combat ? `:${st.combat.phase}` : ''}`;
    if (hist[hist.length - 1] !== key) {
      hist.push(key);
      if (hist.length > 16) hist.shift();
    }

    switch (phase) {
      case 'explore': {
        const grid = run.maps[run.floor - 1];
        const p = run.player;
        const reachable: { x: number; y: number; type: string }[] = [];
        const pending: { x: number; y: number; type: string }[] = [];
        const walk: { x: number; y: number; type: string }[] = [];
        let hidden = 0;
        for (let y = 0; y < MAP_SIZE; y++) {
          for (let x = 0; x < MAP_SIZE; x++) {
            const t = grid[y][x];
            const adj = Math.abs(x - p.x) + Math.abs(y - p.y) === 1;
            if (t.state === 'hidden') hidden++;
            if (t.state === 'reachable') reachable.push({ x, y, type: t.type });
            else if (x === p.x && y === p.y && t.state === 'revealed' && (t.type === 'event' || t.type === 'trap' || t.type === 'stairs')) pending.push({ x, y, type: t.type });
            else if (adj && (t.state === 'cleared' || t.state === 'revealed')) walk.push({ x, y, type: t.type });
          }
        }
        // 本层是否探索完毕：没有任何隐藏格，且脚下也没有相邻的可探索格（God 必须清空；凡人偶尔提前下楼）
        const done = (hidden === 0 && reachable.length === 0) || (!god && reachable.length === 0 && rnd() < 0.3);
        // 继续探索：可探索的非出口格 → 脚下未处理完的事件（Boss 门前「再准备一下」后可再点）→ 沿已翻开格子走向最近的未探索格
        const exploreTarget =
          pickOrNull(reachable.filter((c) => c.type !== 'stairs')) ??
          pickOrNull(pending.filter((c) => c.type !== 'stairs')) ??
          nextStepToward(grid, p, (t) => t.state === 'hidden' && t.type !== 'stairs') ??
          nextStepToward(grid, p, (t) => t.state === 'hidden');
        // 前往出口：脚下就是出口 → 相邻出口 → BFS 沿已翻开格子走向出口
        const own = grid[p.y][p.x];
        const exitTarget =
          own.type === 'stairs' && own.state === 'revealed'
            ? { x: p.x, y: p.y, type: 'stairs' }
            : pickOrNull(reachable.filter((c) => c.type === 'stairs')) ?? nextStepToward(grid, p, (t) => t.type === 'stairs');
        const target = done ? exitTarget ?? exploreTarget : exploreTarget ?? exitTarget;
        if (!target) {
          res.errors.push(`no clickable tile at floor ${run.floor} (${p.x},${p.y}) hidden=${hidden}`);
          steps = STEP_LIMIT;
          break;
        }
        st.clickTile(target.x, target.y);
        if (process.env.SIM_DEBUG && steps > STEP_LIMIT - 6) {
          const a = useGameStore.getState();
          console.log(
            '   DBG click',
            target,
            'hidden',
            hidden,
            'reach',
            reachable.length,
            'pend',
            pending.length,
            'done',
            done,
            '→ phase',
            a.run?.phase,
            'tile',
            a.run?.maps[a.run.floor - 1][target.y][target.x].state,
            'pos',
            a.run?.player.x,
            a.run?.player.y,
            'grid',
            (a.run?.maps[a.run.floor - 1] ?? []).map((row) => row.map((t) => t.type[0] + t.state[0]).join('')).join('/'),
          );
        }
        break;
      }
      case 'combat': {
        devPumpCombat(0.1);
        const c2 = useGameStore.getState();
        // v1.3 终结演出：outro 期间大招与嘴炮必须锁定（严禁重复结算），时长按 普通 1.1 / Boss 1.6 / 战败 1.5
        if (c2.outro && c2.combat) {
          const o = c2.outro;
          outroStats.seen++;
          const expect = o.kind === 'lost' ? 1.5 : o.boss ? 1.6 : 1.1;
          if (Math.abs(o.duration - expect) > 1e-6) outroStats.badDuration++;
          const before = c2.combat;
          useGameStore.getState().castUlt();
          useGameStore.getState().chooseMidBattle(0);
          const after = useGameStore.getState();
          if (after.combat !== before || after.run?.phase === 'loot' || after.run?.phase === 'dead') outroStats.lockFail++;
        }
        if (c2.combat && c2.combat.phase === 'running' && c2.combat.energy >= 100) useGameStore.getState().castUlt();
        break;
      }
      case 'midChoice': {
        const c = st.combat;
        if (!c) break;
        const usable = c.midOptions
          .map((o, i) => ({ o, i }))
          .filter(({ o }) => !(o.requiresAnyRelic && c.relicIds.length === 0) && !(o.requiresRelic && !c.relicIds.includes(o.requiresRelic)));
        st.chooseMidBattle(usable.length > 0 ? pick(usable).i : 0);
        break;
      }
      case 'loot': {
        const offers = run.lootOffers;
        const maxHp = getStats(run).maxHp;
        let idx = 0;
        if (god) {
          idx = Math.max(0, offers.findIndex((o) => o.kind === 'item'));
        } else {
          const healIdx = offers.findIndex((o) => o.kind === 'heal');
          idx = run.player.hp < maxHp * 0.6 && healIdx >= 0 ? healIdx : Math.floor(rnd() * offers.length);
        }
        st.chooseLoot(Math.min(offers.length - 1, Math.max(0, idx)));
        break;
      }
      case 'equipDecision': {
        const pending = run.pendingItem;
        if (!pending || pending.kind !== 'equipment') {
          st.resolveEquipment('sell');
          break;
        }
        const slot = getItem(pending.instance.baseId)?.slot ?? 'weapon';
        const cur = run.player.equipment[slot];
        st.resolveEquipment(!cur || pending.instance.budget >= cur.budget ? 'replace' : 'sell');
        break;
      }
      case 'event': {
        const evt = run.currentEvent;
        if (!evt) {
          res.errors.push('event phase without event');
          steps = STEP_LIMIT;
          break;
        }
        seenEvents.add(evt.id);
        // 闭包内使用不可变引用，避免 run 被重新赋值后类型退化为可空
        const runNow: typeof run & {} = run;
        const avail = evt.choices.filter((c) => !choiceHidden(c, runNow) && choiceAvailable(c, runNow).ok);
        if (avail.length === 0) {
          res.errors.push(`no available choice in ${evt.id} (gold ${run.player.gold})`);
          steps = STEP_LIMIT;
          break;
        }
        const choice = god
          ? chooseGodChoice(evt, runNow, { skipBossPrep: inject?.skipBossPrep, preferBossFlag: inject?.preferBossFlag }) ?? avail[0]
          : pick(avail);
        trace.push(`${evt.id}→${choice.id}`);
        st.chooseEvent(choice.id);
        break;
      }
      case 'shop': {
        if (!god) {
          for (const o of run.shopOffers) {
            if (o.sold) continue;
            if (run.player.gold >= o.price + 30) {
              useGameStore.getState().buyShop(o.id);
              const after = useGameStore.getState();
              if (after.run?.phase === 'equipDecision') after.resolveEquipment('replace');
              break;
            }
          }
        }
        const cur = useGameStore.getState();
        if (cur.run?.phase === 'shop') cur.leaveShop();
        else if (cur.run?.phase === 'equipDecision') cur.resolveEquipment('replace');
        break;
      }
      case 'stairs': {
        const remaining = run.maps[run.floor - 1].flat().filter((t) => t.state === 'reachable').length;
        if (god && remaining > 0) useGameStore.getState().stayHere();
        else if (!god && remaining > 2 && rnd() < 0.75) useGameStore.getState().stayHere();
        else useGameStore.getState().descend();
        break;
      }
      default:
        res.errors.push(`unknown/stuck phase ${phase}`);
        steps = STEP_LIMIT;
    }
    if (steps % 40 === 0) checkInvariants();
  }
  if (steps >= STEP_LIMIT) {
    res.errors.push(`step limit exceeded · ${hist.join(' > ')}`);
    res.errors.push(`last decisions: ${trace.slice(-30).join(' > ')} @ floor ${run?.floor} (${run?.player.x},${run?.player.y}) phase ${run?.phase}`);
    if (process.env.SIM_DEBUG && run) {
      const g = run.maps[run.floor - 1];
      for (const row of g) console.log('      ', row.map((t) => `${t.type.padEnd(7, ' ')}${t.state}`).join(' | '));
      console.log('      phase', run.phase, 'pos', run.player.x, run.player.y, 'floor', run.floor, 'pendingItem', !!run.pendingItem, 'returnPhase', run.returnPhase, 'combat', useGameStore.getState().combat?.phase ?? null);
    }
  }
  res.steps = steps;

  const fin = useGameStore.getState();
  const fr = fin.run;
  if (!fr) {
    res.errors.push('final run null');
    return res;
  }
  res.victory = fr.phase === 'victory';
  res.ending = fr.ending;
  res.floor = fr.floor;
  res.deathSource = fr.deathSource;
  res.events = [...seenEvents];
  res.flags = fr.player.flags;
  res.companion = fr.player.companion;
  checkInvariants();
  if (!fr.settled || !fr.settlement) res.errors.push('run not settled');
  const mem = fin.meta.lastRunMemory;
  if (!mem || mem.worldId !== world) res.errors.push('lastRunMemory not written');
  if (res.victory) {
    const expected = endingFromDebuffs(bossDebuffsFromFlags(fr), fr.worldId);
    if (expected !== fr.ending) res.errors.push(`ending mismatch: ${fr.ending} vs flags→${expected}`);
    if (!fin.meta.codex.endings.includes(fr.ending)) res.errors.push('ending not recorded in codex');
  } else if (fr.deathSource && !fin.meta.codex.deaths.includes(fr.deathSource)) {
    res.errors.push('death not recorded in codex');
  }
  if (fr.player.companion && fr.player.companion !== 'cyber_dog' && !fin.meta.codex.companions.includes(fr.player.companion)) res.errors.push('companion not in codex');
  void epitaphOf;
  void getCompanion;
  return res;
}

function topN(rec: Record<string, number>, n: number): string {
  return Object.entries(rec)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k, v]) => `${k}×${v}`)
    .join('  ');
}

function summarize(label: string, results: RunResult[], verbose: boolean): void {
  const line = '='.repeat(68);
  console.log(line);
  console.log(`${label} · 共 ${results.length} 局 · 平均 ${(results.reduce((a, r) => a + r.steps, 0) / results.length).toFixed(0)} 步/局`);
  for (const w of WORLD_IDS) {
    const rs = results.filter((r) => r.world === w);
    if (rs.length === 0) continue;
    const wins = rs.filter((r) => r.victory).length;
    const endings: Record<string, number> = {};
    for (const r of rs) if (r.victory) endings[`${endingInfo(r.ending as never).title}`] = (endings[`${endingInfo(r.ending as never).title}`] ?? 0) + 1;
    const avgFloor = rs.reduce((a, r) => a + r.floor, 0) / rs.length;
    const deaths: Record<string, number> = {};
    for (const r of rs) if (r.deathSource) deaths[epitaphOf(r.deathSource).title] = (deaths[epitaphOf(r.deathSource).title] ?? 0) + 1;
    const seen = new Set(rs.flatMap((r) => r.events));
    const all = [...eventsOfWorld(w), ...eventsOfWorld('all')].filter((e) => !e.repeatable).map((e) => e.id);
    const never = all.filter((id) => !seen.has(id));
    const companions = [...new Set(rs.map((r) => r.companion).filter((c) => c && c !== 'cyber_dog').map((c) => getCompanion(c)?.name ?? c))];
    const grave = rs.filter((r) => r.flags.includes('memory_grave') && r.flags.includes('memory_grave_done')).length;
    const grudge = rs.filter((r) => r.flags.includes('boss_retorted')).length;
    console.log(`  【${WORLDS[w].shortName}】通关 ${wins}/${rs.length}（${((wins / rs.length) * 100).toFixed(0)}%）· 平均到达第 ${avgFloor.toFixed(1)} 层 · 覆盖事件 ${seen.size}/${all.length}`);
    console.log(`     结局：${Object.keys(endings).length ? Object.entries(endings).map(([k, v]) => `${k}×${v}`).join(' | ') : '—'}`);
    console.log(`     死因 Top4：${topN(deaths, 4) || '—'}`);
    console.log(`     招募到的跟班：${companions.length ? companions.join(' / ') : '无'} · 前世墓碑祭拜 ${grave} 局 · 回怼 Boss ${grudge} 局`);
    if (verbose && never.length > 0) console.log(`     未覆盖事件(${never.length})：${never.slice(0, 12).join(', ')}${never.length > 12 ? ' …' : ''}`);
  }
  const errs = results.flatMap((r) => r.errors);
  const uniq = [...new Set(errs)];
  console.log(`  不变量错误：${errs.length}${uniq.length ? '\n   - ' + uniq.slice(0, 12).join('\n   - ') : ''}`);
  console.log(line);
}

const godResults: RunResult[] = [];
const mortalResults: RunResult[] = [];
const started = Date.now();
// 切后台自动暂停接线：visibilitychange → store.autoPaused
const wiringErrors: string[] = [];
if (visibilityHandlers.length === 0) wiringErrors.push('visibilitychange listener not registered');
fakeDocument.hidden = true;
visibilityHandlers.forEach((h) => h());
if (!useGameStore.getState().autoPaused) wiringErrors.push('autoPaused not set when document.hidden=true');
fakeDocument.hidden = false;
visibilityHandlers.forEach((h) => h());
if (useGameStore.getState().autoPaused) wiringErrors.push('autoPaused not cleared when document.hidden=false');
console.log(wiringErrors.length === 0 ? '✅ 切后台自动暂停：visibilitychange 监听已注册，hidden=true → autoPaused=true，hidden=false → 恢复' : `❌ 切后台自动暂停接线异常：${wiringErrors.join('; ')}`);
// 验证脚本直接解锁全部位面，保证「定向」能进入指定位面（玩家需随机撞到一次才解锁）
const meta0 = useGameStore.getState().meta;
useGameStore.setState({ meta: { ...meta0, visitedWorlds: [...WORLD_IDS] } });
for (const w of WORLD_IDS) {
  for (let i = 0; i < GOD_RUNS; i++) godResults.push(playRun(w, true));
  for (let i = 0; i < MORTAL_RUNS; i++) mortalResults.push(playRun(w, false));
}
console.log(`\n《快来撞大运》整局自动验证 · God ${GOD_RUNS} 局/位面 + Mortal ${MORTAL_RUNS} 局/位面 · 用时 ${Date.now() - started}ms · 抽象浓度=${CHAOS_ON ? 'chaos' : 'normal'}`);
summarize('God 模式（属性拉满 + 优先连锁/招募/回怼）', godResults, true);
summarize('Mortal 模式（随机决策凡人玩家）', mortalResults, false);

const errs = [...godResults, ...mortalResults].flatMap((r) => r.errors);
console.log(errs.length === 0 ? '🎉 整局验证通过：无不变量错误' : `❌ 整局验证发现 ${errs.length} 处问题`);

// ---------------------------------------------------------------------------
// 定向验证 v3.0：终结演出缓冲态 / 混沌抽象扩展包完整性 / 全资产精灵与调色板 / 抽象浓度开关
// ---------------------------------------------------------------------------
console.log('\n—— 定向验证：v3.0 终结演出 & 全资产调色板 & 混沌抽象扩展包 ——');
const v3AssetErrors: string[] = [];
// 1) 终结演出：每局至少经历一场战斗，outro 必须被观察到且时长正确、按钮锁定
const totalBattlesAtLeast = mortalResults.length + godResults.length;
if (outroStats.seen < totalBattlesAtLeast) v3AssetErrors.push(`outro 观察次数过少：${outroStats.seen}/${totalBattlesAtLeast}`);
if (outroStats.badDuration > 0) v3AssetErrors.push(`outro 时长异常 ×${outroStats.badDuration}`);
if (outroStats.lockFail > 0) v3AssetErrors.push(`outro 期间大招/嘴炮未锁定 ×${outroStats.lockFail}`);
console.log(`  ${outroStats.badDuration + outroStats.lockFail === 0 ? '✅' : '❌'} 终结演出：观察到 ${outroStats.seen} 次（普通 1.1s / Boss 1.6s / 战败 1.5s）· 时长异常 ${outroStats.badDuration} · 按钮锁定失败 ${outroStats.lockFail}`);

// 2) 混沌包 & v3.0 全资产与调色板完整性
const chaosItems = ALL_ITEMS.filter((i) => i.world === 'chaos');
const chaosEnemies = ALL_ENEMIES.filter((e) => e.chaos);
const chaosEvents = ALL_EVENTS.filter((e) => e.chaos && !/_\d$/.test(e.id));
const chaosEventAll = ALL_EVENTS.filter((e) => e.chaos);
const deathIds = Object.keys(chaosPack.CHAOS_DEATHS);
const GESTURE_SPRITES = ['gesture_yixiafanshang', 'gesture_67', 'gesture_nose', 'gesture_thumbsup'] as const;

if (WORLD_IDS.length !== 10) v3AssetErrors.push(`位面总数应为 10，实际 ${WORLD_IDS.length}`);
if (ALL_ITEMS.length !== 220) v3AssetErrors.push(`物品总数应为 220，实际 ${ALL_ITEMS.length}`);
if (ALL_ENEMIES.length !== 86) v3AssetErrors.push(`敌人总数应为 86，实际 ${ALL_ENEMIES.length}`);
if (ALL_EVENTS.length < 284) v3AssetErrors.push(`事件总数应 ≥ 284，实际 ${ALL_EVENTS.length}`);
if (ALL_COMPANIONS.length !== 21) v3AssetErrors.push(`跟班总数应为 21，实际 ${ALL_COMPANIONS.length}`);
if (CONSUMABLES.length !== 12) v3AssetErrors.push(`随身消耗品总数应为 12，实际 ${CONSUMABLES.length}`);
if (ORIGINS.length !== 6) v3AssetErrors.push(`出身总数应为 6，实际 ${ORIGINS.length}`);
if (TALENTS.length !== 10) v3AssetErrors.push(`天赋总数应为 10，实际 ${TALENTS.length}`);
if (ACHIEVEMENTS.length !== 24) v3AssetErrors.push(`成就总数应为 24，实际 ${ACHIEVEMENTS.length}`);
const achSprites = [...new Set(ACHIEVEMENTS.map((a) => a.spriteId))];
if (achSprites.length !== 5) v3AssetErrors.push(`成就图标种类应为 5，实际 ${achSprites.length}`);

if (chaosItems.length !== 36) v3AssetErrors.push(`混沌物品应为 36 件，实际 ${chaosItems.length}`);
if (chaosEnemies.length !== 16) v3AssetErrors.push(`乱入精英应为 16 只，实际 ${chaosEnemies.length}`);
if (chaosEvents.length !== 30) v3AssetErrors.push(`混沌顶级奇遇应为 30 个，实际 ${chaosEvents.length}`);
if (deathIds.length !== 28 || deathIds.some((id) => epitaphOf(id).title === '离奇暴毙')) {
  v3AssetErrors.push(`混沌死因应为 28 条且全部合入死因表，实际 ${deathIds.length}`);
}

const worldSprites = WORLD_IDS.flatMap((w) => [WORLDS[w].fogSprite, WORLDS[w].floorSprite, healSpriteOf(w), drinkSpriteOf(w)]);
const requiredSpriteIds = [
  ...new Set([
    ...ALL_ITEMS.map((i) => i.spriteId),
    ...ALL_ENEMIES.map((e) => e.spriteId),
    ...ALL_EVENTS.map((e) => e.spriteId),
    ...ALL_COMPANIONS.map((c) => c.spriteId),
    ...CONSUMABLES.map((c) => c.spriteId),
    ...ORIGINS.map((o) => o.spriteId),
    ...TALENTS.map((t) => t.spriteId),
    ...achSprites,
    ...worldSprites,
    ...GESTURE_SPRITES,
  ]),
];
const missingSprites = requiredSpriteIds.filter((id) => !SPRITES[id]);
if (missingSprites.length > 0) v3AssetErrors.push(`缺少精灵(${missingSprites.length})：${missingSprites.slice(0, 12).join(', ')}${missingSprites.length > 12 ? ' …' : ''}`);

const badPaletteChars: string[] = [];
const badRowWidths: string[] = [];
for (const [sid, def] of Object.entries(SPRITES)) {
  if (!def.rows.length) {
    badRowWidths.push(`${sid}(empty)`);
    continue;
  }
  const w0 = def.rows[0].length;
  for (let rIdx = 0; rIdx < def.rows.length; rIdx++) {
    const row = def.rows[rIdx];
    if (row.length !== w0) badRowWidths.push(`${sid}#${rIdx}(len=${row.length}!=${w0})`);
    for (const ch of row) {
      if (ch !== '.' && !SPRITE_PALETTE[ch]) badPaletteChars.push(`${sid}:'${ch}'`);
    }
  }
}
if (badRowWidths.length > 0) v3AssetErrors.push(`精灵行宽不一致(${badRowWidths.length})：${badRowWidths.slice(0, 8).join(', ')}`);
if (badPaletteChars.length > 0) v3AssetErrors.push(`精灵调色板非法字符(${badPaletteChars.length})：${badPaletteChars.slice(0, 8).join(', ')}`);

for (const g of GESTURE_SPRITES) {
  const size = getSpriteSize(g);
  if (!SPRITES[g] || size.w !== 24 || size.h !== 24) v3AssetErrors.push(`手势精灵 ${g} 不是 24×24（实际 ${size.w}×${size.h}）`);
}
console.log(
  `  ${missingSprites.length === 0 && badPaletteChars.length === 0 && badRowWidths.length === 0 && v3AssetErrors.length === 0 ? '✅' : '❌'} 全资产与精灵校验：物品 ${ALL_ITEMS.length}/220 · 敌人 ${ALL_ENEMIES.length}/86 · 事件 ${ALL_EVENTS.length}（≥284）· 跟班 ${ALL_COMPANIONS.length}/21 · 消耗品 ${CONSUMABLES.length}/12 · 出身 ${ORIGINS.length}/6 · 天赋 ${TALENTS.length}/10 · 成就 ${ACHIEVEMENTS.length}/24(${achSprites.length}图标) · 10位面地砖/回血/饮料 · 4手势(24×24)`,
);
console.log(
  `  ${chaosItems.length === 36 && chaosEnemies.length === 16 && chaosEvents.length === 30 && deathIds.length === 28 ? '✅' : '❌'} 混沌扩展包：物品 ${chaosItems.length}/36 · 乱入精英 ${chaosEnemies.length}/16 · 顶级奇遇 ${chaosEvents.length}/30（含链式共 ${chaosEventAll.length}）· 死因 ${deathIds.length}/28 · 缺失精灵 ${missingSprites.length} · 非法字符 ${badPaletteChars.length} · 行宽错误 ${badRowWidths.length} · 已注册总精灵 ${Object.keys(SPRITES).length}`,
);

// 3) 抽象浓度开关：normal 下混沌内容不得进入任何池子；chaos 下应能抽到
const { rollGrant } = await import('../src/engine/loot');
const { pickEvent, contextOf } = await import('../src/engine/eventEngine');
const bareRun = (): ReturnType<typeof useGameStore.getState>['run'] => {
  useGameStore.getState().goTitle();
  useGameStore.getState().startIntro('direct', 'world_corp');
  useGameStore.getState().finishIntro();
  return useGameStore.getState().run;
};
const sampleLoot = (n: number): number => {
  const r = bareRun();
  if (!r) return -1;
  let hits = 0;
  for (let i = 0; i < n; i++) {
    const g = rollGrant(r.player, 3, 'world_corp', { forceRarity: i % 4 === 0 ? 'common' : i % 4 === 1 ? 'rare' : i % 4 === 2 ? 'epic' : 'legendary' });
    const id = g ? (g.kind === 'equipment' ? g.instance.baseId : g.relicId) : '';
    if (getItem(id)?.world === 'chaos') hits++;
  }
  return hits;
};
const sampleEvents = (n: number): number => {
  const r = bareRun();
  if (!r) return -1;
  let hits = 0;
  for (let i = 0; i < n; i++) if (pickEvent('event', contextOf({ ...r, floor: 2 }))?.chaos) hits++;
  return hits;
};
const sampleIntrusion = (n: number): number => {
  let hits = 0;
  for (let i = 0; i < n; i++) if (chaosMode.chaosIntrudes(i / n)) hits++;
  return hits;
};
chaosMode.setChaosMode(false);
const normalLoot = sampleLoot(400);
const normalEvents = sampleEvents(400);
const normalIntrude = sampleIntrusion(100);
chaosMode.setChaosMode(true);
const chaosLoot = sampleLoot(400);
const chaosEventsHit = sampleEvents(400);
const chaosIntrude = sampleIntrusion(100);
if (normalLoot !== 0 || normalEvents !== 0 || normalIntrude !== 0) v3AssetErrors.push(`normal 模式仍出现混沌内容：loot ${normalLoot} / event ${normalEvents} / intrude ${normalIntrude}`);
if (chaosLoot < 20 || chaosEventsHit < 5 || chaosIntrude < 8 || chaosIntrude > 16) v3AssetErrors.push(`chaos 模式混沌内容过少：loot ${chaosLoot}/400 / event ${chaosEventsHit}/400 / intrude ${chaosIntrude}/100`);
console.log(
  `  ${normalLoot + normalEvents + normalIntrude === 0 && chaosLoot >= 20 ? '✅' : '❌'} 抽象浓度开关：normal → 混沌掉落 ${normalLoot}/400 · 混沌事件 ${normalEvents}/400 · 乱入 ${normalIntrude}/100；chaos → 混沌掉落 ${chaosLoot}/400 · 混沌事件 ${chaosEventsHit}/400 · 乱入 ${chaosIntrude}/100`,
);
useGameStore.getState().goTitle();
for (const e of v3AssetErrors) console.log(`  ❌ ${e}`);

// ---------------------------------------------------------------------------
// 定向验证：三十大结局（10 常规 + 20 隐藏）可达 + 10/10 位面 Boss 回怼
// ---------------------------------------------------------------------------
console.log('\n—— 定向验证：三十大结局 & 全 10 位面 Boss 回怼 ——');
const bossOf = (w: WorldId) => WORLDS[w].bossId;
const deadByBoss = (w: WorldId) => ({ worldId: w, outcome: 'dead', ending: 'none', deathSource: bossOf(w), signatureItem: null, killer: bossOf(w), epitaph: '测试' });
// 隐藏结局 → Boss 门前写入的削弱 flag：flag 生效即证明该隐藏线可走通
const HIDDEN_BOSS_FLAG: Record<string, string> = {
  corp_takeover: 'boss_takeover',
  corp_moyu_utopia: 'boss_moyu_utopia',
  xiuxian_physics: 'boss_xx_nuke',
  xiuxian_tuihun: 'boss_xx_ecom',
  isekai_konbini: 'boss_ik_deal',
  isekai_truck: 'boss_ik_truck',
  campus_gpa4: 'boss_cp_gpa4',
  campus_dropout: 'boss_cp_dropout',
  sanguo_dance: 'boss_sg_dance',
  sanguo_unify: 'boss_sg_unify',
  cthulhu_rule_master: 'boss_ct_rule',
  cthulhu_alg_god: 'boss_ct_unplug',
  palace_empress: 'boss_pl_empress',
  palace_milktea: 'boss_pl_milktea',
  apocalypse_fusion: 'boss_ap_fusion',
  apocalypse_livestream: 'boss_ap_livestream',
  cyber_burn: 'boss_cy_burn',
  cyber_pet: 'boss_cy_pet',
  fairy_charter: 'boss_ft_charter',
  fairy_apple_corp: 'boss_ft_apple',
};
const targeted: { name: string; world: WorldId; ending: string; inject: Parameters<typeof playRun>[2]; expectFlags?: string[] }[] = [
  { name: '大厂 · 常规', world: 'world_corp', ending: 'corp_normal', inject: { skipBossPrep: true } },
  { name: '大厂 · 隐藏 反向收购', world: 'world_corp', ending: 'corp_takeover', inject: { flags: ['toilet_code', 'hr_cleared'], preferBossFlag: 'boss_takeover' } },
  { name: '大厂 · 隐藏 摸鱼乌托邦', world: 'world_corp', ending: 'corp_moyu_utopia', inject: { flags: ['toilet_code'], preferBossFlag: 'boss_moyu_utopia' } },
  { name: '修仙 · 常规', world: 'world_xiuxian', ending: 'xiuxian_normal', inject: { skipBossPrep: true } },
  { name: '修仙 · 隐藏 科学证道', world: 'world_xiuxian', ending: 'xiuxian_physics', inject: { flags: ['xx_physics_ready'], relics: ['xx_rel_physics'], preferBossFlag: 'boss_xx_nuke' } },
  { name: '修仙 · 隐藏 退婚流', world: 'world_xiuxian', ending: 'xiuxian_tuihun', inject: { flags: ['xx_tuihun_ready'], relics: ['xx_rel_tuihun'], preferBossFlag: 'boss_xx_ecom' } },
  { name: '异世界 · 常规', world: 'world_isekai', ending: 'isekai_normal', inject: { skipBossPrep: true } },
  { name: '异世界 · 隐藏 便利店', world: 'world_isekai', ending: 'isekai_konbini', inject: { flags: ['ik_konbini_ready'], relics: ['ik_rel_konbini'], preferBossFlag: 'boss_ik_deal' } },
  { name: '异世界 · 隐藏 泥头车', world: 'world_isekai', ending: 'isekai_truck', inject: { flags: ['ik_truck_ready'], relics: ['ik_rel_truck'], preferBossFlag: 'boss_ik_truck' } },
  { name: '校园 · 常规', world: 'world_campus', ending: 'campus_normal', inject: { skipBossPrep: true } },
  { name: '校园 · 隐藏 满绩保研', world: 'world_campus', ending: 'campus_gpa4', inject: { flags: ['cp_gpa_ready'], relics: ['cp_rel_gpa4'], preferBossFlag: 'boss_cp_gpa4' } },
  { name: '校园 · 隐藏 退学创业', world: 'world_campus', ending: 'campus_dropout', inject: { flags: ['cp_startup_ready'], relics: ['cp_rel_dropout'], preferBossFlag: 'boss_cp_dropout' } },
  { name: '三国 · 常规', world: 'world_sanguo', ending: 'sanguo_normal', inject: { skipBossPrep: true } },
  { name: '三国 · 隐藏 接着奏乐', world: 'world_sanguo', ending: 'sanguo_dance', inject: { flags: ['sg_dance_ready'], relics: ['sg_rel_dance'], preferBossFlag: 'boss_sg_dance' } },
  { name: '三国 · 隐藏 空城计', world: 'world_sanguo', ending: 'sanguo_unify', inject: { flags: ['sg_empty_ready'], relics: ['sg_rel_unify'], preferBossFlag: 'boss_sg_unify' } },
  { name: '怪谈 · 常规', world: 'world_cthulhu', ending: 'cthulhu_normal', inject: { skipBossPrep: true } },
  { name: '怪谈 · 隐藏 撕碎守则', world: 'world_cthulhu', ending: 'cthulhu_rule_master', inject: { flags: ['ct_rule_ready'], relics: ['ct_rel_rule'], preferBossFlag: 'boss_ct_rule' } },
  { name: '怪谈 · 隐藏 拔掉网线', world: 'world_cthulhu', ending: 'cthulhu_alg_god', inject: { flags: ['ct_unplug_ready', 'ct_rule_start', 'ct_rule_ready'], relics: ['ct_rel_unplug'], preferBossFlag: 'boss_ct_unplug' } },
  { name: '冷宫 · 常规', world: 'world_palace', ending: 'palace_normal', inject: { skipBossPrep: true } },
  { name: '冷宫 · 隐藏 女帝登基', world: 'world_palace', ending: 'palace_empress', inject: { flags: ['pl_empress_ready'], relics: ['pl_rel_slap'], preferBossFlag: 'boss_pl_empress' } },
  { name: '冷宫 · 隐藏 奶茶帝国', world: 'world_palace', ending: 'palace_milktea', inject: { flags: ['pl_milktea_ready'], relics: ['pl_rel_milktea'], preferBossFlag: 'boss_pl_milktea' } },
  { name: '废土 · 常规', world: 'world_apocalypse', ending: 'apocalypse_normal', inject: { skipBossPrep: true } },
  { name: '废土 · 隐藏 聚变反应堆', world: 'world_apocalypse', ending: 'apocalypse_fusion', inject: { flags: ['ap_fusion_ready'], relics: ['ap_rel_fusion'], preferBossFlag: 'boss_ap_fusion' } },
  { name: '废土 · 隐藏 荒野带货王', world: 'world_apocalypse', ending: 'apocalypse_livestream', inject: { flags: ['ap_live_ready'], relics: ['ap_rel_livestream'], preferBossFlag: 'boss_ap_livestream' } },
  { name: '赛博 · 常规', world: 'world_cyber', ending: 'cyber_normal', inject: { skipBossPrep: true } },
  { name: '赛博 · 隐藏 烧毁高塔', world: 'world_cyber', ending: 'cyber_burn', inject: { flags: ['cy_burn_ready'], relics: ['cy_rel_burn'], preferBossFlag: 'boss_cy_burn' } },
  { name: '赛博 · 隐藏 AI电子宠物', world: 'world_cyber', ending: 'cyber_pet', inject: { flags: ['cy_pet_ready'], relics: ['cy_rel_pet'], preferBossFlag: 'boss_cy_pet' } },
  { name: '童话 · 常规', world: 'world_fairy', ending: 'fairy_normal', inject: { skipBossPrep: true } },
  { name: '童话 · 隐藏 劳动法宪章', world: 'world_fairy', ending: 'fairy_charter', inject: { flags: ['ft_charter_ready'], relics: ['ft_rel_charter'], preferBossFlag: 'boss_ft_charter' } },
  { name: '童话 · 隐藏 毒苹果上市', world: 'world_fairy', ending: 'fairy_apple_corp', inject: { flags: ['ft_apple_ready'], relics: ['ft_rel_apple'], preferBossFlag: 'boss_ft_apple' } },
  ...WORLD_IDS.map((w) => ({
    name: `记忆 · ${WORLDS[w].shortName} Boss 回怼`,
    world: w,
    ending: '',
    inject: { memory: deadByBoss(w) },
    expectFlags: ['memory_boss_grudge', 'boss_retorted'],
  })),
];
const targetedErrors: string[] = [];
const endingsSeen = new Set<string>();
let retortPassed = 0;
for (const t of targeted) {
  const r = playRun(t.world, true, t.inject);
  if (r.ending && r.ending !== 'none') endingsSeen.add(r.ending);
  const needFlags = [...(t.expectFlags ?? []), ...(HIDDEN_BOSS_FLAG[t.ending] ? [HIDDEN_BOSS_FLAG[t.ending]] : [])];
  const okEnding = t.ending === '' ? r.victory && Object.keys(WORLDS[t.world].endings).includes(r.ending) : r.victory && r.ending === t.ending;
  const okFlags = needFlags.every((f) => r.flags.includes(f));
  const problems = [
    ...r.errors,
    ...(!okEnding ? [`期望结局 ${t.ending || t.world}，实际 ${r.ending}`] : []),
    ...(!okFlags ? [`缺少 flag ${needFlags.filter((f) => !r.flags.includes(f)).join(',')}`] : []),
  ];
  if (problems.length > 0) targetedErrors.push(`${t.name}: ${problems.join('; ')}`);
  else if (t.expectFlags?.includes('boss_retorted')) retortPassed++;
  const exact = t.ending === '' ? '' : r.ending === t.ending ? '（即目标结局）' : `（实际 ${r.ending}）`;
  console.log(`  ${problems.length === 0 ? '✅' : '❌'} ${t.name.padEnd(18, '　')} → ${endingInfo(r.ending as never).title}${exact}`);
}
if (ALL_ENDINGS.length !== 30) targetedErrors.push(`ALL_ENDINGS 数量应为 30，实际 ${ALL_ENDINGS.length}`);
if (endingsSeen.size !== 30) targetedErrors.push(`三十大结局未全部覆盖：${endingsSeen.size}/30`);
if (retortPassed !== 10) targetedErrors.push(`Boss 回怼未全覆盖：${retortPassed}/10`);
console.log(`  定向验证覆盖结局：${endingsSeen.size}/30 · Boss 回怼：${retortPassed}/10`);

// ---------------------------------------------------------------------------
// 单元测试级别验证：6 出身 / 12 消耗品 / 6 双羁绊共鸣 / 商店刷新 / 内卷 Lv.0–5 / 每日挑战 / 24 成就
// ---------------------------------------------------------------------------
console.log('\n—— 单元测试验证：v3.0 核心玩法系统 ——');
const unitErrors: string[] = [];

// U1) 6 出身解锁门槛、起始加成、初始道具与战斗被动
{
  const blank = normalizeMeta(null);
  const defaultUnlocked = ORIGINS.filter((o) => isOriginUnlocked(o.id, blank)).map((o) => o.id);
  if (defaultUnlocked.join(',') !== 'worker,gambler,cultivator') {
    unitErrors.push(`默认解锁出身不符：${defaultUnlocked.join(',')}`);
  }
  if (!isOriginUnlocked('streamer', { ...blank, wins: 1 })) unitErrors.push('streamer 应于 wins>=1 解锁');
  if (!isOriginUnlocked('hacker', { ...blank, clearedWorlds: ['world_corp', 'world_palace'] })) unitErrors.push('hacker 应于 clearedWorlds>=2 解锁');
  if (!isOriginUnlocked('boss_heir', { ...blank, codex: { ...blank.codex, endings: ['corp_takeover'] } })) unitErrors.push('boss_heir 应于隐藏结局解锁');
  if (isOriginUnlocked('boss_heir', { ...blank, codex: { ...blank.codex, endings: ['corp_normal'] } })) unitErrors.push('boss_heir 不应被常规结局解锁');

  for (const o of ORIGINS) {
    const base = createEmptyRun('world_corp', { origin: o.id });
    const startedRun = applyRunStartPerks(base, {});
    const st = computeStats(startedRun.player, startedRun.bonus);
    if (o.startGoldDelta && startedRun.player.gold !== 30 + o.startGoldDelta) unitErrors.push(`出身 ${o.id} 开局金币异常：${startedRun.player.gold}`);
    if (o.startEnergy && startedRun.player.energy !== o.startEnergy) unitErrors.push(`出身 ${o.id} 开局能量异常：${startedRun.player.energy}`);
    if (o.extraRerolls && startedRun.player.shopRerollsLeft !== o.extraRerolls) unitErrors.push(`出身 ${o.id} 免费刷新异常：${startedRun.player.shopRerollsLeft}`);
    for (const cid of o.startConsumables ?? []) {
      if (!startedRun.player.consumables.includes(cid)) unitErrors.push(`出身 ${o.id} 缺少初始消耗品 ${cid}`);
    }
    const c = createCombat(startedRun.player, st, 'boss_p10', false, 3, [], null, { origin: o.id });
    if (o.id === 'worker' && c.player.shield < 10) unitErrors.push(`worker 开局护盾未生效：${c.player.shield}`);
    if (o.id === 'boss_heir' && c.player.atk <= st.atk) unitErrors.push(`boss_heir 钞能力加攻未生效：${c.player.atk} vs ${st.atk}`);
    if (o.id === 'streamer') {
      const cUlt = castUlt({ ...c, energy: 100 });
      if (cUlt.goldGained < 8) unitErrors.push(`streamer 大招赚币被动未生效：goldGained=${cUlt.goldGained}`);
    }
  }
  console.log(`  ${unitErrors.length === 0 ? '✅' : '❌'} 6 出身验证：解锁门槛、开局属性/货币/能量/刷新/初始道具与战斗被动通过`);
}

// U2) 12 随身消耗品（战内 + 战外）
{
  const prevLen = unitErrors.length;
  const exploreUsable = CONSUMABLES.filter((c) => c.usableInExplore);
  const combatOnly = CONSUMABLES.filter((c) => !c.usableInExplore);
  if (exploreUsable.length !== 3 || combatOnly.length !== 9) {
    unitErrors.push(`消耗品战外/战内划分异常：explore=${exploreUsable.length}, combatOnly=${combatOnly.length}`);
  }
  // 战外测试全部 12 种
  for (const cons of CONSUMABLES) {
    let r = createEmptyRun('world_corp', { consumables: [cons.id] });
    r = { ...r, player: { ...r.player, hp: 50, energy: 0 } };
    const out = useConsumableOutOfCombat(r, 0);
    if (cons.usableInExplore) {
      if (!out.used || out.run.player.consumables.length !== 0 || out.run.player.consumablesUsed !== 1) {
        unitErrors.push(`战外消耗品 ${cons.id} 使用失败`);
      }
      if (cons.id === 'cons_americano' && (out.run.player.hp <= 50 || out.run.player.energy !== 25)) unitErrors.push('cons_americano 战外效果异常');
      if (cons.id === 'cons_v50_bucket' && ((out.run.bonus.atk ?? 0) !== 2 || out.run.player.hp <= 50)) unitErrors.push('cons_v50_bucket 战外效果异常');
      if (cons.id === 'cons_coffee_bean' && ((out.run.bonus.hp ?? 0) !== 15 || out.run.player.hp !== 65)) unitErrors.push('cons_coffee_bean 战外效果异常');
    } else if (out.used) {
      unitErrors.push(`战斗专用消耗品 ${cons.id} 不应在探索阶段可用`);
    }
  }
  // 战内测试全部 12 种
  for (const cons of CONSUMABLES) {
    const r = createEmptyRun('world_palace', { consumables: [cons.id] });
    const st = computeStats(r.player, { hp: 20, atk: 20 });
    const baseCombat = createCombat({ ...r.player, hp: 60, energy: 0 }, st, 'pl_boss_empress', false, 3, []);
    const res = useConsumableInCombat(baseCombat, cons.id);
    const nc = res.combat;
    if (nc === baseCombat || nc.usedConsumables !== 1) {
      unitErrors.push(`战内消耗品 ${cons.id} 未正确结算`);
      continue;
    }
    if (cons.id === 'cons_americano' && (nc.player.hp <= 60 || nc.energy < 25)) unitErrors.push('cons_americano 战内效果异常');
    if (cons.id === 'cons_v50_bucket' && (res.permAtk !== 2 || nc.player.hp <= 60)) unitErrors.push('cons_v50_bucket 战内效果异常');
    if (cons.id === 'cons_coffee_bean' && (res.permHp !== 15 || nc.player.maxHp !== baseCombat.player.maxHp + 15)) unitErrors.push('cons_coffee_bean 战内效果异常');
    if (cons.id === 'cons_keyboard_bomb' && (nc.enemy.hp >= baseCombat.enemy.hp || nc.enemy.stunTimer < 1.2)) unitErrors.push('cons_keyboard_bomb 战内效果异常');
    if (cons.id === 'cons_uno_reverse' && (!nc.player.blockNext || nc.player.counters.unoReverse !== 1)) unitErrors.push('cons_uno_reverse 战内效果异常');
    if (cons.id === 'cons_pdd_scissors' && (nc.enemy.hp >= baseCombat.enemy.hp || nc.enemy.defMul >= 1)) unitErrors.push('cons_pdd_scissors 战内效果异常');
    if (cons.id === 'cons_redbull_iv' && (nc.player.spdMul <= 1.4 || nc.player.atkMul <= 1.2 || nc.player.gauge < 100)) unitErrors.push('cons_redbull_iv 战内效果异常');
    if (cons.id === 'cons_smoke_bomb' && (nc.player.shield <= baseCombat.player.shield || !nc.player.blockNext)) unitErrors.push('cons_smoke_bomb 战内效果异常');
    if (cons.id === 'cons_muyu_turbo' && (nc.energy < 75 || nc.player.shield < baseCombat.player.shield + 20)) unitErrors.push('cons_muyu_turbo 战内效果异常');
    if (cons.id === 'cons_dice_reroll' && (nc.player.critBonus < 0.35 || nc.player.critDmg <= baseCombat.player.critDmg)) unitErrors.push('cons_dice_reroll 战内效果异常');
    if (cons.id === 'cons_hot_search' && (nc.enemy.stunTimer < 1.5 || nc.enemy.statuses.length < 3)) unitErrors.push('cons_hot_search 战内效果异常');
    if (cons.id === 'cons_grass_boat' && (nc.goldGained < 35 || nc.enemy.hp >= baseCombat.enemy.hp)) unitErrors.push('cons_grass_boat 战内效果异常');
  }
  console.log(`  ${unitErrors.length === prevLen ? '✅' : '❌'} 12 随身消耗品验证：3 战外可用 + 9 仅战拒绝 + 12/12 战内生效`);
}

// U3) 6 双羁绊共鸣
{
  const prevLen = unitErrors.length;
  if (COMBO_SYNERGIES.length !== 6) unitErrors.push(`双羁绊共鸣应为 6 种，实际 ${COMBO_SYNERGIES.length}`);
  for (const combo of COMBO_SYNERGIES) {
    const [t1, t2] = combo.pair;
    const rel1 = ALL_ITEMS.filter((i) => i.kind === 'relic' && i.synergy === t1).slice(0, 2).map((i) => i.id);
    const rel2 = ALL_ITEMS.filter((i) => i.kind === 'relic' && i.synergy === t2).slice(0, 2).map((i) => i.id);
    if (rel1.length < 2 || rel2.length < 2) {
      unitErrors.push(`共鸣 ${combo.id} 缺少测试遗物`);
      continue;
    }
    const r = createEmptyRun('world_corp');
    const stFull = computeStats({ ...r.player, relics: [...rel1, ...rel2] });
    const ac = activeCombos(stFull);
    if (!stFull.combos.includes(combo.id) || !ac.some((c) => c.id === combo.id)) {
      unitErrors.push(`共鸣 ${combo.id} 未在 2+2 件时激活`);
    }
    const stHalf = computeStats({ ...r.player, relics: [rel1[0], ...rel2] });
    if (stHalf.combos.includes(combo.id)) {
      unitErrors.push(`共鸣 ${combo.id} 不应在 1+2 件时激活`);
    }
  }
  console.log(`  ${unitErrors.length === prevLen ? '✅' : '❌'} 6 双羁绊共鸣验证：全部 6/6 组合在 2+2 精确触发且 1+2 不误触`);
}

// U4) 商店刷新（免费券优先 + 货币扣费 + 余额不足拦截）
{
  const prevLen = unitErrors.length;
  let r: RunState = {
    ...createEmptyRun('world_cyber', { shopRerollsLeft: 1 }),
    phase: 'shop',
    player: { ...createEmptyRun('world_cyber', { shopRerollsLeft: 1 }).player, gold: 100 },
  };
  if (shopRerollCost(r) !== 0) unitErrors.push(`有免费券时刷新费用应为 0，实际 ${shopRerollCost(r)}`);
  const freeRes = rerollShopOffers(r);
  if (!freeRes.ok || freeRes.cost !== 0 || freeRes.run.player.shopRerollsLeft !== 0 || freeRes.run.player.gold !== 100 || freeRes.run.shopOffers.length === 0) {
    unitErrors.push('免费商店刷新状态异常');
  }
  const paidCost = shopRerollCost(freeRes.run);
  if (paidCost <= 0) unitErrors.push(`无免费券时刷新费用应 >0，实际 ${paidCost}`);
  const paidRes = rerollShopOffers(freeRes.run);
  if (!paidRes.ok || paidRes.cost !== paidCost || paidRes.run.player.gold !== 100 - paidCost || paidRes.run.player.goldSpent !== paidCost) {
    unitErrors.push('付费商店刷新扣费或消费统计异常');
  }
  const brokeRun: RunState = { ...paidRes.run, player: { ...paidRes.run.player, gold: 0, shopRerollsLeft: 0 } };
  if (rerollShopOffers(brokeRun).ok) unitErrors.push('余额不足时不应允许刷新商店');
  console.log(`  ${unitErrors.length === prevLen ? '✅' : '❌'} 商店刷新验证：免费券消耗 / 货币刷新计费 / 余额不足拒绝通过`);
}

// U5) 内卷难度 Lv.0–5 缩放
{
  const prevLen = unitErrors.length;
  if (HEAT_LEVELS.length !== 6) unitErrors.push(`HEAT_LEVELS 应为 6 档，实际 ${HEAT_LEVELS.length}`);
  const baseR = createEmptyRun('world_corp');
  const baseSt = computeStats(baseR.player);
  const bossHps: number[] = [];
  const mobHps: number[] = [];
  const shopPrices: number[] = [];
  const startHps: number[] = [];
  const settleTotals: number[] = [];
  for (let lv = 0; lv <= 5; lv++) {
    const hd = getHeatLevel(lv);
    if (hd.level !== lv) unitErrors.push(`getHeatLevel(${lv}) 返回 level=${hd.level}`);
    const cBoss = createCombat(baseR.player, baseSt, 'boss_p10', false, 3, [], null, { heat: lv });
    const cMob = createCombat(baseR.player, baseSt, 'req_change', false, 2, [], null, { heat: lv });
    bossHps.push(cBoss.enemy.maxHp);
    mobHps.push(cMob.enemy.maxHp);
    shopPrices.push(shopPriceOf(100, baseR.player, { heat: lv }));
    const sr = applyRunStartPerks(createEmptyRun('world_corp', { heat: lv }), {});
    startHps.push(sr.player.hp);
    const mockWin: RunState = { ...sr, floor: 3, phase: 'victory', ending: 'corp_normal', player: { ...sr.player, kills: 10, bossesKilled: 1 } };
    settleTotals.push(calcMemePoints(mockWin).total);
    if (lv > 0) {
      if (bossHps[lv] <= bossHps[lv - 1]) unitErrors.push(`内卷 Lv.${lv} Boss HP 未递增`);
      if (mobHps[lv] <= mobHps[lv - 1]) unitErrors.push(`内卷 Lv.${lv} 怪物 HP 未递增`);
      if (shopPrices[lv] < shopPrices[lv - 1]) unitErrors.push(`内卷 Lv.${lv} 商店物价未递增`);
      if (startHps[lv] > startHps[lv - 1]) unitErrors.push(`内卷 Lv.${lv} 开局 HP 未递减`);
      if (settleTotals[lv] <= settleTotals[lv - 1]) unitErrors.push(`内卷 Lv.${lv} 结算梗能量未递增`);
    }
  }
  const bossBase = getEnemyStats(getEnemy('boss_p10')!, 3, false).hp;
  if (bossHps[5] !== Math.round(bossBase * 2.0)) unitErrors.push(`内卷 Lv.5 Boss HP 缩放不符：${bossHps[5]} vs ${Math.round(bossBase * 2.0)}`);
  if (shopPrices[5] !== 150) unitErrors.push(`内卷 Lv.5 物价倍率不符：${shopPrices[5]} vs 150`);
  console.log(`  ${unitErrors.length === prevLen ? '✅' : '❌'} 内卷 Lv.0–5 缩放验证：Boss HP ${bossHps[0]}→${bossHps[5]} · 物价 ${shopPrices[0]}→${shopPrices[5]} · 开局 HP ${startHps[0]}→${startHps[5]} · 结算 ${settleTotals[0]}→${settleTotals[5]}`);
}

// U6) 每日挑战确定性与词缀生效
{
  const prevLen = unitErrors.length;
  if (DAILY_MODIFIERS.length !== 8) unitErrors.push(`每日词缀应为 8 种，实际 ${DAILY_MODIFIERS.length}`);
  const sampleDates = ['2027-01-02', '2027-01-03', '2027-02-14', '2027-06-15', '2027-12-31'];
  for (const d of sampleDates) {
    const a = getDailyChallenge(d);
    const b = getDailyChallenge(d);
    if (a.worldId !== b.worldId || a.modId !== b.modId || a.seed !== b.seed) {
      unitErrors.push(`每日挑战 ${d} 非确定性`);
    }
  }
  const seenW = new Set<string>();
  const seenM = new Set<string>();
  for (let day = 1; day <= 60; day++) {
    const mm = String(Math.floor((day - 1) / 28) + 1).padStart(2, '0');
    const dd = String(((day - 1) % 28) + 1).padStart(2, '0');
    const spec = getDailyChallenge(`2027-${mm}-${dd}`);
    seenW.add(spec.worldId);
    seenM.add(spec.modId);
  }
  if (seenW.size < 6 || seenM.size < 6) unitErrors.push(`每日挑战 60 天分布过窄：worlds=${seenW.size}, mods=${seenM.size}`);
  // 词缀生效检验
  const rBase = createEmptyRun('world_corp');
  const stNormal = computeStats(rBase.player);
  const stGlass = computeStats(rBase.player, {}, { dailyMod: 'daily_glass_cannon' });
  const stSpeed = computeStats(rBase.player, {}, { dailyMod: 'daily_speed_demon' });
  const stCrit = computeStats(rBase.player, {}, { dailyMod: 'daily_crit_fest' });
  if (stGlass.maxHp !== Math.round(stNormal.maxHp * 0.7)) unitErrors.push('daily_glass_cannon 降血未生效');
  if (stSpeed.spd !== Math.round(stNormal.spd * 1.4)) unitErrors.push('daily_speed_demon 加速未生效');
  if (Math.abs(stCrit.crit - (stNormal.crit + 0.35)) > 1e-6) unitErrors.push('daily_crit_fest 暴击未生效');
  if (shopPriceOf(100, rBase.player, { dailyMod: 'daily_half_shop' }) !== 50) unitErrors.push('daily_half_shop 半价未生效');
  const rRich = applyRunStartPerks(createEmptyRun('world_corp', { dailyMod: 'daily_rich_start' }), {});
  if (rRich.player.gold < 150 || rRich.player.consumables.length < 3) unitErrors.push('daily_rich_start 开局横财/道具未生效');
  console.log(`  ${unitErrors.length === prevLen ? '✅' : '❌'} 每日挑战验证：确定性一致 · 60 天覆盖 ${seenW.size}/10 位面 & ${seenM.size}/8 词缀 · 核心词缀生效`);
}

// U7) 24 项成就逐一解锁 + 防重复发放
{
  const prevLen = unitErrors.length;
  const blank = normalizeMeta(null);
  if (checkAchievements(blank, null, blank).length !== 0) unitErrors.push('空白存档不应解锁任何成就');
  const mkMeta = (patch: Partial<MetaState>): MetaState => ({ ...blank, ...patch, codex: { ...blank.codex, ...(patch.codex ?? {}) } });
  const mkRun = (patch: Partial<RunState> = {}, pPatch: Partial<RunState['player']> = {}): RunState => {
    const r = createEmptyRun('world_corp');
    return { ...r, ...patch, player: { ...r.player, ...pPatch } };
  };
  const tier3Relics = ALL_ITEMS.filter((i) => i.kind === 'relic' && i.synergy === 'moyu').slice(0, 3).map((i) => i.id);
  const comboRelics = [
    ...ALL_ITEMS.filter((i) => i.kind === 'relic' && i.synergy === 'moyu').slice(0, 2).map((i) => i.id),
    ...ALL_ITEMS.filter((i) => i.kind === 'relic' && i.synergy === 'hongwen').slice(0, 2).map((i) => i.id),
  ];
  const achCases: Record<string, { meta: MetaState; run: RunState | null }> = {
    ach_first_death: { meta: mkMeta({ runs: 1, wins: 0 }), run: mkRun({ phase: 'dead' }) },
    ach_first_win: { meta: mkMeta({ wins: 1 }), run: mkRun({ phase: 'victory' }) },
    ach_hidden_ending: { meta: mkMeta({ codex: { ...blank.codex, endings: ['corp_takeover'] } }), run: null },
    ach_5_hidden_endings: { meta: mkMeta({ codex: { ...blank.codex, endings: ['corp_takeover', 'xiuxian_physics', 'isekai_truck', 'palace_empress', 'cyber_burn'] } }), run: null },
    ach_kill_100: { meta: mkMeta({ totalKills: 100 }), run: null },
    ach_visit_5_worlds: { meta: mkMeta({ visitedWorlds: WORLD_IDS.slice(0, 5) }), run: null },
    ach_visit_10_worlds: { meta: mkMeta({ visitedWorlds: [...WORLD_IDS] }), run: null },
    ach_clear_5_worlds: { meta: mkMeta({ clearedWorlds: WORLD_IDS.slice(0, 5) }), run: null },
    ach_clear_10_worlds: { meta: mkMeta({ clearedWorlds: [...WORLD_IDS] }), run: null },
    ach_rare_companion: { meta: mkMeta({ codex: { ...blank.codex, companions: ['pl_cuiguo'] } }), run: null },
    ach_synergy_tier3: { meta: blank, run: mkRun({}, { relics: tier3Relics }) },
    ach_combo_synergy: { meta: blank, run: mkRun({}, { relics: comboRelics }) },
    ach_hit_200: { meta: mkMeta({ maxSingleHit: 210 }), run: null },
    ach_hit_350: { meta: mkMeta({ maxSingleHit: 360 }), run: null },
    ach_no_hit_boss: { meta: blank, run: mkRun({ phase: 'victory' }, { bossesKilled: 1, tookBossDamage: false }) },
    ach_heat_1: { meta: mkMeta({ maxHeatCleared: 1 }), run: null },
    ach_heat_3: { meta: mkMeta({ maxHeatCleared: 3 }), run: null },
    ach_heat_5: { meta: mkMeta({ maxHeatCleared: 5 }), run: null },
    ach_daily_clear: { meta: mkMeta({ dailyCompletedDate: '2027-01-02' }), run: null },
    ach_consumable_5: { meta: blank, run: mkRun({}, { consumablesUsed: 5 }) },
    ach_big_spender: { meta: blank, run: mkRun({}, { goldSpent: 200 }) },
    ach_codex_50: { meta: mkMeta({ codex: { ...blank.codex, items: ALL_ITEMS.slice(0, 50).map((i) => i.id) } }), run: null },
    ach_codex_100: { meta: mkMeta({ codex: { ...blank.codex, items: ALL_ITEMS.slice(0, 100).map((i) => i.id) } }), run: null },
    ach_codex_150: { meta: mkMeta({ codex: { ...blank.codex, items: ALL_ITEMS.slice(0, 150).map((i) => i.id) } }), run: null },
  };
  let achVerified = 0;
  for (const a of ACHIEVEMENTS) {
    const tc = achCases[a.id];
    if (!tc) {
      unitErrors.push(`未编写成就测试：${a.id}`);
      continue;
    }
    const unlocked = checkAchievements(tc.meta, tc.run, blank);
    const dupCheck = checkAchievements(tc.meta, tc.run, { ...blank, achievements: [a.id] });
    if (!unlocked.some((u) => u.id === a.id)) unitErrors.push(`成就 ${a.id} 未能触发`);
    else if (dupCheck.some((u) => u.id === a.id)) unitErrors.push(`成就 ${a.id} 重复发放`);
    else achVerified++;
  }
  console.log(`  ${unitErrors.length === prevLen ? '✅' : '❌'} 24 项成就逻辑验证：${achVerified}/${ACHIEVEMENTS.length} 全部准确解锁且防重复发放`);
}
void generateItem;
for (const e of unitErrors) console.log(`  ❌ [UNIT] ${e}`);

const totalErrors = errs.length + targetedErrors.length + wiringErrors.length + v3AssetErrors.length + unitErrors.length;
console.log(
  totalErrors === 0
    ? '🎉 v3.0 全部验证通过：10 位面整局不变量 · 30/30 结局 · 10/10 Boss 回怼 · 全资产调色板 · 6 出身 · 12 消耗品 · 6 双羁绊 · 商店刷新 · 内卷 0–5 · 每日挑战 · 24 成就'
    : `❌ 共 ${totalErrors} 处问题`,
);
process.exit(totalErrors === 0 ? 0 : 1);
