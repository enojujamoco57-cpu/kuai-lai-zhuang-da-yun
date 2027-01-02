import { useEffect, useRef, useState } from 'react';
import { Sparkles, BookOpen, Trophy, Lock, Check, Truck, Volume2, VolumeX, Minus, Plus, Calendar } from 'lucide-react';
import type { WorldId } from '../engine/types';
import { HEAT_LEVELS, getHeatLevel } from '../engine/config';
import { useGameStore } from '../store/useGameStore';
import { ALL_ENDINGS, getWorld, WORLD_IDS } from '../data/worlds';
import { ALL_ITEMS } from '../data/items';
import { ORIGINS, getOrigin, isOriginUnlocked } from '../data/origins';
import { getDailyChallenge, getDailyModifier, todayDateKey } from '../data/dailyModifiers';
import { ACHIEVEMENTS } from '../data/achievements';
import { isMuted, subscribeMuted, toggleMuted } from '../platform/audio';
import SpriteView from '../render/SpriteView';

/** 主界面：《快来撞大运》v3.0：10 大位面 + 出身选择器 + 内卷难度 + 每日挑战 + 天赋/图鉴/成就 */
export default function TitleScreen() {
  const startIntro = useGameStore((s) => s.startIntro);
  const startDailyRun = useGameStore((s) => s.startDailyRun);
  const selectOrigin = useGameStore((s) => s.selectOrigin);
  const selectHeat = useGameStore((s) => s.selectHeat);
  const openMeta = useGameStore((s) => s.openMeta);
  const meta = useGameStore((s) => s.meta);
  const setChaos = useGameStore((s) => s.setChaosMode);
  const chaos = meta.chaosMode;
  const [toast, setToast] = useState('');
  const toastTimer = useRef(0);
  const [muted, setMutedState] = useState(isMuted);
  useEffect(() => subscribeMuted(setMutedState), []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2200);
  };

  const pickWorld = (id: WorldId) => {
    const unlocked = id === 'world_corp' || meta.visitedWorlds.includes(id);
    if (!unlocked) {
      showToast('🔒 这个位面还没被大运撞到过 · 随机模式撞进去一次即可解锁自选');
      return;
    }
    startIntro('direct', id);
  };

  const selectedOrigin = getOrigin(meta.selectedOrigin);
  const heat = Math.max(0, Math.min(HEAT_LEVELS.length - 1, meta.selectedHeat ?? 0));
  const heatDef = HEAT_LEVELS[heat] ?? getHeatLevel(heat);

  const today = todayDateKey();
  const daily = getDailyChallenge(today, WORLD_IDS);
  const dailyWorld = getWorld(daily.worldId);
  const dailyMod = getDailyModifier(daily.modId);
  const dailyDone = meta.dailyCompletedDate === today;

  return (
    <div className="px-scroll flex h-full flex-col gap-2 overflow-y-auto px-3 py-2.5">
      {/* 标题区 */}
      <div className="relative flex flex-col items-center gap-1 pt-0.5 text-center">
        <button
          onClick={toggleMuted}
          className="px-btn !absolute right-0 top-0 flex h-8 w-8 items-center justify-center bg-abyss-800 text-[#c8cde0]"
          aria-label={muted ? '开启音效' : '静音'}
          title={muted ? '开启 8-bit 音效' : '关闭音效'}
        >
          {muted ? <VolumeX size={15} className="text-[#6b7590]" /> : <Volume2 size={15} className="text-neon-cyan" />}
        </button>
        <div className="px-border bg-abyss-800 px-2.5 py-0.5 text-[10px] tracking-widest text-neon-cyan">
          无限流 · 抽象像素 ROGUELIKE · 10 大位面
        </div>
        <div className="flex items-end justify-center gap-1">
          <div className="relative">
            <div className="absolute inset-0 animate-pulse rounded-full bg-neon-pink/20 blur-2xl" />
            <SpriteView id="hero" size={44} className="relative animate-pop" />
          </div>
          <SpriteView id="truck" size={144} className="animate-slide-up" />
        </div>
        <h1 className="px-title text-[26px] font-black leading-none tracking-wide text-neon-yellow">快来撞大运</h1>
        <div className="px-text text-[11px] text-neon-pink">「被大运重卡创飞，随机转生到十个抽象位面」</div>
      </div>

      {/* 位面卡片：10 大位面 2 列紧凑可滚动网格 */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2 px-1 text-[10px] font-bold text-[#8a90a8]">
          <span className="shrink-0">定向撞大运 · 到访过可自选 ({meta.visitedWorlds.length}/{WORLD_IDS.length})</span>
          <span className="truncate text-neon-green">未到访权重 ×5</span>
        </div>
        <div className="px-scroll grid max-h-[252px] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
          {WORLD_IDS.map((id) => {
            const w = getWorld(id);
            const unlocked = id === 'world_corp' || meta.visitedWorlds.includes(id);
            const cleared = meta.clearedWorlds.includes(id);
            return (
              <button
                key={id}
                onClick={() => pickWorld(id)}
                className={`px-btn px-corners flex items-center gap-1.5 bg-abyss-800 p-1 text-left ${unlocked ? 'hover:brightness-110' : 'opacity-70'}`}
                style={{ boxShadow: unlocked ? `inset 3px 0 0 ${w.accent}, 0 3px 0 #0d0d14` : undefined }}
              >
                <SpriteView id={w.bossId} size={32} className={unlocked ? 'shrink-0' : 'shrink-0 grayscale'} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[11px] font-black" style={{ color: unlocked ? w.accent : '#8a90a8' }}>
                      {unlocked ? w.shortName : '？？？'}
                    </span>
                    <span
                      className={`shrink-0 px-1 text-[9px] font-black ${
                        cleared ? 'bg-neon-yellow text-[#0d0d14]' : unlocked ? 'bg-neon-green text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'
                      }`}
                    >
                      {cleared ? <Check size={9} /> : unlocked ? '可选' : <Lock size={9} />}
                    </span>
                  </div>
                  <div className="truncate text-[9px] leading-snug text-[#8a90a8]">
                    {unlocked ? `${w.currencyEmoji} ${w.currency}` : '随机撞入解锁'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 出身选择器（6 个出身横向紧凑选择条） */}
      <div className="flex flex-col gap-1 border-2 border-[#0d0d14] bg-abyss-800/80 p-1.5">
        <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
          <span className="text-neon-cyan">🎭 出身选择</span>
          <span className="truncate text-neon-yellow">{selectedOrigin.name} · {selectedOrigin.title}</span>
        </div>
        <div className="px-scroll flex gap-1 overflow-x-auto pb-0.5">
          {ORIGINS.map((o) => {
            const unlocked = isOriginUnlocked(o.id, meta);
            const active = selectedOrigin.id === o.id;
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  selectOrigin(o.id);
                  if (!unlocked) showToast(`🔒 「${o.name}」未解锁：${o.unlockHint}`);
                }}
                title={unlocked ? `${o.name}：${o.desc}` : `未解锁：${o.unlockHint}`}
                className={`px-btn flex w-[84px] shrink-0 flex-col items-center gap-0.5 px-1 py-1 text-center ${
                  active
                    ? 'bg-abyss-600 text-white'
                    : unlocked
                      ? 'bg-abyss-900 text-[#c8cde0] hover:brightness-110'
                      : 'bg-abyss-950 text-[#6b7590] opacity-75'
                }`}
                style={{ borderColor: active ? '#22d3ee' : undefined }}
              >
                <div className="relative flex items-center justify-center">
                  <SpriteView id={o.spriteId} size={16} className={unlocked ? '' : 'grayscale'} />
                  {!unlocked && <Lock size={9} className="absolute -right-2 -top-0.5 text-neon-orange" />}
                </div>
                <div className="w-full truncate text-[10px] font-black leading-tight">{o.name}</div>
                <div className={`w-full truncate text-[8px] leading-tight ${active ? 'text-neon-cyan' : unlocked ? 'text-neon-green' : 'text-neon-orange'}`}>
                  {active ? '✓ 已选' : unlocked ? '可选' : o.unlockHint}
                </div>
              </button>
            );
          })}
        </div>
        <div className="line-clamp-1 text-[9px] leading-tight text-[#8a90a8]" title={selectedOrigin.desc}>
          {selectedOrigin.desc}
        </div>
      </div>

      {/* 内卷难度（Heat Lv.0–5）步进器 + 抽象浓度 */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 border-2 border-[#0d0d14] bg-abyss-800/80 px-1.5 py-1">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[10px] font-bold">
              <span className={heat > 0 ? 'text-neon-orange' : 'text-neon-green'}>
                🔥 内卷 Lv.{heatDef.level}「{heatDef.name}」
              </span>
              <span className="bg-abyss-950 px-1 text-[9px] font-black text-neon-yellow">梗能量 ×{heatDef.pointsMul}</span>
            </div>
            <div className="truncate text-[9px] text-[#8a90a8]" title={heatDef.desc}>
              {heatDef.desc}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={heat <= 0}
              onClick={() => selectHeat(heat - 1)}
              aria-label="降低内卷难度"
              className="px-btn flex h-7 w-7 items-center justify-center bg-abyss-700 text-white"
            >
              <Minus size={12} />
            </button>
            <span className="w-7 text-center text-[11px] font-black text-neon-yellow">Lv.{heat}</span>
            <button
              type="button"
              disabled={heat >= HEAT_LEVELS.length - 1}
              onClick={() => selectHeat(heat + 1)}
              aria-label="提高内卷难度"
              className="px-btn flex h-7 w-7 items-center justify-center bg-abyss-700 text-white"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>

        {/* 抽象浓度开关 */}
        <div className="flex items-center gap-2 px-0.5">
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold text-neon-pink">抽象浓度</div>
            <div className="truncate text-[9px] leading-snug text-[#8a90a8]">
              {chaos ? '混沌装备・乱入精英・抽象奇遇全开' : '文明打工人，十大位面原味内容'}
            </div>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              onClick={() => setChaos(true)}
              className={`px-btn px-corners h-7 px-2 text-[10px] font-black ${chaos ? 'bg-neon-pink text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'}`}
            >
              🌀 彻底发疯
            </button>
            <button
              onClick={() => setChaos(false)}
              className={`px-btn px-corners h-7 px-2 text-[10px] font-black ${!chaos ? 'bg-neon-cyan text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'}`}
            >
              🙂 文明打工人
            </button>
          </div>
        </div>
      </div>

      {/* 操作区：每日撞大运 + 随机开撞 + 天赋/图鉴/成就 */}
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={startDailyRun}
          className="px-btn px-corners flex items-center justify-between gap-2 bg-abyss-700 px-2.5 py-1.5 text-left hover:brightness-110"
          style={{ boxShadow: 'inset 3px 0 0 #ffe14d, 0 3px 0 #0d0d14' }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[11px] font-black text-neon-yellow">
              <Calendar size={12} className="shrink-0" />
              <span className="shrink-0">每日撞大运</span>
              <span className="truncate text-neon-cyan">· {dailyWorld.shortName}</span>
              {dailyMod && (
                <span className="truncate text-neon-pink">
                  · {dailyMod.emoji} {dailyMod.name}
                </span>
              )}
            </div>
            <div className="truncate text-[9px] text-[#b8c0d8]">
              {daily.dateKey} · {dailyMod?.desc ?? ''}
            </div>
          </div>
          <span
            className={`shrink-0 px-1.5 py-0.5 text-[10px] font-black ${
              dailyDone ? 'bg-neon-green text-[#0d0d14]' : 'bg-neon-yellow text-[#0d0d14]'
            }`}
          >
            {dailyDone ? '✓ 今日已完成' : '挑战'}
          </span>
        </button>

        {toast && <div className="px-border bg-abyss-700 px-2 py-1 text-center text-[10px] text-neon-yellow">{toast}</div>}

        <button
          onClick={() => startIntro('random')}
          className="px-btn px-corners flex h-12 w-full items-center justify-center gap-2.5 bg-neon-pink text-base font-black text-[#0d0d14]"
        >
          <Truck size={20} strokeWidth={2.5} />
          快 来 撞 大 运 ！
        </button>

        <div className="flex items-center justify-between px-0.5 text-[10px] text-[#b8c0d8]">
          <span>
            梗能量 <b className="text-neon-yellow">{meta.memePoints}</b>
          </span>
          <span>
            通关 <b className="text-neon-green">{meta.wins}</b>/{meta.runs}
          </span>
          <span>
            位面 <b className="text-neon-cyan">{meta.visitedWorlds.length}/{WORLD_IDS.length}</b>
          </span>
          <span>
            结局 <b className="text-neon-pink">{meta.codex.endings.length}/{ALL_ENDINGS.length}</b>
          </span>
          <span>
            成就 <b className="text-neon-yellow">{meta.achievements.length}/{ACHIEVEMENTS.length}</b>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => openMeta('talents')} className="px-btn flex h-11 items-center justify-center gap-1 bg-abyss-600 text-[12px] font-bold text-neon-cyan">
            <Sparkles size={15} /> 天赋树
          </button>
          <button onClick={() => openMeta('codex')} className="px-btn flex h-11 items-center justify-center gap-1 bg-abyss-600 text-[12px] font-bold text-neon-yellow">
            <BookOpen size={15} /> 热梗图鉴
          </button>
          <button onClick={() => openMeta('achievements')} className="px-btn flex h-11 items-center justify-center gap-1 bg-abyss-600 text-[12px] font-bold text-neon-pink">
            <Trophy size={15} /> 成就
          </button>
        </div>

        <div className="text-center text-[9px] leading-snug text-[#6b7590]">
          v3.0 · {WORLD_IDS.length} 位面 / {ALL_ENDINGS.length} 结局 / {ALL_ITEMS.length} 件基底 ·{' '}
          {meta.lastRunMemory ? `上局：${getWorld(meta.lastRunMemory.worldId).shortName}「${meta.lastRunMemory.epitaph}」` : '随机模式自带起手盲盒福利'}
        </div>
      </div>
    </div>
  );
}
