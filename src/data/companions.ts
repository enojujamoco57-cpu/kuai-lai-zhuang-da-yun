// =============================================================================
// 搞笑跟班配置（1 只全民初始 + 12 只六大位面极稀有事件跟班）
// =============================================================================

import type { CompanionDef, CompanionId } from '../engine/types';

const LIST: CompanionDef[] = [
  {
    id: 'cyber_dog',
    name: '眼神清澈的赛博大黄',
    title: '首次通关解锁 · 垃圾桶鉴赏家',
    spriteId: 'cp_dog',
    desc: '每场战斗结束有 50% 概率从地上叼回 1~3 块钱；你暴击或挨打时它都有话要说。',
    quotes: ['汪！', '尊重祝福', '你礼貌吗', '这波我站对面', '汪汪！', '眼神清澈，心地善良', '别打我主人，打我（不要真打）'],
    afterBattle: [
      '汪！刚在垃圾桶翻到 {n} 块，够吃半根烤肠了',
      '汪汪！地上捡到 {n} 块，已上交（勉强）',
      '叼回来 {n} 块，别问哪来的',
    ],
    world: 'common',
    rarity: 'common',
    codexLine: '它眼神清澈，是因为脑子里只有烤肠。',
  },
  {
    id: 'intern',
    name: '背锅侠实习生',
    title: '大厂深渊 · 极稀有',
    spriteId: 'cp_intern',
    desc: '每场战斗替你硬抗第 1 次致命或高额伤害，并给你回 15 能量。',
    quotes: ['哥，这锅我背了！', '我实习生，我能背', '转正之后再哭', '这不是我的 Bug，但我可以修'],
    world: 'world_corp',
    rarity: 'legendary',
    codexLine: '锅是他背的，功劳是你的，这是大厂食物链。',
  },
  {
    id: 'zen_ai',
    name: '赛博算命 AI 禅师',
    title: '大厂深渊 · 极稀有',
    spriteId: 'cp_zen_ai',
    desc: '每 2 回合随机给敌人贴 1 个抽象 Debuff（精神污染 / 降防 / 宕机）。',
    quotes: ['施主，你今天水逆', '我算你命中缺钱', '阿弥陀佛，Token 已充值', '缘分到了，Debuff 自然就来了'],
    world: 'world_corp',
    rarity: 'legendary',
    codexLine: '它用大模型算命，准确率和天气预报差不多，但更贵。',
  },
  {
    id: 'sword_spirit',
    name: '只会喊 666 的社牛剑灵',
    title: '抽象修仙界 · 极稀有',
    spriteId: 'cp_sword_spirit',
    desc: '主角每次行动后大喊「老铁 666」并追加 45% 攻击力的飞剑补刀。',
    quotes: ['老铁 666！', '这剑法，双击 666！', '家人们把「强」打在公屏上', '关注剑灵不迷路～'],
    world: 'world_xiuxian',
    rarity: 'legendary',
    codexLine: '修炼一千年，学会的只有弹幕文化。',
  },
  {
    id: 'pill_furnace',
    name: '摆烂丹尊（人形丹炉）',
    title: '抽象修仙界 · 极稀有',
    spriteId: 'cp_pill',
    desc: '每翻开 3 个格子随机吐出 1 颗丹药（回血 / 永久加攻 / 变成烤红薯）。',
    quotes: ['丹成了……大概', '火候全靠缘分', '炸了也是历练', '红薯要不要？'],
    world: 'world_xiuxian',
    rarity: 'legendary',
    codexLine: '丹尊炼丹，十炉九炸，剩下一炉是红薯。',
  },
  {
    id: 'megumin',
    name: '一天一发爆裂魔法的废柴法师',
    title: '日漫异世界 · 极稀有',
    spriteId: 'cp_megumin',
    desc: '战斗开始 3 秒后大喊中二咒语释放核爆级 AOE（220% 伤害），随后立刻躺平。',
    quotes: ['比黑色更黑……', '爆裂魔法！', '魔力耗尽，我先躺了', '爱称是爆裂·狂魔·终焉之诗'],
    world: 'world_isekai',
    rarity: 'legendary',
    codexLine: '一天只能放一发，放完就躺，异世界最诚实的法师。',
  },
  {
    id: 'aqua',
    name: '欠债一亿的废柴水之女神',
    title: '日漫异世界 · 极稀有',
    spriteId: 'cp_aqua',
    desc: '大招充能 +40%，每回合回血；但每次获胜会偷偷花掉你 10% 金币买酒。',
    quotes: ['本女神今天也超有用！', '这顿我请（用你的钱）', '呜呜呜债主又来了', ' PARTY! （你付钱）'],
    world: 'world_isekai',
    rarity: 'legendary',
    codexLine: '女神的信仰值是负数，酒量是正无穷。',
  },
  {
    id: 'campus_cat',
    name: '图书馆橘座猫学长',
    title: '早八校园 · 极稀有',
    spriteId: 'cp_campus_cat',
    desc: '每 2 次出手用肉垫抓挠敌人（45% 攻击）并呼噜帮你回复 3 HP。',
    quotes: ['喵？（交作业了吗）', '呼噜呼噜～', '让开，这个座位我占了', '鱼干交出来就帮你过高数'],
    world: 'world_campus',
    rarity: 'legendary',
    codexLine: '它在图书馆待了八年，比院长还熟校园卡充值点在哪。',
  },
  {
    id: 'campus_scholar',
    name: '卷王保研学霸',
    title: '早八校园 · 极稀有',
    spriteId: 'cp_campus_scholar',
    desc: '进入战斗帮划重点：开局获得 15 护盾与 +20 能量；你放大招时追加 50% 批注伤害。',
    quotes: ['这道题是送分题啊！', '重点我都给你标好了', '昨晚才刷了五套卷子', '别慌，按我整理的笔记打'],
    world: 'world_campus',
    rarity: 'legendary',
    codexLine: '他说自己「昨晚完全没复习」，然后考了 99 分嫌扣 1 分太丢人。',
  },
  {
    id: 'sg_zhuge',
    name: '草台诸葛军师',
    title: '草台三国 · 极稀有',
    spriteId: 'cp_sg_zhuge',
    desc: '每 2 次行动摇扇算一卦：50% 降敌防御 20%，50% 全队充能 +15。',
    quotes: ['略懂略懂～', '卦象显示对面要破防', '我早已算到这一步（现编的）', '东风？今天气象台报西南风'],
    world: 'world_sanguo',
    rarity: 'legendary',
    codexLine: '羽扇纶巾其实是为了扇风降温，计谋全靠现场即兴发挥。',
  },
  {
    id: 'sg_redhare',
    name: '日行一里的二手赤兔',
    title: '草台三国 · 极稀有',
    spriteId: 'cp_sg_redhare',
    desc: '进入战斗攻速 +12%；每次行动 30% 概率突然尥蹶子冲撞敌人（55% 伤害）。',
    quotes: ['吁——！（刹车失灵）', '今天跑了一百米，该加粮了', '九五新二手名驹，绝无事故', '别问前任车主是谁'],
    world: 'world_sanguo',
    rarity: 'legendary',
    codexLine: '卖家承诺日行千里，到手发现「里」是按微信小程序步数算的。',
  },
  {
    id: 'ct_tentacle',
    name: '摸鱼触手怪・小章',
    title: '规则怪谈 · 极稀有',
    spriteId: 'cp_ct_tentacle',
    desc: '每次行动后额外抽打敌人 40% 伤害，25% 概率顺便汲取 4 HP 递给你。',
    quotes: ['别看我，我看守则呢', '触手也是按劳动法打卡的', '给，路上顺手捞的血包', '今天管理员不在，放心摸鱼'],
    world: 'world_cthulhu',
    rarity: 'legendary',
    codexLine: '它有八条触手，两条拿手机，两条拿奶茶，剩下一条顺便帮你打架。',
  },
  {
    id: 'ct_eye',
    name: '弹幕监控之眼',
    title: '规则怪谈 · 极稀有',
    spriteId: 'cp_ct_eye',
    desc: '进入战斗暴击率 +10%；你暴击时 35% 概率把敌人行动条推退 15 点并刷弹幕。',
    quotes: ['抓到破绽了！', '全体弹幕护体！', '这条守则我已经录屏了', '它的后摇像个笑话'],
    world: 'world_cthulhu',
    rarity: 'legendary',
    codexLine: '本来是古神装在公寓走廊的监控探头，被你用两张贴纸策反了。',
  },
];

export const COMPANIONS: Record<CompanionId, CompanionDef> = Object.fromEntries(LIST.map((c) => [c.id, c])) as Record<
  CompanionId,
  CompanionDef
>;

export const ALL_COMPANIONS: CompanionDef[] = LIST;

export function getCompanion(id: CompanionId | string | null | undefined): CompanionDef | null {
  if (!id) return null;
  return (COMPANIONS as Record<string, CompanionDef>)[id] ?? null;
}
