import type { ReactNode } from 'react';
import type { ItemDef, ItemInstance } from '../engine/types';
import { RARITY_COLORS, RARITY_NAMES, SYNERGY_INFO } from '../engine/config';
import { formatStatBonus, instanceStatLines, SPECIAL_EFFECT_DESC } from '../engine/synergyCalc';
import SpriteView from '../render/SpriteView';

interface Props {
  /** 物品基底（热梗 / 羁绊 / 特效来源） */
  base: ItemDef;
  /** 装备实例：提供随机词条与实际品质；遗物不传 */
  instance?: ItemInstance | null;
  /** 紧凑模式（三选一 / 商店卡片）：竖排，图标在上 */
  compact?: boolean;
  /** 极简模式（窄屏商店 4 列）：图标 + 名字 + 仅主属性一行 */
  dense?: boolean;
  /** 紧凑模式下最多显示几条属性行 */
  maxLines?: number;
  onClick?: () => void;
  disabled?: boolean;
  badge?: string;
  children?: ReactNode;
  className?: string;
}

const SLOT_NAMES: Record<string, string> = { weapon: '武器', armor: '防具', accessory: '饰品' };

/** 实例化装备 / 遗物卡片：像素图标 + 名字 + 品质 + 羁绊 + 主属性与随机词条 */
export default function ItemCard({ base, instance, compact, dense, maxLines = 4, onClick, disabled, badge, children, className = '' }: Props) {
  const rarity = instance?.rarity ?? base.rarity;
  const rc = RARITY_COLORS[rarity];
  const syn = SYNERGY_INFO[base.synergy];
  const stats = instance ? instanceStatLines(instance) : formatStatBonus(base.stats);
  const shown = compact ? stats.slice(0, dense ? 1 : maxLines) : stats;
  const special = base.specialEffectId ? SPECIAL_EFFECT_DESC[base.specialEffectId] : undefined;
  const kindLabel = base.kind === 'relic' ? '遗物' : SLOT_NAMES[base.slot ?? 'weapon'];
  const tag = instance ? `${RARITY_NAMES[rarity]}·${kindLabel}·预算${instance.budget}` : `${RARITY_NAMES[rarity]}·${kindLabel}`;
  const iconSize = dense ? 28 : compact ? 32 : 40;

  const icon = (
    <div className="shrink-0 border-2 bg-abyss-950 p-0.5" style={{ borderColor: rc }}>
      <SpriteView id={base.spriteId} size={iconSize} />
    </div>
  );

  const body = dense ? (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-0.5 text-center">
      {icon}
      <div className="line-clamp-2 w-full text-[11px] font-bold leading-tight" style={{ color: rc }}>
        {base.name}
      </div>
      <div className="w-full text-[10px] leading-tight" style={{ color: syn.color }}>
        {syn.emoji} {RARITY_NAMES[rarity]}
      </div>
      {shown.length > 0 && <div className="w-full truncate text-[10px] font-bold text-[#b8c0d8]">{shown[0]}</div>}
    </div>
  ) : compact ? (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-0.5 text-center">
      {icon}
      <div className="line-clamp-1 w-full text-[12px] font-bold leading-tight" style={{ color: rc }}>
        {base.name}
      </div>
      <div className="text-[10px] leading-tight" style={{ color: syn.color }}>
        {syn.emoji} {RARITY_NAMES[rarity]}·{kindLabel}
      </div>
      {shown.length > 0 && (
        <div className="w-full leading-tight text-[#b8c0d8]">
          {shown.map((s, i) => (
            <div key={i} className={`truncate text-[10px] ${instance && i === 0 ? 'font-bold' : ''}`}>
              {s}
            </div>
          ))}
        </div>
      )}
    </div>
  ) : (
    <>
      <div className="flex items-center gap-2">
        {icon}
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-bold" style={{ color: rc }}>
            {base.name}
          </div>
          <div className="flex flex-wrap items-center gap-1 text-[10px] leading-tight">
            <span className="border px-1" style={{ borderColor: rc, color: rc }}>
              {tag}
            </span>
            <span className="border border-current px-1" style={{ color: syn.color }}>
              {syn.emoji} {syn.name}
            </span>
          </div>
        </div>
      </div>
      {stats.length > 0 && (
        <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0">
          {stats.map((s, i) => (
            <div key={i} className={`truncate text-[11px] ${instance && i === 0 ? 'font-bold text-neon-green' : 'text-neon-green'}`}>
              {instance && i === 0 ? '★ ' : ''}
              {s}
            </div>
          ))}
        </div>
      )}
      <div className="text-[11px] leading-snug text-[#b8c0d8]">{base.desc}</div>
      {special && <div className="text-[11px] leading-snug text-neon-cyan">✦ {special}</div>}
      <div className="text-[10px] italic text-[#6b7590]">{base.memeQuote}</div>
    </>
  );

  const badgeEl = badge ? (
    <div className="absolute -top-2 right-1 z-10 px-border bg-neon-yellow px-1.5 text-[10px] font-black text-[#0d0d14]">{badge}</div>
  ) : null;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`px-btn px-corners relative flex h-full w-full flex-col justify-center gap-1 bg-abyss-700 p-1.5 text-left ${disabled ? '' : 'hover:brightness-110'} ${className}`}
      >
        {badgeEl}
        {body}
        {children}
      </button>
    );
  }
  return (
    <div className={`relative flex flex-col gap-1 border-2 border-[#0d0d14] bg-abyss-800 p-2 ${className}`}>
      {badgeEl}
      {body}
      {children}
    </div>
  );
}
