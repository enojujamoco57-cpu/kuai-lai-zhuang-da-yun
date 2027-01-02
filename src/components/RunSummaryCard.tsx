import { RotateCcw, Sparkles, Home, Shuffle, Trophy } from 'lucide-react';
import type { SynergyTag } from '../engine/types';
import { RARITY_COLORS, SYNERGY_INFO, SYNERGY_TAGS, getHeatLevel } from '../engine/config';
import { activeCombos } from '../engine/synergyCalc';
import { completedChains, generateEpitaph } from '../engine/metaSystem';
import { getStats, useGameStore } from '../store/useGameStore';
import { getItem } from '../data/items';
import { getOrigin } from '../data/origins';
import { getDailyModifier } from '../data/dailyModifiers';
import { getAchievement } from '../data/achievements';
import { getCompanion } from '../data/companions';
import { getWorld } from '../data/worlds';
import SpriteView from '../render/SpriteView';

const SLOTS: { id: 'weapon' | 'armor' | 'accessory'; name: string }[] = [
  { id: 'weapon', name: '武器' },
  { id: 'armor', name: '防具' },
  { id: 'accessory', name: '饰品' },
];

/** 撞大运战报：出身/内卷/每日徽章 + 像素表情 + 结局/死因标题 + 新解锁成就 + 构筑 + 梗能量 + 一键再撞 */
export default function RunSummaryCard() {
  const run = useGameStore((s) => s.run);
  const meta = useGameStore((s) => s.meta);
  const startIntro = useGameStore((s) => s.startIntro);
  const goTitle = useGameStore((s) => s.goTitle);
  const openMeta = useGameStore((s) => s.openMeta);

  if (!run) return null;
  const won = run.phase === 'victory';
  const p = run.player;
  const stats = getStats(run);
  const epitaph = generateEpitaph(run);
  const chains = completedChains(run);
  const settlement = run.settlement;
  const world = getWorld(run.worldId);
  const companion = getCompanion(p.companion);
  const hidden = won && run.ending !== 'none' && run.ending !== world.endings.normal;
  const floorInfo = world.floors[run.floor - 1] ?? world.floors[0];
  const bossSprite = world.bossId;

  const originDef = getOrigin(p.origin);
  const heatDef = getHeatLevel(run.heat);
  const dailyMod = run.dailyMod ? getDailyModifier(run.dailyMod) : null;
  const comboList = activeCombos(stats);
  const newAchs = (run.newAchievements ?? [])
    .map((id) => getAchievement(id))
    .filter((a): a is NonNullable<typeof a> => !!a);
  const achTotalPoints = newAchs.reduce((sum, a) => sum + a.rewardPoints, 0);

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-abyss-950/90 p-3">
      <div className="px-corners px-border flex max-h-full w-full flex-col overflow-hidden bg-abyss-900">
        {/* 内容区可滚动，底部操作按钮始终可见 */}
        <div className="px-scroll min-h-0 flex-1 overflow-y-auto">
          {/* 头部条 */}
          <div className="flex items-center justify-between border-b-[3px] border-[#0d0d14] bg-abyss-800 px-3 py-1.5">
            <span className="px-text text-[11px] font-black tracking-widest text-neon-cyan">撞大运战报 · LUCKY REPORT</span>
            <span className="truncate pl-2 text-[11px] font-bold text-[#8a90a8]" style={{ color: world.accent }}>
              {world.shortName} · 第 {meta.runs} 局
            </span>
          </div>

          {/* 本局出身 / 内卷 Lv / 每日挑战徽章 */}
          <div className="flex flex-wrap items-center justify-center gap-1 border-b-2 border-[#0d0d14] bg-abyss-950/70 px-3 py-1.5">
            <span className="flex items-center gap-1 border border-neon-cyan/50 bg-abyss-800 px-1.5 py-0.5 text-[10px] font-bold text-neon-cyan">
              <SpriteView id={originDef.spriteId} size={16} />
              出身·{originDef.name}
            </span>
            <span
              className={`border px-1.5 py-0.5 text-[10px] font-bold ${
                heatDef.level > 0
                  ? 'border-neon-orange/60 bg-abyss-800 text-neon-orange'
                  : 'border-[#2a3555] bg-abyss-800 text-[#8a90a8]'
              }`}
            >
              🔥 内卷 Lv.{heatDef.level}·{heatDef.name}
            </span>
            {run.dailyDate && (
              <span
                className="border border-neon-yellow/70 bg-abyss-800 px-1.5 py-0.5 text-[10px] font-bold text-neon-yellow"
                title={dailyMod?.desc ?? ''}
              >
                📅 每日挑战 {run.dailyDate}
                {dailyMod ? ` · ${dailyMod.emoji}${dailyMod.name}` : ''}
              </span>
            )}
          </div>

          {/* 表情 + 标题 */}
          <div className="flex flex-col items-center gap-1 px-3 pb-2 pt-3 text-center">
            <div className="relative">
              <div className={`absolute inset-0 blur-2xl ${won ? 'bg-neon-yellow/30' : 'bg-neon-red/30'}`} />
              <SpriteView id={won ? (hidden ? 'emo_cool' : bossSprite) : 'emo_dead'} size={84} className="relative animate-pop" />
            </div>
            {hidden && <div className="px-border bg-neon-pink px-2 py-0.5 text-[10px] font-black text-[#0d0d14]">★ 隐藏结局解锁</div>}
            <div className={`px-title mt-1 text-xl font-black leading-tight ${won ? 'text-neon-yellow' : 'text-neon-red'}`}>{epitaph.title}</div>
            <div className="max-w-[320px] text-[12px] leading-snug text-[#b8c0d8]">{epitaph.detail}</div>
            <div className="text-[10px] text-[#8a90a8]">
              {world.name} · {floorInfo.name} · 货币 {world.currencyEmoji} {p.gold}
            </div>
            {chains.length > 0 && (
              <div className="mt-1 flex flex-wrap justify-center gap-1">
                {chains.map((c) => (
                  <span key={c} className="bg-abyss-700 px-1.5 py-0.5 text-[10px] font-bold text-neon-green">
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 本局新解锁成就高亮列表 */}
          {newAchs.length > 0 && (
            <div className="mx-3 mb-2 border-2 border-neon-yellow bg-abyss-800 p-2">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-black">
                <span className="flex items-center gap-1 text-neon-yellow">
                  <Trophy size={13} /> 本局新解锁成就（{newAchs.length} 项）
                </span>
                <span className="bg-neon-yellow px-1.5 py-0.5 text-[10px] text-[#0d0d14]">额外 +⚡{achTotalPoints}</span>
              </div>
              <div className="flex flex-col gap-1">
                {newAchs.map((a) => (
                  <div key={a.id} className="flex items-center gap-2 border border-[#2a3555] bg-abyss-950/80 px-1.5 py-1">
                    <SpriteView id={a.spriteId} size={24} className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11px] font-black text-white">{a.title}</div>
                      <div className="truncate text-[9px] text-[#b8c0d8]">{a.desc}</div>
                    </div>
                    <span className="shrink-0 text-[10px] font-black text-neon-yellow">+⚡{a.rewardPoints}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 数据 */}
          <div className="grid grid-cols-3 gap-1.5 px-3 pb-2">
            {[
              { k: '到达', v: `第 ${run.floor} 层`, c: 'text-neon-cyan' },
              { k: '击杀', v: `${p.kills}`, c: 'text-neon-red' },
              { k: '精英', v: `${p.elitesKilled}`, c: 'text-neon-pink' },
              { k: '奇遇', v: `${p.eventsTriggered}`, c: 'text-neon-purple' },
              { k: '收集梗', v: `${p.collectedMemes.length}`, c: 'text-neon-yellow' },
              { k: '总伤害', v: `${p.damageDealt}`, c: 'text-neon-orange' },
            ].map((it) => (
              <div key={it.k} className="border-2 border-[#0d0d14] bg-abyss-800 px-2 py-1">
                <div className="text-[10px] text-[#8a90a8]">{it.k}</div>
                <div className={`px-text text-[14px] font-black ${it.c}`}>{it.v}</div>
              </div>
            ))}
          </div>

          {/* 构筑 */}
          <div className="px-3 pb-2">
            <div className="mb-1 text-[11px] font-bold text-[#8a90a8]">本局构筑</div>
            {comboList.length > 0 && (
              <div className="mb-1 flex flex-wrap gap-1">
                {comboList.map((c) => (
                  <span
                    key={c.id}
                    className="border bg-abyss-950 px-1.5 py-0.5 text-[10px] font-black"
                    style={{ borderColor: c.color, color: c.color }}
                  >
                    ✨ {c.emoji} {c.name}
                  </span>
                ))}
              </div>
            )}
            <div className="mb-1.5 flex flex-wrap gap-1">
              {SYNERGY_TAGS.map((t) => {
                const s = stats.synergies[t as SynergyTag];
                const info = SYNERGY_INFO[t as SynergyTag];
                const active = s.tier >= 1;
                return (
                  <span
                    key={t}
                    className="border px-1.5 py-0.5 text-[10px] font-bold"
                    style={{ borderColor: active ? info.color : '#2a3555', color: active ? info.color : '#6b7590' }}
                  >
                    {info.emoji} {info.name} {s.count}/3{active ? (s.tier >= 2 ? ' · 3件套' : ' · 2件套') : ''}
                  </span>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {SLOTS.map((slot) => {
                const inst = p.equipment[slot.id];
                const item = getItem(inst?.baseId ?? null);
                return (
                  <div key={slot.id} className="flex items-center gap-1.5 border-2 border-[#0d0d14] bg-abyss-800 p-1">
                    {item && inst ? (
                      <>
                        <SpriteView id={item.spriteId} size={28} />
                        <div className="min-w-0">
                          <div className="text-[9px] text-[#8a90a8]">{slot.name}</div>
                          <div className="truncate text-[11px] font-bold" style={{ color: RARITY_COLORS[inst.rarity] }}>
                            {item.name}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-[10px] text-[#6b7590]">{slot.name} · 空</div>
                    )}
                  </div>
                );
              })}
            </div>
            {p.relics.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {p.relics.map((id) => {
                  const item = getItem(id);
                  if (!item) return null;
                  return (
                    <span key={id} className="flex items-center gap-1 border-2 border-[#0d0d14] bg-abyss-800 p-0.5 pr-1 text-[10px] font-bold" style={{ color: RARITY_COLORS[item.rarity] }}>
                      <SpriteView id={item.spriteId} size={20} />
                      {item.name}
                    </span>
                  );
                })}
              </div>
            )}
            {companion && (
              <div className="mt-1.5 flex items-center gap-1.5 border-2 border-[#0d0d14] bg-abyss-800 p-1 text-[11px] font-bold text-neon-pink">
                <SpriteView id={companion.spriteId} size={22} />
                跟班：{companion.name}
              </div>
            )}
          </div>

          {/* 梗能量 */}
          {settlement && (
            <div className="mx-3 mb-2 border-2 border-[#0d0d14] bg-abyss-950 px-2 py-1.5">
              {settlement.lines.map((l) => (
                <div key={l.label} className="flex justify-between text-[11px] text-[#c8cde0]">
                  <span>{l.label}</span>
                  <span className="text-neon-yellow">+{l.value}</span>
                </div>
              ))}
              {achTotalPoints > 0 && (
                <div className="flex justify-between text-[11px] text-neon-pink">
                  <span>新解锁成就奖励（{newAchs.length} 项）</span>
                  <span className="text-neon-yellow">+{achTotalPoints}</span>
                </div>
              )}
              <div className="mt-1 flex items-center justify-between border-t-2 border-[#1c2440] pt-1">
                <span className="text-[12px] font-bold text-white">获得梗能量</span>
                <span className="px-text animate-blink text-lg font-black text-neon-yellow">+{settlement.total + achTotalPoints}</span>
              </div>
              <div className="text-right text-[10px] text-[#8a90a8]">当前余额 {meta.memePoints}</div>
            </div>
          )}
        </div>

        {/* 操作（固定在卡片底部） */}
        <div className="grid shrink-0 grid-cols-3 gap-1.5 border-t-[3px] border-[#0d0d14] px-3 py-2">
          <button onClick={() => startIntro('random')} className="px-btn flex h-14 flex-col items-center justify-center gap-0.5 bg-neon-pink text-[12px] font-black text-[#0d0d14]">
            <RotateCcw size={18} /> 再撞一次
          </button>
          <button onClick={() => openMeta('talents')} className="px-btn flex h-14 flex-col items-center justify-center gap-0.5 bg-abyss-600 text-[12px] font-bold text-neon-cyan">
            <Sparkles size={18} /> 局外加点
          </button>
          <button onClick={goTitle} className="px-btn flex h-14 flex-col items-center justify-center gap-0.5 bg-abyss-600 text-[12px] font-bold text-[#c8cde0]">
            {won ? <Shuffle size={18} /> : <Home size={18} />} 换个位面
          </button>
        </div>
      </div>
    </div>
  );
}
