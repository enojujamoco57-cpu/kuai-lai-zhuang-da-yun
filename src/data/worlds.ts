// =============================================================================
// 三大位面定义：配色 / 楼层 / Boss / 货币 / 结局 / 大运重卡目的地牌
// -----------------------------------------------------------------------------
// 新增世界：只需在此注册一个 WorldDef（并在 data 层补怪物/装备/事件），
// 系统自动纳入大运随机池，体验一次后即解锁「定向撞大运」自选。
// =============================================================================

import type { EndingKind, WorldId } from '../engine/types';

export interface FloorInfo {
  id: number;
  name: string;
  sub: string;
  tint: string;
  intro: string;
}

export interface EndingInfo {
  title: string;
  detail: string;
  hidden: boolean;
}

export interface WorldDef {
  id: WorldId;
  /** 位面全名 */
  name: string;
  /** 短名（用于重卡车头目的地牌 / 老虎机滚动） */
  shortName: string;
  tagline: string;
  currency: string;
  currencyEmoji: string;
  /** 舞台配色 */
  accent: string;
  accentSoft: string;
  fogSprite: string;
  floorSprite: string;
  floors: FloorInfo[];
  bossId: string;
  bossPreEventId: string;
  monsterIds: string[];
  /** 本位面结局：normal 指向常规结局 ID，其余 key 为 EndingKind → 结局详情（1 常规 + 2 隐藏） */
  endings: { normal: EndingKind; [ending: string]: EndingInfo | EndingKind };
  /** 定向撞大运时车头牌子 */
  truckSign: string;
  /** 上局被本位面 Boss 干掉后，再次见面时 Boss 的嘲讽 */
  bossTaunt: string;
  /** 位面内通用物件名：商店 / 回血道具 / 能量饮料 / 宝箱 */
  shopName: string;
  healName: string;
  healNameBig: string;
  drinkName: string;
  chestName: string;
  /** 跟班栏 / 货币 tooltip 等处的一句口头禅 */
  motto: string;
  /** 进入下一层的动词短语（坐电梯 / 传送阵 / 传送门） */
  stairsVerb: string;
}

export const WORLDS: Record<WorldId, WorldDef> = {
  world_corp: {
    id: 'world_corp',
    name: '赛博打工人・大厂深渊',
    shortName: '大厂深渊',
    tagline: '画饼的尽头是更多的饼',
    currency: '窝囊费',
    currencyEmoji: '💰',
    accent: '#22d3ee',
    accentSoft: '#2a3555',
    fogSprite: 'tile_fog',
    floorSprite: 'tile_floor',
    floors: [
      { id: 1, name: '开放式工位区', sub: '茶水间迷雾', tint: '#2a3555', intro: '早上 9 点 59 分 59 秒，你踩点打卡成功。开放式工位区弥漫着茶水间的迷雾……点击高亮的格子开始探索。' },
      { id: 2, name: '无穷会议室', sub: '对齐会对齐中', tint: '#3a2a55', intro: '电梯门「叮」地打开，走廊两侧全是会议室，每间门牌都写着「对齐中」。无穷会议室，到了。' },
      { id: 3, name: '天台与总监办公室', sub: '画饼的尽头', tint: '#552a2a', intro: '你推开天台的门，风很大。总监办公室的灯亮着，门牌上两个大字：P10。空气里有股刚出锅的饼味。' },
    ],
    bossId: 'boss_p10',
    bossPreEventId: 'evt_boss_pre',
    monsterIds: ['req_change', 'ppt_monster', 'alarm_monster', 'shit_mountain', 'juan_king', 'hr_puppet'],
    endings: {
      normal: 'corp_normal',
      corp_normal: { title: '顺利熬到下班', detail: '你把总监的饼糊他脸上了。打卡机显示 18:00:00，大厂深渊通关。', hidden: false },
      corp_takeover: { title: '反向收购大厂', detail: '《离职交接文档》拍在前台上，总监的饼掉在了地上。门牌现在写的是「打工人休息室」。', hidden: true },
      corp_moyu_utopia: { title: '全员带薪摸鱼乌托邦', detail: '暗网全员同时起身如厕，工位空无一人。总监的 KPI 找不到人对接，当场宕机。从此公司 10 点上班 3 点下班，工资照发。', hidden: true },
    },
    truckSign: '开往：大厂深渊',
    bossTaunt: '呦，这不是上次被我画饼撑死那位吗？怎么又来送人头了？',
    shopName: '黑市茶水间',
    healName: '续命冰美式',
    healNameBig: '续命冰美式（大杯）',
    drinkName: '氮泵能量饮料',
    chestName: '快递盒',
    motto: '上班是不可能上班的，这辈子都不可能上班的',
    stairsVerb: '坐电梯下到',
  },
  world_xiuxian: {
    id: 'world_xiuxian',
    name: '抽象修仙界・渡劫摸鱼宗',
    shortName: '修仙界',
    tagline: '三十年河东，三十年河西',
    currency: '赛博灵石',
    currencyEmoji: '🔮',
    accent: '#4ade80',
    accentSoft: '#1f4d3a',
    fogSprite: 'tile_fog_xiuxian',
    floorSprite: 'tile_floor_xiuxian',
    floors: [
      { id: 1, name: '杂役砍柴岭', sub: '灵气稀薄，KPI 浓厚', tint: '#1c4a3a', intro: '你睁开眼，身上是一件打满补丁的杂役道袍。远处山门牌匾写着「渡劫摸鱼宗」，下面一行小字：「杂役考核：今日砍柴 99 斤」。' },
      { id: 2, name: '拍卖黑市坊', sub: '灵石与套路齐飞', tint: '#234a2e', intro: '一条飘着灵光的黑市街，摊主们叫卖着「九块九飞剑」「过期筑基丹」。有人在角落压低声音：「道友，拼单渡劫了解一下？」' },
      { id: 3, name: '雷劫飞升台', sub: '天道也要交 KPI', tint: '#1f3d55', intro: '飞升台上空乌云密布，每一道闪电都写着红色的「KPI」。合体期老祖坐在云端，手里拿着一本厚厚的《飞升考核细则》。' },
    ],
    bossId: 'xx_boss_leijie',
    bossPreEventId: 'xx_evt_leijie_pre',
    monsterIds: ['xx_xijun', 'xx_danlu', 'xx_jiejie', 'xx_tianlei', 'xx_zhangmen', 'xx_feijian'],
    endings: {
      normal: 'xiuxian_normal',
      xiuxian_normal: { title: '苟过雷劫成功筑基', detail: '你蹲在避雷针下吃完了第三根烤肠，雷劫过去了。天道没注意到你。筑基，成了。', hidden: false },
      xiuxian_physics: { title: '科学证道・手搓核弹炸天道', detail: '「这不是法术，是 E=mc²。」核弹升空的那一刻，天道 KPI 系统蓝屏了。你成了第一个用物理必修三证道的人。', hidden: true },
      xiuxian_tuihun: { title: '退婚流大反转・宗门电商帝国', detail: '纳兰家跪着求复合，你只是默默把「退婚书」裱起来挂在直播间背景。未婚妻在旁边核对订单：今日 GMV 破亿。', hidden: true },
    },
    truckSign: '开往：修仙界',
    bossTaunt: '呦，本座记得你。上次被雷劈成炭的那位，这次想换个劈法？',
    shopName: '拍卖黑市坊',
    healName: '过期筑基丹',
    healNameBig: '九转筑基丹（临期特卖）',
    drinkName: '聚气散（兑水）',
    chestName: '储物袋',
    motto: '遇事不决，可问春风；春风不语，即随本心（摆烂）',
    stairsVerb: '踏入传送阵前往',
  },
  world_isekai: {
    id: 'world_isekai',
    name: '日漫异世界・拒绝屠龙的勇者',
    shortName: '异世界',
    tagline: '勇者的工作量是一周 996',
    currency: '异界金币',
    currencyEmoji: '🪙',
    accent: '#ff6ec7',
    accentSoft: '#3b1f5e',
    fogSprite: 'tile_fog_isekai',
    floorSprite: 'tile_floor_isekai',
    floors: [
      { id: 1, name: '新手村', sub: '全村都是可砸的罐子', tint: '#3b2a5e', intro: '你被女神踹下云端，砸进了一个堆满罐子的村庄。村长笑眯眯地说：「勇者大人，请先帮我砍 10 斤木材、送 3 封信、砸 20 个罐子。」' },
      { id: 2, name: '魔王城前商店街', sub: '纪念品与骗局一条街', tint: '#4a2450', intro: '魔王城门口居然是一条商店街。摊位上卖着「魔王同款眼罩」「圣剑（高仿）」。魔王的部下在排队买炸鸡。' },
      { id: 3, name: '魔王城堡王座', sub: '屋里传出游戏音效', tint: '#4d1f3a', intro: '王座大厅里堆满泡面桶和手办。王座上的魔王戴着耳机、口罩，正在打游戏。他看到你，吓得把手柄掉了。' },
    ],
    bossId: 'ik_boss_maou',
    bossPreEventId: 'ik_evt_maou_pre',
    monsterIds: ['ik_slime', 'ik_goblin', 'ik_mimic', 'ik_chuuni', 'ik_creditor', 'ik_dragon'],
    endings: {
      normal: 'isekai_normal',
      isekai_normal: { title: '按剧本勉强打跑魔王', detail: '魔王抱着手柄和泡面桶跑了，临走前留了张纸条：「其实我只想安静打游戏。」勇者剧本完成度 60%，村长很满意。', hidden: false },
      isekai_konbini: { title: '与魔王合伙开 24 小时便利店', detail: '魔王城的王座被改成了收银台。魔王负责夜班，你负责进货。听说关东煮卖得最好，因为魔王往里面加了魔力。', hidden: true },
      isekai_truck: { title: '召唤大运泥头车送魔王回地球打工', detail: '泥头车冲进王座大厅，把魔王创飞回了地球。三个月后你收到他的消息：「我在互联网大厂当上了 P10，这里才是真正的魔王城。」', hidden: true },
    },
    truckSign: '开往：异世界',
    bossTaunt: '呦，这不是上次被我一个手柄砸晕的勇者吗？今天还来送经验？',
    shopName: '魔王城前商店街',
    healName: '勇者药水（草莓味）',
    healNameBig: '圣女特调果汁',
    drinkName: '魔力果冻饮料',
    chestName: '带锁宝箱',
    motto: '异世界也是世界，勇者也要交房租',
    stairsVerb: '穿过传送门前往',
  },
};

export const WORLD_IDS: WorldId[] = ['world_corp', 'world_xiuxian', 'world_isekai'];

/** 回血道具图标 */
export function healSpriteOf(id: string | null | undefined): string {
  if (id === 'world_xiuxian') return 'it_xx_dan';
  if (id === 'world_isekai') return 'it_ik_slime_bottle';
  return 'it_iced_americano';
}

/** 能量饮料图标 */
export function drinkSpriteOf(id: string | null | undefined): string {
  if (id === 'world_xiuxian') return 'ev_lots';
  if (id === 'world_isekai') return 'ev_chests';
  return 'ev_vending';
}

export function getWorld(id?: string | null): WorldDef {
  return (id && WORLDS[id as WorldId]) || WORLDS.world_corp;
}

export function floorInfo(worldId: string | null | undefined, floor: number): FloorInfo {
  const w = getWorld(worldId);
  return w.floors[Math.max(0, Math.min(w.floors.length - 1, floor - 1))];
}

/** 九大结局（每位面 1 常规 + 2 隐藏） */
export const ALL_ENDINGS: EndingKind[] = WORLD_IDS.flatMap((w) => {
  const e = WORLDS[w].endings;
  return Object.keys(e).filter((k) => k !== 'normal') as EndingKind[];
});

export function endingInfo(kind: EndingKind): EndingInfo {
  if (kind === 'none') return { title: '—', detail: '', hidden: false };
  for (const w of WORLD_IDS) {
    const v = WORLDS[w].endings[kind];
    if (typeof v === 'object') return v;
  }
  return { title: kind, detail: '', hidden: false };
}
