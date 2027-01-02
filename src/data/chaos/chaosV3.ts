// =============================================================================
// 混沌抽象扩展包 v3.0 增量数据（纯 TS，无 React / DOM）
// -----------------------------------------------------------------------------
// +8 件混沌装备/遗物 / +4 只乱入精英怪 / +7 个顶级抽象奇遇 / +8 条抽象死因 /
// +12 条新弹幕 & 扩展去文明化飘字；统一合并导出至 chaosItems / chaosEnemies /
// chaosEvents / chaosText，使 chaosMemePack 与 simRuns 自动吃到增量。
// 合规：无政治敏感内容、无真人明星真名，脏话用 * 屏蔽。
// =============================================================================

import type { EnemyDef, GameEventDef, ItemDef } from '../../engine/types';

// -----------------------------------------------------------------------------
// 1. +8 件混沌装备 / 遗物（5 件装备 + 3 件遗物，world: 'chaos'）
// -----------------------------------------------------------------------------

export const CHAOS_V3_ITEMS: ItemDef[] = [
  // 武器 weapon（2 件）
  {
    id: 'chaos_dama_speaker',
    name: '广场舞战神便携音箱',
    kind: 'equipment',
    slot: 'weapon',
    rarity: 'rare',
    synergy: 'chouxiang',
    spriteId: 'it_cx_dama_speaker',
    desc: '每 3 秒轰出 110% 广场舞魔音，降低敌人攻击 10% 并刷出满屏弹幕',
    memeQuote: '「苍茫的天涯是我的爱——音量键已经焊死了！」',
    stats: {},
    specialEffectId: 'cx_dama_speaker',
    world: 'chaos',
  },
  {
    id: 'chaos_thumbsup_glove',
    name: '尊重祝福大拇指手套',
    kind: 'equipment',
    slot: 'weapon',
    rarity: 'legendary',
    synergy: 'hongwen',
    spriteId: 'it_cx_thumbsup_glove',
    desc: '暴击 +10%；暴击时 30% 概率全屏比出 👍 尊重祝福特写，造成 88 点真伤并回复 10 HP',
    memeQuote: '「👍 Respect! 五星好评尊重祝福打包送走！」',
    stats: {},
    specialEffectId: 'cx_thumbsup_glove',
    world: 'chaos',
  },

  // 防具 armor（2 件）
  {
    id: 'chaos_pigeon_feather',
    name: '「下次一定」鸽子王羽毛',
    kind: 'equipment',
    slot: 'armor',
    rarity: 'rare',
    synergy: 'moyu',
    spriteId: 'it_cx_pigeon_feather',
    desc: '闪避 +15%；每次闪避成功 40% 概率触发「下次一定」，免疫下一次伤害',
    memeQuote: '「已经在路上了（刚起床），这波伤害下次一定吃！」',
    stats: {},
    specialEffectId: 'cx_pigeon_feather',
    world: 'chaos',
  },
  {
    id: 'chaos_bug_patch',
    name: '祖传热修复补丁贴',
    kind: 'equipment',
    slot: 'armor',
    rarity: 'epic',
    synergy: 'kaigua',
    spriteId: 'it_cx_bug_patch',
    desc: '免疫眩晕；每 3 次行动自动清除 1 个负面状态并回复 8% 最大生命',
    memeQuote: '「别问为什么能跑，撕掉这片热修复贴整个系统都会炸！」',
    stats: {},
    specialEffectId: 'cx_bug_patch',
    world: 'chaos',
  },

  // 饰品 accessory（1 件）
  {
    id: 'chaos_cyber_monk_beads',
    name: '赛博高僧电子念珠',
    kind: 'equipment',
    slot: 'accessory',
    rarity: 'epic',
    synergy: 'guaitan',
    spriteId: 'it_cx_cyber_monk_beads',
    desc: '充能效率 +20%；每次释放大招叠加 1 层「功德圆满」（全伤害 +15%，并回复 10% 最大生命）',
    memeQuote: '「CPU 烧干了？别慌，先随手转两圈电子念珠超度一下」',
    stats: {},
    specialEffectId: 'cx_cyber_monk_beads',
    world: 'chaos',
  },

  // 遗物 relic（3 件）
  {
    id: 'chaos_pinhaofan_box',
    name: '9.9 拼好饭神秘餐盒',
    kind: 'relic',
    rarity: 'rare',
    synergy: 'guaitan',
    spriteId: 'it_cx_pinhaofan_box',
    desc: '进战回复 12 HP；每进入新楼层随机获赠 1 个随身梗道具',
    memeQuote: '「拼好饭警告！这顿吃下去到底加什么全看骑手心情」',
    stats: {},
    specialEffectId: 'cx_pinhaofan_box',
    world: 'chaos',
  },
  {
    id: 'chaos_doge_coin',
    name: '过山车狗狗币硬币',
    kind: 'relic',
    rarity: 'epic',
    synergy: 'dugou',
    spriteId: 'it_cx_doge_coin',
    desc: '每回合 50% 暴涨（攻击 +40% 且 +4 货币）/ 50% 暴跌（攻击 -15% 并得 15 护盾）',
    memeQuote: '「尊嘟假嘟？刚才还在天台，下一秒直接暴富上天！」',
    stats: {},
    specialEffectId: 'cx_doge_coin',
    world: 'chaos',
  },
  {
    id: 'chaos_alarm_clock_v3',
    name: '核弹级震动闹钟 Pro Max',
    kind: 'relic',
    rarity: 'rare',
    synergy: 'kaigua',
    spriteId: 'it_cx_alarm_clock_v3',
    desc: '速度 +3；开局行动条 +60 并当场惊醒敌人，使其防御 -20%（持续 6 秒）',
    memeQuote: '「7:58、7:59、8:00 连环轰鸣，震得 Boss 都先破防三秒！」',
    stats: {},
    specialEffectId: 'cx_alarm_clock_v3',
    world: 'chaos',
  },
];

// -----------------------------------------------------------------------------
// 2. +4 只乱入精英怪（world: 'chaos', chaos: true, spriteId === id）
// -----------------------------------------------------------------------------

export const CHAOS_V3_ENEMIES: EnemyDef[] = [
  {
    id: 'chaos_enemy_dama',
    name: '广场舞领舞大妈皇',
    title: '次元裂缝乱入 · 音响分贝百强霸主',
    spriteId: 'chaos_enemy_dama',
    kind: 'normal',
    world: 'chaos',
    chaos: true,
    base: { hp: 66, atk: 10, def: 4, spd: 10 },
    crit: 0.08,
    critDmg: 1.55,
    opening: {
      text: '「小伙子别发呆，音响音量我先拉满再打！」',
      danmaku: ['最炫民族风！', '广场舞霸权', '分贝超标警告'],
      shake: true,
    },
    skillName: '三段律动重低音轰炸',
    behavior: {
      pattern: 'triple3',
      onHitDebuff: { id: 'spd_down', chance: 0.25, text: '被广场舞八拍带偏了节奏' },
    },
    trait: '开场重低音震屏；每第 3 次行动连续发动 3 段律动轰炸（各 50% 伤害），命中 25% 概率减速 25%',
    intro: '一对闪耀七彩跑马灯的便携大音箱率先滚出裂缝，领舞大妈皇脚踩布鞋、手舞霓虹丝巾紧随其后，开口就是一整套热身八拍。',
    quotes: [
      '「一二三四五六七八，跟不上拍子就别占这块地！」',
      '「我这音箱自带十级重低音，楼上都能跟着震！」',
      '「小伙子身板太僵硬，阿姨给你松松筋骨！」',
      '「广场舞的尽头，就是全位面统一跳！」',
    ],
    defeatLine: '音箱电量终于耗尽，大妈皇收起丝巾叹了口气：「行吧，今天这块空地先借你练一会。」',
    midLine: '「哎哟小伙子挺抗打嘛！来，跟着阿姨的八拍节奏跟不跟得上？」',
    midOptions: [
      {
        id: 'cx_dama_join',
        text: '「阿姨带带我！」跟着跳八拍',
        desc: '主动融入广场舞方阵：我方速度 ×1.25、回血 12% 最大生命；双方跳嗨，敌方攻击 ×1.1',
        effect: {
          playerSpdMul: 1.25,
          playerHealPct: 12,
          enemyAtkMul: 1.1,
          danmaku: ['一二三四！', '最炫民族风！'],
        },
      },
      {
        id: 'cx_dama_unplug',
        text: '偷偷拔掉音箱电源线',
        desc: '当场静音！敌人眩晕 1.4 秒、攻击 ×0.8，弹幕飘过「已老实求放过」',
        effect: {
          enemyStun: 1.4,
          enemyAtkMul: 0.8,
          danmaku: ['已老实求放过', '音箱没电了！'],
        },
      },
      {
        id: 'cx_dama_battle',
        text: '打开手机公放重金属斗舞',
        desc: '音量对轰！我方攻击 ×1.3、能量 +30，敌方防御 ×0.8',
        effect: { playerAtkMul: 1.3, playerEnergy: 30, enemyDefMul: 0.8, shake: true },
      },
    ],
    gold: [15, 24],
    codexLine: '只要手上有丝巾和音箱，哪里都是她的 C 位舞台。',
  },
  {
    id: 'chaos_enemy_pigeon',
    name: '咕咕咕放鸽子之神',
    title: '次元裂缝乱入 · 永远在路上的爽约宗师',
    spriteId: 'chaos_enemy_pigeon',
    kind: 'normal',
    world: 'chaos',
    chaos: true,
    base: { hp: 54, atk: 10, def: 3, spd: 13 },
    crit: 0.1,
    critDmg: 1.55,
    dodge: 0.28,
    opening: {
      text: '「已经在路上了（刚起床），先鸽你十分钟！」',
      danmaku: ['咕咕咕', '下次一定', '已经在路上了'],
    },
    skillName: '下次一定鸽式养生',
    behavior: {
      pattern: 'heal3',
      onHitDebuff: { id: 'crit_down', chance: 0.25, text: '被放鸽子放到心凉' },
    },
    trait: '高达 28% 固有闪避（根本打不到鸽）；每第 3 次行动摸鱼回血 10%，命中概率令你暴击 -20%',
    intro: '约好两点见面的方向突然飞来一只戴墨镜的大肥鸽。它一边看表一边咕咕叫，眼神里写满了「抱歉今天临时有事，下次一定」。',
    quotes: [
      '「咕咕咕！快到了快到了，已经在穿袜子了！」',
      '「这次真有急事，下次一定双倍补回来！」',
      '「打不到我吧？鸽子的走位永远比承诺更飘逸！」',
      '「等我先把这觉睡醒再认真跟你打，咕！」',
    ],
    defeatLine: '放鸽子之神扑棱两下翅膀化作一地羽毛，空中还留下一句回音：「算你赢……下次一定复仇……」',
    midLine: '「咕咕？天色不早了，要不咱俩改约下周三再接着打？」',
    midOptions: [
      {
        id: 'cx_pigeon_next',
        text: '顺着它喊：「行，下次一定！」',
        desc: '敷衍对撞！我方回血 14% 最大生命、能量 +35，鸽子放松警惕防御 ×0.7',
        effect: {
          playerHealPct: 14,
          playerEnergy: 35,
          enemyDefMul: 0.7,
          danmaku: ['下次一定！', '咕咕咕'],
        },
      },
      {
        id: 'cx_pigeon_lock',
        text: '掏出打卡定位：「别装了，你在被窝里！」',
        desc: '当场抓包破防！鸽子眩晕 1.5 秒、速度 ×0.75，不再乱飞',
        effect: {
          enemyStun: 1.5,
          enemySpdMul: 0.75,
          danmaku: ['尊嘟假嘟', '定位暴露了！'],
        },
      },
      {
        id: 'cx_pigeon_corn',
        text: '撒一把五毛钱玉米粒',
        desc: '美食诱惑！鸽子血量 -10%（按其最大生命），我方暴击 +25%',
        effect: { enemyHpPct: -10, playerCrit: 0.25 },
      },
    ],
    gold: [15, 24],
    codexLine: '它的承诺像它的闪避一样高深莫测，永远只有「下次一定」。',
  },
  {
    id: 'chaos_enemy_monk',
    name: '赛博敲木鱼武僧',
    title: '次元裂缝乱入 · 物理超度与功德收割僧',
    spriteId: 'chaos_enemy_monk',
    kind: 'normal',
    world: 'chaos',
    chaos: true,
    base: { hp: 64, atk: 11, def: 8, spd: 8 },
    crit: 0.08,
    critDmg: 1.6,
    opening: {
      text: '「施主，电子木鱼已连蓝牙，请开始你的功德挨打！」',
      danmaku: ['功德 -1', '赛博超度', 'CPU 烧干了'],
      shake: true,
    },
    skillName: '功德清零重锤',
    behavior: {
      pattern: 'heavy3',
      onHitDebuff: { id: 'pollution', chance: 0.3, text: '赛博木鱼反震回响！功德 -1' },
    },
    trait: '全乱入精英最高护甲（DEF 8）铁壁反震体；每第 3 次行动砸下「功德清零重锤」（180% 伤害并震屏），命中 30% 概率附加精神污染反震',
    intro: '霓虹袈裟下闪烁着水冷散热管的光芒，这位赛博武僧一手托着接入高压电的合金木鱼，一手拎着半人高的机械佛珠锤，敲得地砖都在震。',
    quotes: [
      '「打在我身上就像震在木鱼上，反震的都是你的功德！」',
      '「功德 -1、功德 -1……施主，你今天账面已经负了」',
      '「CPU 烧干了也要把这本赛博大悲咒给你念完！」',
      '「放下执念，或者接我这记三百斤物理超度！」',
    ],
    defeatLine: '电子木鱼发出「嗡」的一声过载长鸣，武僧双手合十鞠躬：「阿弥陀佛……贫僧先去换块显卡。」',
    midLine: '「施主好身手！可这口赛博金钟罩，你当真敲得透吗？」',
    midOptions: [
      {
        id: 'cx_monk_tap',
        text: '抢过敲木鱼棍狂点 100 下',
        desc: '功德刷屏！我方能量 +45、回血 10% 最大生命；武僧被敲红温，敌方攻击 ×1.15',
        effect: {
          playerEnergy: 45,
          playerHealPct: 10,
          enemyAtkMul: 1.15,
          danmaku: ['功德 +999', 'CPU 烧干了'],
        },
      },
      {
        id: 'cx_monk_bow',
        text: '合十诚恳认怂：「大师，我已老实求放过！」',
        desc: '以柔克刚破金钟罩！敌方防御 ×0.65、攻击 ×0.85',
        effect: {
          enemyDefMul: 0.65,
          enemyAtkMul: 0.85,
          danmaku: ['已老实求放过', '出家人慈悲为怀'],
        },
      },
      {
        id: 'cx_monk_burn',
        text: '拔掉它背上的水冷散热器！',
        desc: '当场过热降频！敌人血量 -10%（按其最大生命），我方暴击 +25%',
        effect: { enemyHpPct: -10, playerCrit: 0.25, danmaku: ['CPU 烧干了'] },
      },
    ],
    gold: [16, 25],
    codexLine: '硬得像一块涂了散热硅脂的钢板，打他手疼，不打他锤人更疼。',
  },
  {
    id: 'chaos_enemy_rider',
    name: '超时还剩十秒外卖战神',
    title: '次元裂缝乱入 · 逆行超速五星好评收割机',
    spriteId: 'chaos_enemy_rider',
    kind: 'normal',
    world: 'chaos',
    chaos: true,
    base: { hp: 56, atk: 10, def: 3, spd: 14 },
    crit: 0.12,
    critDmg: 1.6,
    dodge: 0.1,
    opening: {
      text: '「还有十秒超时！谁挡路谁吃我一记👍五星好评强制派送！！」',
      gesture: 'thumbsup',
      caption: '👍 记得给个五星好评哦！！',
      danmaku: ['五星好评', '拼好饭警告', 'Respect!', '还有十秒超时'],
      shake: true,
    },
    skillName: '十秒倒计时漂移超车',
    behavior: {
      pattern: 'stack_atk',
      onHitDebuff: { id: 'spd_down', chance: 0.25, text: '被外卖保温箱蹭到车尾' },
    },
    trait: '极速（SPD 14）+ 开场 👍 五星好评特写；每次行动攻击 +10%（最多 5 层）——表盘越红，油门拧得越死',
    intro: '一辆贴满「拼好饭」「准时宝」贴纸的爆改小电驴撕裂空气冲了出来，骑手单手扶把、另一只手标准竖起大拇指，头盔蓝牙倒数着「距离超时还剩 10 秒」。',
    quotes: [
      '「麻烦开下门！再晚两秒这单 9.9 拼好饭就归我自己吃了！」',
      '「兄弟，Respect! 记得五星好评带图十五字小作文！」',
      '「红灯？在我表里只剩三秒的时候，全宇宙都是绿灯！」',
      '「打架可以输，派送准时率必须 100%！」',
    ],
    defeatLine: '小电驴精准刹停在终点线前一毫米，骑手擦了把汗比出 👍：「已送达……记得点个五星好评啊亲！」',
    midLine: '「还剩最后三秒！！快说！你到底给不给五星好评？！」',
    midOptions: [
      {
        id: 'cx_rider_five_star',
        text: '当场秒点：「五星好评 + 十五字彩虹屁！」',
        desc: '双方互相 👍 Respect！骑手感动落泪，敌方防御 ×0.65、攻击 ×0.85',
        effect: {
          enemyDefMul: 0.65,
          enemyAtkMul: 0.85,
          gesture: 'thumbsup',
          danmaku: ['五星好评！', 'Respect!', '这波必须好评'],
        },
      },
      {
        id: 'cx_rider_pinhaofan',
        text: '灵魂质问：「你箱里那份是不是 9.9 拼好饭！」',
        desc: '戳中痛处！骑手心虚破防血量 -10%（按其最大生命），我方暴击 +25%',
        effect: {
          enemyHpPct: -10,
          playerCrit: 0.25,
          danmaku: ['拼好饭警告', '尊嘟假嘟'],
        },
      },
      {
        id: 'cx_rider_race',
        text: '「我也骑小电驴！比比谁更快！」',
        desc: '电驴对飙！双方速度 ×1.35，我方能量 +35',
        effect: { playerSpdMul: 1.35, enemySpdMul: 1.35, playerEnergy: 35, shake: true },
      },
    ],
    gold: [15, 25],
    codexLine: '只要距离超时还剩十秒，没有任何物理法则能拦住他的小电驴。',
  },
];

// -----------------------------------------------------------------------------
// 3. +7 个顶级抽象奇遇（world: 'all', chaos: true；含 4 个可致死事件 + 随身道具）
// -----------------------------------------------------------------------------

export const CHAOS_V3_EVENTS: GameEventDef[] = [
  // 24. 广场舞 C 位争夺战（可致死 #1）
  {
    id: 'evt_chaos_dama_square',
    title: '广场舞 C 位争夺战',
    spriteId: 'ev_cx_dama',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '小区中心广场响起震耳欲聋的十级重低音，十几个手持霓虹丝巾的阿姨把中间一块地砖擦得反光。领舞大妈皇推了推墨镜：「小年轻，想借路过去？先接三分钟八拍，或者拿零食来拜山头。」',
    codexLine: '晚上七点半的小区广场，比 Boss 房间还难闯。',
    choices: [
      {
        id: 'dance_center',
        text: '硬刚抢占 C 位斗舞！',
        check: { stat: 'spd', difficulty: 12 },
        hint: '敏捷检定 · 赢了夺音箱 / 失败被音浪震伤 -16 HP',
        onSuccess: {
          log: '你当场表演了一段丝滑太空步衔接铁山靠，全场阿姨爆发出雷鸣般掌声！大妈皇把备用战神音箱塞给你：「好苗子，明晚七点半准时来领舞！」',
          grantItemId: 'chaos_dama_speaker',
          energyDelta: 20,
        },
        onFail: {
          log: '你同手同脚刚迈出第二步，十台广场舞音箱同时开到最大分贝！低频声浪把你掀翻在花坛边，耳膜嗡嗡作响。',
          hpDelta: -16,
        },
      },
      {
        id: 'challenge_dama',
        text: '上去拔掉总控音箱插头',
        onSuccess: {
          log: '「啪」的一声全场静音。所有阿姨同时缓缓转头看向你，领舞大妈皇摘下墨镜：「年轻人，挺勇啊。」',
          startBattleEnemyId: 'chaos_enemy_dama',
        },
      },
      {
        id: 'snack_tribute',
        text: '掏出随身零食请阿姨们歇会',
        hint: '和气生财 · 随机获赠随身梗道具 + 回血',
        onSuccess: {
          log: '你给领舞阿姨们塞了几包辣条和冰红茶，阿姨们大喜过望，顺手往你兜里塞了一件好东西：「拿去路上吃，别客气！」',
          grantRandomConsumable: true,
          healPercent: 0.12,
        },
      },
    ],
  },

  // 25. 永远在路上的鸽友聚会（可致死 #2）
  {
    id: 'evt_chaos_pigeon_meetup',
    title: '永远在路上的鸽友聚会',
    spriteId: 'ev_cx_pigeon',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '约好下午两点碰头的路口，长椅上只留着一张「马上到，在穿袜子了」的便签，旁边蹲着一只戴墨镜的大肥鸽正悠闲啄着手机屏幕，似乎在替全群发「咕咕咕」。',
    codexLine: '最可怕的不是迟到，是对方发了五个「快到了」人还在被窝里。',
    choices: [
      {
        id: 'wait_forever',
        text: '傻傻站在寒风里死等三小时',
        hint: '执着代价 · 冻掉 15 HP，但在长椅缝里捡到随身道具',
        onSuccess: {
          log: '风吹了三个小时，朋友没来，你的血条先冻掉了一大截。好在临走前在长椅缝里摸到一件别人忘拿的随身补给。',
          hpDelta: -15,
          grantRandomConsumable: true,
        },
      },
      {
        id: 'pigeon_back',
        text: '反手群发：「我也刚出门（其实没起）」',
        check: { stat: 'def', difficulty: 11 },
        hint: '脸皮检定 · 成功获《鸽子王羽毛》/ 失败遭放鸽子之神抓包',
        onSuccess: {
          log: '论放鸽子，你才是祖师爷！墨镜肥鸽肃然起敬，拔下一根泛着摸鱼金光的羽毛献给你，随后振翅高飞。',
          grantItemId: 'chaos_pigeon_feather',
          energyDelta: 15,
        },
        onFail: {
          log: '你刚发完「已经在路上了」，背后突然有人拍你肩膀——放鸽子之神亲自来抓你违约，直接开打！',
          startBattleEnemyId: 'chaos_enemy_pigeon',
        },
      },
      {
        id: 'go_home',
        text: '已老实求放过，直接溜去干饭',
        onSuccess: {
          log: '等什么等，人生苦短，直接去楼下吃碗面回血才是正道！',
          healPercent: 0.15,
          goldDelta: 12,
        },
      },
    ],
  },

  // 26. 赛博电子木鱼功德机（可致死 #3）
  {
    id: 'evt_chaos_cyber_temple',
    title: '赛博电子木鱼功德机',
    spriteId: 'ev_cx_monk',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '巷尾供奉着一台接满 RGB 灯带的电子功德箱，屏幕滚动着「今日已超度 9999 个 Bug」。旁边坐着一位闭目养神的赛博武僧，手里的木鱼槌快得像开了连点器。',
    codexLine: '只要敲得够快，连 CPU 烧干都算积德。',
    choices: [
      {
        id: 'overclock_tap',
        text: '开启疯狂连点模式：每毫秒敲 50 下！',
        check: { stat: 'atk', difficulty: 13 },
        hint: '输出检定 · 成功获《电子念珠》/ 失败 CPU 烧干 -18 HP',
        onSuccess: {
          log: '屏幕闪过一串「功德 +999999！」，机器被你敲出了隐藏成就！武僧睁眼点头，将祖传电子念珠赠予你。',
          grantItemId: 'chaos_cyber_monk_beads',
          energyDelta: 25,
        },
        onFail: {
          log: '木鱼机散热风扇当场起火！「CPU 烧干了！！」一声巨响伴随黑烟喷在你脸上，血条被功德反噬扣了一大块。',
          hpDelta: -18,
        },
      },
      {
        id: 'donate_gold',
        text: '扫码功德箱随喜 20 货币求个保平安',
        requiresGold: 20,
        hint: '花费 20 · 获得随身梗道具并回复 15% HP',
        onSuccess: {
          log: '「叮——功德到账 20 货币。」功德箱吐出一份开光随身梗道具，顺便替你抚平了身上伤口。',
          grantRandomConsumable: true,
          healPercent: 0.15,
        },
      },
      {
        id: 'debate_monk',
        text: '质疑武僧：「你这木鱼连网了吗就超度？」',
        onSuccess: {
          log: '武僧缓缓起身，手中的合金木鱼锤亮起红光：「施主执念太重，贫僧亲自替你物理超度。」',
          startBattleEnemyId: 'chaos_enemy_monk',
        },
      },
    ],
  },

  // 27. 深夜 9.9 拼好饭盲盒摊（可致死 #4）
  {
    id: 'evt_chaos_pinhaofan_stall',
    title: '深夜 9.9 拼好饭盲盒摊',
    spriteId: 'ev_cx_pinhaofan',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '街角摆着一个贴满「拼好饭警告！两元起拼、神券立减」的小推车。摊主戴着外卖头盔疯狂看表，车上只剩最后一盒泛着诡异七彩油光的 9.9 特惠盖饭。',
    codexLine: '拼好饭吃的是性价比，赌的是胃的耐受度。',
    choices: [
      {
        id: 'eat_box',
        text: '不管了，9.9 还要什么自行车！直接开炫',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '运气检定 55% · 吃出《拼好饭餐盒》/ 失败喷射扣血 -20 HP',
        onSuccess: {
          log: '尊嘟假嘟？！9.9 居然吃出了老板藏在米饭底下的神秘餐盒加双倍大鸡腿！不仅回血，还拿到了传家饭盒！',
          grantItemId: 'chaos_pinhaofan_box',
          healPercent: 0.18,
        },
        onFail: {
          log: '第一口还行，第三口直接「拼好饭警告」拉满！你的胃发出 P0 级告警，当场倒地扣了一大管血。',
          hpDelta: -20,
        },
      },
      {
        id: 'snatch_order',
        text: '催促摊主：「超时还剩十秒你还不送？」',
        onSuccess: {
          log: '这句话精准踩中了外卖战神的红温开关！他一把掀开保温箱盖子，骑着小电驴朝你冲了过来！',
          startBattleEnemyId: 'chaos_enemy_rider',
        },
      },
      {
        id: 'buy_drink',
        text: '稳妥起见，花 10 货币单买随身提神补给',
        requiresGold: 10,
        hint: '花费 10 · 必定获赠随身梗道具',
        onSuccess: {
          log: '老板爽快递来一件密封完好的随身梗道具：「放心，这个保质期写到下辈子！」',
          grantRandomConsumable: true,
        },
      },
    ],
  },

  // 28. 天台狗狗币 K 线交易所
  {
    id: 'evt_chaos_doge_exchange',
    title: '天台狗狗币 K 线交易所',
    spriteId: 'ev_cx_doge',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '一头柴犬戴着金丝眼镜坐在露天 K 线投影仪前，大屏幕上绿红交替像蹦迪一样闪个不停。它拍拍身边的座位：「尊嘟假嘟？梭哈一把，明天不是上月球就是去天台。」',
    codexLine: '只要我不卖出，绿色的数字就只是装饰画。',
    choices: [
      {
        id: 'all_in',
        text: '掏出 25 货币全仓梭哈狗狗币！',
        requiresGold: 25,
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '花费 25 · 运气 50% 暴赚 75 并获《狗狗币硬币》/ 失败保底拿硬币',
        onSuccess: {
          log: '一根冲天大阳线直插平流层！柴犬管家疯狂鼓掌，把一枚闪闪发光的狗狗币硬币和翻倍收益塞进你手里！',
          goldDelta: 75,
          grantItemId: 'chaos_doge_coin',
        },
        onFail: {
          log: '刚买进一秒，K 线直接瀑布跳水！柴犬递给你一个安慰奖：「别哭，硬币送你留作纪念，下回合说不定翻盘呢。」',
          grantItemId: 'chaos_doge_coin',
          energyDelta: 15,
        },
      },
      {
        id: 'short_sell',
        text: '反向做空！顺手领一份避险空投',
        hint: '稳健流 · 赚取货币 + 随机随身梗道具',
        onSuccess: {
          log: '你冷静分析 K 线并领取了交易所新手空投礼包，稳稳赚了一笔外快加一个随身道具。',
          goldDelta: 22,
          grantRandomConsumable: true,
        },
      },
    ],
  },

  // 29. 祖传代码热修复祭坛
  {
    id: 'evt_chaos_bug_hotfix',
    title: '祖传代码热修复祭坛',
    spriteId: 'ev_cx_bug',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '一团由漂浮的红色报错日志和绿色透明胶带缠成的诡异服务器正发出「嗡嗡」哀鸣，屏幕上写着：「严禁删除此行空白注释，否则生产环境立即爆炸。」',
    codexLine: '代码和人，有一个能跑就行。',
    choices: [
      {
        id: 'apply_patch',
        text: '徒手贴上一片祖传热修复补丁',
        check: { stat: 'def', difficulty: 12 },
        hint: '脸皮检定 · 成功获《热修复补丁贴》/ 失败极速回滚捡零钱',
        onSuccess: {
          log: '「Build Succeeded (0 errors, 999 warnings)!」服务器奇迹般恢复安静，一片闪耀外挂绿光的补丁装甲自动贴到你身上！',
          grantItemId: 'chaos_bug_patch',
          energyDelta: 20,
        },
        onFail: {
          log: '你敲下去一个分号，整个机房跳出十万条报错，你慌忙连按十下 Ctrl+Z 回滚成功，还从热烘烘的机箱旁摸走一笔外快。',
          goldDelta: 15,
          energyDelta: 10,
        },
      },
      {
        id: 'grab_alarm',
        text: '不管服务器了，顺走机房那台核弹震动闹钟',
        hint: '直接拿取 · 获得《核弹级震动闹钟》+ 随身道具',
        onSuccess: {
          log: '「既然系统自己会报警，那这台值班闹钟归我了！」你顺手摸走闹钟并抓了把随身提神道具就跑。',
          grantItemId: 'chaos_alarm_clock_v3',
          grantRandomConsumable: true,
        },
      },
      {
        id: 'refactor',
        text: '花 15 货币请赛博外包帮忙点一下重启',
        requiresGold: 15,
        hint: '花费 15 · 将当前防具升一档品质',
        onSuccess: {
          log: '重启解决 99% 的问题！你的防具经过服务器玄学重构，品质居然直接抬升了一档！',
          upgradeSlot: 'armor',
        },
      },
    ],
  },

  // 30. 全网五星好评尊重裁决所
  {
    id: 'evt_chaos_thumbsup_court',
    title: '全网五星好评尊重裁决所',
    spriteId: 'ev_cx_thumbsup',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '街边升起一座金灿灿的点赞雕塑，电子屏滚动着「Respect! 给个五星好评，尊重祝福立刻送达」。雕像底座摆着一只闪闪发亮的金色大拇指手套，旁边的评价箱正疯狂闪烁红灯。',
    codexLine: '只要大拇指竖得够高，就没有带不走的祝福。',
    choices: [
      {
        id: 'give_respect',
        text: '诚恳竖起大拇指：「Respect! 五星好评！」',
        check: { stat: 'atk', difficulty: 14 },
        hint: '输出检定 · 成功获《尊重祝福大拇指手套》/ 失败获随身道具',
        onSuccess: {
          log: '金光炸裂！雕塑承认了你的尊重浓度，底座弹开，将传说级《尊重祝福大拇指手套》戴在了你的右手上！',
          grantItemId: 'chaos_thumbsup_glove',
          energyDelta: 25,
        },
        onFail: {
          log: '雕塑嫌你大拇指不够笔直，退回了一句「感谢参与」，但还是礼貌塞给你一份安慰随身梗道具。',
          grantRandomConsumable: true,
          energyDelta: 15,
        },
      },
      {
        id: 'bad_review',
        text: '反手给雕像点了个一星差评',
        onSuccess: {
          log: '「警告！检测到差评，已自动派送外卖战神上门回访！」远处传来小电驴八十迈的刹车声！',
          startBattleEnemyId: 'chaos_enemy_rider',
        },
      },
      {
        id: 'copy_comment',
        text: '抄一段「尊嘟假嘟五星好评」贴上去领返现',
        onSuccess: {
          log: '「好评返现 35 货币已到账！」这年头连赛博雕像都搞好评返现，不薅白不薅。',
          goldDelta: 35,
          energyDelta: 15,
        },
      },
    ],
  },
];

// -----------------------------------------------------------------------------
// 4. +8 条新抽象死因 & +12 条弹幕 & 扩展去文明化飘字
// -----------------------------------------------------------------------------

export const CHAOS_V3_FLOAT: Record<'crit' | 'ult' | 'dodge', string[]> = {
  crit: ['Respect!!', 'CPU 烧干了!', '五星好评暴击!', '拼好饭警告!'],
  ult: ['尊嘟假嘟!!', '👍 尊重祝福!!', '最炫民族风开大!', '全网五星好评!'],
  dodge: ['咕咕咕~', '下次一定!', '已老实求放过', '已经在路上了!'],
};

export const CHAOS_V3_DANMAKU: string[] = [
  'Respect!',
  '尊嘟假嘟',
  '拼好饭警告',
  '已老实求放过',
  '咕咕咕',
  '五星好评',
  'CPU 烧干了',
  '下次一定',
  '最炫民族风！',
  '你人还怪好的嘞',
  '这合理吗',
  '鼠鼠我啊',
];

export const CHAOS_V3_DEATHS: Record<string, { title: string; detail: string }> = {
  chaos_enemy_dama: {
    title: '被广场舞八拍重低音震碎了天灵盖',
    detail: '阿姨的音箱功率写着十万瓦，你的耳膜写着已老实求放过。',
  },
  chaos_enemy_pigeon: {
    title: '等放鸽子之神等到了下辈子',
    detail: '它临走前还对你的墓碑咕咕叫了一声：「下次一定补给你。」',
  },
  chaos_enemy_monk: {
    title: '被赛博武僧物理超度（功德清零）',
    detail: '金属木鱼锤落下时，屏幕上弹出一行字：您的 CPU 与魂魄已一并烧干。',
  },
  chaos_enemy_rider: {
    title: '忘了点五星好评被八十迈电驴创飞',
    detail: '骑手收起手机比了个 👍：「Respect! 下次记得点带图十五字好评哦。」',
  },
  evt_chaos_dama_square: {
    title: '广场舞斗舞失败・被音浪当场劝退',
    detail: '十台音箱齐放《最炫民族风》，你同手同脚地升了天。',
  },
  evt_chaos_pigeon_meetup: {
    title: '在寒风中相信了「已经在穿袜子了」',
    detail: '冻成冰雕的那一刻，手机又弹出一条新消息：「咕咕咕，马上到！」',
  },
  evt_chaos_cyber_temple: {
    title: '连点电子木鱼把功德机敲炸了',
    detail: '「CPU 烧干了！！」随着一阵青烟，你的血条和显卡一起报废。',
  },
  evt_chaos_pinhaofan_stall: {
    title: '触发了终极「拼好饭警告」',
    detail: '9.9 的价格买到了 999 的喷射伤害，外卖盒上写着：尊嘟假嘟。',
  },
};
