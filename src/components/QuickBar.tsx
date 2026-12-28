import { Zap, FastForward, Pause, Play } from 'lucide-react';
import { ENERGY_MAX } from '../engine/config';
import { pickUlt } from '../engine/combatEngine';
import { getStats, useGameStore } from '../store/useGameStore';

/** 战斗/探索快捷条：大招能量按钮（满 100 闪烁可点）+ 倍速切换 + 暂停 */
export default function QuickBar() {
  const run = useGameStore((s) => s.run);
  const combat = useGameStore((s) => s.combat);
  const speed = useGameStore((s) => s.speed);
  const toggleSpeed = useGameStore((s) => s.toggleSpeed);
  const manualPaused = useGameStore((s) => s.manualPaused);
  const togglePause = useGameStore((s) => s.togglePause);
  const castUlt = useGameStore((s) => s.castUlt);
  const outro = useGameStore((s) => s.outro);

  const energy = combat ? combat.energy : (run?.player.energy ?? 0);
  const ultName = combat?.ultName ?? (run ? pickUlt(getStats(run), run.player).name : '发疯文学');
  const ready = energy >= ENERGY_MAX;
  // 终结演出期间锁定大招
  const canCast = ready && !!combat && combat.phase === 'running' && !outro;
  const pct = Math.min(100, (energy / ENERGY_MAX) * 100);
  const inCombat = !!combat;

  return (
    <div className="flex h-[44px] shrink-0 items-stretch gap-1.5 border-b-[3px] border-[#0d0d14] bg-abyss-800 px-2 py-1">
      <button
        onClick={castUlt}
        disabled={!canCast}
        className={`px-btn relative flex min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden text-sm font-bold ${
          canCast ? 'animate-blink bg-neon-yellow text-[#0d0d14]' : 'bg-abyss-700 text-neon-yellow'
        }`}
      >
        <div className="absolute inset-y-0 left-0 bg-neon-purple/40 transition-[width] duration-150" style={{ width: `${pct}%` }} />
        <Zap size={16} className="relative shrink-0" fill="currentColor" />
        <span className="relative truncate">{outro ? '🎬 终结演出中…（点击画面跳过）' : canCast ? `⚡ 点击释放「${ultName}」！` : `⚡ ${ultName} ${Math.floor(energy)}%`}</span>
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
  );
}
