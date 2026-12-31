import type { ReactNode } from 'react';
import { useState } from 'react';
import { X, Sparkles, BookOpen, Lock } from 'lucide-react';
import type { CodexState, EndingKind, WorldId } from '../engine/types';
import { ALL_ITEMS } from '../data/items';
import { ALL_ENEMIES } from '../data/enemies';
import { ALL_EVENTS, CODEX_EVENT_IDS } from '../data/events';
import { TALENTS } from '../data/talents';
import { ALL_DEATHS, CODEX_ENDING_IDS, talentLevel, talentUpgradeCost } from '../engine/metaSystem';
import { endingInfo, getWorld, WORLD_IDS } from '../data/worlds';
import { ALL_COMPANIONS } from '../data/companions';
import { useGameStore } from '../store/useGameStore';
import SpriteView from '../render/SpriteView';

function has(codex: CodexState, kind: keyof CodexState, id: string): boolean {
  return codex[kind].includes(id);
}

type CodexTab = 'items' | 'enemies' | 'events' | 'deaths' | 'endings' | 'companions';

const CODEX_TABS: { id: CodexTab; label: string }[] = [
  { id: 'items', label: '装备' },
  { id: 'enemies', label: '怪物' },
  { id: 'events', label: '奇遇' },
  { id: 'deaths', label: '死因' },
  { id: 'endings', label: '结局' },
  { id: 'companions', label: '跟班' },
];

function Section({ title, emoji, got, total, children }: { title: string; emoji: string; got: number; total: number; children: ReactNode }) {
  return (
    <section className="mb-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="px-text text-[13px] font-bold text-neon-cyan">
          {emoji} {title}
        </span>
        <span className="text-[11px] font-bold text-neon-yellow">
          {got}/{total}
        </span>
      </div>
      {children}
    </section>
  );
}

function WorldHeader({ world }: { world: WorldId }) {
  const w = getWorld(world);
  return (
    <div className="mt-2 mb-1 flex items-center gap-1.5 border-l-4 pl-1.5 text-[11px] font-bold" style={{ borderColor: w.accent, color: w.accent }}>
      {w.currencyEmoji} {w.name}
    </div>
  );
}

function ChaosHeader({ title = '混沌抽象扩展包（次元裂缝乱入）' }: { title?: string }) {
  return (
    <div className="mt-2 mb-1 flex items-center gap-1.5 border-l-4 border-neon-pink pl-1.5 text-[11px] font-bold text-neon-pink">🌀 {title}</div>
  );
}

/** 局外天赋加点与图鉴查看（浮层） */
export default function MetaUpgradeModal() {
  const tab = useGameStore((s) => s.metaTab);
  const setTab = useGameStore((s) => s.openMeta);
  const closeMeta = useGameStore((s) => s.closeMeta);
  const meta = useGameStore((s) => s.meta);
  const upgradeTalent = useGameStore((s) => s.upgradeTalent);
  const [codexTab, setCodexTab] = useState<CodexTab>('items');
  if (tab === null) return null;

  const codex = meta.codex;
  const itemGot = ALL_ITEMS.filter((i) => has(codex, 'items', i.id)).length;
  const enemyGot = ALL_ENEMIES.filter((e) => has(codex, 'enemies', e.id)).length;
  const eventGot = CODEX_EVENT_IDS.filter((id) => has(codex, 'events', id)).length;
  const deathGot = ALL_DEATHS.filter((d) => has(codex, 'deaths', d.id)).length;
  const endingGot = CODEX_ENDING_IDS.filter((id) => has(codex, 'endings', id)).length;
  const companionGot = ALL_COMPANIONS.filter((c) => has(codex, 'companions', c.id)).length;

  const codexEvents = CODEX_EVENT_IDS.map((id) => ALL_EVENTS.find((x) => x.id === id)).filter((e): e is NonNullable<typeof e> => !!e);

  return (
    <div className="absolute inset-0 z-[70] flex flex-col bg-abyss-950/97">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b-[3px] border-[#0d0d14] bg-abyss-800 px-2">
        <button
          onClick={() => setTab('talents')}
          className={`px-btn flex h-9 flex-1 items-center justify-center gap-1.5 text-[13px] font-bold ${tab === 'talents' ? 'bg-neon-cyan text-[#0d0d14]' : 'bg-abyss-600 text-neon-cyan'}`}
        >
          <Sparkles size={16} /> 天赋树
        </button>
        <button
          onClick={() => setTab('codex')}
          className={`px-btn flex h-9 flex-1 items-center justify-center gap-1.5 text-[13px] font-bold ${tab === 'codex' ? 'bg-neon-yellow text-[#0d0d14]' : 'bg-abyss-600 text-neon-yellow'}`}
        >
          <BookOpen size={16} /> 热梗图鉴
        </button>
        <span className="px-border flex h-9 items-center bg-abyss-700 px-2 text-[12px] font-bold text-neon-yellow">⚡ {meta.memePoints}</span>
        <button onClick={closeMeta} className="px-btn flex h-9 w-9 items-center justify-center bg-abyss-600 text-white" aria-label="关闭">
          <X size={16} />
        </button>
      </div>

      <div className="px-scroll min-h-0 flex-1 overflow-y-auto p-3">
        {tab === 'talents' && (
          <>
            <div className="mb-2 text-[11px] leading-snug text-[#8a90a8]">
              梗能量由每局结算发放（到达层数 ×15、击杀 ×4、奇遇 ×3、收集梗 ×2，击败 Boss +100，隐藏结局 +50）。天赋永久生效，下一局开局计入。
            </div>
            <div className="flex flex-col gap-2">
              {TALENTS.map((t) => {
                const level = talentLevel(meta.talents, t.id);
                const maxed = level >= t.maxLevel;
                const cost = talentUpgradeCost(t.id, meta.talents);
                const affordable = cost !== null && meta.memePoints >= cost;
                return (
                  <div key={t.id} className={`border-2 bg-abyss-800 p-2 ${maxed ? 'border-[#fbbf24]' : 'border-[#0d0d14]'}`}>
                    <div className="flex items-center gap-2">
                      <div className="shrink-0 border-2 border-[#0d0d14] bg-abyss-950 p-0.5">
                        <SpriteView id={t.spriteId} size={36} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[13px] font-bold text-white">{t.name}</span>
                          <span className="flex gap-0.5">
                            {Array.from({ length: t.maxLevel }).map((_, i) => (
                              <span key={i} className={`h-2.5 w-2.5 border border-[#0d0d14] ${i < level ? 'bg-neon-green' : 'bg-[#2a3555]'}`} />
                            ))}
                          </span>
                        </div>
                        <div className="text-[11px] leading-snug text-[#b8c0d8]">{t.desc}</div>
                        <div className="text-[11px] font-bold text-neon-cyan">
                          当前：{t.effectDesc(level)}
                          {!maxed && <span className="text-neon-green"> → {t.effectDesc(level + 1)}</span>}
                        </div>
                      </div>
                    </div>
                    <button
                      disabled={maxed || !affordable}
                      onClick={() => upgradeTalent(t.id)}
                      className={`px-btn mt-1.5 flex h-10 w-full items-center justify-center gap-1 text-[12px] font-bold ${
                        maxed ? 'bg-abyss-700 text-[#fbbf24]' : affordable ? 'bg-neon-yellow text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'
                      }`}
                    >
                      {maxed ? '★ 已满级' : affordable ? `升级 · ⚡ ${cost}` : `梗能量不足 · 需 ${cost}`}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 text-[11px] leading-snug text-[#8a90a8]">
              位面：{meta.visitedWorlds.length}/{WORLD_IDS.length} 已到访 · {meta.clearedWorlds.length}/{WORLD_IDS.length} 已通关。图鉴进度：装备/遗物 {itemGot}/{ALL_ITEMS.length} · 怪物 {enemyGot}/{ALL_ENEMIES.length} · 奇遇{' '}
              {eventGot}/{CODEX_EVENT_IDS.length} · 死因 {deathGot}/{ALL_DEATHS.length} · 结局 {endingGot}/{CODEX_ENDING_IDS.length} · 跟班 {companionGot}/{ALL_COMPANIONS.length}
            </div>
          </>
        )}

        {tab === 'codex' && (
          <>
            <div className="mb-2 grid grid-cols-6 gap-1">
              {CODEX_TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setCodexTab(t.id)}
                  className={`px-btn h-9 text-[11px] font-bold ${codexTab === t.id ? 'bg-neon-yellow text-[#0d0d14]' : 'bg-abyss-600 text-[#c8cde0]'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {codexTab === 'items' && (
              <Section title="梗装备与遗物（按基底记录）" emoji="🎁" got={itemGot} total={ALL_ITEMS.length}>
                {WORLD_IDS.map((w) => (
                  <div key={w}>
                    <WorldHeader world={w} />
                    <div className="grid grid-cols-3 gap-1.5">
                      {ALL_ITEMS.filter((i) => i.world === w).map((item) => {
                        const unlocked = has(codex, 'items', item.id);
                        return (
                          <div key={item.id} className={`flex flex-col items-center gap-0.5 border-2 border-[#0d0d14] bg-abyss-800 p-1 text-center ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                            <SpriteView id={unlocked ? item.spriteId : 'emo_question'} size={32} />
                            <div className="text-[10px] font-bold leading-tight" style={{ color: unlocked ? (item.kind === 'relic' ? '#c084fc' : '#d0d4e4') : '#8a90a8' }}>
                              {unlocked ? item.name : '？？？'}
                            </div>
                            {unlocked && <div className="text-[9px] leading-tight text-[#8a90a8]">{item.desc}</div>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <div>
                  <ChaosHeader />
                  <div className="grid grid-cols-3 gap-1.5">
                    {ALL_ITEMS.filter((i) => i.world === 'chaos').map((item) => {
                      const unlocked = has(codex, 'items', item.id);
                      return (
                        <div key={item.id} className={`flex flex-col items-center gap-0.5 border-2 border-[#0d0d14] bg-abyss-800 p-1 text-center ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                          <SpriteView id={unlocked ? item.spriteId : 'emo_question'} size={32} />
                          <div className="text-[10px] font-bold leading-tight" style={{ color: unlocked ? (item.kind === 'relic' ? '#c084fc' : '#d0d4e4') : '#8a90a8' }}>
                            {unlocked ? item.name : '？？？'}
                          </div>
                          {unlocked && <div className="text-[9px] leading-tight text-[#8a90a8]">{item.desc}</div>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Section>
            )}

            {codexTab === 'enemies' && (
              <Section title="怪物图鉴" emoji="👾" got={enemyGot} total={ALL_ENEMIES.length}>
                {WORLD_IDS.map((w) => (
                  <div key={w}>
                    <WorldHeader world={w} />
                    <div className="flex flex-col gap-1">
                      {ALL_ENEMIES.filter((e) => e.world === w).map((e) => {
                        const unlocked = has(codex, 'enemies', e.id);
                        return (
                          <div key={e.id} className={`flex items-center gap-2 border-2 border-[#0d0d14] bg-abyss-800 p-1.5 ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                            <SpriteView id={unlocked ? e.spriteId : 'emo_question'} size={36} />
                            <div className="min-w-0 flex-1">
                              <div className="text-[12px] font-bold text-white">{unlocked ? `${e.name}（${e.title}）` : '？？？'}</div>
                              <div className="text-[10px] leading-snug text-[#8a90a8]">{unlocked ? e.codexLine : '尚未遭遇'}</div>
                            </div>
                            {!unlocked && <Lock size={14} className="shrink-0 text-[#6b7590]" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <div>
                  <ChaosHeader />
                  <div className="flex flex-col gap-1">
                    {ALL_ENEMIES.filter((e) => e.world === 'chaos').map((e) => {
                      const unlocked = has(codex, 'enemies', e.id);
                      return (
                        <div key={e.id} className={`flex items-center gap-2 border-2 border-[#0d0d14] bg-abyss-800 p-1.5 ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                          <SpriteView id={unlocked ? e.spriteId : 'emo_question'} size={36} />
                          <div className="min-w-0 flex-1">
                            <div className="text-[12px] font-bold text-white">{unlocked ? `${e.name}（${e.title}）` : '？？？'}</div>
                            <div className="text-[10px] leading-snug text-[#8a90a8]">{unlocked ? e.codexLine : '尚未遭遇'}</div>
                          </div>
                          {!unlocked && <Lock size={14} className="shrink-0 text-[#6b7590]" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Section>
            )}

            {codexTab === 'events' && (
              <Section title="热梗奇遇" emoji="❓" got={eventGot} total={CODEX_EVENT_IDS.length}>
                {WORLD_IDS.map((w) => (
                  <div key={w}>
                    <WorldHeader world={w} />
                    <div className="flex flex-col gap-1">
                      {codexEvents
                        .filter((e) => (e.world ?? 'world_corp') === w)
                        .map((e) => {
                          const unlocked = has(codex, 'events', e.id);
                          return (
                            <div key={e.id} className={`flex items-center gap-2 border-2 border-[#0d0d14] bg-abyss-800 p-1.5 ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                              <SpriteView id={unlocked ? e.spriteId : 'emo_question'} size={32} />
                              <div className="min-w-0 flex-1">
                                <div className="text-[12px] font-bold text-neon-purple">{unlocked ? e.title : '？？？'}</div>
                                <div className="text-[10px] leading-snug text-[#8a90a8]">{unlocked ? e.codexLine ?? '' : '尚未触发'}</div>
                              </div>
                              {!unlocked && <Lock size={14} className="shrink-0 text-[#6b7590]" />}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                ))}
                <div>
                  <ChaosHeader title="全位面通用 / 混沌抽象扩展包奇遇" />
                  <div className="flex flex-col gap-1">
                    {codexEvents
                      .filter((e) => e.world === 'all')
                      .map((e) => {
                        const unlocked = has(codex, 'events', e.id);
                        return (
                          <div key={e.id} className={`flex items-center gap-2 border-2 border-[#0d0d14] bg-abyss-800 p-1.5 ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                            <SpriteView id={unlocked ? e.spriteId : 'emo_question'} size={32} />
                            <div className="min-w-0 flex-1">
                              <div className="text-[12px] font-bold text-neon-purple">{unlocked ? e.title : '？？？'}</div>
                              <div className="text-[10px] leading-snug text-[#8a90a8]">{unlocked ? e.codexLine ?? '' : '尚未触发'}</div>
                            </div>
                            {!unlocked && <Lock size={14} className="shrink-0 text-[#6b7590]" />}
                          </div>
                        );
                      })}
                  </div>
                </div>
              </Section>
            )}

            {codexTab === 'deaths' && (
              <Section title="抽象死因" emoji="💀" got={deathGot} total={ALL_DEATHS.length}>
                <div className="grid grid-cols-2 gap-1.5">
                  {ALL_DEATHS.map((d) => {
                    const unlocked = has(codex, 'deaths', d.id);
                    return (
                      <div key={d.id} className={`border-2 border-[#0d0d14] bg-abyss-800 p-1.5 ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                        <div className="text-[11px] font-bold leading-tight text-neon-red">{unlocked ? d.epitaph.title : '？？？'}</div>
                        <div className="text-[9px] leading-tight text-[#8a90a8]">{unlocked ? d.epitaph.detail : '尚未以这种方式倒下'}</div>
                      </div>
                    );
                  })}
                </div>
              </Section>
            )}

            {codexTab === 'endings' && (
              <Section title="十八大结局（每位面 1 常规 + 2 隐藏）" emoji="🎬" got={endingGot} total={CODEX_ENDING_IDS.length}>
                {WORLD_IDS.map((w) => {
                  const world = getWorld(w);
                  return (
                    <div key={w}>
                      <WorldHeader world={w} />
                      <div className="flex flex-col gap-1">
                        {Object.keys(world.endings)
                          .filter((k) => k !== 'normal')
                          .map((k) => {
                            const info = endingInfo(k as EndingKind);
                            const unlocked = has(codex, 'endings', k);
                            return (
                              <div key={k} className={`border-2 border-[#0d0d14] bg-abyss-800 p-1.5 ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                                <div className={`text-[12px] font-bold ${info.hidden ? 'text-neon-pink' : 'text-neon-yellow'}`}>
                                  {info.hidden ? '★隐藏 ' : ''}
                                  {unlocked ? info.title : '？？？'}
                                </div>
                                <div className="text-[10px] leading-snug text-[#8a90a8]">{unlocked ? info.detail : info.hidden ? '完成对应位面的隐藏剧情线后解锁' : '通关本位面即可解锁'}</div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  );
                })}
              </Section>
            )}

            {codexTab === 'companions' && (
              <Section title="搞笑跟班" emoji="🐾" got={companionGot} total={ALL_COMPANIONS.length}>
                <div className="flex flex-col gap-1">
                  {ALL_COMPANIONS.map((c) => {
                    const unlocked = has(codex, 'companions', c.id);
                    return (
                      <div key={c.id} className={`flex items-center gap-2 border-2 border-[#0d0d14] bg-abyss-800 p-1.5 ${unlocked ? '' : 'opacity-40 grayscale'}`}>
                        <SpriteView id={unlocked ? c.spriteId : 'emo_question'} size={40} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[12px] font-bold text-neon-pink">{unlocked ? c.name : '？？？'}</div>
                          <div className="text-[10px] text-[#8a90a8]">{c.title}</div>
                          <div className="text-[10px] leading-snug text-[#8a90a8]">
                            {unlocked ? c.codexLine : c.id === 'cyber_dog' ? '首次通关任意位面后触发专属剧情解锁' : '在对应位面的极稀有奇遇中招募'}
                          </div>
                        </div>
                        {!unlocked && <Lock size={14} className="shrink-0 text-[#6b7590]" />}
                      </div>
                    );
                  })}
                </div>
              </Section>
            )}
            <div className="h-4" />
          </>
        )}
      </div>
    </div>
  );
}
