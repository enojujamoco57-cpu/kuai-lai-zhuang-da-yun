// =============================================================================
// 5 项局外天赋与图鉴元数据
// =============================================================================

import type { TalentDef } from '../engine/types';

export const TALENTS: TalentDef[] = [
  {
    id: 't_liver',
    name: '钢铁肝',
    desc: '初始最大 HP +10 / 级，最高 5 级',
    maxLevel: 5,
    cost: (level) => 30 * (level + 1),
    spriteId: 'tal_liver',
    effectDesc: (level) => `初始最大 HP +${level * 10}`,
  },
  {
    id: 't_face',
    name: '厚脸皮',
    desc: '初始 DEF +2 / 级，最高 5 级',
    maxLevel: 5,
    cost: (level) => 30 * (level + 1),
    spriteId: 'tal_shield',
    effectDesc: (level) => `初始 DEF +${level * 2}`,
  },
  {
    id: 't_moyu',
    name: '摸鱼老手',
    desc: '开局货币 +15 / 级（窝囊费 / 灵石 / 金币通用），最高 5 级',
    maxLevel: 5,
    cost: (level) => 30 * (level + 1),
    spriteId: 'tal_coin',
    effectDesc: (level) => `开局货币 +${level * 15}`,
  },
  {
    id: 't_sarcasm',
    name: '阴阳怪气',
    desc: '初始 ATK +2 / 级，最高 5 级',
    maxLevel: 5,
    cost: (level) => 30 * (level + 1),
    spriteId: 'tal_sword',
    effectDesc: (level) => `初始 ATK +${level * 2}`,
  },
  {
    id: 't_chosen',
    name: '天选玩梗人',
    desc: '开局随机赠送 1 件本位面蓝/白梗遗物',
    maxLevel: 1,
    cost: () => 150,
    spriteId: 'tal_star',
    effectDesc: (level) => (level > 0 ? '开局随机 1 件蓝/白梗遗物' : '未解锁'),
  },
];

export const TALENT_MAP: Record<string, TalentDef> = Object.fromEntries(TALENTS.map((t) => [t.id, t]));

export type CodexKind = 'items' | 'enemies' | 'events' | 'deaths' | 'endings' | 'companions';

export interface CodexSection {
  kind: CodexKind;
  title: string;
  emoji: string;
}

export const CODEX_SECTIONS: CodexSection[] = [
  { kind: 'items', title: '梗装备与遗物', emoji: '🎁' },
  { kind: 'enemies', title: '怪物图鉴', emoji: '👾' },
  { kind: 'events', title: '热梗奇遇', emoji: '❓' },
  { kind: 'deaths', title: '抽象死因', emoji: '💀' },
  { kind: 'endings', title: '十八大结局', emoji: '🎬' },
  { kind: 'companions', title: '搞笑跟班', emoji: '🐾' },
];
