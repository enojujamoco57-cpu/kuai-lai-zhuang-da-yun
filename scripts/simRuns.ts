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
const { auditInstance } = await import('../src/engine/itemGenerator');
const { getStats } = await import('../src/engine/runActions');
const { getItem, ALL_ITEMS } = await import('../src/data/items');
const { eventsOfWorld, ALL_EVENTS } = await import('../src/data/events');
const { epitaphOf } = await import('../src/engine/metaSystem');
const { getCompanion, ALL_COMPANIONS } = await import('../src/data/companions');
const { WORLDS, WORLD_IDS, endingInfo, healSpriteOf, drinkSpriteOf } = await import('../src/data/worlds');
const { MAP_SIZE } = await import('../src/engine/types');
const chaosMode = await import('../src/engine/chaosMode');
const chaosPack = await import('../src/data/chaosMemePack');
const { getEnemy, ALL_ENEMIES } = await import('../src/data/enemies');
const { SPRITES, SPRITE_PALETTE, getSpriteSize } = await import('../src/render/pixelSprites');
type WorldId = (typeof WORLD_IDS)[number];
type EventChoice = import('../src/engine/types').EventChoice;
type GameEventDef = import('../src/engine/types').GameEventDef;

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

/** God 策略：连锁 / 招募 / 回怼 优先，Boss 门前先用完所有准备项再开战 */
function chooseGodChoice(evt: GameEventDef, run: ReturnType<typeof useGameStore.getState>['run']): EventChoice | null {
  if (!run) return null;
  const avail = evt.choices.filter((c) => !choiceHidden(c, run) && choiceAvailable(c, run).ok);
  if (avail.length === 0) return null;
  const fight = avail.find((c) => c.onSuccess.startBattleEnemyId);
  if (evt.pool === 'boss') {
    const retort = avail.find((c) => c.id === 'retort');
    if (retort) return retort;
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

function playRun(world: WorldId, god: boolean, inject?: { flags?: string[]; relics?: string[]; gold?: number; memory?: unknown }): RunResult {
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
        const choice = god ? chooseGodChoice(evt, runNow) ?? avail[0] : pick(avail);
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
// 定向验证 v1.3：终结演出缓冲态 / 混沌抽象扩展包完整性 / 抽象浓度开关
// ---------------------------------------------------------------------------
console.log('\n—— 定向验证：v1.3 终结演出 & 混沌抽象扩展包 ——');
const v13Errors: string[] = [];
// 1) 终结演出：每局至少经历一场战斗，outro 必须被观察到且时长正确、按钮锁定
const totalBattlesAtLeast = mortalResults.length + godResults.length;
if (outroStats.seen < totalBattlesAtLeast) v13Errors.push(`outro 观察次数过少：${outroStats.seen}/${totalBattlesAtLeast}`);
if (outroStats.badDuration > 0) v13Errors.push(`outro 时长异常 ×${outroStats.badDuration}`);
if (outroStats.lockFail > 0) v13Errors.push(`outro 期间大招/嘴炮未锁定 ×${outroStats.lockFail}`);
console.log(`  ${outroStats.badDuration + outroStats.lockFail === 0 ? '✅' : '❌'} 终结演出：观察到 ${outroStats.seen} 次（普通 1.1s / Boss 1.6s / 战败 1.5s）· 时长异常 ${outroStats.badDuration} · 按钮锁定失败 ${outroStats.lockFail}`);
// 2) 混沌包 & v2.0 资产与调色板完整性
const chaosItems = ALL_ITEMS.filter((i) => i.world === 'chaos');
const chaosEnemies = ALL_ENEMIES.filter((e) => e.chaos);
const chaosEvents = ALL_EVENTS.filter((e) => e.chaos && !/_\d$/.test(e.id));
const chaosEventAll = ALL_EVENTS.filter((e) => e.chaos);
if (chaosItems.length !== 28) v13Errors.push(`混沌装备应为 28 件，实际 ${chaosItems.length}`);
if (chaosEnemies.length !== 12) v13Errors.push(`乱入精英应为 12 只，实际 ${chaosEnemies.length}`);
if (chaosEvents.length !== 23) v13Errors.push(`抽象奇遇应为 23 个，实际 ${chaosEvents.length}`);
const deathIds = Object.keys(chaosPack.CHAOS_DEATHS);
if (deathIds.length !== 20 || deathIds.some((id) => epitaphOf(id).title === '离奇暴毙')) v13Errors.push('20 条新抽象死因未全部合入死因表');
const worldSprites = WORLD_IDS.flatMap((w) => [WORLDS[w].fogSprite, WORLDS[w].floorSprite, healSpriteOf(w), drinkSpriteOf(w)]);
const missingSprites = [
  ...new Set([
    ...ALL_ITEMS.map((i) => i.spriteId),
    ...ALL_ENEMIES.map((e) => e.spriteId),
    ...ALL_EVENTS.map((e) => e.spriteId),
    ...ALL_COMPANIONS.map((c) => c.spriteId),
    ...worldSprites,
    'gesture_yixiafanshang',
    'gesture_67',
    'gesture_nose',
  ]),
].filter((id) => !SPRITES[id]);
if (missingSprites.length > 0) v13Errors.push(`缺少精灵：${missingSprites.slice(0, 10).join(', ')}${missingSprites.length > 10 ? ' …' : ''}`);
const badPaletteChars: string[] = [];
for (const [sid, def] of Object.entries(SPRITES)) {
  if (!def.rows.length) {
    badPaletteChars.push(`${sid}(empty)`);
    continue;
  }
  const w0 = def.rows[0].length;
  for (let rIdx = 0; rIdx < def.rows.length; rIdx++) {
    const row = def.rows[rIdx];
    if (row.length !== w0) badPaletteChars.push(`${sid}#${rIdx}(len=${row.length}!=${w0})`);
    for (const ch of row) {
      if (ch !== '.' && !SPRITE_PALETTE[ch]) badPaletteChars.push(`${sid}:'${ch}'`);
    }
  }
}
if (badPaletteChars.length > 0) v13Errors.push(`精灵矩阵/调色板异常：${badPaletteChars.slice(0, 8).join(', ')}`);
for (const g of ['gesture_yixiafanshang', 'gesture_67', 'gesture_nose'] as const) {
  const size = getSpriteSize(g);
  if (!SPRITES[g] || size.w !== 24 || size.h !== 24) v13Errors.push(`手势精灵 ${g} 不是 24×24（实际 ${size.w}×${size.h}）`);
}
console.log(
  `  ${chaosItems.length === 28 && chaosEnemies.length === 12 && chaosEvents.length === 23 && deathIds.length === 20 && missingSprites.length === 0 && badPaletteChars.length === 0 ? '✅' : '❌'} 全资产校验：全装备 ${ALL_ITEMS.length} · 混沌 ${chaosItems.length}/28 · 乱入精英 ${chaosEnemies.length}/12 · 抽象奇遇 ${chaosEvents.length}/23（含链式共 ${chaosEventAll.length}）· 新死因 ${deathIds.length}/20 · 缺失精灵 ${missingSprites.length} · 调色板错误 ${badPaletteChars.length}`,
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
if (normalLoot !== 0 || normalEvents !== 0 || normalIntrude !== 0) v13Errors.push(`normal 模式仍出现混沌内容：loot ${normalLoot} / event ${normalEvents} / intrude ${normalIntrude}`);
if (chaosLoot < 20 || chaosEventsHit < 5 || chaosIntrude < 8 || chaosIntrude > 16) v13Errors.push(`chaos 模式混沌内容过少：loot ${chaosLoot}/400 / event ${chaosEventsHit}/400 / intrude ${chaosIntrude}/100`);
console.log(
  `  ${normalLoot + normalEvents + normalIntrude === 0 && chaosLoot >= 20 ? '✅' : '❌'} 抽象浓度开关：normal → 混沌掉落 ${normalLoot}/400 · 混沌事件 ${normalEvents}/400 · 乱入 ${normalIntrude}/100；chaos → 混沌掉落 ${chaosLoot}/400 · 混沌事件 ${chaosEventsHit}/400 · 乱入 ${chaosIntrude}/100`,
);
useGameStore.getState().goTitle();
void getEnemy;
for (const e of v13Errors) console.log(`  ❌ ${e}`);

// ---------------------------------------------------------------------------
// 定向验证：十八大结局可达 + 跨局记忆（前世墓碑 / Boss 嘲讽回怼）
// ---------------------------------------------------------------------------
console.log('\n—— 定向验证：十八大结局 & 跨局记忆 ——');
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
};
const targeted: { name: string; world: WorldId; ending: string; inject: Parameters<typeof playRun>[2]; expectFlags?: string[] }[] = [
  { name: '大厂 · 常规', world: 'world_corp', ending: 'corp_normal', inject: {} },
  { name: '大厂 · 隐藏 反向收购', world: 'world_corp', ending: 'corp_takeover', inject: { flags: ['toilet_code', 'hr_cleared'] } },
  { name: '大厂 · 隐藏 摸鱼乌托邦', world: 'world_corp', ending: 'corp_moyu_utopia', inject: { flags: ['toilet_code'] } },
  { name: '修仙 · 常规', world: 'world_xiuxian', ending: 'xiuxian_normal', inject: {} },
  { name: '修仙 · 隐藏 科学证道', world: 'world_xiuxian', ending: 'xiuxian_physics', inject: { flags: ['xx_physics_ready'], relics: ['xx_rel_physics'] } },
  { name: '修仙 · 隐藏 退婚流', world: 'world_xiuxian', ending: 'xiuxian_tuihun', inject: { flags: ['xx_tuihun_ready'], relics: ['xx_rel_tuihun'] } },
  { name: '异世界 · 常规', world: 'world_isekai', ending: 'isekai_normal', inject: {} },
  { name: '异世界 · 隐藏 便利店', world: 'world_isekai', ending: 'isekai_konbini', inject: { flags: ['ik_konbini_ready'], relics: ['ik_rel_konbini'] } },
  { name: '异世界 · 隐藏 泥头车', world: 'world_isekai', ending: 'isekai_truck', inject: { flags: ['ik_truck_ready'], relics: ['ik_rel_truck'] } },
  { name: '校园 · 常规', world: 'world_campus', ending: 'campus_normal', inject: {} },
  { name: '校园 · 隐藏 满绩保研', world: 'world_campus', ending: 'campus_gpa4', inject: { flags: ['cp_gpa_ready'], relics: ['cp_rel_gpa4'] } },
  { name: '校园 · 隐藏 退学创业', world: 'world_campus', ending: 'campus_dropout', inject: { flags: ['cp_startup_ready'], relics: ['cp_rel_dropout'] } },
  { name: '三国 · 常规', world: 'world_sanguo', ending: 'sanguo_normal', inject: {} },
  { name: '三国 · 隐藏 接着奏乐', world: 'world_sanguo', ending: 'sanguo_dance', inject: { flags: ['sg_dance_ready'], relics: ['sg_rel_dance'] } },
  { name: '三国 · 隐藏 空城计', world: 'world_sanguo', ending: 'sanguo_unify', inject: { flags: ['sg_empty_ready'], relics: ['sg_rel_unify'] } },
  { name: '怪谈 · 常规', world: 'world_cthulhu', ending: 'cthulhu_normal', inject: {} },
  { name: '怪谈 · 隐藏 撕碎守则', world: 'world_cthulhu', ending: 'cthulhu_rule_master', inject: { flags: ['ct_rule_ready'], relics: ['ct_rel_rule'] } },
  { name: '怪谈 · 隐藏 拔掉网线', world: 'world_cthulhu', ending: 'cthulhu_alg_god', inject: { flags: ['ct_unplug_ready', 'ct_rule_start', 'ct_rule_ready'], relics: ['ct_rel_unplug'] } },
  { name: '记忆 · 大厂 Boss 回怼', world: 'world_corp', ending: '', inject: { memory: deadByBoss('world_corp') }, expectFlags: ['memory_boss_grudge', 'boss_retorted'] },
  { name: '记忆 · 修仙 Boss 回怼', world: 'world_xiuxian', ending: '', inject: { memory: deadByBoss('world_xiuxian') }, expectFlags: ['memory_boss_grudge', 'boss_retorted'] },
  { name: '记忆 · 异世界 Boss 回怼', world: 'world_isekai', ending: '', inject: { memory: deadByBoss('world_isekai') }, expectFlags: ['memory_boss_grudge', 'boss_retorted'] },
  { name: '记忆 · 校园 Boss 回怼', world: 'world_campus', ending: '', inject: { memory: deadByBoss('world_campus') }, expectFlags: ['memory_boss_grudge', 'boss_retorted'] },
  { name: '记忆 · 三国 Boss 回怼', world: 'world_sanguo', ending: '', inject: { memory: deadByBoss('world_sanguo') }, expectFlags: ['memory_boss_grudge', 'boss_retorted'] },
  { name: '记忆 · 怪谈 Boss 回怼', world: 'world_cthulhu', ending: '', inject: { memory: deadByBoss('world_cthulhu') }, expectFlags: ['memory_boss_grudge', 'boss_retorted'] },
];
const targetedErrors: string[] = [];
const endingsSeen = new Set<string>();
for (const t of targeted) {
  const r = playRun(t.world, true, t.inject);
  if (r.ending && r.ending !== 'none') endingsSeen.add(r.ending);
  const needFlags = [...(t.expectFlags ?? []), ...(HIDDEN_BOSS_FLAG[t.ending] ? [HIDDEN_BOSS_FLAG[t.ending]] : [])];
  const okEnding = r.victory && Object.keys(WORLDS[t.world].endings).includes(r.ending);
  const okFlags = needFlags.every((f) => r.flags.includes(f));
  const problems = [
    ...r.errors,
    ...(!okEnding ? [`未通关或结局 ${r.ending} 不属于 ${t.world}`] : []),
    ...(!okFlags ? [`缺少 flag ${needFlags.filter((f) => !r.flags.includes(f)).join(',')}`] : []),
  ];
  if (problems.length > 0) targetedErrors.push(`${t.name}: ${problems.join('; ')}`);
  const exact = t.ending === '' ? '' : r.ending === t.ending ? '（即目标结局）' : '（同时走通了另一条隐藏线）';
  console.log(`  ${problems.length === 0 ? '✅' : '❌'} ${t.name.padEnd(14, '　')} → ${endingInfo(r.ending as never).title}${exact}`);
}
if (endingsSeen.size < 18) targetedErrors.push(`十八大结局未全部覆盖：${endingsSeen.size}/18`);
console.log(`  定向验证覆盖结局：${endingsSeen.size}/18`);
const totalErrors = errs.length + targetedErrors.length + wiringErrors.length + v13Errors.length;
console.log(totalErrors === 0 ? '🎉 v2.0 全部验证通过：整局不变量 · 十八大结局 · 全资产调色板 · 跨局记忆 · 终结演出 · 混沌扩展包' : `❌ 共 ${totalErrors} 处问题`);
process.exit(totalErrors === 0 ? 0 : 1);
