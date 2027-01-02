import { useState } from 'react';
import { Backpack, Gem, Link2, PawPrint, Package, X } from 'lucide-react';
import type { EquipSlot, SynergyTag } from '../engine/types';
import { COMBO_SYNERGIES, CONSUMABLE_MAX, RARITY_COLORS, RARITY_NAMES, SYNERGY_INFO, SYNERGY_TAGS, getHeatLevel } from '../engine/config';
import { activeCombos } from '../engine/synergyCalc';
import { getStats, useGameStore } from '../store/useGameStore';
import { getItem } from '../data/items';
import { getConsumable } from '../data/consumables';
import { getOrigin } from '../data/origins';
import { getDailyModifier } from '../data/dailyModifiers';
import { getCompanion } from '../data/companions';
import { getWorld } from '../data/worlds';
import ItemCard from './ItemCard';
import SpriteView from '../render/SpriteView';

type Tab = 'equipment' | 'relics' | 'consumables' | 'synergy' | 'companion';

const TABS: { id: Tab; label: string; icon: typeof Backpack; color: string }[] = [
  { id: 'equipment', label: '装备', icon: Backpack, color: 'text-neon-cyan' },
  { id: 'relics', label: '遗物', icon: Gem, color: 'text-neon-purple' },
  { id: 'consumables', label: '道具', icon: Package, color: 'text-neon-yellow' },
  { id: 'synergy', label: '羁绊', icon: Link2, color: 'text-neon-green' },
  { id: 'companion', label: '跟班', icon: PawPrint, color: 'text-neon-pink' },
];

const SLOTS: { id: EquipSlot; name: string }[] = [
  { id: 'weapon', name: '武器' },
  { id: 'armor', name: '防具' },
  { id: 'accessory', name: '饰品' },
];

const TIER_LABEL = ['未激活', '2 件套', '3 件套'];

/** 底部抽屉：装备 / 梗遗物 / 随身道具 / 六大羁绊与双羁绊共鸣 / 跟班（覆盖日志与选项区的浮层） */
export default function BottomDrawer() {
  const run = useGameStore((s) => s.run);
  const combat = useGameStore((s) => s.combat);
  const drawerTab = useGameStore((s) => s.drawerTab);
  const toggleDrawer = useGameStore((s) => s.toggleDrawer);
  const closeDrawer = useGameStore((s) => s.closeDrawer);
  const useConsumable = useGameStore((s) => s.useConsumable);
  const discardConsumable = useGameStore((s) => s.discardConsumable);
  const goTitle = useGameStore((s) => s.goTitle);
  const quitRun = useGameStore((s) => s.quitRun);
  const [confirmQuit, setConfirmQuit] = useState(false);

  const player = run?.player ?? null;
  const stats = run ? getStats(run) : null;
  const world = getWorld(run?.worldId);
  const companion = getCompanion(player?.companion ?? null);
  const eqCount = player ? Object.values(player.equipment).filter(Boolean).length : 0;
  const relicCount = player?.relics.length ?? 0;
  const consCount = player?.consumables.length ?? 0;
  const ended = run?.phase === 'dead' || run?.phase === 'victory';
  const inCombat = !!combat;

  const originDef = player ? getOrigin(player.origin) : null;
  const heatDef = run ? getHeatLevel(run.heat) : null;
  const dailyMod = run?.dailyMod ? getDailyModifier(run.dailyMod) : null;

  const comboList = stats ? activeCombos(stats) : [];
  const activeComboIds = new Set(stats?.combos ?? []);

  return (
    <>
      {/* 浮层面板 */}
      {drawerTab !== null && run && player && stats && (
        <div className="animate-slide-up absolute bottom-[48px] left-0 right-0 z-30 flex max-h-[62%] flex-col border-t-[3px] border-[#0d0d14] bg-abyss-900 shadow-[0_-8px_0_rgba(0,0,0,0.35)]">
          <div className="flex items-center justify-between border-b-[3px] border-[#0d0d14] bg-abyss-800 px-2 py-1">
            <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] font-bold">
              <span className="text-neon-red">ATK {stats.atk}</span>
              <span className="text-neon-cyan">DEF {stats.def}</span>
              <span className="text-neon-green">SPD {stats.spd}</span>
              <span className="text-neon-orange">暴击 {Math.round(stats.crit * 100)}%</span>
              <span className="text-neon-pink">暴伤 {Math.round(stats.critDmg * 100)}%</span>
              <span className="text-neon-purple">闪避 {Math.round(stats.dodge * 100)}%</span>
              <span className="text-[#b8c0d8]">充能 +{Math.round(stats.energyGain * 100)}%</span>
            </div>
            <button onClick={closeDrawer} className="px-btn flex h-8 w-8 items-center justify-center bg-abyss-600 text-white" aria-label="关闭">
              <X size={16} />
            </button>
          </div>

          <div className="px-scroll min-h-0 flex-1 overflow-y-auto p-2">
            {drawerTab === 'equipment' && (
              <div className="flex flex-col gap-2">
                {/* 当前局出身 / 内卷 Lv / 每日词缀小徽章 */}
                <div className="flex flex-wrap items-center gap-1 border-2 border-[#0d0d14] bg-abyss-800 p-1.5">
                  {originDef && (
                    <span
                      className="flex items-center gap-1 border border-neon-cyan/50 bg-abyss-950 px-1.5 py-0.5 text-[10px] font-bold text-neon-cyan"
                      title={originDef.desc}
                    >
                      <SpriteView id={originDef.spriteId} size={16} />
                      出身·{originDef.name}
                    </span>
                  )}
                  {heatDef && (
                    <span
                      className={`border px-1.5 py-0.5 text-[10px] font-bold ${
                        heatDef.level > 0
                          ? 'border-neon-orange/60 bg-abyss-950 text-neon-orange'
                          : 'border-[#2a3555] bg-abyss-950 text-[#8a90a8]'
                      }`}
                      title={heatDef.desc}
                    >
                      🔥 内卷 Lv.{heatDef.level}·{heatDef.name}
                    </span>
                  )}
                  {dailyMod && (
                    <span
                      className="border px-1.5 py-0.5 text-[10px] font-bold"
                      style={{ borderColor: dailyMod.color, color: dailyMod.color }}
                      title={dailyMod.desc}
                    >
                      {dailyMod.emoji} 每日·{dailyMod.name}
                    </span>
                  )}
                </div>

                {SLOTS.map((slot) => {
                  const inst = player.equipment[slot.id];
                  const item = getItem(inst?.baseId ?? null);
                  return (
                    <div key={slot.id} className="flex items-stretch gap-2">
                      <div className="flex w-12 shrink-0 items-center justify-center border-2 border-[#0d0d14] bg-abyss-800 text-[11px] font-bold text-[#8a90a8]">
                        {slot.name}
                      </div>
                      {item && inst ? (
                        <ItemCard base={item} instance={inst} className="flex-1" />
                      ) : (
                        <div className="flex flex-1 items-center justify-center border-2 border-dashed border-[#2a3555] bg-abyss-800/60 py-3 text-[12px] text-[#6b7590]">
                          空槽位 · 等待掉落
                        </div>
                      )}
                    </div>
                  );
                })}
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#6b7590]">
                    本局造成伤害 {player.damageDealt} · 击杀 {player.kills}
                  </span>
                  {ended ? (
                    <button onClick={goTitle} className="px-btn bg-abyss-600 px-3 py-1 text-[12px] font-bold text-neon-cyan">
                      回主页
                    </button>
                  ) : confirmQuit ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setConfirmQuit(false);
                          quitRun();
                        }}
                        className="px-btn bg-neon-red px-2 py-1 text-[12px] font-bold text-[#0d0d14]"
                      >
                        确认跑路
                      </button>
                      <button onClick={() => setConfirmQuit(false)} className="px-btn bg-abyss-600 px-2 py-1 text-[12px] font-bold">
                        取消
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmQuit(true)} className="px-btn bg-abyss-600 px-3 py-1 text-[12px] font-bold text-neon-red">
                      🪣 提桶跑路
                    </button>
                  )}
                </div>
              </div>
            )}

            {drawerTab === 'relics' && (
              <div className="flex flex-col gap-2">
                {player.relics.length === 0 && (
                  <div className="border-2 border-dashed border-[#2a3555] bg-abyss-800/60 py-4 text-center text-[12px] text-[#6b7590]">
                    还没有梗遗物 · 宝箱、精英怪与{world.shopName}都会掉落
                  </div>
                )}
                {player.relics.map((id) => {
                  const item = getItem(id);
                  return item ? <ItemCard key={id} base={item} /> : null;
                })}
              </div>
            )}

            {drawerTab === 'consumables' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-neon-yellow">🎒 随身梗道具 ({consCount}/{CONSUMABLE_MAX})</span>
                  <span className="text-[10px] text-[#8a90a8]">
                    {inCombat ? '战斗中请点快捷栏使用' : '局外可使用通用道具或半价变卖'}
                  </span>
                </div>
                {Array.from({ length: CONSUMABLE_MAX }).map((_, i) => {
                  const cid = player.consumables[i];
                  const def = cid ? getConsumable(cid) : null;
                  if (!def) {
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-center border-2 border-dashed border-[#2a3555] bg-abyss-800/60 py-3 text-[12px] text-[#6b7590]"
                      >
                        空道具格 {i + 1} · {world.shopName} / 奇遇可获取
                      </div>
                    );
                  }
                  const rc = RARITY_COLORS[def.rarity];
                  const sellPrice = Math.max(1, Math.round(def.price * 0.5));
                  const canUseOut = !inCombat && !ended && def.usableInExplore;
                  const canSell = !inCombat && !ended;
                  return (
                    <div key={`${cid}-${i}`} className="flex flex-col gap-1.5 border-2 bg-abyss-800 p-2" style={{ borderColor: rc }}>
                      <div className="flex items-center gap-2">
                        <div className="shrink-0 border-2 bg-abyss-950 p-0.5" style={{ borderColor: rc }}>
                          <SpriteView id={def.spriteId} size={36} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[13px] font-bold" style={{ color: rc }}>
                              {def.name}
                            </span>
                            <span className="border px-1 text-[9px] font-bold" style={{ borderColor: rc, color: rc }}>
                              {RARITY_NAMES[def.rarity]}
                            </span>
                            <span className={`px-1 text-[9px] font-bold ${def.usableInExplore ? 'bg-abyss-700 text-neon-green' : 'bg-abyss-700 text-neon-orange'}`}>
                              {def.usableInExplore ? '探索/战斗通用' : '仅限战斗'}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] leading-snug text-[#e8eaf2]">{def.desc}</div>
                          <div className="text-[10px] italic text-[#6b7590]">{def.memeQuote}</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          disabled={!canUseOut}
                          onClick={() => useConsumable(i)}
                          className={`px-btn h-8 text-[11px] font-black ${
                            canUseOut ? 'bg-neon-green text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'
                          }`}
                        >
                          {inCombat ? '请在快捷栏释放' : def.usableInExplore ? '✨ 立即使用' : '⚔ 仅限战斗释放'}
                        </button>
                        <button
                          type="button"
                          disabled={!canSell}
                          onClick={() => discardConsumable(i)}
                          className={`px-btn h-8 text-[11px] font-bold ${
                            canSell ? 'bg-abyss-600 text-neon-yellow' : 'bg-abyss-700 text-[#8a90a8]'
                          }`}
                        >
                          💰 半价变卖 +{sellPrice} {world.currency}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {drawerTab === 'synergy' && (
              <div className="flex flex-col gap-2">
                {/* 双羁绊共鸣预览与激活状态 */}
                <div className="border-2 border-[#0d0d14] bg-abyss-950/90 p-2">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[12px] font-black text-neon-yellow">✨ 双羁绊共鸣（双流派 ≥2 件套同时触发）</span>
                    <span className="text-[11px] font-bold text-neon-cyan">
                      已激活 {comboList.length}/{COMBO_SYNERGIES.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {[...COMBO_SYNERGIES]
                      .sort((a, b) => Number(activeComboIds.has(b.id)) - Number(activeComboIds.has(a.id)))
                      .map((c) => {
                        const on = activeComboIds.has(c.id);
                        const s1 = stats.synergies[c.pair[0]];
                        const s2 = stats.synergies[c.pair[1]];
                        const info1 = SYNERGY_INFO[c.pair[0]];
                        const info2 = SYNERGY_INFO[c.pair[1]];
                        return (
                          <div
                            key={c.id}
                            className={`border-2 p-1.5 ${on ? 'bg-abyss-800' : 'border-[#1c2440] bg-abyss-900/60 opacity-80'}`}
                            style={{ borderColor: on ? c.color : undefined }}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[12px] font-black" style={{ color: c.color }}>
                                {c.emoji} {c.name}
                              </span>
                              <span className={`px-1 text-[10px] font-bold ${on ? 'bg-neon-green text-[#0d0d14]' : 'bg-abyss-700 text-[#8a90a8]'}`}>
                                {on ? '✅ 共鸣中' : `${info1.emoji}${s1.count}/2 + ${info2.emoji}${s2.count}/2`}
                              </span>
                            </div>
                            <div className={`mt-0.5 text-[11px] leading-snug ${on ? 'text-white' : 'text-[#8a90a8]'}`}>{c.desc}</div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* 六大羁绊详情 */}
                {SYNERGY_TAGS.map((tag) => {
                  const info = SYNERGY_INFO[tag as SynergyTag];
                  const s = stats.synergies[tag];
                  const active2 = s.tier >= 1;
                  const active3 = s.tier >= 2;
                  return (
                    <div key={tag} className={`border-2 bg-abyss-800 p-2 ${active3 ? 'border-[#a78bfa]' : active2 ? 'border-[#4ade80]' : 'border-[#2a3555]'}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-bold" style={{ color: info.color }}>
                          {info.emoji} {info.name}
                        </span>
                        <span className="text-[11px] font-bold" style={{ color: info.color }}>
                          {s.count}/3 · {TIER_LABEL[s.tier]}
                        </span>
                      </div>
                      <div className={`mt-1 text-[11px] leading-snug ${active2 ? 'text-[#e8eaf2]' : 'text-[#6b7590]'}`}>
                        {active2 ? '✅ ' : '☐ '}(2) {info.tier2}
                      </div>
                      <div className={`text-[11px] leading-snug ${active3 ? 'text-[#e8eaf2]' : 'text-[#6b7590]'}`}>
                        {active3 ? '✅ ' : '☐ '}(3) {info.tier3}
                      </div>
                    </div>
                  );
                })}
                <div className="text-[11px] text-[#6b7590]">每件装备与遗物带有 1 个羁绊标签（六大流派通用），凑齐 2 件 / 3 件激活；任意两套 2 件套即可触发双羁绊共鸣。</div>
              </div>
            )}

            {drawerTab === 'companion' && companion && (
              <div className="flex flex-col gap-2">
                <div className="flex items-stretch gap-2 border-2 border-[#0d0d14] bg-abyss-800 p-2">
                  <div className="shrink-0 border-2 border-neon-pink bg-abyss-950 p-1">
                    <SpriteView id={companion.spriteId} size={56} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold text-neon-pink">{companion.name}</div>
                    <div className="text-[10px] text-[#8a90a8]">{companion.title}</div>
                    <div className="mt-1 text-[11px] leading-snug text-[#b8c0d8]">{companion.desc}</div>
                  </div>
                </div>
                <div className="border-2 border-[#0d0d14] bg-abyss-800 p-2">
                  <div className="text-[11px] font-bold text-[#8a90a8]">口头禅</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {companion.quotes.map((q, i) => (
                      <span key={i} className="bg-abyss-700 px-1.5 py-0.5 text-[11px] text-[#e8eaf2]">
                        「{q}」
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 text-[10px] italic text-[#6b7590]">图鉴：{companion.codexLine}</div>
                </div>
                <div className="text-[11px] text-[#6b7590]">每个位面各有 2 名极稀有跟班，只能在特定奇遇中招募（会替换当前跟班）。</div>
              </div>
            )}
            {drawerTab === 'companion' && !companion && (
              <div className="border-2 border-dashed border-[#2a3555] bg-abyss-800/60 p-3 text-center text-[12px] leading-relaxed text-[#8a90a8]">
                <div className="font-bold text-neon-pink">暂无跟班</div>
                <div className="mt-1 text-[11px] text-[#6b7590]">
                  首次通关任意位面可解锁常驻跟班「眼神清澈的赛博大黄」；局内极稀有奇遇中也有机会招募位面专属跟班！
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 底部切换栏：5 个标签 */}
      <div className="relative z-40 flex h-[48px] shrink-0 gap-1 bg-abyss-900 px-1 py-1">
        {TABS.map((t) => {
          const active = drawerTab === t.id;
          const Icon = t.icon;
          const count =
            t.id === 'equipment'
              ? `${eqCount}`
              : t.id === 'relics'
                ? `${relicCount}`
                : t.id === 'consumables'
                  ? `${consCount}`
                  : null;
          return (
            <button
              key={t.id}
              onClick={() => toggleDrawer(t.id)}
              className={`px-btn flex min-w-0 flex-1 items-center justify-center gap-0.5 px-1 text-[11px] font-bold ${
                active ? 'bg-abyss-500 text-white' : 'bg-abyss-700 text-[#c8cde0]'
              }`}
            >
              <Icon size={13} className={`shrink-0 ${active ? t.color : ''}`} />
              <span className="truncate">{t.label}</span>
              {count !== null && <span className="shrink-0 text-[10px] text-neon-yellow">/{count}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}
