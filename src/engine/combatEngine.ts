// =============================================================================
// ATB 半自动回合制战斗状态机：伤害公式、行动条、热梗大招、战中嘴炮、五大羁绊、
// 装备特效与跟班系统（纯 TS：不依赖 React / DOM）
// =============================================================================

import type {
  CombatFx,
  CombatState,
  Combatant,
  CompanionState,
  ComputedStats,
  EnemyBehavior,
  EnemyStats,
  GestureId,
  MidBattleOption,
  PlayerState,
  StatusEffect,
  StatusKind,
} from './types';
import {
  ATB_RATE,
  DUGOU_LUCKY_CHANCE,
  DUGOU_VARIANCE,
  ENERGY_MAX,
  ENERGY_PER_ACTION,
  ENERGY_PER_HIT,
  KAIGUA_COMBO_CHANCE,
  KAIGUA_COMBO_MULT,
  KAIGUA_STACK_BONUS,
  KAIGUA_STACK_EVERY,
  GUAITAN_THORNS,
  GUAITAN_LOW_HP_BONUS,
  GUAITAN_SACRIFICE_PCT,
  GUAITAN_SHIELD_PCT,
  GUAITAN_BACKLASH_PCT,
  ULT_DEFAULT,
} from './config';
import { isChaosMode } from './chaosMode';
import { pickChaosFloat, pickDanmaku } from '../data/chaosMemePack';
import { getEnemy, getEnemyStats } from '../data/enemies';
import { getItem } from '../data/items';
import { getCompanion } from '../data/companions';

export const GAUGE_MAX = 100;
const MAX_FX = 48;

/** 像素大手势 → 金红大字标语 */
export const GESTURE_CAPTIONS: Record<GestureId, string> = {
  yixiafanshang: '👆👇 以下犯上！！',
  '67': '✋🤚 SIX-SEVEN!!',
  nose: '硬控你 3 秒！',
};

/** 典孝急刻字顺序 */
const DIAN_XIAO_JI = ['典', '孝', '急', '乐', '麻'];

export interface UltSpec {
  id: string;
  name: string;
  multiplier: number;
  hits?: number;
  heal?: number;
}

/** 根据武器与羁绊决定当前构筑的大招 */
export function pickUlt(stats: ComputedStats, player: PlayerState): UltSpec {
  const weaponId = player.equipment.weapon?.baseId;
  const weapon = getItem(weaponId);
  switch (weapon?.specialEffectId) {
    case 'ult_v50':
      return { id: 'v50', name: '疯狂星期四・V我50', multiplier: 2.8, heal: 0.1 };
    case 'ult_gatling':
      return { id: 'gatling', name: '大人时代变了', multiplier: 0.6, hits: 6 };
    case 'ult_excalibur':
      return { id: 'excalibur', name: 'Excalibur（拼夕夕高仿版）', multiplier: 3.8 };
    case 'ult_charge':
      return { id: 'ppt', name: '颗粒度对齐・降维打击', multiplier: 2.2 };
    case 'ult_thesis':
      return { id: 'thesis', name: '查重率 0.0%・学术轰炸', multiplier: 3.2 };
    case 'ult_lu_bu':
      return { id: 'lu_bu', name: '辕门射戟・奉先附体', multiplier: 3.0 };
    case 'ult_algorithm':
      return { id: 'algorithm', name: '信息茧房・精准推送', multiplier: 2.8 };
    default:
      break;
  }
  const s = stats.synergies;
  const best = (['hongwen', 'dugou', 'moyu', 'kaigua', 'chouxiang', 'guaitan'] as const).find((t) => s[t].tier >= 1);
  switch (best) {
    case 'hongwen':
      return { id: 'hongwen', name: '掀桌红温', multiplier: 2.2 };
    case 'dugou':
      return { id: 'dugou', name: '梭哈！全部身家压这一下', multiplier: 2.4 };
    case 'moyu':
      return { id: 'moyu', name: '带薪拉屎・金蝉脱壳', multiplier: 1.8, heal: 0.15 };
    case 'kaigua':
      return { id: 'kaigua', name: '脚本外挂・自动连点', multiplier: 0.9, hits: 3 };
    case 'chouxiang':
      return { id: 'chouxiang', name: '已读乱回', multiplier: 1.9 };
    case 'guaitan':
      return { id: 'guaitan', name: '血祭条款・违者自负', multiplier: 2.5 };
    default:
      return { id: 'default', name: ULT_DEFAULT.name, multiplier: ULT_DEFAULT.multiplier };
  }
}

function makeCombatant(partial: Partial<Combatant> & Pick<Combatant, 'id' | 'name' | 'spriteId' | 'isPlayer'>): Combatant {
  return {
    maxHp: 1,
    hp: 1,
    atk: 0,
    def: 0,
    spd: 0,
    crit: 0,
    critDmg: 1.5,
    dodge: 0,
    gauge: 0,
    shield: 0,
    statuses: [],
    actionCount: 0,
    blockNext: false,
    stunTimer: 0,
    critBonus: 0,
    atkMul: 1,
    spdMul: 1,
    defMul: 1,
    debuffImmuneUsed: false,
    counters: {},
    ...partial,
  };
}

export const DEFAULT_MID_OPTIONS: MidBattleOption[] = [
  { id: 'crit_up', text: '信你个鬼！', desc: '暴击率 +30%（本场战斗）' },
  { id: 'energy', text: '已读乱回：「嗯嗯好的收到」', desc: '大招能量 +40' },
  {
    id: 'relic',
    text: '出示遗物，当场破防',
    desc: '敌方 DEF -50%；对持有砍一刀券的 Boss 改为血量 -12%',
    requiresAnyRelic: true,
  },
];

export interface CombatMods {
  bossDebuffs?: string[];
  companion?: CompanionState | null;
}

/** 创建一场战斗 */
export function createCombat(
  player: PlayerState,
  stats: ComputedStats,
  enemyId: string,
  isElite: boolean,
  floor: number,
  bossDebuffs: string[] = [],
  companion: CompanionState | null = null,
): CombatState {
  const def = getEnemy(enemyId);
  const isBoss = def?.kind === 'boss';
  const base: EnemyStats = def
    ? getEnemyStats(def, floor, isElite && !isBoss)
    : { hp: 30, atk: 8, def: 0, spd: 8, crit: 0.05, critDmg: 1.5 };

  let eHp = base.hp;
  let eAtk = base.atk;
  let eSpd = base.spd;
  let eDef = base.def;
  if (bossDebuffs.includes('power_cut') || bossDebuffs.includes('moyu_utopia')) {
    eHp = Math.round(eHp * 0.7);
    eSpd = Math.round(eSpd * (bossDebuffs.includes('moyu_utopia') ? 0.6 : 0.7));
  }
  if (bossDebuffs.includes('takeover')) {
    eHp = Math.max(1, Math.round(eHp * 0.25));
    eAtk = Math.round(eAtk * 0.6);
  }
  if (bossDebuffs.includes('pdd')) eHp = Math.max(1, Math.round(eHp * 0.88));
  if (bossDebuffs.includes('physics_nuke')) eHp = Math.max(1, Math.round(eHp * 0.4));
  if (bossDebuffs.includes('tuihun_ecom')) {
    eAtk = Math.round(eAtk * 0.7);
    eDef = Math.floor(eDef * 0.5);
  }
  if (bossDebuffs.includes('konbini_deal')) eAtk = Math.round(eAtk * 0.5);
  if (bossDebuffs.includes('truck')) eHp = Math.max(1, Math.round(eHp * 0.5));
  if (bossDebuffs.includes('campus_gpa4')) {
    eHp = Math.max(1, Math.round(eHp * 0.55));
    eDef = Math.floor(eDef * 0.7);
  }
  if (bossDebuffs.includes('campus_dropout')) {
    eAtk = Math.round(eAtk * 0.7);
    eHp = Math.max(1, Math.round(eHp * 0.65));
  }
  if (bossDebuffs.includes('sanguo_dance')) {
    eSpd = Math.round(eSpd * 0.65);
    eHp = Math.max(1, Math.round(eHp * 0.65));
  }
  if (bossDebuffs.includes('sanguo_unify')) {
    eHp = Math.max(1, Math.round(eHp * 0.5));
    eAtk = Math.round(eAtk * 0.75);
  }
  if (bossDebuffs.includes('cthulhu_rule_master')) {
    eDef = Math.floor(eDef * 0.4);
    eHp = Math.max(1, Math.round(eHp * 0.6));
  }
  if (bossDebuffs.includes('cthulhu_alg_god')) {
    eAtk = Math.round(eAtk * 0.6);
    eHp = Math.max(1, Math.round(eHp * 0.5));
  }

  const enemy = makeCombatant({
    id: enemyId,
    name: isElite && !isBoss ? `精英·${def?.name ?? enemyId}` : def?.name ?? enemyId,
    spriteId: def?.spriteId ?? 'icon_monster',
    isPlayer: false,
    maxHp: eHp,
    hp: eHp,
    atk: eAtk,
    def: eDef,
    spd: eSpd,
    crit: base.crit,
    critDmg: base.critDmg,
    dodge: def?.dodge ?? 0,
  });

  // Boss 战 BGM 压制：全属性 +12%
  const bgm = isBoss && stats.specials.includes('boss_bgm') ? 1.12 : 1;
  const p = makeCombatant({
    id: 'player',
    name: '打工人',
    spriteId: 'hero',
    isPlayer: true,
    maxHp: Math.round(stats.maxHp * bgm),
    hp: Math.min(Math.round(player.hp * bgm), Math.round(stats.maxHp * bgm)),
    atk: Math.round(stats.atk * bgm),
    def: Math.round(stats.def * bgm),
    spd: stats.spd * bgm,
    crit: Math.min(1, stats.crit * bgm),
    critDmg: stats.critDmg,
    dodge: Math.min(0.75, stats.dodge * bgm),
  });

  const ult = pickUlt(stats, player);
  const comps = companion ?? (player.companion ? { id: player.companion, used: 0, counter: 0, timer: 0 } : null);
  let energyGainMul = (1 + stats.energyGain) * (stats.synergies.chouxiang.tier >= 1 ? 1.35 : 1);
  if (stats.specials.includes('ult_crit_energy')) energyGainMul *= 2;
  if (comps?.id === 'aqua') energyGainMul *= 1.4;

  const c: CombatState = {
    enemyId,
    isElite: isElite && !isBoss,
    isBoss,
    player: p,
    enemy,
    phase: 'running',
    midLine: def?.midLine ?? '',
    midOptions: def?.midOptions ?? DEFAULT_MID_OPTIONS,
    midDone: !(isElite || isBoss),
    ultId: ult.id,
    ultName: ult.name,
    ultMultiplier: ult.multiplier,
    energy: Math.max(0, Math.min(ENERGY_MAX, player.energy)),
    goldGained: 0,
    damageDealt: 0,
    relicIds: [...player.relics],
    fx: [],
    fxSeq: 0,
    lastLine: def?.intro ?? '',
    elapsed: 0,
    bossDebuffs: [...bossDebuffs],
    energyPerAction: ENERGY_PER_ACTION + (stats.specials.includes('ult_charge') ? 15 : 0),
    energyPerHit: ENERGY_PER_HIT + (stats.specials.includes('energy_on_hit') || stats.specials.includes('thick_dao_heart') ? 12 : 0),
    energyGainMul,
    specials: [...stats.specials],
    synergies: {
      moyu: stats.synergies.moyu.tier,
      hongwen: stats.synergies.hongwen.tier,
      chouxiang: stats.synergies.chouxiang.tier,
      dugou: stats.synergies.dugou.tier,
      kaigua: stats.synergies.kaigua.tier,
      guaitan: stats.synergies.guaitan.tier,
    },
    cheatDeathUsed: false,
    floor,
    companion: comps,
    ultHits: ult.hits ?? 1,
  };

  // 进入战斗即生效的装备 / 遗物
  if (c.specials.includes('combat_start_shield')) {
    p.shield += 15;
    c.energy = Math.min(ENERGY_MAX, c.energy + 10);
    for (let i = 1; i <= 3; i++) pushFx(c, { type: 'status', target: 'player', text: `功德 +1（${i}/3）`, color: '#4ade80' });
    pushFx(c, { type: 'shield', target: 'player', text: '护盾 +15', color: '#22d3ee' });
  }
  if (c.specials.includes('max_hero_hoodie')) {
    p.shield += 30;
    pushFx(c, { type: 'shield', target: 'player', text: '满级卫衣：护盾 +30', color: '#22d3ee' });
    p.counters.forceCombo = 1;
  }
  if (c.specials.includes('muyu_beads')) c.energy = Math.min(ENERGY_MAX, c.energy + 15);
  if (c.specials.includes('auto_script')) {
    p.gauge += 50;
    pushFx(c, { type: 'status', target: 'player', text: '脚本已注入：行动条 +50', color: '#22d3ee' });
  }
  if (bossDebuffs.includes('retort')) {
    addStatus(p, { id: 'crit_up', name: '回怼红温', kind: 'buff', remaining: 999, value: 0.3 });
    pushFx(c, { type: 'status', target: 'player', text: '回怼成功！红温 Buff：暴击 +30%', color: '#ff4d4f', big: true });
  }

  // 「不基础」穿搭指南：三件装备品质不全相同 → 战斗内最终伤害 +22%
  const rarities = Object.values(player.equipment)
    .filter((i): i is NonNullable<typeof i> => !!i)
    .map((i) => i.rarity);
  if (c.specials.includes('cx_base_formula') && new Set(rarities).size >= 2) c.specials.push('cx_base_formula_on');

  // ----- v1.3 混沌装备：进入战斗即生效 -----
  if (c.specials.includes('cx_kskbl_radio')) {
    pushFx(c, { type: 'status', target: 'enemy', text: '弹幕机开机：kskbl kskbl kskbl', color: '#a78bfa', big: true });
    danmaku(c, 4, ['kskbl', 'kskbl', 'kskbl', 'kskbl']);
  }
  if (c.specials.includes('cx_114514_tea')) {
    if (Math.random() < 0.5) {
      p.spdMul *= 1.45;
      pushFx(c, { type: 'status', target: 'player', text: '哼哼哼啊啊啊！攻速 +45%', color: '#ff9f1c', big: true });
      danmaku(c, 2, ['哼哼哼啊啊啊', '114514']);
    } else {
      p.stunTimer = Math.max(p.stunTimer, 1.2);
      p.shield += 35;
      pushFx(c, { type: 'status', target: 'player', text: '昏睡 1.2 秒……获得 35 护盾', color: '#a78bfa', big: true });
      pushFx(c, { type: 'shield', target: 'player', text: '护盾 +35', color: '#22d3ee' });
    }
  }
  if (c.specials.includes('cx_yujiro_belt')) {
    p.counters.beltGuard = 2;
    pushFx(c, { type: 'status', target: 'player', text: '强者从不抱怨环境！', color: '#ffe14d', big: true });
  }
  if (c.specials.includes('cx_xuebao_vape') && enemy.hp > 0) {
    enemy.stunTimer = Math.max(enemy.stunTimer, 2);
    pushFx(c, { type: 'status', target: 'enemy', text: '雪豹闭嘴！沉默 2 秒', color: '#4ade80', big: true });
    danmaku(c, 2, ['雪豹闭嘴', '雪豹闭嘴']);
  }
  // ----- v2.0 规则献祭流 & 三大新位面 & 混沌加料：开局钩子 -----
  if (c.specials.includes('hedong')) p.counters.hedong = 1;
  if (c.specials.includes('cp_degree_rage')) p.counters.cpDegreeRage = 1;
  if (c.specials.includes('sg_warm_wine')) p.counters.warmWine = 1;

  if (c.synergies.guaitan >= 2) {
    const sac = Math.max(1, Math.round(p.hp * GUAITAN_SACRIFICE_PCT));
    p.hp = Math.max(1, p.hp - sac);
    const sh = Math.round(p.maxHp * GUAITAN_SHIELD_PCT);
    p.shield += sh;
    pushFx(c, { type: 'status', target: 'player', text: `规则献祭 3 件：献血 -${sac} 换 +${sh} 护盾`, color: '#fb7185', big: true });
  }
  if (c.specials.includes('guaitan_start_shield')) {
    p.shield += 25;
    c.energy = Math.min(ENERGY_MAX, c.energy + 10);
    pushFx(c, { type: 'shield', target: 'player', text: '规则护盾 +25 能量 +10', color: '#fb7185' });
  }
  if (c.specials.includes('cp_hotpot') && p.hp > 1) {
    const sac = Math.min(p.hp - 1, 5);
    p.hp -= sac;
    p.atk += 10;
    pushFx(c, { type: 'status', target: 'player', text: `宿舍煮火锅：献祭 ${sac} HP，ATK +10`, color: '#ff9f1c' });
  }
  if (c.specials.includes('sg_straw_decoy')) {
    p.shield += 22;
    pushFx(c, { type: 'shield', target: 'player', text: '草人借箭：护盾 +22', color: '#22d3ee' });
  }
  if (c.specials.includes('key_sg_dance')) c.energy = Math.min(ENERGY_MAX, c.energy + 20);
  if (c.specials.includes('sg_curse_draft')) {
    enemy.crit = Math.max(0, enemy.crit - 0.1);
    pushFx(c, { type: 'status', target: 'enemy', text: '檄文念头通达：敌方暴击 -10%', color: '#a78bfa' });
  }
  if (c.specials.includes('ct_void_thorns')) {
    p.shield += 35;
    pushFx(c, { type: 'shield', target: 'player', text: '规则护盾 +35（带盾反伤翻倍）', color: '#fb7185' });
  }
  if (c.specials.includes('ct_noise_shield')) {
    p.shield += 18;
    pushFx(c, { type: 'shield', target: 'player', text: '白噪音护盾 +18', color: '#22d3ee' });
  }
  if (c.specials.includes('cx_luck_charm')) {
    const sac = p.hp > 1 ? Math.max(1, Math.round(p.hp * 0.1)) : 0;
    if (sac > 0) p.hp = Math.max(1, p.hp - sac);
    const sh = Math.round(p.maxHp * 0.3);
    p.shield += sh;
    pushFx(c, { type: 'shield', target: 'player', text: `改运符：献祭 ${sac} HP 换 +${sh} 护盾`, color: '#fb7185' });
  }
  if (c.specials.includes('cx_caotai_horn')) {
    enemy.atkMul *= 0.9;
    pushFx(c, { type: 'status', target: 'enemy', text: '草台号角：敌攻 -10%', color: '#a78bfa' });
  }
  // v2.0 新跟班开局效果
  if (c.companion?.id === 'campus_scholar') {
    p.shield += 15;
    c.energy = Math.min(ENERGY_MAX, c.energy + 20);
    pushFx(c, { type: 'companion', target: 'player', text: '重点我都划好了！盾 +15 能量 +20', color: '#22d3ee' });
  }
  if (c.companion?.id === 'sg_redhare') {
    p.spdMul *= 1.12;
    pushFx(c, { type: 'companion', target: 'player', text: '二手赤兔发车！攻速 +12%', color: '#ff9f1c' });
  }
  if (c.companion?.id === 'ct_eye') {
    p.critBonus += 0.1;
    pushFx(c, { type: 'companion', target: 'player', text: '弹幕锁定破绽！暴击 +10%', color: '#fb7185' });
  }
  // 草船借箭开场 3 连射
  if (c.specials.includes('sg_arrow_rain')) {
    for (let i = 0; i < 3 && enemy.hp > 0; i++) {
      attemptHit(c, p, enemy, 0.3, '草船借箭', { color: '#4ade80' });
    }
    checkEnd(c);
  }

  // 混沌乱入精英怪开场演出
  const opening = def?.opening;
  if (opening) {
    c.lastLine = `${def?.name ?? enemyId}：「${opening.text}」`;
    pushFx(c, { type: 'status', target: 'enemy', text: opening.text, color: '#ff6ec7', big: true });
    if (opening.gesture) gesture(c, opening.gesture, opening.caption ?? GESTURE_CAPTIONS[opening.gesture]);
    if (opening.danmaku?.length) danmaku(c, opening.danmaku.length, opening.danmaku);
    if (opening.shake) pushFx(c, { type: 'shake', target: 'player' });
    if (opening.playerStun) {
      if (c.specials.includes('cx_how_about')) {
        pushFx(c, { type: 'status', target: 'player', text: '如何呢，又能怎：免疫！', color: '#4ade80', big: true });
      } else {
        p.stunTimer = Math.max(p.stunTimer, opening.playerStun);
        pushFx(c, { type: 'status', target: 'player', text: `被硬控 ${opening.playerStun} 秒！`, color: '#a78bfa', big: true });
      }
    }
  }
  return c;
}

export function ultHitsOf(c: CombatState): number {
  return c.ultHits;
}

// ---------------------------------------------------------------------------
// 工具
// ---------------------------------------------------------------------------

function pushFx(c: CombatState, fx: Omit<CombatFx, 'id'>): void {
  c.fxSeq += 1;
  c.fx.push({ id: c.fxSeq, ...fx });
  if (c.fx.length > MAX_FX) c.fx.splice(0, c.fx.length - MAX_FX);
}

function clone(c: CombatState): CombatState {
  const cloneUnit = (u: Combatant): Combatant => ({
    ...u,
    statuses: u.statuses.map((s) => ({ ...s })),
    counters: { ...u.counters },
  });
  return {
    ...c,
    player: cloneUnit(c.player),
    enemy: cloneUnit(c.enemy),
    fx: c.fx.slice(),
    bossDebuffs: c.bossDebuffs.slice(),
    relicIds: c.relicIds.slice(),
    specials: c.specials.slice(),
    synergies: { ...c.synergies },
    companion: c.companion ? { ...c.companion } : null,
  };
}

function statusValue(u: Combatant, kind: StatusKind, id: string): number {
  const s = u.statuses.find((x) => x.id === id && x.kind === kind);
  return s?.value ?? 0;
}

/** 红温 3 件套：血量每降低 10% 攻击 +8% */
function missingHpBonus(u: Combatant): number {
  return 1 + 0.08 * Math.floor((1 - u.hp / u.maxHp) * 10 + 1e-6);
}

export function effectiveAtk(u: Combatant): number {
  let mul = u.atkMul * (1 + statusValue(u, 'debuff', 'atk_down'));
  if (u.isPlayer) mul *= missingHpBonus(u);
  if (u.isPlayer && u.counters.hedong && u.hp / u.maxHp < 0.5) mul *= 1.25;
  if (u.isPlayer && u.counters.cpDegreeRage && u.hp / u.maxHp < 0.6) mul *= 1.28;
  return u.atk * mul;
}

export function effectiveDef(u: Combatant): number {
  return u.def * u.defMul * (1 + statusValue(u, 'debuff', 'def_down'));
}

export function effectiveSpd(u: Combatant): number {
  let mul = u.spdMul * (1 + statusValue(u, 'debuff', 'spd_down'));
  if (u.isPlayer && u.counters.warmWine && u.actionCount < 3) mul *= 1.45;
  return u.spd * mul;
}

export function effectiveCrit(u: Combatant): number {
  const wine = u.isPlayer && u.counters.warmWine && u.actionCount < 3 ? 0.2 : 0;
  return Math.max(0, Math.min(1, u.crit + u.critBonus + wine + statusValue(u, 'buff', 'crit_up') + statusValue(u, 'debuff', 'crit_down')));
}

function addStatus(target: Combatant, s: StatusEffect): void {
  const existing = target.statuses.find((x) => x.id === s.id);
  if (existing) {
    existing.remaining = Math.max(existing.remaining, s.remaining);
    existing.value = s.value ?? existing.value;
    return;
  }
  target.statuses.push({ ...s });
}

function applyDebuff(n: CombatState, target: Combatant, s: StatusEffect, announce: string): void {
  if (target.isPlayer && n.specials.includes('immune_first_debuff') && !target.debuffImmuneUsed) {
    target.debuffImmuneUsed = true;
    pushFx(n, { type: 'status', target: 'player', text: '听不见就是没需求！免疫', color: '#22d3ee' });
    return;
  }
  if (target.isPlayer && n.specials.includes('cp_pe_dodge') && s.id === 'spd_down' && target.actionCount < 2) {
    pushFx(n, { type: 'status', target: 'player', text: '体测及格：前 2 回合免疫减速！', color: '#4ade80' });
    return;
  }
  if (target.isPlayer && n.specials.includes('ct_salt_lamp') && s.id === 'pollution') {
    pushFx(n, { type: 'status', target: 'player', text: '海盐台灯：免疫精神污染！', color: '#ffe14d' });
    return;
  }
  // 「如何呢又能怎」护身符：免疫眩晕与精神污染
  if (target.isPlayer && n.specials.includes('cx_how_about') && (s.id === 'pollution' || s.kind === 'stun')) {
    pushFx(n, { type: 'status', target: 'player', text: '如何呢，又能怎：免疫！', color: '#4ade80', big: true });
    return;
  }
  // 地上最强生物腰带：免疫前 2 次击退 / 降防
  if (target.isPlayer && n.specials.includes('cx_yujiro_belt') && (s.id === 'def_down' || s.id === 'spd_down') && (target.counters.beltGuard ?? 0) > 0) {
    target.counters.beltGuard = (target.counters.beltGuard ?? 1) - 1;
    pushFx(n, { type: 'status', target: 'player', text: `强者从不抱怨环境！免疫（剩 ${target.counters.beltGuard} 次）`, color: '#ffe14d', big: true });
    return;
  }
  addStatus(target, s);
  pushFx(n, { type: 'status', target: target.isPlayer ? 'player' : 'enemy', text: announce, color: '#a78bfa' });
}

function heal(n: CombatState, target: Combatant, amount: number, label?: string): void {
  if (amount <= 0 || target.hp <= 0) return;
  let actualAmt = amount;
  if (!target.isPlayer && n.synergies.guaitan >= 2) {
    actualAmt = Math.max(1, Math.round(amount * 0.5));
  }
  const before = target.hp;
  target.hp = Math.min(target.maxHp, target.hp + actualAmt);
  const gained = target.hp - before;
  if (gained > 0) pushFx(n, { type: 'heal', target: target.isPlayer ? 'player' : 'enemy', text: `+${gained}${label ? ' ' + label : ''}`, color: '#4ade80' });
  if (!target.isPlayer && gained > 0 && n.specials.includes('cx_reverse_pan') && target.hp > 0) {
    trueDamage(n, target, 20, '反转铁锅', '#ff9f1c');
  }
}

function gainEnergy(n: CombatState, amount: number): void {
  n.energy = Math.min(ENERGY_MAX, n.energy + amount * n.energyGainMul);
}

function companionSay(n: CombatState, text: string): void {
  if (!n.companion) return;
  pushFx(n, { type: 'companion', target: 'player', text, color: '#ffe14d' });
}

function companionQuote(n: CombatState, def = getCompanion(n.companion?.id)): string {
  const list = def?.quotes ?? ['……'];
  return list[Math.floor(Math.random() * list.length)];
}

// ---------------------------------------------------------------------------
// v1.3 混沌抽象扩展包工具：弹幕雨 / 像素大手势 / 真实伤害 / 敌方一回合时长
// ---------------------------------------------------------------------------

/** 往战斗顶部刷 n 条抽象弹幕（words 缺省时从词库随机） */
function danmaku(n: CombatState, count: number, words?: string[]): void {
  for (let i = 0; i < count; i++) {
    pushFx(n, { type: 'danmaku', target: 'enemy', text: words?.length ? words[i % words.length] : pickDanmaku() });
  }
}

/** 中央闪现像素大手势特写（0.9 秒 + 震屏） */
function gesture(n: CombatState, id: GestureId, caption: string = GESTURE_CAPTIONS[id]): void {
  pushFx(n, { type: 'gesture', target: 'player', text: `gesture_${id}`, caption, color: '#ffe14d', big: true });
}

/** 敌人从 0 充满行动条所需秒数 = 敌方 1 回合 */
function enemyRound(n: CombatState): number {
  return GAUGE_MAX / Math.max(1, effectiveSpd(n.enemy) * ATB_RATE);
}

/** 真实伤害：无视防御 / 闪避 / 护盾，直接扣血（可能致死，调用方负责 checkEnd） */
function trueDamage(n: CombatState, target: Combatant, amount: number, label: string, color = '#ffe14d'): number {
  if (target.hp <= 0 || amount <= 0) return 0;
  const dmg = Math.min(target.hp, Math.round(amount));
  target.hp = Math.max(0, target.hp - dmg);
  pushFx(n, { type: 'float', target: target.isPlayer ? 'player' : 'enemy', text: `-${dmg} ${label}`, color, big: true });
  pushFx(n, { type: 'flash', target: target.isPlayer ? 'player' : 'enemy' });
  if (!target.isPlayer) n.damageDealt += dmg;
  return dmg;
}

interface HitResult {
  landed: boolean;
  dmg: number;
  crit: boolean;
}

/** 伤害浮动区间 */
function varianceRange(n: CombatState, attacker: Combatant): readonly [number, number] {
  if (!attacker.isPlayer) return [0.95, 1.05];
  if (n.specials.includes('wild_swing')) return [0.3, 2.3];
  if (n.synergies.dugou >= 1) return DUGOU_VARIANCE;
  return [0.95, 1.05];
}

/**
 * 一次攻击结算：
 *   raw = max(1, atk × mult − def × 0.6)
 *   final = round(raw × (crit ? critDmg : 1) × 浮动)
 * v1.3 混沌装备钩子：以下犯上 +35% / 不基础 +22% / 护身符减伤 / 背带裤 & 鲨鱼鞋闪避反击 / 丝瓜汤 / 曼巴护腕 / 114514 / 典孝急
 */
function attemptHit(
  n: CombatState,
  attacker: Combatant,
  defender: Combatant,
  mult: number,
  label?: string,
  opts: { forcedCrit?: boolean; color?: string } = {},
): HitResult {
  const target = defender.isPlayer ? 'player' : 'enemy';
  const p = n.player;
  const e = n.enemy;
  // 敌方固有闪避（如穿球鞋的鲨鱼）
  if (!defender.isPlayer && defender.dodge > 0 && Math.random() < defender.dodge) {
    pushFx(n, { type: 'float', target, text: 'MISS 鬼魅走位', color: '#ff9f1c', big: true });
    return { landed: false, dmg: 0, crit: false };
  }
  if (defender.isPlayer) {
    if (defender.blockNext) {
      defender.blockNext = false;
      pushFx(n, { type: 'float', target, text: '带薪拉屎·免疫！', color: '#4ade80', big: true });
      return { landed: false, dmg: 0, crit: false };
    }
    if (Math.random() < defender.dodge) {
      const missText = isChaosMode() ? `${pickChaosFloat('dodge')} MISS` : 'MISS 摸鱼成功';
      pushFx(n, { type: 'float', target, text: missText, color: '#4ade80', big: true });
      if (isChaosMode()) danmaku(n, 1);
      if (n.synergies.moyu >= 1) heal(n, defender, Math.round(defender.maxHp * 0.05));
      // 中分背带裤：闪避回 10 能量
      if (n.specials.includes('cx_overalls')) {
        gainEnergy(n, 10);
        pushFx(n, { type: 'status', target, text: '你干嘛~哎哟 能量 +10', color: '#22d3ee' });
      }
      // 鲨鱼跑鞋：闪避后反击 120% 速度伤害
      if (n.specials.includes('cx_shark_shoes') && attacker.hp > 0) {
        pushFx(n, { type: 'status', target, text: 'Tralalero Tralala!', color: '#22d3ee', big: true });
        trueDamage(n, attacker, Math.round(effectiveSpd(defender) * 1.2), 'Tralalero 反击', '#22d3ee');
        pushFx(n, { type: 'shake', target: 'enemy' });
      }
      return { landed: false, dmg: 0, crit: false };
    }
  }
  let isCrit = opts.forcedCrit || Math.random() < effectiveCrit(attacker);
  if (attacker.isPlayer && n.specials.includes('ct_eye_scan')) {
    attacker.counters.eyeScan = (attacker.counters.eyeScan ?? 0) + 1;
    if (attacker.counters.eyeScan % 3 === 0) isCrit = true;
  }
  // 「以下犯上」战神指套：血量比例低于敌人（或打精英 / Boss）伤害 +35%
  let finalMult = mult;
  if (attacker.isPlayer && n.specials.includes('cp_lucky_guess') && Math.random() < 0.2) {
    isCrit = true;
    finalMult *= 1.5;
    pushFx(n, { type: 'status', target: 'player', text: '全选 C 蒙对！暴击 +50%', color: '#ffe14d' });
  }
  if (attacker.isPlayer && n.specials.includes('cx_yixiafanshang') && (p.hp / p.maxHp < e.hp / e.maxHp || n.isElite || n.isBoss)) {
    finalMult *= 1.35;
  }
  // 「不基础」穿搭指南：三件装备品质不全相同 → 最终伤害 +22%（createCombat 写入标记）
  if (attacker.isPlayer && n.specials.includes('cx_base_formula_on')) finalMult *= 1.22;
  const rawDamage = Math.max(1, effectiveAtk(attacker) * finalMult - effectiveDef(defender) * 0.6);
  const [vLo, vHi] = varianceRange(n, attacker);
  const variance = vLo + Math.random() * (vHi - vLo);
  const vulnerable = statusValue(defender, 'debuff', 'social_death') > 0 ? 1.15 : 1;
  const lowHpCritDmg = attacker.isPlayer && attacker.counters.cpDegreeRage && attacker.hp / attacker.maxHp < 0.6 ? 0.25 : 0;
  let dmg = Math.round(rawDamage * (isCrit ? attacker.critDmg + lowHpCritDmg : 1) * variance * vulnerable);
  // 「如何呢又能怎」护身符：受击 30% 概率减伤 25%
  if (defender.isPlayer && n.specials.includes('cx_how_about') && Math.random() < 0.3 && dmg > 0) {
    dmg = Math.max(1, Math.round(dmg * 0.75));
    pushFx(n, { type: 'status', target, text: '如何呢，又能怎（减伤 25%）', color: '#4ade80' });
  }
  // 404 错误提示牌：受击 25% 伤害降为 1 并反伤 18
  if (defender.isPlayer && n.specials.includes('cx_404_card') && dmg > 1 && Math.random() < 0.25) {
    dmg = 1;
    pushFx(n, { type: 'status', target, text: '404 Not Found！仅扣 1 HP', color: '#22d3ee', big: true });
    if (attacker.hp > 0) trueDamage(n, attacker, 18, '404 反弹', '#22d3ee');
  }

  // 背锅侠实习生：替你硬抗第一次致命 / 高额伤害
  const lethalOrBig = dmg >= defender.hp || dmg >= defender.maxHp * 0.3;
  if (defender.isPlayer && n.companion?.id === 'intern' && n.companion.used === 0 && lethalOrBig) {
    n.companion.used = 1;
    gainEnergy(n, 15);
    pushFx(n, { type: 'companion', target: 'player', text: '哥，这锅我背了！', color: '#ffe14d', big: true });
    pushFx(n, { type: 'float', target, text: `实习生挡下 ${dmg}！能量 +15`, color: '#22d3ee', big: true });
    return { landed: false, dmg: 0, crit: isCrit };
  }

  const hadShield = defender.shield > 0;
  const preShieldDmg = dmg;
  if (defender.shield > 0) {
    const absorbed = Math.min(defender.shield, dmg);
    defender.shield -= absorbed;
    dmg -= absorbed;
    pushFx(n, { type: 'shield', target, text: `护盾 -${absorbed}`, color: '#22d3ee' });
  }
  if (dmg > 0) {
    defender.hp = Math.max(0, defender.hp - dmg);
    const critWord = isChaosMode() ? pickChaosFloat('crit') : '红温暴击';
    const text = `${isCrit ? critWord + ' ' : ''}-${dmg}${label ? ' ' + label : ''}`;
    pushFx(n, {
      type: 'float',
      target,
      text,
      color: opts.color ?? (isCrit ? '#ff4d4f' : defender.isPlayer ? '#ff9f1c' : '#ffffff'),
      big: isCrit,
    });
    pushFx(n, { type: 'flash', target });
    if (isCrit || dmg >= 30) pushFx(n, { type: 'shake', target });
    if (isCrit && attacker.isPlayer) {
      if (n.specials.includes('heal_on_crit')) heal(n, attacker, 4);
      if (n.specials.includes('crit_heal_plus')) heal(n, attacker, 8);
      if (n.specials.includes('cp_redbull')) heal(n, attacker, 5);
      if (n.specials.includes('sg_cao_ambition')) {
        attacker.shield += 8;
        pushFx(n, { type: 'shield', target: 'player', text: '+8 护盾', color: '#22d3ee' });
      }
      if (n.specials.includes('sg_cleave') && defender.hp > 0) {
        const extra = Math.min(45, Math.max(1, Math.round(defender.hp * 0.08)));
        trueDamage(n, defender, extra, '无双斩杀', '#ff4d4f');
      }
      if (n.specials.includes('cx_merit_hammer') && defender.hp > 0) {
        applyDebuff(n, defender, { id: 'pollution', name: '功德尽失', kind: 'dot', remaining: 3, value: Math.max(1, Math.round(effectiveAtk(attacker) * 0.15)), tick: 1 }, '功德 -1！');
      }
      if (n.companion?.id === 'ct_eye' && defender.hp > 0 && Math.random() < 0.35) {
        defender.gauge = Math.max(0, defender.gauge - 15);
        pushFx(n, { type: 'status', target: 'enemy', text: '弹幕锁定！推条 -15', color: '#fb7185' });
        if (isChaosMode()) danmaku(n, 1, ['抓到破绽了', '弹幕护体']);
      }
      if (n.synergies.dugou >= 1) {
        n.goldGained += 3;
        pushFx(n, { type: 'float', target, text: '+3 货币', color: '#ffe14d' });
      }
      if (n.specials.includes('crit_gold')) {
        n.goldGained += 2;
        pushFx(n, { type: 'float', target, text: '+2 货币', color: '#ffe14d' });
      }
      if (isChaosMode()) danmaku(n, 2);
      if (n.companion && Math.random() < 0.6) companionSay(n, companionQuote(n));
    }
    if (!defender.isPlayer) {
      n.damageDealt += dmg;
      if (attacker.isPlayer && n.specials.includes('ct_madness') && attacker.hp / attacker.maxHp < 0.5) {
        heal(n, attacker, Math.max(1, Math.round(dmg * 0.12)), '狂气吸血');
      }
      if (attacker.isPlayer && n.specials.includes('ct_reveal_weak') && !defender.statuses.some((s) => s.id === 'social_death') && Math.random() < 0.2) {
        applyDebuff(n, defender, { id: 'social_death', name: '规则破绽', kind: 'debuff', remaining: 4, value: 0.15 }, '看破规则漏洞！易伤 +15%');
      }
      if (attacker.isPlayer && n.specials.includes('cx_zoo_rules') && defender.hp > 0) {
        const st = ((defender.counters.zoo ?? 0) + 1) % 3;
        defender.counters.zoo = st;
        if (st === 0) {
          pushFx(n, { type: 'status', target, text: '违规 3 次！动物园制裁！', color: '#fb7185', big: true });
          trueDamage(n, defender, effectiveAtk(attacker) * 1.4, '园长处决', '#fb7185');
          if (defender.hp > 0) defender.stunTimer = Math.max(defender.stunTimer, 0.8);
        } else {
          pushFx(n, { type: 'float', target, text: `违规标记 ${st}/3`, color: '#fb7185' });
        }
      }
      // 114514 神秘昏睡红茶：伤害尾数含 114 / 51 / 14 → 爆 19 金币
      if (attacker.isPlayer && n.specials.includes('cx_114514_tea') && /(114|51|14)$/.test(String(dmg))) {
        n.goldGained += 19;
        pushFx(n, { type: 'float', target, text: '114514！+19 货币', color: '#ffe14d', big: true });
        danmaku(n, 3, ['114514', '哼哼哼啊啊啊', '24 元']);
      }
      // 典孝急连击键盘：攻击刻字 典→孝→急→乐→麻，5 层引爆 160% 真伤
      if (attacker.isPlayer && n.specials.includes('cx_dianxiaoji')) {
        const stack = ((defender.counters.dxj ?? 0) + 1) % 5;
        defender.counters.dxj = stack;
        if (stack === 0) {
          pushFx(n, { type: 'status', target, text: '典！孝！急！乐！麻！引爆！', color: '#ff4d4f', big: true });
          danmaku(n, 5, ['典！', '孝！', '急！', '乐！', '麻！']);
          if (defender.hp > 0) trueDamage(n, defender, effectiveAtk(attacker) * 1.6, '典孝急引爆', '#ff4d4f');
          pushFx(n, { type: 'shake', target: 'enemy' });
        } else {
          pushFx(n, { type: 'float', target, text: `刻字「${DIAN_XIAO_JI[stack - 1]}」${stack}/5`, color: '#a78bfa' });
        }
      }
      // 平底锅：拍晕
      if (attacker.isPlayer && n.specials.includes('pan') && Math.random() < 0.15) {
        defender.stunTimer = Math.max(defender.stunTimer, 0.6);
        pushFx(n, { type: 'status', target, text: '平底锅拍晕！', color: '#ff9f1c' });
      }
      // 中二病：社死易伤
      if (attacker.isPlayer && n.specials.includes('chuunibyou') && !defender.statuses.some((s) => s.id === 'social_death')) {
        applyDebuff(n, defender, { id: 'social_death', name: '社死易伤', kind: 'debuff', remaining: 4, value: 0.15 }, '漆黑炎龙…社死易伤！');
      }
    } else {
      // 赛博渡劫避雷针：受击 25% 把伤害反弹成天雷
      if (n.specials.includes('lightning_rod') && Math.random() < 0.25 && n.enemy.hp > 0) {
        const back = Math.max(1, dmg);
        n.enemy.hp = Math.max(0, n.enemy.hp - back);
        n.damageDealt += back;
        pushFx(n, { type: 'float', target: 'enemy', text: `⚡天雷反弹 -${back}`, color: '#22d3ee', big: true });
        pushFx(n, { type: 'shake', target: 'enemy' });
      }
      // 降火丝瓜汤保温杯：受暴击回 12% 血并给敌人挂「肝火太旺」降攻
      if (isCrit && n.specials.includes('cx_sigua_soup')) {
        heal(n, defender, Math.round(defender.maxHp * 0.12), '丝瓜汤降火');
        if (n.enemy.hp > 0) applyDebuff(n, n.enemy, { id: 'atk_down', name: '肝火太旺', kind: 'debuff', remaining: 6, value: -0.2 }, '肝火太旺！攻击 -20%');
        pushFx(n, { type: 'status', target, text: '喝口丝瓜汤，降降肝火', color: '#4ade80' });
      }
      // 冰红茶曼巴护腕：血量首次低于 30% → 曼巴精神
      if (n.specials.includes('cx_mamba') && !defender.counters.mamba && defender.hp > 0 && defender.hp / defender.maxHp < 0.3) {
        defender.counters.mamba = 1;
        defender.atkMul *= 1.45;
        gainEnergy(n, 50);
        pushFx(n, { type: 'status', target, text: '曼巴精神！攻击 +45% 充能 +50', color: '#ff9f1c', big: true });
        pushFx(n, { type: 'float', target, text: '孩子们我回来了', color: '#ffe14d', big: true });
        danmaku(n, 3, ['孩子们我回来了', '曼巴！', '牛来！']);
      }
      // 114514 神秘昏睡红茶：自身血量尾数含 114 / 51 / 14 → 爆 19 金币
      if (n.specials.includes('cx_114514_tea') && defender.hp > 0 && /(114|51|14)$/.test(String(defender.hp))) {
        n.goldGained += 19;
        pushFx(n, { type: 'float', target, text: '114514！+19 货币', color: '#ffe14d', big: true });
      }
      if (n.companion && Math.random() < 0.35) companionSay(n, companionQuote(n));
    }
  }
  if (defender.isPlayer) {
    gainEnergy(n, n.energyPerHit);
    // v2.0 规则献祭流 & 反伤装备统一结算（即便伤害被护盾吸收，只要有护盾或反伤触发一样反弹）
    if (attacker === n.enemy && attacker.hp > 0 && preShieldDmg > 0) {
      let thorns = 0;
      if (n.synergies.guaitan >= 1) {
        const missingRatio = 1 + GUAITAN_LOW_HP_BONUS * Math.floor((1 - Math.max(0, defender.hp) / defender.maxHp) * 10 + 1e-6);
        thorns += preShieldDmg * GUAITAN_THORNS * missingRatio;
      }
      if (n.specials.includes('sg_chain_thorns')) thorns += preShieldDmg * 0.25;
      if (n.specials.includes('ct_blue_cloak')) thorns += preShieldDmg * 0.15;
      if (n.specials.includes('cp_math_thorns')) thorns += effectiveDef(defender) * 0.3 + 10;
      if (n.specials.includes('ct_mirror_thorns')) thorns += 8;
      if (thorns > 0) {
        if (n.specials.includes('ct_void_thorns') && hadShield) thorns *= 2;
        if (n.specials.includes('cx_luck_charm') && defender.hp / defender.maxHp < 0.4) thorns *= 2;
        const tDmg = Math.max(1, Math.round(thorns));
        trueDamage(n, attacker, tDmg, '反伤', '#fb7185');
      }
    }
    if (n.specials.includes('ct_bell_echo')) {
      gainEnergy(n, 14);
      if (attacker.hp > 0 && Math.random() < 0.2) {
        attacker.gauge = Math.max(0, attacker.gauge - 25);
        pushFx(n, { type: 'status', target: 'enemy', text: '回响推条 -25', color: '#22d3ee' });
      }
    }
    if (defender.hp <= 0) {
      // 异界转生通行证：大运重卡撞飞敌人
      if (n.specials.includes('isekai_pass') && !n.cheatDeathUsed && n.enemy.hp > 0) {
        n.cheatDeathUsed = true;
        defender.hp = 1;
        const truck = Math.max(1, Math.round(effectiveAtk(defender) * 2.5 - effectiveDef(n.enemy) * 0.6));
        n.enemy.hp = Math.max(0, n.enemy.hp - truck);
        n.damageDealt += truck;
        pushFx(n, { type: 'ult', target: 'enemy', text: '🚚 大运重卡创飞！', color: '#ffe14d', big: true });
        pushFx(n, { type: 'float', target: 'enemy', text: `-${truck} 创飞`, color: '#ffe14d', big: true });
        pushFx(n, { type: 'shake', target: 'enemy' });
        return { landed: true, dmg, crit: isCrit };
      }
      if (n.specials.includes('cheat_death') && !n.cheatDeathUsed) {
        n.cheatDeathUsed = true;
        defender.hp = 1;
        heal(n, defender, Math.round(defender.maxHp * 0.3));
        pushFx(n, { type: 'float', target, text: '提桶跑路！锁血！', color: '#ffe14d', big: true });
      }
    }
  }
  return { landed: true, dmg, crit: isCrit };
}

function triggerMidIfDue(n: CombatState): void {
  if (!n.midDone && (n.isElite || n.isBoss) && n.enemy.hp > 0 && n.enemy.hp <= n.enemy.maxHp * 0.5) {
    n.midDone = true;
    n.phase = 'midChoice';
    n.player.gauge = Math.min(n.player.gauge, 99);
    n.enemy.gauge = Math.min(n.enemy.gauge, 99);
  }
}

function checkEnd(n: CombatState): void {
  if (n.phase !== 'running') return;
  // v1.3：胜负判定后不再在画布上直接写 WIN / K.O.，改由终结演出（倒地・消散・欢呼・横幅）承接
  if (n.enemy.hp <= 0) {
    n.phase = 'won';
  } else if (n.player.hp <= 0) {
    n.phase = 'lost';
  }
}

// ---------------------------------------------------------------------------
// 大招
// ---------------------------------------------------------------------------

/** 执行大招（free=true 为天选欧皇的免费追加） */
function performUlt(n: CombatState, free: boolean): void {
  const p = n.player;
  const e = n.enemy;
  if (!free) n.energy = 0;
  p.actionCount += 1;
  n.lastLine = free ? `天选欧皇！免费追加「${n.ultName}」！` : `你释放了热梗大招「${n.ultName}」！`;
  pushFx(n, { type: 'lunge', target: 'player' });
  pushFx(n, { type: 'ult', target: 'enemy', text: `⚡${n.ultName}！`, color: '#ffe14d', big: true });
  pushFx(n, { type: 'shake', target: 'enemy' });

  const forcedCrit = n.synergies.hongwen >= 2;
  // v1.3 混沌装备：大招起手演出
  if (n.specials.includes('cx_yixiafanshang')) {
    gesture(n, 'yixiafanshang');
    danmaku(n, 4, ['以下犯上!!', '以下犯上!!', '👆👇', '包的']);
  }
  if (n.specials.includes('cx_look_eyes')) {
    pushFx(n, { type: 'status', target: 'player', text: '回！答！我！Look in my eyes!', color: '#ff4d4f', big: true });
    gesture(n, 'nose', '回！答！我！\n硬控你 3 秒！');
    danmaku(n, 6, ['回！答！我！', 'Look in my eyes!', '急了急了', '破防了', '回答我！', '典！孝！急！']);
    if (e.hp > 0) {
      e.defMul *= 0.7;
      e.stunTimer = Math.max(e.stunTimer, enemyRound(n));
      pushFx(n, { type: 'status', target: 'enemy', text: '被吼到宕机：防御 -30%，眩晕 1 回合', color: '#a78bfa', big: true });
    }
  }
  if (isChaosMode()) {
    danmaku(n, 6);
    pushFx(n, { type: 'float', target: 'enemy', text: pickChaosFloat('ult'), color: '#ff6ec7', big: true });
  }
  if (n.ultId === 'excalibur') {
    if (Math.random() < 0.5) {
      attemptHit(n, p, e, 3.8, '毁天灭地', { forcedCrit, color: '#ffe14d' });
    } else {
      attemptHit(n, p, e, 1.8, '剑身断掉砸死对面', { forcedCrit, color: '#ff9f1c' });
      if (e.hp > 0) {
        e.stunTimer = Math.max(e.stunTimer, 1.2);
        pushFx(n, { type: 'status', target: 'enemy', text: '被断剑砸晕！', color: '#ff9f1c', big: true });
      }
    }
  } else {
    const hits = ultHitsOf(n);
    for (let i = 0; i < hits && e.hp > 0; i++) {
      attemptHit(n, p, e, n.ultMultiplier, n.ultName, { forcedCrit, color: '#ffe14d' });
    }
    if (hits > 1) pushFx(n, { type: 'float', target: 'enemy', text: `${hits} 连击！`, color: '#22d3ee', big: true });
  }

  if (n.ultId === 'moyu') {
    p.blockNext = true;
    heal(n, p, Math.round(p.maxHp * 0.15), '金蝉脱壳');
    pushFx(n, { type: 'status', target: 'player', text: '下一次伤害免疫', color: '#4ade80' });
  }
  if (n.ultId === 'v50') {
    heal(n, p, Math.round(p.maxHp * 0.1), '吃鸡');
    pushFx(n, { type: 'float', target: 'enemy', text: '🍗 天降炸鸡！', color: '#ff9f1c', big: true });
  }
  if (n.ultId === 'thesis' && e.hp > 0) {
    e.defMul *= 0.65;
    pushFx(n, { type: 'status', target: 'enemy', text: '查重降防！DEF -35%', color: '#22d3ee', big: true });
  }
  if (n.ultId === 'lu_bu') {
    const sac = Math.min(Math.max(0, p.hp - 1), Math.round(p.maxHp * 0.08));
    if (sac > 0) p.hp -= sac;
    if (e.hp > 0) {
      e.stunTimer = Math.max(e.stunTimer, 1.5);
      pushFx(n, { type: 'status', target: 'enemy', text: '奉先附体！眩晕 1.5 秒', color: '#ff9f1c', big: true });
    }
  }
  if (n.ultId === 'algorithm' && e.hp > 0) {
    applyDebuff(n, e, { id: 'pollution', name: '算法精神污染', kind: 'dot', remaining: 3, value: Math.max(2, Math.round(effectiveAtk(p) * 0.28)), tick: 1 }, '信息茧房！高额精神污染');
  }
  if (n.specials.includes('cp_offer_shield')) {
    p.shield += Math.round(p.maxHp * 0.2);
    heal(n, p, Math.round(p.maxHp * 0.1), '保底Offer');
    pushFx(n, { type: 'shield', target: 'player', text: `Offer 护盾 +${Math.round(p.maxHp * 0.2)}`, color: '#22d3ee' });
  }
  if (n.specials.includes('sg_curse_draft') && e.hp > 0) {
    trueDamage(n, e, 35, '檄文咒杀', '#a78bfa');
  }
  if (n.specials.includes('cx_caotai_horn')) {
    danmaku(n, 4, ['草台班子开席！', '凑合过吧', '能跑就行', '散会！']);
    heal(n, p, 8, '草台回血');
  }
  if (n.companion?.id === 'campus_scholar' && e.hp > 0) {
    attemptHit(n, p, e, 0.5, '学霸批注', { color: '#22d3ee' });
  }
  // 抽象嘴炮 3 件套：宕机 + 双倍弹幕
  if (n.synergies.chouxiang >= 2 && e.hp > 0) {
    e.stunTimer = 1.6;
    e.gauge = 0;
    pushFx(n, { type: 'status', target: 'enemy', text: '宕机！眩晕 1 回合', color: '#a78bfa', big: true });
    const barrage = ['典', '急了急了', '孝', '麻了', '你搁这儿搁这儿呢', '赢', '绷不住了'];
    for (const word of barrage.slice(0, 4)) {
      if (e.hp <= 0) break;
      attemptHit(n, p, e, 0.5, word, { color: '#a78bfa' });
    }
  }
  // 「以下犯上」战神指套：大招追加 260% 斩杀伤害
  if (n.specials.includes('cx_yixiafanshang') && e.hp > 0) {
    attemptHit(n, p, e, 2.6, '以下犯上', { forcedCrit, color: '#ff4d4f' });
    pushFx(n, { type: 'shake', target: 'enemy' });
  }
  if (n.companion) companionSay(n, companionQuote(n));
  triggerMidIfDue(n);
  checkEnd(n);
}

/** 释放热梗大招：能量满 100 时立即插队 */
export function castUlt(c: CombatState): CombatState {
  if (c.phase !== 'running' || c.energy < ENERGY_MAX) return c;
  const n = clone(c);
  performUlt(n, false);
  return n;
}

/** 溜了溜了（凡人修仙摸鱼诀）：结束战斗不掉血 */
export function fleeCombat(c: CombatState): CombatState {
  if (c.phase !== 'running' && c.phase !== 'midChoice') return c;
  const n = clone(c);
  n.phase = 'fled';
  pushFx(n, { type: 'ult', target: 'player', text: '溜了溜了～', color: '#4ade80', big: true });
  return n;
}

/** 战中嘴炮抉择 */
export function applyMidChoice(c: CombatState, index: number): CombatState {
  const opt = c.midOptions[index];
  if (!opt || c.phase !== 'midChoice') return c;
  if (opt.requiresRelic && !c.relicIds.includes(opt.requiresRelic)) return c;
  if (opt.requiresAnyRelic && c.relicIds.length === 0) return c;
  const n = clone(c);
  const e = n.enemy;
  n.phase = 'running';
  n.lastLine = `你选择了「${opt.text}」`;
  switch (opt.id) {
    case 'crit_up':
      addStatus(n.player, { id: 'crit_up', name: '信你个鬼', kind: 'buff', remaining: 999, value: 0.3 });
      pushFx(n, { type: 'status', target: 'player', text: '信你个鬼！暴击 +30%', color: '#ff4d4f', big: true });
      break;
    case 'energy':
      n.energy = Math.min(ENERGY_MAX, n.energy + 40);
      pushFx(n, { type: 'status', target: 'player', text: '已读乱回！能量 +40', color: '#a78bfa', big: true });
      break;
    case 'relic':
      if (n.isBoss && n.relicIds.includes('rel_pdd_knife')) {
        e.hp = Math.max(1, Math.round(e.hp * 0.88));
        pushFx(n, { type: 'float', target: 'enemy', text: '砍一刀！血量 -12%', color: '#ff4d4f', big: true });
      } else {
        e.def = Math.floor(e.def * 0.5);
        pushFx(n, { type: 'float', target: 'enemy', text: '出示遗物！破防 DEF -50%', color: '#a78bfa', big: true });
      }
      break;
    default:
      break;
  }
  // v1.3 数据驱动的通用嘴炮效果（混沌乱入精英怪专属选项）
  const fx = opt.effect;
  if (fx) {
    const p = n.player;
    if (fx.playerAtkMul) p.atkMul *= fx.playerAtkMul;
    if (fx.playerSpdMul) p.spdMul *= fx.playerSpdMul;
    if (fx.playerCrit) addStatus(p, { id: `crit_${opt.id}`, name: '嘴炮红温', kind: 'buff', remaining: 999, value: fx.playerCrit });
    if (fx.playerEnergy) gainEnergy(n, fx.playerEnergy);
    if (fx.playerHealPct) heal(n, p, Math.round((p.maxHp * fx.playerHealPct) / 100), '嘴炮回血');
    if (fx.playerHpPct) trueDamage(n, p, Math.round((p.maxHp * fx.playerHpPct) / 100), '嘴炮代价', '#ff9f1c');
    if (fx.playerStun && n.specials.includes('cx_how_about')) pushFx(n, { type: 'status', target: 'player', text: '如何呢，又能怎：免疫眩晕！', color: '#4ade80', big: true });
    else if (fx.playerStun) p.stunTimer = Math.max(p.stunTimer, fx.playerStun);
    if (fx.enemyAtkMul) e.atkMul *= fx.enemyAtkMul;
    if (fx.enemySpdMul) e.spdMul *= fx.enemySpdMul;
    if (fx.enemyDefMul) e.defMul *= fx.enemyDefMul;
    if (fx.enemyHpPct) {
      const amt = Math.round((e.maxHp * Math.abs(fx.enemyHpPct)) / 100);
      if (fx.enemyHpPct < 0) trueDamage(n, e, Math.min(amt, Math.max(0, e.hp - 1)), '嘴炮破防', '#ff4d4f');
      else heal(n, e, amt, '回血');
    }
    if (fx.enemyStun) e.stunTimer = Math.max(e.stunTimer, fx.enemyStun);
    if (fx.gesture) gesture(n, fx.gesture);
    if (fx.danmaku?.length) danmaku(n, fx.danmaku.length, fx.danmaku);
    if (fx.shake) pushFx(n, { type: 'shake', target: 'enemy' });
  }
  // 雪豹闭嘴护身牌：战中嘴炮选项全部免费强化
  if (n.specials.includes('cx_xuebao_vape')) {
    addStatus(n.player, { id: 'crit_xuebao', name: '雪豹强化', kind: 'buff', remaining: 999, value: 0.15 });
    gainEnergy(n, 20);
    pushFx(n, { type: 'status', target: 'player', text: '雪豹闭嘴：嘴炮强化！暴击 +15% 能量 +20', color: '#4ade80', big: true });
  }
  checkEnd(n);
  return n;
}

// ---------------------------------------------------------------------------
// 行动
// ---------------------------------------------------------------------------

/** 行动后的各种「追加攻击」特效 */
function followUps(n: CombatState): void {
  const p = n.player;
  const e = n.enemy;
  if (e.hp <= 0) return;
  if (n.specials.includes('ai_followup')) attemptHit(n, p, e, 0.4, 'AI代打', { color: '#22d3ee' });
  if (e.hp > 0 && n.specials.includes('ai_clicker') && Math.random() < 0.15) attemptHit(n, p, e, 0.5, '自动点击', { color: '#22d3ee' });
  if (e.hp > 0 && n.specials.includes('grandpa_ring')) attemptHit(n, p, e, 0.5, '桀桀桀', { color: '#a78bfa' });
  if (e.hp > 0 && n.synergies.kaigua >= 1 && Math.random() < KAIGUA_COMBO_CHANCE) {
    attemptHit(n, p, e, KAIGUA_COMBO_MULT, '二次连击', { color: '#22d3ee' });
    pushFx(n, { type: 'float', target: 'enemy', text: '双重打击！', color: '#22d3ee', big: true });
  }
  if (e.hp > 0 && n.companion?.id === 'sword_spirit') {
    attemptHit(n, p, e, 0.45, '飞剑补刀', { color: '#4ade80' });
    companionSay(n, '老铁 666！');
  }
  if (e.hp > 0 && n.specials.includes('sg_seal_summon')) {
    attemptHit(n, p, e, 0.45, '草台兵补刀', { color: '#ffe14d' });
    if (Math.random() < 0.2) {
      n.goldGained += 4;
      pushFx(n, { type: 'float', target: 'enemy', text: '+4 货币', color: '#ffe14d' });
    }
  }
  if (e.hp > 0 && n.specials.includes('cx_palworld') && p.hp / p.maxHp > 0.3) {
    attemptHit(n, p, e, 0.5, '帕鲁打工', { color: '#4ade80' });
    n.goldGained += 2;
    pushFx(n, { type: 'float', target: 'enemy', text: '+2 货币', color: '#ffe14d' });
  }
  if (e.hp > 0 && n.companion?.id === 'campus_cat' && p.actionCount % 2 === 0) {
    attemptHit(n, p, e, 0.45, '橘猫抓挠', { color: '#ff9f1c' });
    heal(n, p, 3, '呼噜回血');
  }
  if (e.hp > 0 && n.companion?.id === 'sg_redhare' && Math.random() < 0.3) {
    attemptHit(n, p, e, 0.55, '赤兔尥蹶子', { color: '#ff4d4f' });
    companionSay(n, '油耗虽然高，冲刺不含糊！');
  }
  if (e.hp > 0 && n.companion?.id === 'ct_tentacle') {
    attemptHit(n, p, e, 0.4, '触手拍击', { color: '#a78bfa' });
    if (Math.random() < 0.25) heal(n, p, 4, '触手汲取');
  }
}

/** 每次玩家行动后结算的成长 / 跟班 / 赌狗效果 */
function afterPlayerAction(n: CombatState): void {
  const p = n.player;
  const e = n.enemy;
  // 开挂代打 3 件套：每 2 回合全属性 +6%
  if (n.synergies.kaigua >= 2 && p.actionCount % KAIGUA_STACK_EVERY === 0) {
    p.atkMul *= 1 + KAIGUA_STACK_BONUS;
    p.spdMul *= 1 + KAIGUA_STACK_BONUS;
    p.defMul *= 1 + KAIGUA_STACK_BONUS;
    p.critBonus += KAIGUA_STACK_BONUS * Math.max(0.2, p.crit);
    p.counters.kaigua = (p.counters.kaigua ?? 0) + 1;
    pushFx(n, { type: 'status', target: 'player', text: `外挂叠层 ×${p.counters.kaigua} 全属性 +6%`, color: '#22d3ee' });
  }
  // 玄学赌狗 3 件套：天选欧皇
  if (n.synergies.dugou >= 2 && Math.random() < DUGOU_LUCKY_CHANCE && n.phase === 'running') {
    pushFx(n, { type: 'ult', target: 'player', text: '🌟 天选欧皇！', color: '#ffe14d', big: true });
    if (Math.random() < 0.5 && e.hp > 0) {
      performUlt(n, true);
    } else {
      heal(n, p, Math.round(p.maxHp * 0.2), '欧皇回血');
    }
  }
  // 欠债女神：每回合回血
  if (n.companion?.id === 'aqua') heal(n, p, Math.max(1, Math.round(p.maxHp * 0.02)));
  // 草台诸葛军师：每 2 回合算卦辅助
  if (n.companion?.id === 'sg_zhuge' && p.actionCount % 2 === 0 && e.hp > 0 && n.phase === 'running') {
    if (Math.random() < 0.5) {
      applyDebuff(n, e, { id: 'def_down', name: '草台八卦阵', kind: 'debuff', remaining: 5, value: -0.2 }, '诸葛军师：卦象显示敌防 -20%');
    } else {
      gainEnergy(n, 15);
      pushFx(n, { type: 'companion', target: 'player', text: '略懂略懂～能量 +15', color: '#22d3ee' });
    }
  }
  // 三大新位面：San 值赌徒每回合检定
  if (n.specials.includes('ct_san_gamble') && n.phase === 'running') {
    const roll = Math.random();
    if (roll < 0.35) {
      heal(n, p, Math.max(1, Math.round(p.maxHp * 0.05)), 'San值稳住');
    } else if (roll < 0.5 && p.hp > 3) {
      trueDamage(n, p, 3, 'San值狂掉', '#a78bfa');
      p.critBonus += 0.15;
      pushFx(n, { type: 'status', target: 'player', text: '狂喜！暴击 +15%', color: '#ff4d4f' });
    }
  }
  // ----- v1.3 混沌装备：每次行动后 -----
  // kskbl 直播间弹幕机：第 2 回合 zdjd（充能 +25），第 4 回合 wkzkbl（狂热）
  if (n.specials.includes('cx_kskbl_radio')) {
    if (p.actionCount === 2) {
      gainEnergy(n, 25);
      pushFx(n, { type: 'status', target: 'player', text: 'zdjd！弹幕充能 +25', color: '#a78bfa', big: true });
      danmaku(n, 4, ['zdjd', 'zdjd', 'kskbl', 'zdjd']);
    } else if (p.actionCount === 4 && !p.counters.kskblFrenzy) {
      p.counters.kskblFrenzy = 1;
      p.spdMul *= 1.4;
      p.critBonus += 0.25;
      pushFx(n, { type: 'status', target: 'player', text: 'wkzkbl！狂热：攻速 +40% 暴击 +25%', color: '#ff6ec7', big: true });
      danmaku(n, 10, ['wkzkbl', 'wkzkbl', 'kskbl', 'zdjd', 'wkzkbl', '急了急了', '绷不住了', 'wkzkbl', '懂你意思', 'wkzkbl']);
      pushFx(n, { type: 'shake', target: 'enemy' });
    }
  }
  // 技能五子棋棋盘：每 3 回合随机拼贴 1 个技能
  if (n.specials.includes('cx_wuziqi') && p.actionCount % 3 === 0 && n.phase === 'running') {
    const roll = Math.floor(Math.random() * 5);
    const names = ['飞剑', '炸鸡', '铁山靠', '天雷', '回血'];
    pushFx(n, { type: 'status', target: 'player', text: `五子棋拼贴：${names[roll]}！`, color: '#ffe14d', big: true });
    if (roll === 0 && e.hp > 0) attemptHit(n, p, e, 1.0, '飞剑', { color: '#22d3ee' });
    else if (roll === 1) {
      heal(n, p, Math.round(p.maxHp * 0.15), '炸鸡');
      pushFx(n, { type: 'float', target: 'enemy', text: '🍗 天降炸鸡！', color: '#ff9f1c', big: true });
    } else if (roll === 2 && e.hp > 0) {
      attemptHit(n, p, e, 1.8, '铁山靠', { color: '#ff9f1c' });
      pushFx(n, { type: 'shake', target: 'enemy' });
      danmaku(n, 2, ['铁山靠！', '你干嘛~哎哟']);
    } else if (roll === 3 && e.hp > 0) {
      trueDamage(n, e, effectiveAtk(p) * 1.5, '天雷', '#22d3ee');
      pushFx(n, { type: 'shake', target: 'enemy' });
    } else if (roll === 4) heal(n, p, Math.round(p.maxHp * 0.2), '五子棋回血');
  }
  // 曼波哈基米磁带：每回合随机「曼波摇摆」或「哈基米护体」
  if (n.specials.includes('cx_manbo_tape') && n.phase === 'running') {
    if (Math.random() < 0.5) {
      p.spdMul *= 1.1;
      pushFx(n, { type: 'status', target: 'player', text: '曼波摇摆：速度 +10%', color: '#ff6ec7' });
      danmaku(n, 1, ['曼波~']);
    } else {
      heal(n, p, Math.max(1, Math.round(p.maxHp * 0.05)), '哈基米护体');
      danmaku(n, 1, ['哈基米！']);
    }
  }
}

function playerAct(n: CombatState): void {
  const p = n.player;
  const e = n.enemy;
  p.actionCount += 1;
  n.companion && (n.companion.counter = p.actionCount);
  pushFx(n, { type: 'lunge', target: 'player' });

  // 废柴女神的祝福围巾：偶尔把自己绊倒
  if (n.specials.includes('goddess_scarf') && Math.random() < 0.08) {
    pushFx(n, { type: 'status', target: 'player', text: '被祝福围巾绊倒了！跳过行动', color: '#ff6ec7', big: true });
    companionSay(n, '（捂脸）……这也行？');
    gainEnergy(n, n.energyPerAction * 0.5);
    return;
  }

  // 摸鱼 3 件套：每第 3 次行动触发「带薪拉屎」
  if (n.synergies.moyu >= 2 && p.actionCount % 3 === 0) {
    p.blockNext = true;
    pushFx(n, { type: 'status', target: 'player', text: '带薪拉屎！免疫下一次伤害', color: '#4ade80' });
    attemptHit(n, p, e, 1.5, '带薪拉屎·反击', { color: '#4ade80' });
    gainEnergy(n, n.energyPerAction);
    triggerMidIfDue(n);
    checkEnd(n);
    return;
  }

  const hit = attemptHit(n, p, e, 1.0);
  if (hit.landed && e.hp > 0) {
    if (n.specials.includes('steal_gold') && Math.random() < 0.2) {
      n.goldGained += 3;
      pushFx(n, { type: 'float', target: 'enemy', text: '+3 货币', color: '#ffe14d' });
    }
    const pollutionChance = n.specials.includes('ult_charge') ? 0.4 : n.synergies.chouxiang >= 1 ? 0.3 : 0;
    if (pollutionChance > 0 && Math.random() < pollutionChance && !e.statuses.some((s) => s.id === 'pollution')) {
      applyDebuff(n, e, { id: 'pollution', name: '精神污染', kind: 'dot', remaining: 3, value: Math.max(1, Math.round(p.atk * 0.15)), tick: 1 }, '精神污染！');
    }
    // 满级勇者的休闲卫衣：首次行动必连击
    if (p.counters.forceCombo) {
      delete p.counters.forceCombo;
      attemptHit(n, p, e, KAIGUA_COMBO_MULT, '休闲连击', { color: '#22d3ee' });
    }
    // ----- v1.3 混沌装备：普攻钩子 -----
    // 67 魔咒手势：25% 双手掂量 → 67 点真伤 + 眩晕 1 回合
    if (e.hp > 0 && n.specials.includes('cx_67_curse') && Math.random() < 0.25) {
      gesture(n, '67');
      danmaku(n, 3, ['67!!', 'SIX-SEVEN', '67!!']);
      trueDamage(n, e, 67, '67 魔咒', '#ff6ec7');
      if (e.hp > 0) {
        e.stunTimer = Math.max(e.stunTimer, enemyRound(n));
        pushFx(n, { type: 'status', target: 'enemy', text: '硬控 1 回合！', color: '#a78bfa', big: true });
      }
    }
    // 闪电五连鞭：30% 连抽 5 下
    if (e.hp > 0 && n.specials.includes('cx_wulianbian') && Math.random() < 0.3) {
      pushFx(n, { type: 'status', target: 'player', text: '大意了没有闪！', color: '#ffe14d', big: true });
      for (let i = 0; i < 5 && e.hp > 0; i++) attemptHit(n, p, e, 0.35, '五连鞭', { color: '#ffe14d' });
      danmaku(n, 2, ['大意了没有闪！', '耗子尾汁']);
      pushFx(n, { type: 'shake', target: 'enemy' });
    }
    // 通通通萨胡尔木棍：每下敲击，第 3 下双倍并破防
    if (n.specials.includes('cx_sahur_bat')) {
      p.counters.sahur = (p.counters.sahur ?? 0) + 1;
      if (e.hp > 0 && p.counters.sahur % 3 === 0) {
        pushFx(n, { type: 'status', target: 'player', text: 'Tung Tung Tung！第三下双倍破防', color: '#ff9f1c', big: true });
        attemptHit(n, p, e, 2.0, '萨胡尔重敲', { color: '#ff9f1c' });
        if (e.hp > 0) applyDebuff(n, e, { id: 'def_down', name: '敲到破防', kind: 'debuff', remaining: 6, value: -0.3 }, '破防！防御 -30%');
        danmaku(n, 3, ['Tung Tung Tung Sahur!', 'Tung Tung Tung', 'Sahur!']);
      } else {
        pushFx(n, { type: 'float', target: 'enemy', text: 'Tung Tung Tung Sahur!', color: '#ff9f1c' });
      }
    }
    followUps(n);
  }
  gainEnergy(n, n.energyPerAction);

  // 赛博算命 AI 禅师：每 2 回合给敌人贴 Debuff
  if (n.companion?.id === 'zen_ai' && p.actionCount % 2 === 0 && e.hp > 0) {
    const roll = Math.random();
    if (roll < 0.34) applyDebuff(n, e, { id: 'pollution', name: '精神污染', kind: 'dot', remaining: 3, value: Math.max(1, Math.round(p.atk * 0.12)), tick: 1 }, 'AI 禅师：施主，你有点 polluted');
    else if (roll < 0.67) applyDebuff(n, e, { id: 'def_down', name: '算出破防', kind: 'debuff', remaining: 6, value: -0.3 }, 'AI 禅师：我算你今天漏财又漏防');
    else {
      e.stunTimer = Math.max(e.stunTimer, 0.8);
      pushFx(n, { type: 'status', target: 'enemy', text: 'AI 禅师：给你算了个宕机', color: '#a78bfa' });
    }
    companionSay(n, companionQuote(n));
  }
  afterPlayerAction(n);
  triggerMidIfDue(n);
  checkEnd(n);
}

function enemyAct(n: CombatState): void {
  const e = n.enemy;
  const p = n.player;
  const def = getEnemy(n.enemyId);
  e.actionCount += 1;
  pushFx(n, { type: 'lunge', target: 'enemy' });
  if (def && def.quotes.length > 0) {
    n.lastLine = `${def.name}：「${def.quotes[Math.floor(Math.random() * def.quotes.length)]}」`;
  }
  const behavior = def?.behavior;

  // 行为模式：完全由数据配置驱动，引擎不认识任何具体怪物
  switch (behavior?.pattern) {
    case 'stack_atk':
      e.counters.stack = Math.min(5, (e.counters.stack ?? 0) + 1);
      e.atkMul = 1 + 0.1 * e.counters.stack;
      pushFx(n, { type: 'status', target: 'enemy', text: `越打越上头！攻击 +${e.counters.stack * 10}%`, color: '#ff6ec7' });
      break;
    case 'heal3':
      if (e.actionCount % 3 === 0) heal(n, e, Math.round(e.maxHp * 0.1), '回血');
      break;
    default:
      break;
  }

  if (behavior?.pattern === 'double3' && e.actionCount % 3 === 0) {
    attemptHit(n, e, p, 0.7, def?.skillName ?? '连击');
    if (p.hp > 0) attemptHit(n, e, p, 0.7, def?.skillName ?? '连击');
  } else if (behavior?.pattern === 'boss_nuke4' && e.actionCount % 4 === 0) {
    attemptHit(n, e, p, 1.8, def?.skillName ?? '大招', { color: '#ff4d4f' });
    heal(n, e, Math.round(e.maxHp * 0.06), '回血');
  } else if (behavior?.pattern === 'triple3' && e.actionCount % 3 === 0) {
    // v1.3：每第 3 次行动连敲 3 下（各 50%）
    for (let i = 0; i < 3 && p.hp > 0; i++) attemptHit(n, e, p, 0.5, def?.skillName ?? '连敲', { color: '#ff9f1c' });
  } else if (behavior?.pattern === 'bomb3' && e.actionCount % 3 === 0) {
    // v1.3：每第 3 次行动投弹 150% 并炸碎护盾 / 免疫标记
    p.shield = 0;
    p.blockNext = false;
    pushFx(n, { type: 'status', target: 'player', text: '投弹来袭！护盾被炸碎', color: '#ff4d4f', big: true });
    pushFx(n, { type: 'shake', target: 'player' });
    attemptHit(n, e, p, 1.5, def?.skillName ?? '投弹', { color: '#ff4d4f' });
  } else if (behavior?.pattern === 'heavy3' && e.actionCount % 3 === 0) {
    // v1.3：每第 3 次行动重撞 180% + 震屏
    pushFx(n, { type: 'shake', target: 'player' });
    attemptHit(n, e, p, 1.8, def?.skillName ?? '重撞', { color: '#ff9f1c' });
  } else {
    attemptHit(n, e, p, 1.0);
  }
  const debuff = behavior?.onHitDebuff;
  if (p.hp > 0 && debuff && Math.random() < debuff.chance) {
    applyEnemyDebuff(n, p, e, debuff);
  }
  // 反转铁锅：敌人触发周期技能时（heal3 已在 heal 内结算，此处针对其余非 heal3 技能动作）反扣 20 真伤
  const skillFired =
    ((behavior?.pattern === 'double3' || behavior?.pattern === 'triple3' || behavior?.pattern === 'bomb3' || behavior?.pattern === 'heavy3') && e.actionCount % 3 === 0);
  if (skillFired && n.specials.includes('cx_reverse_pan') && e.hp > 0) {
    trueDamage(n, e, 20, '反转铁锅', '#ff9f1c');
  }
  // 规则献祭 3 件套：敌人每次出手承受 18% 玩家攻击力的真实反噬
  if (n.synergies.guaitan >= 2 && e.hp > 0) {
    trueDamage(n, e, Math.max(1, Math.round(effectiveAtk(p) * GUAITAN_BACKLASH_PCT)), '规则反噬', '#fb7185');
  }
  checkEnd(n);
}

/** 按敌人配置的 onHitDebuff 施加负面效果 */
function applyEnemyDebuff(n: CombatState, p: Combatant, e: Combatant, d: NonNullable<EnemyBehavior['onHitDebuff']>): void {
  const text = d.text;
  switch (d.id) {
    case 'atk_down':
      applyDebuff(n, p, { id: 'atk_down', name: text, kind: 'debuff', remaining: 6, value: -0.15 }, `${text}！攻击 -15%`);
      break;
    case 'spd_down':
      applyDebuff(n, p, { id: 'spd_down', name: text, kind: 'debuff', remaining: 6, value: -0.25 }, `${text}！速度 -25%`);
      break;
    case 'crit_down':
      applyDebuff(n, p, { id: 'crit_down', name: text, kind: 'debuff', remaining: 6, value: -0.2 }, `${text}！暴击 -20%`);
      break;
    case 'pollution':
      applyDebuff(
        n,
        p,
        { id: 'pollution', name: text, kind: 'dot', remaining: 3, value: Math.max(1, Math.round(e.atk * 0.15)), tick: 1 },
        `${text}！精神污染`,
      );
      break;
  }
}

/** 推进 dt 秒（已按倍速缩放） */
export function tickCombat(c: CombatState, dt: number): CombatState {
  if (c.phase !== 'running') return c;
  const n = clone(c);
  n.elapsed += dt;

  for (const u of [n.player, n.enemy]) {
    if (u.stunTimer > 0) u.stunTimer = Math.max(0, u.stunTimer - dt);
    for (const s of u.statuses) {
      s.remaining -= dt;
      if (s.kind === 'dot' && u.hp > 0) {
        s.tick = (s.tick ?? 1) - dt;
        if (s.tick <= 0) {
          s.tick += 1;
          const dmg = Math.max(1, Math.round(s.value ?? 0));
          u.hp = Math.max(0, u.hp - dmg);
          pushFx(n, { type: 'float', target: u.isPlayer ? 'player' : 'enemy', text: `-${dmg} 精神污染`, color: '#a78bfa' });
          if (!u.isPlayer) n.damageDealt += dmg;
        }
      }
    }
    u.statuses = u.statuses.filter((s) => s.remaining > 0);
  }

  // 废柴法师：开战 3 秒后释放爆裂魔法
  if (n.companion?.id === 'megumin' && n.companion.used === 0 && n.elapsed >= 3 && n.enemy.hp > 0) {
    n.companion.used = 1;
    pushFx(n, { type: 'companion', target: 'player', text: '比黑色更黑，比黑暗更黑……爆裂魔法！', color: '#ff6ec7', big: true });
    pushFx(n, { type: 'shake', target: 'enemy' });
    attemptHit(n, n.player, n.enemy, 2.2, '爆裂魔法', { color: '#ff6ec7' });
    pushFx(n, { type: 'status', target: 'player', text: '废柴法师倒地：躺平加油～', color: '#a78bfa' });
  }

  // 练习两年半的篮球：每 2.5 秒自动「铁山靠」（穿背带裤 220%）
  if (n.specials.includes('cx_tieshankao') && n.enemy.hp > 0) {
    n.player.counters.tsk = (n.player.counters.tsk ?? 0) + dt;
    if (n.player.counters.tsk >= 2.5) {
      n.player.counters.tsk -= 2.5;
      pushFx(n, { type: 'lunge', target: 'player' });
      pushFx(n, { type: 'status', target: 'player', text: '铁山靠！', color: '#ff9f1c', big: true });
      attemptHit(n, n.player, n.enemy, n.specials.includes('cx_overalls') ? 2.2 : 1.8, '铁山靠', { color: '#ff9f1c' });
      pushFx(n, { type: 'shake', target: 'enemy' });
      danmaku(n, 2, ['铁山靠！', '你干嘛~哎哟']);
      checkEnd(n);
      if (n.phase !== 'running') return n;
    }
  }

  checkEnd(n);
  if (n.phase !== 'running') return n;

  const haste = n.specials.includes('early_haste') && n.player.actionCount < 2 ? 1.5 : 1;
  if (n.player.stunTimer <= 0) n.player.gauge += effectiveSpd(n.player) * ATB_RATE * dt * haste;
  if (n.enemy.stunTimer <= 0) n.enemy.gauge += effectiveSpd(n.enemy) * ATB_RATE * dt;

  // 大 dt（后台节流 / 低帧率）时一帧内可能需要连续结算多次行动
  for (let guard = 0; guard < 8 && n.phase === 'running'; guard++) {
    const pReady = n.player.gauge >= GAUGE_MAX;
    const eReady = n.enemy.gauge >= GAUGE_MAX;
    if (!pReady && !eReady) break;
    const playerFirst = pReady && (!eReady || n.player.gauge >= n.enemy.gauge);
    if (playerFirst) {
      n.player.gauge -= GAUGE_MAX;
      playerAct(n);
    } else {
      n.enemy.gauge -= GAUGE_MAX;
      enemyAct(n);
    }
  }
  if (n.phase === 'running') {
    if (n.player.gauge >= GAUGE_MAX) n.player.gauge = GAUGE_MAX - 0.01;
    if (n.enemy.gauge >= GAUGE_MAX) n.enemy.gauge = GAUGE_MAX - 0.01;
  }
  return n;
}
