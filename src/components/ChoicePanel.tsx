import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { ChevronDown, Compass, Zap } from 'lucide-react';
import type { EventChoice, ItemGrant } from '../engine/types';
import { useGameStore } from '../store/useGameStore';
import { getItem } from '../data/items';
import { getWorld, healSpriteOf } from '../data/worlds';
import { grantBaseId, grantSellPrice, shopPriceOf } from '../engine/loot';
import { STAT_NAMES, choiceAvailable, choiceHidden } from '../engine/eventEngine';
import ItemCard from './ItemCard';
import SpriteView from '../render/SpriteView';

/** 选项区高度（按阶段） */
export const PANEL_HEIGHT: Record<string, string> = {
  explore: '104px',
  combat: '104px',
  midChoice: '212px',
  stairs: '124px',
  loot: '176px',
  equipDecision: '184px',
  event: '272px',
  shop: '300px',
  dead: '220px',
  victory: '220px',
};

function Hint({ text }: { text: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 px-2 text-center">
      <Compass size={18} className="text-neon-cyan" />
      <div className="px-text text-[13px] text-[#b8c0d8]">{text}</div>
    </div>
  );
}

/** 把 ItemGrant 转成 ItemCard 需要的基底 + 实例 */
function GrantCard({ grant, compact, dense, maxLines, onClick }: { grant: ItemGrant | null; compact?: boolean; dense?: boolean; maxLines?: number; onClick?: () => void }) {
  const base = getItem(grantBaseId(grant));
  if (!base || !grant) return null;
  const instance = grant.kind === 'equipment' ? grant.instance : null;
  return <ItemCard base={base} instance={instance} compact={compact} dense={dense} maxLines={maxLines} onClick={onClick} />;
}

/** 媒体查询（窄屏适配：商店改 4 列紧凑卡） */
function useMediaQuery(query: string): boolean {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    const onChange = () => setMatch(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return match;
}

/** 选项提示标签：检定概率 / 货币 / 遗物解锁 */
function ChoiceChips({ choice }: { choice: EventChoice }) {
  const run = useGameStore((s) => s.run);
  if (!run) return null;
  const av = choiceAvailable(choice, run);
  const chance = av.chance;
  const chanceColor = chance === null ? '' : chance >= 0.7 ? 'text-neon-green' : chance >= 0.4 ? 'text-neon-yellow' : 'text-neon-red';
  const chips: ReactNode[] = [];
  if (choice.check && chance !== null) {
    chips.push(
      <span key="check" className={`bg-abyss-950 px-1 py-0.5 ${chanceColor}`}>
        {STAT_NAMES[choice.check.stat]}检定 {Math.round(chance * 100)}%
      </span>,
    );
  }
  if (choice.requiresGold) chips.push(<span key="gold" className="bg-abyss-950 px-1 py-0.5 text-neon-yellow">💰 {choice.requiresGold}</span>);
  if (choice.requiresRelic) chips.push(<span key="relic" className="bg-abyss-950 px-1 py-0.5 text-neon-purple">★ 遗物解锁</span>);
  if (choice.requiresItem) chips.push(<span key="item" className="bg-abyss-950 px-1 py-0.5 text-neon-purple">★ 需要物品</span>);
  if (choice.requiresFlag) chips.push(<span key="flag" className="bg-abyss-950 px-1 py-0.5 text-neon-green">★ 连锁解锁</span>);
  if (!av.ok && av.reason) chips.push(<span key="reason" className="bg-abyss-950 px-1 py-0.5 text-[#8a90a8]">{av.reason}</span>);
  else if (choice.hint && chips.length === 0) chips.push(<span key="hint" className="bg-abyss-950 px-1 py-0.5 text-[#8a90a8]">{choice.hint}</span>);
  return <div className="flex flex-wrap items-center gap-1 text-[10px] font-bold">{chips}</div>;
}

/**
 * 下半屏动态交互区：探索提示 / 剧情选项 / 战斗状态与战中嘴炮 / 战利品三选一 / 装备替换抉择 / 商店 / 楼层选择
 */
export default function ChoicePanel() {
  const run = useGameStore((s) => s.run);
  const combat = useGameStore((s) => s.combat);
  const descend = useGameStore((s) => s.descend);
  const stayHere = useGameStore((s) => s.stayHere);
  const chooseLoot = useGameStore((s) => s.chooseLoot);
  const resolveEquipment = useGameStore((s) => s.resolveEquipment);
  const chooseMidBattle = useGameStore((s) => s.chooseMidBattle);
  const chooseEvent = useGameStore((s) => s.chooseEvent);
  const buyShop = useGameStore((s) => s.buyShop);
  const leaveShop = useGameStore((s) => s.leaveShop);
  const flee = useGameStore((s) => s.flee);
  const outro = useGameStore((s) => s.outro);
  const narrow = useMediaQuery('(max-width: 399px)');

  const phase = run?.phase ?? 'explore';
  const height = PANEL_HEIGHT[phase] ?? '104px';
  const world = getWorld(run?.worldId);
  const nextFloor = world.floors[run?.floor ?? 0];

  let body: ReactNode = <Hint text="点击上半屏相邻的高亮格子进行探索" />;
  let overflow = false;

  if (outro && combat) {
    // 终结演出缓冲态：大招与嘴炮按钮全部锁定，点击上半屏可跳过
    body = <Hint text={outro.kind === 'won' ? '✦ 终结演出中… 点击上半屏跳过' : '💀 寄了… 点击上半屏跳过'} />;
  } else if (run && phase === 'combat' && combat) {
    const canFlee = combat.specials.includes('key_xx_godeye');
    body = (
      <div className="flex h-full flex-col gap-1 overflow-hidden px-2 py-1.5">
        <div className="line-clamp-3 text-[13px] leading-snug text-[#e8eaf2]">{combat.lastLine}</div>
        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1 text-[11px] text-neon-purple">
            <Zap size={12} className="shrink-0" />
            <span className="truncate">能量满 100 后点击上方大招按钮立即插队</span>
          </div>
          {canFlee && (
            <button onClick={flee} className="px-btn h-10 shrink-0 bg-neon-green px-2 text-[12px] font-black text-[#0d0d14]">
              🏃 溜了溜了
            </button>
          )}
        </div>
      </div>
    );
  } else if (run && phase === 'midChoice' && combat) {
    const hasRelic = combat.relicIds.length > 0;
    body = (
      <div className="flex h-full flex-col gap-1.5 px-2 py-2">
        <div className="shrink-0 text-[11px] font-bold text-neon-yellow">🗣️ 战中嘴炮 · 做出选择（战斗已暂停）</div>
        <div className="line-clamp-2 shrink-0 text-[12px] leading-snug text-[#e8eaf2]">{combat.midLine}</div>
        {combat.midOptions.map((opt, i) => {
          const locked = (opt.requiresAnyRelic && !hasRelic) || (!!opt.requiresRelic && !combat.relicIds.includes(opt.requiresRelic));
          return (
            <button
              key={opt.id + i}
              disabled={locked}
              onClick={() => chooseMidBattle(i)}
              className={`px-btn flex min-h-[44px] flex-1 items-center gap-2 px-2 py-1 text-left ${locked ? 'bg-abyss-700 text-[#6b7590]' : 'bg-abyss-600 text-white hover:brightness-110'}`}
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-bold">{opt.text}</div>
                <div className="truncate text-[11px] text-[#b8c0d8]">{opt.desc}</div>
              </div>
              {locked && <span className="shrink-0 text-[10px] font-bold text-neon-yellow">★ 遗物解锁</span>}
            </button>
          );
        })}
      </div>
    );
  } else if (run && phase === 'loot') {
    body = (
      <div className="flex h-full flex-col gap-1 px-2 py-1.5">
        <div className="text-[11px] font-bold text-neon-yellow">🎁 战利品三选一（点击选择）</div>
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-1.5">
          {run.lootOffers.map((o, i) =>
            o.kind === 'heal' ? (
              <button key={i} onClick={() => chooseLoot(i)} className="px-btn px-corners flex flex-col items-center justify-center gap-1 bg-abyss-600 p-1 text-center hover:brightness-110">
                <SpriteView id={healSpriteOf(run.worldId)} size={32} />
                <div className="text-[11px] font-bold leading-tight text-neon-green">{o.label}</div>
              </button>
            ) : (
              <GrantCard key={i} grant={o.item ? { kind: 'equipment', instance: o.item } : { kind: 'relic', relicId: o.relicId ?? '' }} compact onClick={() => chooseLoot(i)} />
            ),
          )}
        </div>
      </div>
    );
  } else if (run && phase === 'equipDecision' && run.pendingItem) {
    const pending = run.pendingItem;
    const base = getItem(grantBaseId(pending));
    const slot = base?.slot ?? 'weapon';
    const cur = run.player.equipment[slot];
    const old = cur ? getItem(cur.baseId) : null;
    const refund = grantSellPrice(pending);
    const oldRefund = cur ? grantSellPrice({ kind: 'equipment', instance: cur }) : 0;
    body = (
      <div className="flex h-full flex-col gap-1 px-2 py-1.5">
        <div className="text-[11px] font-bold text-neon-yellow">🎒 槽位冲突：要新的还是分解？</div>
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-1.5">
          <button onClick={() => resolveEquipment('replace')} className="px-btn px-corners flex flex-col bg-abyss-700 p-1 text-left hover:brightness-110">
            {base && <GrantCard grant={pending} compact maxLines={2} />}
            <div className="mt-1 bg-neon-green py-1 text-center text-[11px] font-black text-[#0d0d14]">替换{old ? `（旧的 +${oldRefund}）` : ''}</div>
          </button>
          <button onClick={() => resolveEquipment('sell')} className="px-btn flex flex-col items-center justify-center gap-1 bg-abyss-600 p-2 text-center hover:brightness-110">
            <div className="px-text text-2xl font-black text-neon-yellow">+{refund}</div>
            <div className="text-[12px] font-bold text-[#e8eaf2]">分解「{base?.name ?? ''}」换{world.currency}</div>
            <div className="text-[10px] text-[#6b7590]">保留 {old?.name ?? '空槽'}</div>
          </button>
        </div>
      </div>
    );
  } else if (run && phase === 'event' && run.currentEvent) {
    const evt = run.currentEvent;
    const choices = evt.choices.filter((c) => !choiceHidden(c, run));
    overflow = true;
    body = (
      <div className="flex h-full flex-col gap-1 px-2 py-1.5">
        <div className="text-[11px] font-bold text-neon-purple">❓ {evt.title}</div>
        <div className="px-scroll max-h-[64px] shrink-0 overflow-y-auto text-[12px] leading-snug text-[#e8eaf2]">{evt.description}</div>
        <div className="px-scroll flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pr-0.5">
          {choices.map((c) => {
            const av = choiceAvailable(c, run);
            return (
              <button
                key={c.id}
                disabled={!av.ok}
                onClick={() => chooseEvent(c.id)}
                className={`px-btn flex min-h-[44px] shrink-0 items-center gap-2 px-2 py-1 text-left ${av.ok ? 'bg-abyss-600 text-white hover:brightness-110' : 'bg-abyss-700 text-[#6b7590]'}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-bold leading-tight">{c.text}</div>
                  <ChoiceChips choice={c} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  } else if (run && phase === 'shop') {
    const discount = run.shopOffers.length > 0 && shopPriceOf(100, run.player) !== 100;
    body = (
      <div className="flex h-full flex-col gap-1 px-2 py-1.5">
        <div className="flex shrink-0 items-center justify-between text-[11px] font-bold">
          <span className="text-neon-cyan">🛒 {world.shopName} · 概不退换</span>
          <span className="text-neon-yellow">
            {world.currencyEmoji} {run.player.gold}
            {discount && <span className="ml-1 text-neon-green">8 折</span>}
          </span>
        </div>
        {/* 货架：窄屏 4 列单行紧凑卡；宽屏 2×2。高度不够时在货架内滚动，不遮挡底部按钮 */}
        <div className="px-scroll grid min-h-0 flex-1 auto-rows-max grid-cols-2 gap-1.5 overflow-y-auto max-[399px]:grid-cols-4">
          {run.shopOffers.map((o) => {
            const price = shopPriceOf(o.price, run.player);
            const disabled = o.sold || run.player.gold < price;
            const grant: ItemGrant | null = o.item ? { kind: 'equipment', instance: o.item } : o.relicId ? { kind: 'relic', relicId: o.relicId } : null;
            return (
              <button
                key={o.id}
                disabled={disabled}
                onClick={() => buyShop(o.id)}
                className={`px-btn px-corners relative flex flex-col justify-center gap-1 bg-abyss-700 p-1 text-left ${o.sold ? 'opacity-50' : ''} ${disabled ? '' : 'hover:brightness-110'}`}
              >
                {grant ? (
                  <div className="min-h-0 flex-1 [&>div]:h-full [&>div]:!border-0 [&>div]:!bg-transparent [&>div]:!p-0">
                    <GrantCard grant={grant} compact dense={narrow} maxLines={2} />
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-0.5 text-center">
                    <SpriteView id={o.spriteId} size={narrow ? 28 : 32} />
                    <div className="text-[11px] font-bold leading-tight text-neon-green">{o.label}</div>
                    {!narrow && <div className="text-[10px] leading-tight text-[#b8c0d8]">{o.desc}</div>}
                  </div>
                )}
                <div className={`shrink-0 py-0.5 text-center text-[12px] font-black ${o.sold ? 'bg-[#3a3f55] text-[#8a90a8]' : 'bg-neon-yellow text-[#0d0d14]'}`}>
                  {o.sold ? '已售出' : `${world.currencyEmoji} ${price}`}
                </div>
              </button>
            );
          })}
        </div>
        <button onClick={leaveShop} className="px-btn flex h-10 shrink-0 items-center justify-center text-[13px] font-bold text-neon-cyan bg-abyss-600">
          离开{world.shopName}（可再次点击回来）
        </button>
      </div>
    );
  } else if (run && phase === 'stairs') {
    body = (
      <div className="flex h-full flex-col justify-center gap-2 px-2 py-2">
        <button onClick={descend} className="px-btn flex h-12 items-center justify-center gap-2 text-sm font-bold text-[#0d0d14] bg-neon-cyan">
          <ChevronDown size={18} />
          {world.stairsVerb} 第{nextFloor?.id}层 · {nextFloor?.name}
        </button>
        <button onClick={stayHere} className="px-btn flex h-11 items-center justify-center gap-2 text-[13px] font-bold text-neon-yellow bg-abyss-600">
          再逛逛，把这层薅干净
        </button>
      </div>
    );
  } else if (run && (phase === 'dead' || phase === 'victory')) {
    body = <Hint text={phase === 'dead' ? '本局结束 · 战报见上方卡片' : '通关！· 战报见上方卡片'} />;
  }

  return (
    <div
      className={`relative shrink-0 border-b-[3px] border-[#0d0d14] bg-abyss-800 ${overflow ? 'px-scroll overflow-y-auto' : ''}`}
      style={{ height, maxHeight: '36dvh', overflow: overflow ? 'auto' : 'hidden' }}
    >
      {body}
    </div>
  );
}
