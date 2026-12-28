import { Sparkles, BookOpen, Lock, Check, Truck, Volume2, VolumeX } from 'lucide-react';
import type { WorldId } from '../engine/types';
import { useGameStore } from '../store/useGameStore';
import { getWorld, WORLD_IDS } from '../data/worlds';
import { isMuted, subscribeMuted, toggleMuted } from '../platform/audio';
import SpriteView from '../render/SpriteView';
import { useEffect, useState } from 'react';

/** 主界面：《快来撞大运》标题 + 三大位面自选 + 随机撞大运 + 天赋树 / 热梗图鉴 */
export default function TitleScreen() {
  const startIntro = useGameStore((s) => s.startIntro);
  const openMeta = useGameStore((s) => s.openMeta);
  const meta = useGameStore((s) => s.meta);
  const setChaos = useGameStore((s) => s.setChaosMode);
  const chaos = meta.chaosMode;
  const [toast, setToast] = useState('');
  const [muted, setMutedState] = useState(isMuted);
  useEffect(() => subscribeMuted(setMutedState), []);

  const pickWorld = (id: WorldId) => {
    const unlocked = id === 'world_corp' || meta.visitedWorlds.includes(id);
    if (!unlocked) {
      setToast('🔒 这个位面还没被大运撞到过 · 随机模式撞进去一次即可解锁自选');
      window.setTimeout(() => setToast(''), 2200);
      return;
    }
    startIntro('direct', id);
  };

  return (
    <div className="px-scroll flex h-full flex-col justify-between overflow-y-auto px-4 py-5">
      {/* 标题区 */}
      <div className="relative flex flex-col items-center gap-2 pt-2 text-center">
        <button
          onClick={toggleMuted}
          className="px-btn absolute right-0 top-1 flex h-8 w-8 items-center justify-center bg-abyss-800 text-[#c8cde0]"
          aria-label={muted ? '开启音效' : '静音'}
          title={muted ? '开启 8-bit 音效' : '关闭音效'}
        >
          {muted ? <VolumeX size={15} className="text-[#6b7590]" /> : <Volume2 size={15} className="text-neon-cyan" />}
        </button>
        <div className="px-border bg-abyss-800 px-3 py-1 text-[11px] tracking-widest text-neon-cyan">
          无限流 · 抽象像素 ROGUELIKE · 三大位面
        </div>
        <div className="flex items-end justify-center gap-1">
          <div className="relative">
            <div className="absolute inset-0 animate-pulse rounded-full bg-neon-pink/20 blur-2xl" />
            <SpriteView id="hero" size={80} className="relative animate-pop" />
          </div>
          <SpriteView id="truck" size={220} className="animate-slide-up" />
        </div>
        <h1 className="px-title mt-1 text-[36px] font-black leading-tight tracking-wide text-neon-yellow">快来撞大运</h1>
        <div className="px-text text-[13px] text-neon-pink">「被大运重卡创飞，随机转生到三个抽象位面」</div>
      </div>

      {/* 位面卡片 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 px-1 text-[10px] font-bold text-[#8a90a8]">
          <span className="shrink-0">定向撞大运 · 到访过可自选</span>
          <span className="truncate text-neon-green">未到访位面权重 ×5</span>
        </div>
        {WORLD_IDS.map((id) => {
          const w = getWorld(id);
          const unlocked = id === 'world_corp' || meta.visitedWorlds.includes(id);
          const cleared = meta.clearedWorlds.includes(id);
          return (
            <button
              key={id}
              onClick={() => pickWorld(id)}
              className={`px-btn px-corners flex items-center gap-3 bg-abyss-800 p-2 text-left ${unlocked ? 'hover:brightness-110' : 'opacity-70'}`}
              style={{ boxShadow: unlocked ? `inset 4px 0 0 ${w.accent}, 0 3px 0 #0d0d14` : undefined }}
            >
              <SpriteView id={w.bossId} size={44} className={unlocked ? '' : 'grayscale'} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-black" style={{ color: unlocked ? w.accent : '#8a90a8' }}>
                  {unlocked ? w.name : '？？？ 位面（未解锁）'}
                </div>
                <div className="truncate text-[10px] leading-snug text-[#8a90a8]">
                  {unlocked ? `${w.tagline} · 货币：${w.currencyEmoji} ${w.currency}` : '随机撞大运到访一次后解锁自选'}
                </div>
              </div>
              <span className={`flex shrink-0 items-center gap-1 px-1.5 py-0.5 text-[10px] font-black ${cleared ? 'bg-neon-yellow text-[#0d0d14]' : unlocked ? 'bg-neon-green text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'}`}>
                {cleared ? (
                  <>
                    <Check size={11} /> 已通关
                  </>
                ) : unlocked ? (
                  '可自选'
                ) : (
                  <>
                    <Lock size={11} /> 未解锁
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* 抽象浓度开关 */}
      <div className="flex items-center gap-2 px-1">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold text-neon-pink">抽象浓度</div>
          <div className="truncate text-[10px] leading-snug text-[#8a90a8]">{chaos ? '混沌装备・乱入精英・抽象奇遇全开' : '文明打工人，三大位面原味内容'}</div>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => setChaos(true)}
            className={`px-btn px-corners h-8 px-2 text-[11px] font-black ${chaos ? 'bg-neon-pink text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'}`}
          >
            🌀 彻底发疯
          </button>
          <button
            onClick={() => setChaos(false)}
            className={`px-btn px-corners h-8 px-2 text-[11px] font-black ${!chaos ? 'bg-neon-cyan text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'}`}
          >
            🙂 文明打工人
          </button>
        </div>
      </div>

      {/* 操作区 */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-[11px] text-[#b8c0d8]">
          <span>
            梗能量 <b className="text-neon-yellow">{meta.memePoints}</b>
          </span>
          <span>
            通关 <b className="text-neon-green">{meta.wins}</b> / {meta.runs} 局
          </span>
          <span>
            位面 <b className="text-neon-cyan">{meta.visitedWorlds.length}/3</b>
          </span>
          <span>
            结局 <b className="text-neon-pink">{meta.codex.endings.length}/9</b>
          </span>
        </div>
        <button
          onClick={() => startIntro('random')}
          className="px-btn px-corners flex h-16 w-full items-center justify-center gap-3 bg-neon-pink text-lg font-black text-[#0d0d14]"
        >
          <Truck size={22} strokeWidth={2.5} />
          快 来 撞 大 运 ！
        </button>
        {toast && <div className="px-border bg-abyss-700 px-2 py-1 text-center text-[11px] text-neon-yellow">{toast}</div>}
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => openMeta('talents')} className="px-btn flex h-14 items-center justify-center gap-2 bg-abyss-600 text-sm font-bold text-neon-cyan">
            <Sparkles size={18} /> 天赋树
          </button>
          <button onClick={() => openMeta('codex')} className="px-btn flex h-14 items-center justify-center gap-2 bg-abyss-600 text-sm font-bold text-neon-yellow">
            <BookOpen size={18} /> 热梗图鉴
          </button>
        </div>
        <div className="pb-1 text-center text-[10px] leading-snug text-[#6b7590]">
          v1.3 · 3 位面 · 5 大羁绊 · 78 件基底 · 混沌抽象扩展包 · {meta.lastRunMemory ? `上局：${getWorld(meta.lastRunMemory.worldId).shortName}「${meta.lastRunMemory.epitaph}」` : '随机模式自带起手盲盒福利'}
        </div>
      </div>
    </div>
  );
}
