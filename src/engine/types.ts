// =============================================================================
// 全局数据结构定义（纯 TS，严禁引入 React / DOM）
// =============================================================================

// ---------- 基础枚举 ----------

/** 六大羁绊标签：赛博摸鱼 / 红温爆击 / 抽象嘴炮 / 玄学赌狗 / 开挂代打 / 规则献祭 */
export type SynergyTag = 'moyu' | 'hongwen' | 'chouxiang' | 'dugou' | 'kaigua' | 'guaitan';

/** 十大位面 */
export type WorldId =
  | 'world_corp'
  | 'world_xiuxian'
  | 'world_isekai'
  | 'world_campus'
  | 'world_sanguo'
  | 'world_cthulhu'
  | 'world_palace'
  | 'world_apocalypse'
  | 'world_cyber'
  | 'world_fairy';

/** 品质稀有度：白 / 蓝 / 紫 / 金 */
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

/** 核心装备槽位 */
export type EquipSlot = 'weapon' | 'armor' | 'accessory';

/** 属性检定类型 */
export type CheckStat = 'atk' | 'def' | 'spd' | 'luck';

// ---------- 属性与物品 ----------

export interface StatBonus {
  hp?: number;
  atk?: number;
  def?: number;
  spd?: number;
  crit?: number; // 0 ~ 1
  critDmg?: number; // 如 0.35 表示 +35%
  dodge?: number; // 0 ~ 1
  energyGain?: number; // 充能效率，如 0.1 表示 +10%
}

export type AffixStat = 'atk' | 'def' | 'hp' | 'spd' | 'crit' | 'critDmg' | 'dodge' | 'energyGain';

/** 一条词条：属性 + 数值 + 预算花费（分） */
export interface Affix {
  stat: AffixStat;
  value: number;
  cost: number;
}

/**
 * 实例化装备：固定热梗基底 + 预算制随机词条。
 * player.equipment / lootOffers / shopOffers 存的都是实例；图鉴按 baseId 记录。
 */
export interface ItemInstance {
  uid: string;
  baseId: string;
  rarity: Rarity;
  /** 主属性（占总预算 40%–50%） */
  mainStat: Affix;
  /** 随机副词条（消耗剩余预算的 95%–100%） */
  affixes: Affix[];
  /** 品质预算总额（分） */
  budget: number;
  /** 实际使用预算（分） */
  used: number;
  /** 特殊热梗效果占用的预算（分） */
  specialCost: number;
  /** 汇总属性（主属性 + 副词条） */
  stats: StatBonus;
}

export interface ItemDef {
  id: string;
  name: string;
  kind: 'equipment' | 'relic';
  slot?: EquipSlot;
  rarity: Rarity;
  synergy: SynergyTag;
  spriteId: string;
  desc: string;
  memeQuote: string;
  /** 装备的属性由 itemGenerator 按预算随机生成，此处仅遗物使用 */
  stats: StatBonus;
  specialEffectId?: string;
  /** 所属位面（独立掉落池）；'chaos' = 混沌抽象扩展包，三大位面均可掉落（受抽象浓度开关控制） */
  world: WorldId | 'chaos';
  flavor?: string;
}

/** 一次物品发放：实例化装备 或 遗物 */
export type ItemGrant =
  | { kind: 'equipment'; instance: ItemInstance }
  | { kind: 'relic'; relicId: string };

// ---------- 地图 ----------

export type TileType = 'start' | 'empty' | 'monster' | 'elite' | 'event' | 'chest' | 'shop' | 'trap' | 'stairs';
export type TileState = 'hidden' | 'reachable' | 'revealed' | 'cleared';

export interface MapTile {
  x: number;
  y: number;
  type: TileType;
  state: TileState;
  payloadId?: string; // 指定的怪物ID或事件ID
}

export const MAP_SIZE = 5;
export const TOTAL_FLOORS = 3;

// ---------- 事件 ----------

export interface EventChoice {
  id: string;
  text: string;
  requiresRelic?: string;
  requiresGold?: number;
  requiresFlag?: string;
  /** 需要拥有任意物品（含装备） */
  requiresItem?: string;
  /** 拥有任一 flag 时隐藏该选项（用于一次性选项） */
  hiddenByFlags?: string[];
  check?: { stat: CheckStat; difficulty: number };
  /** 选项下方的一行小字提示 */
  hint?: string;
  onSuccess: EventOutcome;
  onFail?: EventOutcome;
}

export interface EventOutcome {
  log: string;
  hpDelta?: number;
  /** 按最大生命百分比回复 */
  healPercent?: number;
  goldDelta?: number;
  energyDelta?: number;
  /** 发放物品基底：装备 → 生成实例；遗物 → 直接获得 */
  grantItemId?: string;
  grantRandomItem?: { kind?: 'equipment' | 'relic'; minRarity?: Rarity };
  /** 把指定槽位装备升一档品质（屎山祭坛） */
  upgradeSlot?: EquipSlot;
  setFlag?: string;
  clearFlag?: string;
  startBattleEnemyId?: string;
  bossDebuff?: string;
  /** 结算后立刻进入下一个事件（多步博弈） */
  nextEventId?: string;
  /** 招募跟班 */
  recruitCompanion?: string;
  /** 发放指定随身梗道具 */
  grantConsumableId?: ConsumableId;
  /** 发放随机随身梗道具 */
  grantRandomConsumable?: boolean;
}

export type EventPool = 'event' | 'trap' | 'boss';

export interface GameEventDef {
  id: string;
  title: string;
  spriteId: string;
  description: string;
  floors: number[];
  requiresFlags?: string[];
  excludesFlags?: string[];
  requiresRelics?: string[];
  choices: EventChoice[];
  /** 事件池分类，默认 event；trap = 职场陷阱；boss = Boss 门前 */
  pool?: EventPool;
  /** 可重复触发（用于填充实事件池） */
  repeatable?: boolean;
  /** 触发后保留格子可再次交互（如 Boss 门、黑市） */
  keepTile?: boolean;
  /** 所属位面；缺省为大厂深渊；'all' = 三大位面通用（如前世墓碑） */
  world?: WorldId | 'all';
  /** 抽取权重（默认 1；极稀有事件 < 1） */
  weight?: number;
  /** 图鉴用的一句话梗点 */
  codexLine?: string;
  /** 混沌抽象扩展包内容：仅在「抽象浓度 = chaos」时进入事件池 */
  chaos?: boolean;
}

// ---------- 敌人 ----------

/** 像素大手势特写 ID（24×24 手势精灵，战斗中闪现 0.9 秒 + 震屏） */
export type GestureId = 'yixiafanshang' | '67' | 'nose' | 'thumbsup';

/** 战中嘴炮选项的通用效果（数据驱动，引擎统一结算；混沌怪专用） */
export interface MidEffect {
  playerAtkMul?: number;
  playerSpdMul?: number;
  playerCrit?: number;
  playerEnergy?: number;
  /** 按最大生命百分比回复（正数）或扣血（负数） */
  playerHealPct?: number;
  playerHpPct?: number;
  /** 玩家被眩晕秒数 */
  playerStun?: number;
  enemyAtkMul?: number;
  enemySpdMul?: number;
  enemyDefMul?: number;
  /** 敌人剩余血量百分比增减（正数回血 / 负数扣血） */
  enemyHpPct?: number;
  /** 敌人被眩晕秒数 */
  enemyStun?: number;
  /** 触发时中央闪现的像素大手势 */
  gesture?: GestureId;
  /** 触发时顶部刷出的抽象弹幕 */
  danmaku?: string[];
  shake?: boolean;
}

export interface MidBattleOption {
  id: string;
  text: string;
  desc: string;
  requiresRelic?: string;
  requiresAnyRelic?: boolean;
  /** 通用效果（设置后引擎按数据结算，不再依赖 id 分支） */
  effect?: MidEffect;
}

/** 敌人行为契约（引擎按此执行，不再按 id 写死） */
export interface EnemyBehavior {
  /** 行为模式：basic 普攻 / double3 每 3 次行动连击 2 次(各 70%) / stack_atk 每次行动攻击 +10%（最多 5 层）/
   *  heal3 每 3 次行动回复 10% 生命 / boss_nuke4 每 4 次行动释放 180% 技能并回复 6% 生命 /
   *  triple3 每 3 次行动连敲 3 下(各 50%) / bomb3 每 3 次行动投弹 150% 并炸碎护盾 / heavy3 每 3 次行动重撞 180% 并震屏 */
  pattern: 'basic' | 'double3' | 'stack_atk' | 'heal3' | 'boss_nuke4' | 'triple3' | 'bomb3' | 'heavy3';
  /** 命中后概率施加的负面效果 */
  onHitDebuff?: {
    id: 'atk_down' | 'spd_down' | 'crit_down' | 'pollution';
    chance: number;
    /** 触发时的飘字/日志文案 */
    text: string;
  };
}

export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  spriteId: string;
  kind: 'normal' | 'boss';
  /** 'chaos' = 次元裂缝抽象乱入精英怪（全位面 12% 乱入，受抽象浓度开关控制） */
  world: WorldId | 'chaos';
  base: { hp: number; atk: number; def: number; spd: number };
  crit: number;
  critDmg: number;
  /** 固有闪避率（如穿球鞋的鲨鱼） */
  dodge?: number;
  /** 混沌乱入怪标记：乱入时按精英结算，击败必掉混沌盲盒 */
  chaos?: boolean;
  /** 击败后随机鉴定升级 1 件已装备装备（鉴宝连麦大师） */
  winUpgrade?: boolean;
  /** 开场演出（进入战斗瞬间触发）：大手势 / 弹幕 / 眩晕玩家 */
  opening?: {
    text: string;
    gesture?: GestureId;
    caption?: string;
    playerStun?: number;
    danmaku?: string[];
    shake?: boolean;
  };
  skillName: string;
  behavior: EnemyBehavior;
  trait: string;
  intro: string;
  quotes: string[];
  defeatLine: string;
  midLine: string;
  midOptions?: MidBattleOption[];
  gold: [number, number];
  /** 梗点：图鉴一句话 */
  codexLine: string;
  /** 嘲讽台词索引（用于 AI 禅师等随机 Debuff 的文案） */
  taunt?: string;
}

export interface EnemyStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  crit: number;
  critDmg: number;
}

// ---------- 跟班 ----------

export type CompanionId =
  | 'cyber_dog'
  | 'intern'
  | 'zen_ai'
  | 'sword_spirit'
  | 'pill_furnace'
  | 'megumin'
  | 'aqua'
  | 'campus_cat'
  | 'campus_scholar'
  | 'sg_zhuge'
  | 'sg_redhare'
  | 'ct_tentacle'
  | 'ct_eye'
  | 'pl_cuiguo'
  | 'pl_doctor_cat'
  | 'ap_dogmeat'
  | 'ap_bot'
  | 'cy_johnny'
  | 'cy_drone'
  | 'ft_cat'
  | 'ft_pinocchio';

export interface CompanionDef {
  id: CompanionId;
  name: string;
  title: string;
  spriteId: string;
  desc: string;
  /** 战斗气泡台词 */
  quotes: string[];
  /** 战后吐槽（赛博大黄叼钱等） */
  afterBattle?: string[];
  world: WorldId | 'common';
  rarity: 'common' | 'legendary';
  codexLine: string;
}

/** 战斗中的跟班运行时状态 */
export interface CompanionState {
  id: CompanionId;
  /** 已使用的次数（如实习生挡刀、爆裂魔法） */
  used: number;
  /** 计时/计数（回合数、秒数） */
  counter: number;
  timer: number;
}

// ---------- 战斗 ----------

export type StatusKind = 'buff' | 'debuff' | 'dot' | 'stun';

export interface StatusEffect {
  id: string;
  name: string;
  kind: StatusKind;
  /** 剩余秒数 */
  remaining: number;
  /** 数值：dot 为每跳伤害；debuff 为比例（如 -0.2） */
  value?: number;
  tick?: number;
  color?: string;
}

export interface Combatant {
  id: string;
  name: string;
  spriteId: string;
  isPlayer: boolean;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  crit: number;
  critDmg: number;
  dodge: number;
  gauge: number;
  shield: number;
  statuses: StatusEffect[];
  actionCount: number;
  /** 带薪拉屎：免疫下一次伤害 */
  blockNext: boolean;
  stunTimer: number;
  /** 增益：暴击加成 / 攻击倍率 / 速度倍率 / 防御倍率 */
  critBonus: number;
  atkMul: number;
  spdMul: number;
  defMul: number;
  debuffImmuneUsed: boolean;
  /** 特性计数（如卷王内卷层数） */
  counters: Record<string, number>;
}

export type CombatFxType =
  | 'float'
  | 'shake'
  | 'flash'
  | 'lunge'
  | 'ult'
  | 'heal'
  | 'shield'
  | 'status'
  | 'companion'
  /** 像素大手势特写：text = 手势精灵 ID（gesture_*），caption = 金红大字 */
  | 'gesture'
  /** 抽象弹幕雨：text = 弹幕词，画布顶部横向飘过 */
  | 'danmaku';

export interface CombatFx {
  id: number;
  type: CombatFxType;
  text?: string;
  target: 'player' | 'enemy';
  color?: string;
  big?: boolean;
  /** 手势特写下方的大字标语 */
  caption?: string;
}

export type CombatPhase = 'running' | 'midChoice' | 'won' | 'lost' | 'fled';

export interface CombatState {
  enemyId: string;
  isElite: boolean;
  isBoss: boolean;
  player: Combatant;
  enemy: Combatant;
  phase: CombatPhase;
  midLine: string;
  midOptions: MidBattleOption[];
  midDone: boolean;
  ultId: string;
  ultName: string;
  ultMultiplier: number;
  /** 大招段数（连射类 > 1） */
  ultHits: number;
  /** 大招能量（战斗中由引擎维护，结束后写回 player） */
  energy: number;
  /** 本场战斗偷取到的货币 */
  goldGained: number;
  /** 本场造成的总伤害 */
  damageDealt: number;
  /** 玩家持有的遗物 ID（用于战中嘴炮的遗物检定） */
  relicIds: string[];
  fx: CombatFx[];
  fxSeq: number;
  lastLine: string;
  elapsed: number;
  bossDebuffs: string[];
  /** 能量参数 */
  energyPerAction: number;
  energyPerHit: number;
  energyGainMul: number;
  /** 生效中的装备/遗物特效 ID */
  specials: string[];
  synergies: Record<SynergyTag, number>;
  /** 激活中的双羁绊共鸣 */
  combos: ComboSynergyId[];
  /** 内卷难度等级（0..5） */
  heat: number;
  /** 每日挑战词缀 */
  dailyMod: DailyModifierId | null;
  /** 玩家出身 */
  origin: OriginId;
  /** 本场单次最高伤害 */
  maxSingleHit: number;
  /** 本场玩家是否因敌人攻击/DoT 损失过生命 */
  tookDamage: boolean;
  /** 本场已使用的消耗品数 */
  usedConsumables: number;
  cheatDeathUsed: boolean;
  /** 当前楼层（用于结算显示） */
  floor: number;
  companion: CompanionState | null;
}

// ---------- 出身 / 随身道具 / 双羁绊 / 每日词缀 / 成就 / 内卷难度 ----------

export type OriginId = 'worker' | 'gambler' | 'cultivator' | 'streamer' | 'hacker' | 'boss_heir';

export interface OriginDef {
  id: OriginId;
  name: string;
  title: string;
  spriteId: string;
  desc: string;
  memeQuote: string;
  unlockHint: string;
  stats?: StatBonus;
  startGoldDelta?: number;
  startEnergy?: number;
  startConsumables?: ConsumableId[];
  extraRerolls?: number;
  isUnlocked: (meta: MetaState) => boolean;
}

export type ConsumableId =
  | 'cons_americano'
  | 'cons_v50_bucket'
  | 'cons_keyboard_bomb'
  | 'cons_uno_reverse'
  | 'cons_pdd_scissors'
  | 'cons_redbull_iv'
  | 'cons_smoke_bomb'
  | 'cons_muyu_turbo'
  | 'cons_dice_reroll'
  | 'cons_hot_search'
  | 'cons_grass_boat'
  | 'cons_coffee_bean';

export interface ConsumableDef {
  id: ConsumableId;
  name: string;
  spriteId: string;
  rarity: Rarity;
  price: number;
  usableInExplore: boolean;
  desc: string;
  memeQuote: string;
}

export type ComboSynergyId =
  | 'combo_moyu_hongwen'
  | 'combo_hongwen_dugou'
  | 'combo_chouxiang_kaigua'
  | 'combo_moyu_guaitan'
  | 'combo_dugou_kaigua'
  | 'combo_chouxiang_guaitan';

export interface ComboSynergyDef {
  id: ComboSynergyId;
  pair: readonly [SynergyTag, SynergyTag];
  name: string;
  emoji: string;
  color: string;
  desc: string;
}

export type DailyModifierId =
  | 'daily_glass_cannon'
  | 'daily_chaos_max'
  | 'daily_half_shop'
  | 'daily_double_chest'
  | 'daily_crit_fest'
  | 'daily_thorn_world'
  | 'daily_speed_demon'
  | 'daily_rich_start';

export interface DailyModifierDef {
  id: DailyModifierId;
  name: string;
  emoji: string;
  color: string;
  desc: string;
}

export type AchievementCategory = 'milestone' | 'combat' | 'explore' | 'challenge' | 'collection';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  spriteId: string;
  rewardPoints: number;
  category: AchievementCategory;
}

export interface HeatLevelDef {
  level: number;
  name: string;
  enemyHpMul: number;
  enemyAtkMul: number;
  bossHpMul: number;
  shopPriceMul: number;
  trapDmgMul: number;
  startHpMul: number;
  pointsMul: number;
  desc: string;
}

// ---------- 羁绊与属性汇总 ----------

export interface SynergyTier {
  count: number;
  /** 0 未激活 / 1 = 2 件套 / 2 = 3 件套 */
  tier: 0 | 1 | 2;
}

export interface ComputedStats {
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  crit: number;
  critDmg: number;
  dodge: number;
  energyGain: number;
  synergies: Record<SynergyTag, SynergyTier>;
  combos: ComboSynergyId[];
  specials: string[];
}

// ---------- 日志 ----------

export type LogKind = 'normal' | 'system' | 'combat' | 'loot' | 'event' | 'synergy' | 'danger' | 'good' | 'meme';

export interface LogEntry {
  id: number;
  text: string;
  kind: LogKind;
}

// ---------- 局内状态 ----------

export type RunPhase =
  | 'explore'
  | 'event'
  | 'combat'
  | 'midChoice'
  | 'loot'
  | 'equipDecision'
  | 'shop'
  | 'stairs'
  | 'dead'
  | 'victory';

export interface PlayerState {
  x: number;
  y: number;
  hp: number;
  gold: number;
  energy: number;
  equipment: Record<EquipSlot, ItemInstance | null>;
  relics: string[];
  /** 当前跟班（首次通关后开局自动携带赛博大黄；未解锁时为 null，除非局内招募到稀有跟班） */
  companion: CompanionId | null;
  flags: string[];
  kills: number;
  tilesExplored: number;
  eventsTriggered: number;
  elitesKilled: number;
  bossesKilled: number;
  damageDealt: number;
  /** 本局收集到的梗（物品基底 ID，用于结算「收集梗数」） */
  collectedMemes: string[];
  /** 玩家开局出身 */
  origin: OriginId;
  /** 随身梗道具背包（最多 3 个） */
  consumables: ConsumableId[];
  /** 剩余免费刷新商店次数 */
  shopRerollsLeft: number;
  /** 本局单发最高伤害 */
  maxSingleHit: number;
  /** 本局累计消费货币 */
  goldSpent: number;
  /** 本局累计使用消耗品数 */
  consumablesUsed: number;
  /** 本局 Boss 战是否受过伤 */
  tookBossDamage: boolean;
}

export interface LootOffer {
  kind: 'item' | 'heal';
  item: ItemInstance | null;
  relicId: string | null;
  amount?: number;
  label: string;
}

export type ShopOfferKind = 'item' | 'heal' | 'buff' | 'consumable';

export interface ShopOffer {
  id: string;
  kind: ShopOfferKind;
  item: ItemInstance | null;
  relicId: string | null;
  consumableId?: ConsumableId;
  price: number;
  sold: boolean;
  label: string;
  desc: string;
  spriteId: string;
}

/** 30 个结局 + 未定 */
export type EndingKind =
  | 'none'
  | 'corp_normal'
  | 'corp_takeover'
  | 'corp_moyu_utopia'
  | 'xiuxian_normal'
  | 'xiuxian_physics'
  | 'xiuxian_tuihun'
  | 'isekai_normal'
  | 'isekai_konbini'
  | 'isekai_truck'
  | 'campus_normal'
  | 'campus_gpa4'
  | 'campus_dropout'
  | 'sanguo_normal'
  | 'sanguo_dance'
  | 'sanguo_unify'
  | 'cthulhu_normal'
  | 'cthulhu_rule_master'
  | 'cthulhu_alg_god'
  | 'palace_normal'
  | 'palace_empress'
  | 'palace_milktea'
  | 'apocalypse_normal'
  | 'apocalypse_fusion'
  | 'apocalypse_livestream'
  | 'cyber_normal'
  | 'cyber_burn'
  | 'cyber_pet'
  | 'fairy_normal'
  | 'fairy_charter'
  | 'fairy_apple_corp';

/** 上局记忆（跨局因果） */
export interface RunMemory {
  worldId: WorldId;
  outcome: 'dead' | 'victory';
  ending: EndingKind;
  deathSource: string | null;
  /** 标志性装备基底 */
  signatureItem: string | null;
  /** 击杀自己的怪物 */
  killer: string | null;
  epitaph: string;
}

export interface RunState {
  worldId: WorldId;
  floor: number;
  /** maps[floor-1][y][x] */
  maps: MapTile[][][];
  player: PlayerState;
  phase: RunPhase;
  /** 局外天赋带来的属性加成 */
  bonus: StatBonus;
  /** 本局是否已结算（防止重复发放梗能量） */
  settled: boolean;
  settlement: Settlement | null;
  log: LogEntry[];
  logSeq: number;
  currentEvent: GameEventDef | null;
  /** 装备替换/分解抉择结束后回到的阶段（探索 or 黑市） */
  returnPhase: 'explore' | 'shop';
  lootOffers: LootOffer[];
  lootSource: string;
  pendingItem: ItemGrant | null;
  shopOffers: ShopOffer[];
  triggeredEvents: string[];
  /** 导致死亡/战斗的来源 ID（敌人 / 事件 / 陷阱） */
  deathSource: string | null;
  ending: EndingKind;
  /** 上局记忆（同位面时携带，用于前世墓碑 / Boss 嘲讽） */
  memory: RunMemory | null;
  /** 内卷难度等级（0..5） */
  heat: number;
  /** 每日挑战日期键（非每日挑战为 null） */
  dailyDate: string | null;
  /** 每日挑战词缀 ID */
  dailyMod: DailyModifierId | null;
  /** 本局结算新解锁的成就 ID 列表 */
  newAchievements: string[];
  startedAt: number;
}

// ---------- 局外 ----------

export interface TalentState {
  [id: string]: number;
}

export interface CodexState {
  items: string[];
  events: string[];
  deaths: string[];
  enemies: string[];
  endings: string[];
  companions: string[];
}

export interface MetaState {
  memePoints: number;
  talents: TalentState;
  codex: CodexState;
  runs: number;
  wins: number;
  bestFloor: number;
  totalKills: number;
  /** 已被大运撞进过的位面 */
  visitedWorlds: WorldId[];
  /** 已通关的位面 */
  clearedWorlds: WorldId[];
  /** 上局记忆（跨局因果） */
  lastRunMemory: RunMemory | null;
  /** 抽象浓度：true = chaos（彻底发疯，默认）/ false = normal（文明打工人） */
  chaosMode: boolean;
  /** 首次通关任意位面后永久解锁常驻跟班「眼神清澈的赛博大黄」 */
  starterCompanionUnlocked: boolean;
  /** 已解锁成就 ID */
  achievements: string[];
  /** 选中的默认出身 */
  selectedOrigin: OriginId;
  /** 选中的内卷等级（0..5） */
  selectedHeat: number;
  /** 历史通关过的最高内卷等级 */
  maxHeatCleared: number;
  /** 最近完成每日挑战的日期键 */
  dailyCompletedDate: string | null;
  /** 历史累计消费货币 */
  totalGoldSpent: number;
  /** 历史最高单发伤害 */
  maxSingleHit: number;
}

/** 战斗终结演出缓冲态：won / lost 判定后先播 outro，播完或点击上半屏跳过后再结算 */
export interface OutroState {
  kind: 'won' | 'lost';
  /** 已播放秒数 */
  elapsed: number;
  /** 总时长（秒）：普通战 1.1 / Boss 战 1.6 / 战败 1.5 */
  duration: number;
  /** 横幅出现的时刻（秒）：胜 0.6 / 败 0.5 */
  bannerAt: number;
  /** 是否为 Boss 战（礼花 + 「位面击破」） */
  boss: boolean;
}

export interface TalentDef {
  id: string;
  name: string;
  desc: string;
  maxLevel: number;
  /** 从 level 升到 level+1 的费用 */
  cost: (level: number) => number;
  spriteId: string;
  effectDesc: (level: number) => string;
}

export interface PointsLine {
  label: string;
  value: number;
}

export interface Settlement {
  total: number;
  lines: PointsLine[];
}
