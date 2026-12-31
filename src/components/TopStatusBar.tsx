import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { SYNERGY_TAGS } from '../engine/config';
import { getStats, useGameStore } from '../store/useGameStore';
import { getWorld } from '../data/worlds';
import { isMuted, subscribeMuted, toggleMuted } from '../platform/audio';

const SYN_EMOJI: Record<string, string> = { moyu: '🐟', hongwen: '🔥', chouxiang: '🗣️', dugou: '🎲', kaigua: '🤖', guaitan: '🕯️' };

/** 顶部极简状态栏：位面 / 楼层 / HP 条 / 货币 / 六大羁绊计数 / 音效开关 */
export default function TopStatusBar() {
  const run = useGameStore((s) => s.run);
  const [muted, setMutedState] = useState(isMuted);
  useEffect(() => subscribeMuted(setMutedState), []);
  if (!run) return null;
  const p = run.player;
  const world = getWorld(run.worldId);
  const info = world.floors[run.floor - 1] ?? world.floors[0];
  const stats = getStats(run);
  const pct = Math.max(0, Math.min(100, (p.hp / stats.maxHp) * 100));
  const energyPct = Math.max(0, Math.min(100, p.energy));

  return (
    <div className="flex h-[52px] shrink-0 items-center gap-1.5 border-b-[3px] border-[#0d0d14] bg-abyss-800 px-2">
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <div className="flex items-center justify-between gap-1">
          <span className="truncate text-[11px] font-bold leading-tight" style={{ color: world.accent }} title={world.name}>
            第{info.id}层 {info.name}
          </span>
          <span className="flex shrink-0 gap-[2px]">
            {SYNERGY_TAGS.map((t) => {
              const s = stats.synergies[t];
              return (
                <span
                  key={t}
                  title={t}
                  className={`min-w-[14px] px-[2px] text-center text-[9px] font-bold leading-tight ${
                    s.tier >= 2 ? 'bg-neon-purple text-[#0d0d14]' : s.tier >= 1 ? 'bg-neon-green text-[#0d0d14]' : 'bg-abyss-700 text-[#6b7590]'
                  }`}
                >
                  {SYN_EMOJI[t]}
                  {s.count}
                </span>
              );
            })}
          </span>
        </div>
        <div className="relative h-[12px] w-full overflow-hidden border-2 border-[#0d0d14] bg-[#1a0f14]">
          <div className="h-full bg-gradient-to-r from-[#ff4d4f] to-[#ff8a5b] transition-[width] duration-200" style={{ width: `${pct}%` }} />
          <div className="absolute bottom-0 left-0 h-[3px] bg-neon-purple transition-[width] duration-150" style={{ width: `${energyPct}%` }} />
        </div>
      </div>
      <div className="px-text shrink-0 text-[11px] font-bold leading-tight text-white">
        {p.hp}/{stats.maxHp}
      </div>
      <div className="px-border flex h-8 shrink-0 items-center gap-1 bg-abyss-700 px-1.5 text-sm font-bold text-neon-yellow" title={world.currency}>
        <span className="text-[13px]">{world.currencyEmoji}</span>
        {p.gold}
      </div>
      <button
        onClick={toggleMuted}
        className="px-btn flex h-8 w-8 shrink-0 items-center justify-center bg-abyss-700 text-[#c8cde0]"
        aria-label={muted ? '开启音效' : '静音'}
        title={muted ? '开启 8-bit 音效' : '关闭音效'}
      >
        {muted ? <VolumeX size={15} className="text-[#6b7590]" /> : <Volume2 size={15} className="text-neon-cyan" />}
      </button>
    </div>
  );
}
