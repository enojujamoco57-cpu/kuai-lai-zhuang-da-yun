// =============================================================================
// 位面二「抽象修仙界・渡劫摸鱼宗」全套事件（28 个）
// -----------------------------------------------------------------------------
// 世界：world_xiuxian · 货币：赛博灵石 · 三层：① 杂役砍柴岭 ② 拍卖黑市坊 ③ 雷劫飞升台
// Boss：天道 KPI 雷劫・合体期老祖（xx_boss_leijie）
// -----------------------------------------------------------------------------
// 隐藏结局线 1【科学证道线】：xx_evt_physics_1(flag xx_physics_doc)
//   → xx_evt_physics_2(flag xx_physics_ready + 遗物《高中物理必修三》)
//   → xx_evt_leijie_pre 手搓核弹炸天道(flag boss_xx_nuke → Boss HP -60%)
// 隐藏结局线 2【退婚流线】：xx_evt_tuihun_1(flag xx_tuihun)
//   → xx_evt_tuihun_2(flag xx_tuihun_ready + 遗物《纳兰退婚书》)
//   → xx_evt_leijie_pre 宗门电商大反转(flag boss_xx_ecom → Boss 攻 -30% 防 -50%)
// 心跳博弈 1【天机阁赛博抽签】：xx_evt_lots_1 → xx_evt_lots_2(上上签兑奖 / 大凶签花 20 灵石改命)
//   → xx_evt_lots_3(赛博改命机)
// 心跳博弈 2【拍卖会暗标竞价】：xx_evt_auction_1(暗标 20/50/100 三档) → xx_evt_auction_2(开标心理博弈)
// 极稀有招募：xx_evt_sword_spirit(社牛剑灵) / xx_evt_pill(摆烂丹尊)，weight 0.12
// =============================================================================

import type { GameEventDef } from '../engine/types';

const ALL: GameEventDef[] = [
  // =====================================================================
  // A. Boss 门前：雷劫飞升台・天道 KPI 面试现场
  // =====================================================================
  {
    id: 'xx_evt_leijie_pre',
    title: '雷劫飞升台・天道 KPI 面试现场',
    spriteId: 'xx_boss_leijie',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    description:
      '乌云在飞升台顶拧成三个血红大字：「KPI」。合体期老祖盘坐雷云之上，膝上摊着厚厚的《飞升考核细则》，声如洪钟：「渡劫名额就一个。说说吧道友，你的核心竞争力是什么？」',
    codexLine: '天道打雷，也是要交 KPI 的。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'nuke',
        text: '手搓核弹炸天道：「这不是法术，是物理」',
        requiresFlag: 'xx_physics_ready',
        requiresRelic: 'xx_rel_physics',
        hiddenByFlags: ['boss_xx_nuke'],
        hint: '★ 隐藏结局线 · 科学证道 · 天道血量 -60%',
        onSuccess: {
          log: '你翻开《高中物理必修三》，当场手搓了一枚赛博核弹。雷云深处传出系统报错音：「检测到未知能量源……KPI 系统正在蓝屏……」',
          setFlag: 'boss_xx_nuke',
        },
      },
      {
        id: 'ecom',
        text: '和未婚妻合伙搞宗门电商：「雷劫直播，票价九十九」',
        requiresFlag: 'xx_tuihun_ready',
        requiresRelic: 'xx_rel_tuihun',
        hiddenByFlags: ['boss_xx_ecom'],
        hint: '★ 隐藏结局线 · 退婚流大反转 · 老祖攻防大减',
        onSuccess: {
          log: '纳兰家直播间连夜开张，《纳兰退婚书》挂在背景最中央，实时 GMV 飙升。老祖看着数字，雷都举不动了：「本座……本座也想带货。」',
          setFlag: 'boss_xx_ecom',
        },
      },
      {
        id: 'pdd',
        text: '拉道友砍一刀：发起「渡劫拼单互助」',
        requiresRelic: 'xx_rel_pdd',
        hiddenByFlags: ['boss_xx_pdd'],
        hint: '★ 遗物解锁 · 拼单渡劫 · 老祖血量 -12%',
        onSuccess: {
          log: '「砍一刀」链接一发，999+ 道友蜂拥而至，一人砍了老祖一刀。老祖血条莫名少了一截，仰天怒吼：「我不理解！！」',
          setFlag: 'boss_xx_pdd',
        },
      },
      {
        id: 'fight',
        text: '踏雷开战！',
        hint: '进入 Boss 战',
        onSuccess: {
          log: '你一步踏上飞升台。老祖合上《飞升考核细则》，雷云压顶：「上来的，都是本座的 KPI。」',
          startBattleEnemyId: 'xx_boss_leijie',
        },
      },
      {
        id: 'prepare',
        text: '再准备一下（回地图转转）',
        onSuccess: {
          log: '你退下台阶深吸一口气。头顶飘来老祖的画饼声：「不着急。本座年轻的时候，一天渡八百个劫。」',
        },
      },
    ],
  },

  // =====================================================================
  // B1. 隐藏结局线・科学证道（起点：第 1 层）
  // =====================================================================
  {
    id: 'xx_evt_physics_1',
    title: '杂役房墙缝里的《高中物理必修三》',
    spriteId: 'it_xx_physics',
    floors: [1],
    description:
      '杂役房的墙缝里塞着一本发黄的《高中物理必修三》。扉页写着一行钢笔字：「如果雷是电，电是电荷定向移动，那天道算什么？——一个被劈成炭的前辈」。',
    codexLine: '科学的尽头是修仙，修仙的尽头是必修三。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'read',
        text: '通宵研读（反正辟谷不用睡觉）',
        onSuccess: {
          log: '你读完全书，突然悟了：雷劫 = 放电，渡劫 = 耐压测试。「原来我不是废灵根，我是没复习。」',
          setFlag: 'xx_physics_doc',
          energyDelta: 20,
        },
      },
      {
        id: 'skim',
        text: '只看「电磁感应」那一章',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 前辈可能藏了私房钱',
        onSuccess: {
          log: '书里夹着前辈压书钱的 15 灵石，还有一张字条：「看这一章就够用了——雷劫考的就是电学。」你若有所思。',
          setFlag: 'xx_physics_doc',
          goldDelta: 15,
        },
        onFail: {
          log: '纸页边缘锋利如剑，割破了你不争气的手指。书页被一阵怪风吹走，你连牛顿都没见着。',
          hpDelta: -4,
        },
      },
      {
        id: 'burn',
        text: '撕了几页，引火烤红薯',
        onSuccess: {
          log: '火苗窜起的瞬间，你听见远处天道打了个哆嗦。多年以后你渡劫失败时，大概会想起这本书。也可能不会——谁管那么远。',
        },
      },
    ],
  },

  // =====================================================================
  // B1 续. 雷劫直播间的物理补习班（需 xx_physics_doc，第 2 层）
  // =====================================================================
  {
    id: 'xx_evt_physics_2',
    title: '后山露天补习班：雷劫物理速成',
    spriteId: 'it_xx_physics',
    floors: [2],
    requiresFlags: ['xx_physics_doc'],
    description:
      '墙缝里的书少了半页，多了一张字条：「雷劫每日零点直播放电，欢迎收看。——物理兴趣小组」。后山果然有个用避雷针搭的露天教室，一群杂役正偷偷上课，黑板上写着「雷云成因与过电压防护」。',
    codexLine: '别人渡劫靠吼，你渡劫靠复习。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'attend',
        text: '蹭完全部课程，拿到「防雷认证」',
        hint: '★ 科学证道关键 · 获得遗物《高中物理必修三》',
        onSuccess: {
          log: '你补完了《必修三》并领到结业证书（物理必修三实体版）。讲师在最后一课说：「记住，天道劈的每一道雷，都可以被计算。」',
          setFlag: 'xx_physics_ready',
          grantItemId: 'xx_rel_physics',
          energyDelta: 20,
        },
      },
      {
        id: 'cram',
        text: '只抄期末重点，赌它考原题',
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '运气检定 60% · 天道也可能押题',
        onSuccess: {
          log: '天道果然考了原题！你抄的重点全中，连「避雷针接地电阻」都考了。讲师欣慰：「学渣的直觉，也是一种天赋。」',
          setFlag: 'xx_physics_ready',
          grantItemId: 'xx_rel_physics',
        },
        onFail: {
          log: '天道临时换题，当场抽查你背「基尔霍夫定律」。你支支吾吾，被雷劈了个寂寞——劈你的人也在搜答案。',
          hpDelta: -6,
        },
      },
      {
        id: 'drop',
        text: '听着太玄，中途退课',
        onSuccess: {
          log: '你悄悄退场。讲师在背后叹气：「又一个相信天赋的。」你走得更快了，仿佛天赋在追你，而它从来没追上过。',
        },
      },
    ],
  },

  // =====================================================================
  // B2. 隐藏结局线・退婚流（起点：第 1 层）
  // =====================================================================
  {
    id: 'xx_evt_tuihun_1',
    title: '纳兰家小姐的退婚名场面',
    spriteId: 'it_xx_tuihun',
    floors: [1],
    description:
      '山门口锣鼓喧天。纳兰家小姐当众撕毁婚书，声音清脆：「废物！我纳兰家岂能把明珠许给一个杂役！」全宗门都在看你，都在等你喊出那句台词。',
    codexLine: '退婚不可怕，可怕的是退婚时你还没词。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'line',
        text: '喊出：「三十年河东，三十年河西，莫欺少年穷！」',
        hint: '★ 退婚流开局 · 名场面必喊',
        onSuccess: {
          log: '你喊得声如洪钟，传音玉简自动加了混响。围观杂役集体起立鼓掌，纳兰小姐愣了三秒：「……他是不是拿错剧本了？」没错，你就是剧本本身。',
          setFlag: 'xx_tuihun',
          energyDelta: 15,
        },
      },
      {
        id: 'line_pro',
        text: '喊得更响，还开了回音特效',
        check: { stat: 'atk', difficulty: 15 },
        hint: '输出检定 · 一嗓子定乾坤',
        onSuccess: {
          log: '你的怒吼引发山谷回音，来回三遍，字字清晰。围观群众疯狂打赏，抽象榜瞬间刷屏：「这嗓子，不进说唱宗可惜了。」',
          setFlag: 'xx_tuihun',
          goldDelta: 15,
        },
        onFail: {
          log: '你酝酿过猛，喊劈了嗓子，气声漏了一半：「三十年河……咳咳咳。」纳兰家护卫嫌弃地把你踢出人群。',
          hpDelta: -8,
        },
      },
      {
        id: 'sign',
        text: '默默按手印，同意退婚',
        onSuccess: {
          log: '纳兰管家塞给你 20 灵石「青春损失费」，你收下了，很礼貌，还说了声谢谢。管家的表情比你还复杂。',
          goldDelta: 20,
        },
      },
    ],
  },

  // =====================================================================
  // B2 续. 退婚书的一百种变现方式（需 xx_tuihun，第 2 层）
  // =====================================================================
  {
    id: 'xx_evt_tuihun_2',
    title: '退婚书的一百种变现方式',
    spriteId: 'it_xx_tuihun',
    floors: [2],
    requiresFlags: ['xx_tuihun'],
    description:
      '你把那半张退婚书裱起来挂在床头，没想到一夜爆红。全宗门的失恋爱修排队来打卡：「道友，求个同款退婚书，沾沾逆袭的气。」你盯着它，看到了商机。',
    codexLine: '弃之如敝屣，裱之如传家宝。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'ecom',
        text: '成立「莫欺少年穷」文创工作室',
        hint: '★ 退婚流关键 · 获得遗物《纳兰退婚书》',
        onSuccess: {
          log: '复刻版、签名版、火烧纪念版全面开售，供不应求。纳兰家看到周边销量，连夜把撕碎的婚书粘了回去——可惜原版在你手里。',
          setFlag: 'xx_tuihun_ready',
          grantItemId: 'xx_rel_tuihun',
          goldDelta: 30,
        },
      },
      {
        id: 'live',
        text: '开直播，连麦纳兰小姐对线',
        check: { stat: 'def', difficulty: 12 },
        hint: '脸皮检定 · 心理素质即战力',
        onSuccess: {
          log: '你对线三小时不落下风，直播间人气破十万。纳兰小姐最终喊出：「婚书还我！」你挂断连麦，弹幕齐刷：「格局打开。」',
          setFlag: 'xx_tuihun_ready',
          grantItemId: 'xx_rel_tuihun',
          goldDelta: 25,
        },
        onFail: {
          log: '纳兰小姐的粉丝团火力太猛，你的玉简被私信刷到死机。精神伤害是真实伤害——修仙界也流行网暴。',
          hpDelta: -10,
        },
      },
      {
        id: 'keep',
        text: '珍藏起来，谁也不给看',
        onSuccess: {
          log: '你把退婚书压在枕头下。每天睡前看一眼，道心稳定了不少——原来被人看扁的滋味记牢了，人就跑得快。',
          healPercent: 0.1,
        },
      },
    ],
  },

  // =====================================================================
  // C1. 心跳博弈・天机阁赛博抽签（三段式）
  // =====================================================================
  {
    id: 'xx_evt_lots_1',
    title: '天机阁・赛博抽签',
    spriteId: 'ev_lots',
    floors: [1, 2, 3],
    description:
      '天机阁门口立着一台自助签筒机，屏幕滚动：「抽一签 15 灵石，AI 解签，不满意包改命（改命另收费）」。签筒自己会摇，摇起来像在蹦迪，功德箱上贴着收款码。',
    codexLine: '赛博抽签：玄学的尽头是充值。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'draw',
        text: '花 15 灵石，抽一签',
        requiresGold: 15,
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '花费 15 灵石 · 运气检定 55% · 结果进入兑奖处',
        onSuccess: {
          log: '「咔哒」——签文弹出：「上上签：今日宜拼单，忌单独渡劫。贵人道友即将出现。」AI 解签师激动到死机，重启了三次。',
          setFlag: 'xx_lot_good',
          nextEventId: 'xx_evt_lots_2',
        },
        onFail: {
          log: '「咔哒」——签文弹出：「大凶签：今日诸事不宜，尤其是渡劫、飞升，以及出门。」你：「？？？我人已经在门口了！」',
          setFlag: 'xx_lot_bad',
          nextEventId: 'xx_evt_lots_2',
        },
      },
      {
        id: 'leave',
        text: '信自己，不信签',
        onSuccess: {
          log: '你背手离去，深藏功与名。签筒在你身后自作多情地摇了一下，没人抽它。',
        },
      },
    ],
  },
  {
    id: 'xx_evt_lots_2',
    title: '天机阁・兑奖处',
    spriteId: 'ev_lots',
    floors: [1, 2, 3],
    description:
      '兑奖窗口后坐着一个打瞌睡的阁主分身，窗口贴着两行字：「上上签请按 1，大凶签请按 2」「改命业务请自备灵石，概不赊账，天道不退不换」。',
    codexLine: '兑奖处：玄学的售后服务部。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'claim',
        text: '上上签：直接兑奖！',
        requiresFlag: 'xx_lot_good',
        hiddenByFlags: ['xx_lot_bad'],
        onSuccess: {
          log: '阁主分身打了个激灵：「上上签！稀客！」他从柜台下摸出一件宝物和一把灵石：「拿好，这是天道今天心情好的全部额度。」',
          grantRandomItem: { minRarity: 'epic' },
          goldDelta: 40,
          clearFlag: 'xx_lot_good',
        },
      },
      {
        id: 'reroll',
        text: '大凶签：花 20 灵石「赛博改命」',
        requiresFlag: 'xx_lot_bad',
        requiresGold: 20,
        hiddenByFlags: ['xx_lot_good'],
        hint: '花费 20 灵石 · 启动赛博改命机',
        onSuccess: {
          log: '阁主分身把签塞进一台冒着彩虹烟雾的机器：「改命机启动。贫道提醒一句：改出来的命，不一定还是你的命。」',
          setFlag: 'xx_lot_rerolled',
          clearFlag: 'xx_lot_bad',
          nextEventId: 'xx_evt_lots_3',
        },
      },
      {
        id: 'accept',
        text: '大凶签：认命，把签撕了',
        requiresFlag: 'xx_lot_bad',
        hiddenByFlags: ['xx_lot_good'],
        onSuccess: {
          log: '你把大凶签撕了个粉碎。签筒里滚出 10 灵石——天机阁的安慰奖，金额随缘。阁主分身悠悠道：「撕签不退钱，下回记得买保险。」',
          goldDelta: 10,
          clearFlag: 'xx_lot_bad',
        },
      },
      {
        id: 'watch',
        text: '围观别人兑奖，白嫖情绪价值',
        onSuccess: {
          log: '一个道友抽中大凶签当场破防，另一个抽中上上签当场表演后空翻。你全程围观，一分没花，快乐加倍。',
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'xx_evt_lots_3',
    title: '天机阁・赛博改命机',
    spriteId: 'ev_wheel',
    floors: [1, 2, 3],
    requiresFlags: ['xx_lot_rerolled'],
    description:
      '改命机是一台贴满符纸的旧转盘，中央屏幕闪烁：「改命成功率 50%，改完不退不换，改出来的锅机器不背」。转盘上除了「大吉」，还有一格写着「??」，看久了有点晕。',
    codexLine: '改命机：把命运交给随机数，很科学。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'pray',
        text: '把头埋进转盘，虔诚许愿',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 命运的二次抽奖',
        onSuccess: {
          log: '转盘「咻」地停在大吉格，喷出一道金光：「改命成功！」你用新命换了一笔横财，连秃了三年的发际线都回来了。',
          grantRandomItem: { minRarity: 'epic' },
          goldDelta: 45,
          clearFlag: 'xx_lot_rerolled',
        },
        onFail: {
          log: '转盘停在「??」格，屏幕弹出一行小字：「您的命已改给他人使用，祝新主人幸福。」你：我*。',
          hpDelta: -10,
          clearFlag: 'xx_lot_rerolled',
        },
      },
      {
        id: 'smash',
        text: '物理改命：拍它两下',
        check: { stat: 'atk', difficulty: 16 },
        hint: '输出检定 · 暴力有时也是一种解法',
        onSuccess: {
          log: '你一巴掌拍在机身上，卡了三年的转盘「嘎啦」转了起来，吐出囤积的签和灵石。远处传来阁主的哀嚎：「我的库存——！」',
          goldDelta: 30,
          grantRandomItem: { kind: 'relic' },
          clearFlag: 'xx_lot_rerolled',
        },
        onFail: {
          log: '改命机反击了。一道静电把你劈成赛博朋克发型，屏幕还冷冷补了一句：「暴力改命，命更薄。」',
          hpDelta: -8,
          clearFlag: 'xx_lot_rerolled',
        },
      },
      {
        id: 'walk',
        text: '算了，命这东西改不动',
        onSuccess: {
          log: '你转身离开。改命机在你背后幽幽地说：「明智。上一个改命的，现在在本机里上班。」',
          energyDelta: 10,
          clearFlag: 'xx_lot_rerolled',
        },
      },
    ],
  },

  // =====================================================================
  // C2. 心跳博弈・拍卖黑市坊暗标竞价（两段式）
  // =====================================================================
  {
    id: 'xx_evt_auction_1',
    title: '拍卖黑市坊・暗标大会',
    spriteId: 'ev_auction',
    floors: [1, 2, 3],
    description:
      '高台上，拍卖师举着鎏金小锤：「今晚拍品——上古大能吃剩的『金丹（疑似）』！暗标竞价，价高者得，标低者被截胡，概不退标！」台下修士一个个把出价写进玉简，脸都憋红了。',
    codexLine: '暗标的精髓：不敢亮牌，只敢憋气。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'bid20',
        text: '暗标 20 灵石：小赌怡情',
        requiresGold: 20,
        hint: '花费 20 灵石 · 进入开标环节 · 标低易被截胡',
        onSuccess: {
          log: '你把 20 灵石压进玉简。拍卖师扫视全场，嘴角浮起高深莫测的微笑：「有意思，今年的水……很深。」',
          setFlag: 'xx_bid_20',
          nextEventId: 'xx_evt_auction_2',
        },
      },
      {
        id: 'bid50',
        text: '暗标 50 灵石：志在必得',
        requiresGold: 50,
        hint: '花费 50 灵石 · 进入开标环节 · 中场激烈',
        onSuccess: {
          log: '你咬牙标了 50。隔壁一个慈眉善目的老奶奶也默默写下了数字，写得特别慢，特别稳。你有点慌。',
          setFlag: 'xx_bid_50',
          nextEventId: 'xx_evt_auction_2',
        },
      },
      {
        id: 'bid100',
        text: '暗标 100 灵石：梭哈！',
        requiresGold: 100,
        hint: '花费 100 灵石 · 土豪的压迫感',
        onSuccess: {
          log: '你把 100 灵石拍上桌，全场倒吸凉气。有人小声问：「哪位老祖微服私访来了？」你的背影瞬间高大了三成。',
          setFlag: 'xx_bid_100',
          nextEventId: 'xx_evt_auction_2',
        },
      },
      {
        id: 'leave',
        text: '溜了溜了，保住钱包',
        onSuccess: {
          log: '你捂紧储物袋退出会场。身后传来拍卖师悠悠的声音：「这位道友，你的表情出卖了你的预算。」',
        },
      },
    ],
  },
  {
    id: 'xx_evt_auction_2',
    title: '拍卖黑市坊・开标时刻',
    spriteId: 'ev_auction',
    floors: [1, 2, 3],
    description:
      '「当——」开标锣响。拍卖师环视全场：「现在，逐一亮标！」你感到隔壁道友的目光，在你和你的储物袋之间来回横跳。修仙界心理博弈，就在此刻。',
    codexLine: '拍卖会的本质：谁先眨眼谁输。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'face20',
        text: '面无表情地亮出 20 灵石',
        requiresFlag: 'xx_bid_20',
        hiddenByFlags: ['xx_bid_50', 'xx_bid_100'],
        check: { stat: 'def', difficulty: 10 },
        hint: '脸皮检定 · 标低靠定力',
        onSuccess: {
          log: '你的脸稳如老狗，全场无人跟你抢。金丹到手——开出来里面塞着张字条：「谢谢惠顾，拼单立减五灵。」',
          grantRandomItem: { minRarity: 'rare' },
          clearFlag: 'xx_bid_20',
        },
        onFail: {
          log: '隔壁小胖子比你更面无表情，一键截胡。主办方退你 10 灵石辛苦费：「下次标高点嘛，道友。」',
          goldDelta: 10,
          hpDelta: -6,
          clearFlag: 'xx_bid_20',
        },
      },
      {
        id: 'face50',
        text: '亮出 50 灵石，顺便瞪他一眼',
        requiresFlag: 'xx_bid_50',
        hiddenByFlags: ['xx_bid_100'],
        check: { stat: 'def', difficulty: 13 },
        hint: '脸皮检定 · 中场博弈',
        onSuccess: {
          log: '你这一瞪带出三成剑意，全场鸦雀无声。金丹到手，疑似是假的，但那份气势是真的，谁敢说是假的？',
          grantRandomItem: { minRarity: 'epic' },
          clearFlag: 'xx_bid_50',
        },
        onFail: {
          log: '老奶奶慢悠悠抬了一口价：「我孙子喜欢。」你眼睁睁看着宝物易主。主办方退你 15 灵石和一句「节哀」。',
          goldDelta: 15,
          hpDelta: -8,
          clearFlag: 'xx_bid_50',
        },
      },
      {
        id: 'face100',
        text: '把 100 灵石堆成塔，用财力说话',
        requiresFlag: 'xx_bid_100',
        check: { stat: 'def', difficulty: 16 },
        hint: '脸皮检定 · 土豪的压迫感',
        onSuccess: {
          log: '灵石塔的光芒照亮全场。拍卖师当场认错人：「隐世老祖！失敬失敬！」不但成交，还倒找 30 灵石保护费。金丹开出来——这回是真的。',
          grantRandomItem: { minRarity: 'legendary' },
          goldDelta: 30,
          clearFlag: 'xx_bid_100',
        },
        onFail: {
          log: '「恭喜这位道友！」拍卖师指向了——不是你。你追着主办方讨说法，抢回 40 灵石定金，气得当场突破了半个小境界。',
          goldDelta: 40,
          hpDelta: -12,
          clearFlag: 'xx_bid_100',
        },
      },
      {
        id: 'watch',
        text: '假装鉴赏拍卖锤，实则白嫖打击乐',
        onSuccess: {
          log: '拍卖师敲了一晚上锤，你听了一晚上免费演奏。临走点评：「节奏感不错，就是结尾烂尾了。」',
          energyDelta: 10,
        },
      },
    ],
  },

  // =====================================================================
  // D. 极稀有招募・社牛剑灵（weight 0.12）
  // =====================================================================
  {
    id: 'xx_evt_sword_spirit',
    title: '古剑冢里的显眼包残剑',
    spriteId: 'cp_sword_spirit',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_sword_spirit'],
    description:
      '古剑冢深处，半截断剑插在墓碑上，突然开口：「666！道友你这走位 666！加个好友呗！」它在墓碑上激动地敲出火星子：「我可是上古名剑！虽然只剩半截，但气势一分没少！」',
    codexLine: '上古名剑只剩半截，社牛属性一分没少。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'recruit',
        text: '拔剑带走：「行吧，社牛就社牛」',
        hint: '极稀有招募 · 会喊 666 的社牛剑灵',
        onSuccess: {
          log: '你握住剑柄的瞬间，它「嗡」地唱起了《666 号原创神曲》。从此你的每场战斗都有弹幕助威：「666！」「剑哥牛*！」——虽然吵，但莫名提气。',
          recruitCompanion: 'sword_spirit',
          setFlag: 'recruited_sword_spirit',
          energyDelta: 20,
        },
      },
      {
        id: 'decline',
        text: '婉拒：「我社恐，你找别的剑吧」',
        onSuccess: {
          log: '残剑沉默三秒，往你手里塞了 20 灵石：「好友费。加不加随你，剑不需要朋友……呜呜。」它一边说，一边哭出火星子。',
          goldDelta: 20,
        },
      },
    ],
  },

  // =====================================================================
  // D. 极稀有招募・摆烂丹尊（weight 0.12）
  // =====================================================================
  {
    id: 'xx_evt_pill',
    title: '丹房废墟里烤红薯的老头',
    spriteId: 'cp_pill',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_pill_furnace'],
    description:
      '丹房废墟中央，一个老头用半座炸炉的丹炉烤红薯，火候精准得离谱。他头也不抬：「年轻人，蹲下来吃一个？丹道最高境界，是把炼丹炉用成烧烤架。」',
    codexLine: '丹尊摆烂之后，烧烤出了丹道的真谛。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'recruit',
        text: '蹲下来一起吃，顺便拜师',
        hint: '极稀有招募 · 摆烂丹尊 · 附赠回血',
        onSuccess: {
          log: '红薯烫嘴，老头的话却透着通透：「炼丹炼的是心，摆烂摆的是命。」他拍拍屁股站起来：「走，本尊带你摸鱼飞升。」',
          recruitCompanion: 'pill_furnace',
          setFlag: 'recruited_pill_furnace',
          healPercent: 0.15,
        },
      },
      {
        id: 'decline',
        text: '婉拒：「你这炉子看着随时会炸」',
        onSuccess: {
          log: '老头也不恼，塞给你一个红薯：「怕炸是对的，本尊这炉今天已经炸了六次了。」红薯很香，香得你的道心都软了。',
          healPercent: 0.1,
        },
      },
    ],
  },

  // =====================================================================
  // E. 常规热梗奇遇（11 个）
  // =====================================================================
  {
    id: 'xx_evt_bigu',
    title: '辟谷第一天的黄焖鸡外卖',
    spriteId: 'it_noodle',
    floors: [1, 2, 3],
    description:
      '辟谷第一日，你的胃里像有两个护法在打架。一只飞剑快递停在你面前，保温阵法里是一份黄焖鸡米饭，备注：「修仙也要好好吃饭。——赛博外卖·灵气专送（本单已拼单）」。',
    codexLine: '辟谷是修行，干饭是本命。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'eat',
        text: '吃了！（辟谷？明天再说）',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '运气检定 55% · 吃不吃的哲学',
        onSuccess: {
          log: '干饭人干饭魂！吃饱的你丹田温暖、灵气充盈。辟谷？辟什么谷？米随缘，饭随缘，肚子饱了才好斩妖。',
          healPercent: 0.2,
          energyDelta: 15,
        },
        onFail: {
          log: '第一口就被巡山的掌门抓个正着。你被罚抄《辟谷戒律》一百遍，抄到第三十遍的时候，更饿了。',
          hpDelta: -8,
        },
      },
      {
        id: 'share',
        text: '分给一起辟谷的师兄弟',
        onSuccess: {
          log: '十个人分一份黄焖鸡，鸡肉被切成了九十九片。师兄弟们含泪吃完，每人分到一片姜和一口汤：「这就是宗门的团结吗。」',
          energyDelta: 20,
        },
      },
      {
        id: 'return',
        text: '忍住。让飞剑原路带回',
        onSuccess: {
          log: '你目送飞剑远去，胃里的护法停止了打架，联合起来骂你。道心 +1，幸福感 -100。远处有人在啃馒头，那声音格外清晰。',
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'xx_evt_furnace',
    title: '后山三无炼丹小作坊',
    spriteId: 'xx_danlu',
    floors: [1, 2, 3],
    description:
      '后山窝棚，一个师兄正对着一个咯咯作响的丹炉猛吹气，招牌上写「祖传炼丹·9.9 灵石包过·炸炉免单」。丹炉表面已有三道裂缝，冒出的黑烟自己在打结。',
    codexLine: '三无丹炉，炸的是炉，修的是命。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'blow',
        text: '帮忙一起吹炉',
        check: { stat: 'atk', difficulty: 16 },
        hint: '输出检定 · 一口真气见真章',
        onSuccess: {
          log: '你二话不说一口真气灌进去，丹炉「叮」的一声竟然成了！师兄含泪分你一半丹钱：「道友！你是炼丹奇才，肺活量第一的那种！」',
          goldDelta: 25,
          grantRandomItem: { minRarity: 'rare' },
        },
        onFail: {
          log: '丹炉「轰」地炸了。炉灵从火里站起来，浑身冒火地瞪着你们：「谁让你们吹的？！本炉今天已经很努力了！」',
          startBattleEnemyId: 'xx_danlu',
        },
      },
      {
        id: 'report',
        text: '举报无证炼丹',
        check: { stat: 'spd', difficulty: 14 },
        hint: '敏捷检定 · 举报要趁早',
        onSuccess: {
          log: '执法堂连夜端了窝棚，赏你 30 灵石。师兄被罚去砍柴——巧了，正是你们那个岭的。明天砍柴岭见，场面一度尴尬。',
          goldDelta: 30,
        },
        onFail: {
          log: '举报信还没写完，丹炉先炸了。冲击波把你掀进柴堆，执法堂按「窝藏爆炸物」扣了你的月钱。',
          hpDelta: -8,
        },
      },
      {
        id: 'relic',
        text: '掏出三无炼丹炉：「同行，谈谈？」',
        requiresRelic: 'xx_rel_furnace',
        hint: '★ 遗物解锁 · 无证老炮儿的惺惺相惜',
        onSuccess: {
          log: '师兄看到你的炉子，当场跪了：「前辈！收徒吗！」你们合炉炼出一炉极品筑基丹，官方质检都挑不出毛病——毕竟是无证里的有证传承。',
          grantItemId: 'xx_eq_dan',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'xx_evt_pdd_sword',
    title: '九块九包邮的回旋镖飞剑',
    spriteId: 'xx_feijian',
    floors: [1, 2, 3],
    description:
      '黑市地摊上插着一把飞剑，纸牌上写「御剑飞行·9.9 灵石·好评返现」。摊主拍胸脯：「本剑自带回旋功能，砍完敌人自己回来，童叟无欺。」那把飞剑在微微发抖。',
    codexLine: '九块九的飞剑，砍完敌人砍你。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'buy',
        text: '买了，还要写好评返现',
        requiresGold: 20,
        hint: '花费 20 灵石 · 返现 15 灵石',
        onSuccess: {
          log: '摊主收了 20 灵石，当场返你 15：「薄利多销，剑哥别介意。」飞剑在你腰间瑟瑟发抖，但它确实回来了。',
          goldDelta: 15,
          grantItemId: 'xx_eq_pdd_sword',
        },
      },
      {
        id: 'test',
        text: '让摊主先演示「回旋功能」',
        check: { stat: 'spd', difficulty: 15 },
        hint: '敏捷检定 · 观众席也有风险',
        onSuccess: {
          log: '飞剑飞出去，潇洒地绕了一圈，「咣」地砍在摊主自己脑门上。全场寂静。你笑着捡起他掉出来的灵石，深藏功与名。',
          goldDelta: 20,
        },
        onFail: {
          log: '飞剑演示到一半改了主意，追着你砍了三条街。摊主在后面追：「正常现象！磨合期！回来我给你抹零！」',
          hpDelta: -9,
        },
      },
      {
        id: 'review',
        text: '当场给差评：「此剑会回旋砍主人」',
        onSuccess: {
          log: '差评刚发出去，那把飞剑「嗡」地立了起来，剑身弹幕滚动：「你懂什么叫御剑吗？！本剑只是脸皮薄！」',
          startBattleEnemyId: 'xx_feijian',
        },
      },
    ],
  },
  {
    id: 'xx_evt_666',
    title: '传音玉简的全宗门刷屏',
    spriteId: 'it_xx_666',
    floors: [1, 2, 3],
    description:
      '全宗门的传音玉简同时震动，一个亢奋的声音炸响：「家人们！掌门突破失败又突破回来了！666！666！666！」紧接着整座山门的玉简齐刷 666，声浪大得把乌云都震散了。',
    codexLine: '修仙界第一生产力：666。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'join',
        text: '跟着刷 666，音量拉满',
        check: { stat: 'atk', difficulty: 15 },
        hint: '输出检定 · 输出的是音量',
        onSuccess: {
          log: '你的 666 声如洪钟，盖过全宗门。云端传来掌门激动的声音：「好！再刷一遍！」他顺手渡了你一缕真气。',
          energyDelta: 25,
        },
        onFail: {
          log: '你刷得太投入，嗓子当场劈了。隔壁师兄递来一颗润喉丹：「兄弟，666 要用丹田气，你这是在用生命刷屏。」',
          hpDelta: -6,
        },
      },
      {
        id: 'lurk',
        text: '已读不回，装作在闭关',
        onSuccess: {
          log: '全宗门刷了半个时辰的 666。你躲在门后笑出了声，笑得比谁都大声——反正没人知道是你。',
          energyDelta: 10,
        },
      },
      {
        id: 'relic',
        text: '掏出「宗门传音玉简」：开启合唱模式',
        requiresRelic: 'xx_rel_666',
        hint: '★ 遗物解锁 · 宗门认证大喇叭',
        onSuccess: {
          log: '你的玉简是宗门认证大喇叭，一开腔全场自动跟刷，节奏整齐得像排练过。掌门亲自转来 40 灵石红包，备注：「下次一定（认真）」。',
          goldDelta: 40,
          energyDelta: 20,
        },
      },
    ],
  },
  {
    id: 'xx_evt_sweeper',
    title: '藏经阁扫地老爷爷',
    spriteId: 'ev_shrine',
    floors: [2, 3],
    description:
      '藏经阁的老爷爷扫了三十年地。你注意到他扫帚划过的轨迹隐隐构成剑阵，扫过的地面一尘不染到能反光——传说中的「净土剑意」。他看见你在看，扫帚顿了顿。',
    codexLine: '扫地的才是大佬，修仙界铁律。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'sweep',
        text: '每天来帮着扫地，偷偷学艺',
        check: { stat: 'spd', difficulty: 18 },
        hint: '敏捷检定 · 手速就是悟性',
        onSuccess: {
          log: '三个月后的某个清晨，老爷爷突然开口：「扫帚，拿反了。」然后把毕生绝学拍进你识海——原来他等你很久了，就等你问这一句。',
          grantRandomItem: { minRarity: 'epic' },
        },
        onFail: {
          log: '老爷爷什么也没说，只是默默把你扫过的地又扫了一遍。你羞愧到当场内伤，从此看见地板就想鞠躬。',
          hpDelta: -7,
        },
      },
      {
        id: 'steal',
        text: '趁他午睡，偷学阁中秘籍',
        check: { stat: 'luck', difficulty: 0.45 },
        hint: '运气检定 45% · 老爷爷真的睡着了吗',
        onSuccess: {
          log: '你摸到一本《净土剑意（入门）》，封面还压着他午睡用的蒲扇。他好像早知道了，连翻书声都没停。',
          grantRandomItem: { kind: 'relic' },
          goldDelta: 15,
        },
        onFail: {
          log: '「偷书不能算偷……」你话音未落，一扫帚把你扫出阁门，姿势标准得像示范动作。扫地，也是要在扫地中悟的。',
          hpDelta: -10,
        },
      },
      {
        id: 'relic',
        text: '用《凡人修仙摸鱼诀》扫他一眼',
        requiresRelic: 'xx_rel_godeye',
        hint: '★ 遗物解锁 · 眼力见儿拉满',
        onSuccess: {
          log: '摸鱼诀自动分析：「目标工龄三十年，隐藏等级：合体期，备注：比掌门能打。」老爷爷冲你比了个「嘘」的手势，扔给你一串用得发亮的老念珠。',
          grantItemId: 'xx_eq_beads',
          energyDelta: 20,
        },
      },
    ],
  },
  {
    id: 'xx_evt_netcafe',
    title: '灵气宽带欠费通知',
    spriteId: 'emo_question',
    floors: [1, 2, 3],
    description:
      '天空浮现血色公告：「【天道提示】本区域灵气宽带已欠费，打坐网速降为 2G，飞升通道暂停服务。续费请移步宗门财务部。」全宗门修士集体打坐卡顿，吐纳的青烟都转成了马赛克。',
    codexLine: '修仙也会 404，天道也要充会员。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'pay',
        text: '花 15 灵石，帮全宿舍续费',
        requiresGold: 15,
        hint: '花费 15 灵石 · 慷慨的代价',
        onSuccess: {
          log: '网速恢复的瞬间，全宿舍道友集体突破。他们哭着要给你凑回礼——凑了三天，凑出来 20 灵石，附赠一袋手剥灵瓜子。',
          goldDelta: 20,
          healPercent: 0.15,
        },
      },
      {
        id: 'hack',
        text: '黑进天道计费系统改套餐',
        check: { stat: 'spd', difficulty: 16 },
        hint: '敏捷检定 · 手速对决防火墙',
        onSuccess: {
          log: '你把全宗门套餐改成「天道亲情号」。财务部发现时，系统显示「本宗门已是天道 VIP，到期时间：9999 年」。你被写进了内网保密条例。',
          goldDelta: 35,
          energyDelta: 15,
        },
        onFail: {
          log: '你触发了天道防火墙——一道小天雷顺着网线劈了下来。客服玉简回复：「您的反馈已收到，处理周期：三百年。」',
          hpDelta: -8,
        },
      },
      {
        id: 'suffer',
        text: '用 2G 网速硬打坐',
        onSuccess: {
          log: '2G 打坐，灵气加载了半个时辰才到丹田，进度条一度卡在 99%。你悟了：慢，也是一种修行。（其实是穷。）',
          hpDelta: -5,
          energyDelta: 15,
        },
      },
    ],
  },
  {
    id: 'xx_evt_defense',
    title: '筑基论文答辩现场',
    spriteId: 'xx_zhangmen',
    floors: [1, 2],
    description:
      '答辩台横幅：「第三十届筑基答辩——《论摸鱼对金丹期进阶的正向影响》」。台下坐着画饼掌门，他刚画完一张直径三米的饼，饼还冒着热气。',
    codexLine: '筑基要答辩，摸鱼要引经据典。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'present',
        text: '上台阐述：「摸鱼，使我强大」',
        check: { stat: 'atk', difficulty: 16 },
        hint: '输出检定 · 答辩即输出',
        onSuccess: {
          log: '你引用《摸鱼学导论》《躺平心法（残卷）》等十二篇文献，层层递进。掌门频频点头：「年轻人，有宏观视野。通过！」',
          goldDelta: 15,
          energyDelta: 25,
        },
        onFail: {
          log: '掌门突然起立：「方向不行。来，听本座给你画个饼——」饼越画越大，最后直接罩了下来，连答辩台一起。',
          startBattleEnemyId: 'xx_zhangmen',
        },
      },
      {
        id: 'cite',
        text: '当场深情朗读掌门十年前的论文',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 彩虹屁的赌局',
        onSuccess: {
          log: '你把《画饼速通大道》吹成传世经典。掌门眼眶一红，当场给了满分还发了红包：「懂道心者，莫过道友。」',
          goldDelta: 25,
        },
        onFail: {
          log: '你念到一半，台下有人举手：「掌门那篇是抄隔壁宗门的。」全场安静得能听见饼落在地上的声音。',
          hpDelta: -7,
        },
      },
      {
        id: 'bail',
        text: '答辩前夜，翻墙跑路',
        onSuccess: {
          log: '你连夜跑了。第二天公告栏：「该生因道心不稳，答辩延期。」你松了口气——延期总比被饼扣住强。',
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'xx_evt_jiejie',
    title: '桀桀桀魔修的盗版地摊',
    spriteId: 'xx_jiejie',
    floors: [1, 2, 3],
    description:
      '黑市角落，黑袍魔修嘿嘿笑着招手：「道友，《吞天魔功（精校版）》只要 25 灵石，送「魔气防脱洗发水」。桀桀桀，过了这村没这店——因为本摊是流动的。」',
    codexLine: '盗版功法的尽头，是魔修的售后群。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'buy',
        text: '买盗版功法（25 灵石）',
        requiresGold: 25,
        hint: '花费 25 灵石 · 支持正版受害者',
        onSuccess: {
          log: '功法是真的，就是页脚印着「翻版必究——本页也是翻的」。魔修把你拉进售后群，每天发「收到扣 1」，已读不回会收到亲切问候。',
          grantRandomItem: { minRarity: 'rare' },
        },
      },
      {
        id: 'counter',
        text: '嘴炮对线：「你这功法第一章就是错的」',
        check: { stat: 'atk', difficulty: 18 },
        hint: '输出检定 · 论战魔修',
        onSuccess: {
          log: '你一口气指出三处硬伤，魔修当场死机。半晌，他含泪掏出 30 灵石：「道友，来本摊当审校吧。桀桀……工资日结。」',
          goldDelta: 30,
        },
        onFail: {
          log: '他嘿嘿一笑，一团魔气糊了你满脸：「外行！这叫留白！桀桀桀！」你在原地咳了半个时辰的黑烟。',
          hpDelta: -9,
        },
      },
      {
        id: 'run',
        text: '不买，拔腿就跑',
        check: { stat: 'spd', difficulty: 13 },
        hint: '敏捷检定 · 跑得快不吃亏',
        onSuccess: {
          log: '你跑得飞快，只听见身后幽幽飘来一句：「桀桀……差评……本摊会记住你的……」',
          energyDelta: 10,
        },
        onFail: {
          log: '你跑进了死胡同。魔修慢悠悠飘过来：「跑什么，本魔修不坑人……除非你买。」你被推销了十分钟洗发水。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'xx_evt_carp',
    title: '放生池里的赛博锦鲤',
    spriteId: 'ev_carp',
    floors: [1, 2, 3],
    description:
      '放生池里游着一条发光锦鲤，鳞片上滚动弹幕：「转发这条锦鲤，本月渡劫成功率 +50%」。池边已跪了一整圈举着玉简自拍的修士，锦鲤的表情逐渐麻木。',
    codexLine: '赛博锦鲤不灵，但万一呢。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'pray',
        text: '投 10 灵石，虔诚许愿',
        requiresGold: 10,
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '花费 10 灵石 · 运气检定 60%',
        onSuccess: {
          log: '锦鲤翻了个身，池水泛起金光。你浑身舒坦，感觉好运正在派件中——灵不灵不知道，这钱花得是真开心。',
          healPercent: 0.25,
          energyDelta: 25,
        },
        onFail: {
          log: '锦鲤弹幕变成：「施主，该转运的是你的作息。」然后甩了你一尾巴，甩出 5 灵石——它觉得你也不容易。',
          goldDelta: 5,
          hpDelta: -5,
        },
      },
      {
        id: 'catch',
        text: '捞起来！今晚锦鲤刺身！',
        check: { stat: 'spd', difficulty: 15 },
        hint: '敏捷检定 · 大不敬行为',
        onSuccess: {
          log: '锦鲤在空中连翻三个跟头求饶：「大哥！我给你内推渡劫名额！」你收了 45 灵石封口费把它放回去——鱼也要交 KPI。',
          goldDelta: 45,
        },
        onFail: {
          log: '你一头栽进放生池，惊起弹幕齐刷：「哈哈哈哈哈」。全宗门围观。社死，也是一种渡劫。',
          hpDelta: -8,
        },
      },
      {
        id: 'forward',
        text: '默默转发，不投币',
        onSuccess: {
          log: '你零成本参与玄学，转发不花钱，心安理得。这很修仙，也很你。',
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'xx_evt_ad',
    title: '识海弹窗：渡劫模拟器广告',
    spriteId: 'ev_blindbox',
    floors: [1, 2, 3],
    description:
      '你识海里弹出一条广告：「【渡劫模拟器·引流充血版】不下载，渡劫必挂！」右下角的关闭小叉正在以每 0.2 秒一次的频率随机移动，精准得像在挑衅。',
    codexLine: '识海广告，修仙界最后的顽疾。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'watch',
        text: '看广告 30 秒，领奖励',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 广告里还有广告',
        onSuccess: {
          log: '你盯着广告念完 30 秒台词（其中 25 秒是「下载就送绝世神功」）。奖励到账：25 灵石。悟性没涨，定力涨了。',
          goldDelta: 25,
          energyDelta: 15,
        },
        onFail: {
          log: '广告里插播广告，广告的广告里还有广告。回过神来半天没了，眼睛痛，识海痛，痛得很有层次。',
          hpDelta: -6,
        },
      },
      {
        id: 'close',
        text: '精准点击那个乱跑的小叉',
        check: { stat: 'spd', difficulty: 16 },
        hint: '敏捷检定 · 手速的尊严',
        onSuccess: {
          log: '小叉被你一把按住，发出不甘的「滴滴」声后消散，掉落 15 灵石——它这辈子的广告分红。',
          goldDelta: 15,
        },
        onFail: {
          log: '你点成了「下载」。识海里多出十七个修仙 APP，个个在后台偷跑灵气，卸载还要开通会员。',
          hpDelta: -7,
        },
      },
      {
        id: 'accept',
        text: '顺其自然，让广告念完',
        onSuccess: {
          log: '广告足足念了一炷香，主题从渡劫一路歪到「老祖同款核桃手串」。你居然听完了，甚至有点想买。',
          energyDelta: 8,
        },
      },
    ],
  },
  {
    id: 'xx_evt_farm',
    title: '隔壁宗门灵田夜袭',
    spriteId: 'xx_xijun',
    floors: [1, 2, 3],
    description:
      '月黑风高。隔壁宗门的灵田里，九千年份的「悟空白菜」泛着水灵灵的光。田埂立牌：「偷菜者罚砍柴百日」。而你，正好缺今晚的食材。',
    codexLine: '种田流的尽头，是偷菜流。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'steal',
        text: '摸黑进田，只偷三棵',
        check: { stat: 'spd', difficulty: 16 },
        hint: '敏捷检定 · 得手就跑',
        onSuccess: {
          log: '你偷了三棵白菜，还顺手把告示牌擦干净了。回炉炖了锅灵气白菜汤，鲜得眉毛都在打坐。',
          goldDelta: 30,
          healPercent: 0.1,
        },
        onFail: {
          log: '你刚拔起一棵，田里站起一个眼眶通红的师兄：「我的白菜！我浇了三千天水！你赔！」卷王的田，一草一木都有工时记录。',
          startBattleEnemyId: 'xx_xijun',
        },
      },
      {
        id: 'trade',
        text: '敲门问能不能用诚心换',
        check: { stat: 'def', difficulty: 12 },
        hint: '脸皮检定 · 社交牛*症发作',
        onSuccess: {
          log: '「用彩虹屁换白菜？」种田师兄愣了愣，收下你一句真诚到发腻的夸赞，塞给你两棵大白菜和一篮灵果。',
          goldDelta: 20,
        },
        onFail: {
          log: '他拒绝了，但看你态度诚恳，让你帮着浇了一个时辰的水。走的时候腰是酸的，心是静的。',
          hpDelta: -6,
          energyDelta: 10,
        },
      },
      {
        id: 'leave',
        text: '算了，回家吃泡面',
        onSuccess: {
          log: '你路过食堂，闻了闻别人炖的白菜味，居然饱了。精神胜利法，也是法。',
          energyDelta: 8,
        },
      },
    ],
  },

  // =====================================================================
  // F. 职场陷阱式整活陷阱（trap 池，可重复）
  // =====================================================================
  {
    id: 'xx_trap_meeting',
    title: '师尊临时叫你去开会',
    spriteId: 'xx_zhangmen',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    description:
      '传音玉简震动：「速来大殿，聊聊你的道途规划（无议程）。——师尊」。附言：「把你今天砍的柴也带上，本座要看看进度。」',
    codexLine: '无议程的道途规划会，唯一议程是画饼。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'endure',
        text: '硬抗：抱着柴进殿，听两小时',
        onSuccess: {
          log: '师尊从筑基讲到飞升，饼摞了三层。你一个字没记住，柴倒是抱出了感情。',
          hpDelta: -9,
        },
      },
      {
        id: 'dodge',
        text: '敏捷检定：先躲进藏经阁「闭关」',
        check: { stat: 'spd', difficulty: 14 },
        hint: '敏捷检定',
        onSuccess: {
          log: '你在藏经阁最深处摆了块「闭关勿扰」的木牌。师尊的信使找了三个时辰，最后得出结论：「这孩子，有道行。」',
          energyDelta: 12,
        },
        onFail: {
          log: '藏经阁的老爷爷一扫帚把你扫了出来：「闭关也要挑地方，小兔崽子。」师尊正好路过，把你拎进了大殿。',
          hpDelta: -7,
        },
      },
    ],
  },
  {
    id: 'xx_trap_kpi',
    title: '宗门季度 KPI 考核',
    spriteId: 'emo_rage',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    description:
      '执法堂全员出动，人手一块玉简：「本季度斩妖 KPI 公示：你，完成率 0%。备注：柴 88 斤（指标 99）。另问：你挂在山门的那句『莫欺少年穷』，算工时吗？」',
    codexLine: '修仙界 KPI 只看结果，不看你快哭了。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'endure',
        text: '硬抗：当场表演痛改前非',
        onSuccess: {
          log: '你含泪写下三千字检讨《我的道心去哪了》。执法堂长老很满意，扣的是你熬夜写检讨亏掉的血。',
          hpDelta: -7,
        },
      },
      {
        id: 'bs',
        text: '嘴炮检定：「我砍的每一刀，都有灵气颗粒度」',
        check: { stat: 'atk', difficulty: 17 },
        hint: '输出检定 · 黑话护体',
        onSuccess: {
          log: '长老听得云里雾里，深表赞许：「年轻人有颗粒度。KPI 给你调低些，别卷坏了身子——宗门讲究可持续发展。」',
          goldDelta: 15,
        },
        onFail: {
          log: '长老冷冷追问：「颗粒度多少目？」你卡壳了，被罚抄《考核细则》全文，一条都不能少。',
          hpDelta: -10,
        },
      },
    ],
  },
  {
    id: 'xx_trap_lei',
    title: '天劫提前预警',
    spriteId: 'xx_tianlei',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    description:
      '天空弹出红色预警：「【天道公告】本区域例行雷劫演练，请各位道友不要惊慌，也不要抬头。」你头顶的乌云已经开始蓄力，还挂着 60 秒倒计时。',
    codexLine: '天劫也要彩排，劈谁全看缘分。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'endure',
        text: '硬抗：原地结印，硬吃一道',
        onSuccess: {
          log: '你硬吃了一道小雷，头发根根立起，意外收获赛博朋克离子烫。道友连夜给你起了道号：炸毛真人。',
          hpDelta: -12,
        },
      },
      {
        id: 'dodge',
        text: '敏捷检定：闪进师姐的避雷伞下',
        check: { stat: 'spd', difficulty: 15 },
        hint: '敏捷检定',
        onSuccess: {
          log: '师姐的避雷伞「叮」地弹开，雷全劈在了伞上。她淡定收伞：「第六次了，请客。」你请了她一碗灵气奶茶，交情 +1。',
          healPercent: 0.05,
          energyDelta: 12,
        },
        onFail: {
          log: '你的冲刺路线被一群举着玉简自拍的锦鲤党挡死。雷落下来时，弹幕齐刷：「替他挡一下」——是让雷挡他，不是让他挡雷。',
          hpDelta: -9,
        },
      },
    ],
  },

  // =====================================================================
  // G. 可重复填充事件（保证事件格永不落空）
  // =====================================================================
  {
    id: 'xx_evt_filler_muyu',
    title: '山道旁的电子木鱼功德码',
    spriteId: 'it_muyu',
    floors: [1, 2, 3],
    repeatable: true,
    description:
      '山道旁立着一块功德二维码：「扫码敲木鱼，功德存云端，飞升时自动到账」。已有 999+ 道友敲过，功德排行榜实时滚动，第一名是掌门。',
    codexLine: '赛博功德入云端，飞升时自动到账。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'knock',
        text: '扫码敲一下（免费试敲）',
        onSuccess: {
          log: '「功德 +1。」玉简提示音清脆悦耳。你感觉自己身上的俗气，淡了那么一点点。',
          healPercent: 0.05,
        },
      },
      {
        id: 'pray',
        text: '上香（5 灵石，功德翻倍）',
        requiresGold: 5,
        hint: '花费 5 灵石',
        onSuccess: {
          log: '「功德 +66。」系统提示：您已跻身功德榜前 9999 名，与掌门的差距又缩短了一点点。',
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'xx_evt_filler_board',
    title: '宗门公告栏的匿名小作文',
    spriteId: 'icon_tea',
    floors: [1, 2, 3],
    repeatable: true,
    description:
      '公告栏贴着一张手写长文：《震惊！某合体老祖深夜偷偷修炼〈躺平养生功〉》。署名：「绝对不是掌门（认真脸）」。旁边已围了三层修士，人人手里一块玉简在抄。',
    codexLine: '修仙界的新闻自由，全靠匿名小作文。',
    world: 'world_xiuxian',
    choices: [
      {
        id: 'read',
        text: '挤进去看完，顺手转抄三份',
        onSuccess: {
          log: '你全文背诵，转抄三份：一份自己收藏，两份卖给黑市情报贩子。信息就是灵石，八卦就是硬通货。',
          goldDelta: 10,
        },
      },
      {
        id: 'leave',
        text: '不看，修仙要专注',
        onSuccess: {
          log: '你头也不回地走了。走出十步，你默默打开玉简搜索了同一篇八卦——专注，也是要有前提的。',
          energyDelta: 5,
        },
      },
    ],
  },
];

export const XIUXIAN_EVENTS: GameEventDef[] = ALL;
