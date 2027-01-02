import { Zap, FastForward, Pause, Play, Lock } from 'lucide-react';
import { CONSUMABLE_MAX, ENERGY_MAX, RARITY_COLORS } from '../engine/config';
import { pickUlt } from '../engine/combatEngine';
import { getConsumable } from '../data/consumables';
import { getStats, useGameStore } from '../store/useGameStore';
import SpriteView from '../render/SpriteView';

/** 战斗/探索快捷条：随身梗道具栏（最多 3 格）+ 大招能量按钮（满 100 闪烁可点）+ 暂停 + 倍速 */
export default function QuickBar() {
  const run = useGameStore((s) => s.run);
  const combat = useGameStore((s) => s.combat);
  const speed = useGameStore((s) => s.speed);
  const toggleSpeed = useGameStore((s) => s.toggleSpeed);
  const manualPaused = useGameStore((s) => s.manualPaused);
  const togglePause = useGameStore((s) => s.togglePause);
  const castUlt = useGameStore((s) => s.castUlt);
  const useConsumable = useGameStore((s) => s.useConsumable);
  const outro = useGameStore((s) => s.outro);

  const energy = combat ? combat.energy : (run?.player.energy ?? 0);
  const ultName = combat?.ultName ?? (run ? pickUlt(getStats(run), run.player).name : '发疯文学');
  const ready = energy >= ENERGY_MAX;
  // 终结演出期间锁定大招与随身道具
  const inOutro = !!outro;
  const inCombat = !!combat;
  const inMidChoice = inCombat && combat.phase !== 'running';
  const ended = !run || run.phase === 'dead' || run.phase === 'victory';
  const canCast = ready && inCombat && combat.phase === 'running' && !inOutro;
  const pct = Math.min(100, (energy / ENERGY_MAX) * 100);
  const consumables = run?.player.consumables ?? [];
  const lockHint = inOutro ? '演出锁定' : inMidChoice ? '嘴炮锁定' : '';

  return (
    <div className="flex shrink-0 flex-col gap-1 border-b-[3px] border-[#0d0d14] bg-abyss-800 px-2 py-1">
      {/* 随身梗道具栏：最多 3 格 */}
      <div className="flex items-center gap-1">
        <div
          className="flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-[#8a90a8]"
          title={inOutro ? '终结演出期间随身道具已锁定' : inMidChoice ? '战中嘴炮抉择期间已锁定' : '随身梗道具（战斗全可用；探索期仅通用道具可用）'}
        >
          <span>🎒</span>
          {lockHint && (
            <span className="flex items-center gap-0.5 bg-abyss-950 px-1 py-0.5 text-[9px] text-neon-yellow">
              <Lock size={9} />
              {lockHint}
            </span>
          )}
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-3 gap-1">
          {Array.from({ length: CONSUMABLE_MAX }).map((_, i) => {
            const cid = consumables[i];
            const def = cid ? getConsumable(cid) : null;
            if (!def) {
              return (
                <div
                  key={i}
                  className="flex h-[30px] items-center justify-center border border-dashed border-[#2a3555] bg-abyss-900/60 text-[10px] text-[#566080]"
                >
                  空道具格
                </div>
              );
            }
            const exploreBlocked = !inCombat && !def.usableInExplore;
            const disabled = ended || inOutro || inMidChoice || exploreBlocked;
            const rc = RARITY_COLORS[def.rarity];
            const reason = inOutro
              ? '终结演出期间已锁定'
              : inMidChoice
                ? '战中嘴炮抉择期间已锁定'
                : exploreBlocked
                  ? '仅限战斗中使用'
                  : '点击立即使用';
            return (
              <button
                key={`${cid}-${i}`}
                type="button"
                disabled={disabled}
                onClick={() => useConsumable(i)}
                title={`${def.name}（${reason}）：${def.desc}`}
                className={`px-btn flex h-[30px] min-w-0 items-center gap-1 px-1 text-left ${
                  disabled ? 'bg-abyss-900 text-[#6b7590]' : 'bg-abyss-700 text-white hover:brightness-110'
                }`}
                style={{ borderColor: disabled ? '#1c2440' : rc }}
              >
                <SpriteView id={def.spriteId} size={24} className="shrink-0" />
                <span className="min-w-0 flex-1 truncate text-[10px] font-bold" style={{ color: disabled ? '#8a90a8' : rc }}>
                  {def.name}
                </span>
                {exploreBlocked && (
                  <span className="shrink-0 bg-abyss-950 px-0.5 text-[8px] font-bold text-neon-orange">仅战</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 大招 + 暂停 + 倍速 */}
      <div className="flex h-[36px] items-stretch gap-1.5">
        <button
          onClick={castUlt}
          disabled={!canCast}
          className={`px-btn relative flex min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden text-sm font-bold ${
            canCast ? 'animate-blink bg-neon-yellow text-[#0d0d14]' : 'bg-abyss-700 text-neon-yellow'
          }`}
        >
          <div className="absolute inset-y-0 left-0 bg-neon-purple/40 transition-[width] duration-150" style={{ width: `${pct}%` }} />
          <Zap size={16} className="relative shrink-0" fill="currentColor" />
          <span className="relative truncate">
            {inOutro ? '终结演出中…（点击画面跳过）' : canCast ? `点击释放「${ultName}」！` : `${ultName} ${Math.floor(energy)}%`}
          </span>
        </button>
        {inCombat && (
          <button
            onClick={togglePause}
            aria-label={manualPaused ? '继续' : '暂停'}
            className={`px-btn flex w-[44px] items-center justify-center ${manualPaused ? 'bg-neon-green text-[#0d0d14]' : 'bg-abyss-600 text-neon-green'}`}
          >
            {manualPaused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}
        <button
          onClick={toggleSpeed}
          className={`px-btn flex w-[60px] items-center justify-center gap-1 text-sm font-bold ${
            speed === 2 ? 'bg-neon-cyan text-[#0d0d14]' : 'bg-abyss-600 text-neon-cyan'
          }`}
        >
          <FastForward size={16} /> {speed}x
        </button>
      </div>
    </div>
  );
}
