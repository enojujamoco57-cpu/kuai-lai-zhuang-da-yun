// =============================================================================
// 位面三「日漫异世界・拒绝屠龙的勇者」剧情事件（29 个）
// -----------------------------------------------------------------------------
// 隐藏结局线 1【便利店线】：ik_evt_konbini_1(flag ik_konbini_met) → ik_evt_konbini_2(flag ik_konbini_ready)
//                              → ik_evt_maou_pre 解锁「和魔王合伙开便利店」（Boss 攻击 -50%）
// 隐藏结局线 2【泥头车线】：ik_evt_truck_1(flag ik_truck_seen) → ik_evt_truck_2(flag ik_truck_ready)
//                              → ik_evt_maou_pre 解锁「送魔王回地球打工」（Boss 血量 -50%）
// 心跳博弈 1【真假宝箱怪】：ik_evt_chests_1(押 flag ik_chest_bet_*) → ik_evt_chests_2(开箱：选对 rare 宝，选错宝箱怪)
// 心跳博弈 2【酒馆骰子】：ik_evt_dice_1(押 20/50/100) → ik_evt_dice_2(开盅，赢可进 ik_evt_dice_3 再赌一把，第二把输挨揍)
// =============================================================================

import type { GameEventDef } from '../engine/types';

const ALL: GameEventDef[] = [
  // =====================================================================
  // A. 魔王城堡王座前的最后抉择（Boss 门前）
  // =====================================================================
  {
    id: 'ik_evt_maou_pre',
    title: '魔王城堡王座前的最后抉择',
    spriteId: 'ik_boss_maou',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    description:
      '王座大厅的门在你面前。门缝里漏出泡面味和主机的运行声，里面传来断断续续的自言自语：「今天也不想营业……真的不想营业……要不要装个自动回复……」你还有最后一次准备的机会。',
    codexLine: '屠龙剧本翻到最后一页，写的是：请敲门预约。',
    world: 'world_isekai',
    choices: [
      {
        id: 'deal',
        text: '和魔王合伙开 24 小时便利店',
        requiresFlag: 'ik_konbini_ready',
        requiresRelic: 'ik_rel_konbini',
        hiddenByFlags: ['boss_ik_deal'],
        hint: '★ 隐藏结局线 · Boss 攻击 -50%',
        onSuccess: {
          log: '你把《24小时便利店加盟合同》从门缝塞了进去。里面沉默了十秒，传来撕胶带的声音和一句小声的「……开店要办营业执照吗」。社恐宅男大魔王的杀气，肉眼可见地变成了创业的热情。',
          setFlag: 'boss_ik_deal',
        },
      },
      {
        id: 'truck',
        text: '召唤大运泥头车，把魔王送回地球打工',
        requiresFlag: 'ik_truck_ready',
        requiresRelic: 'ik_rel_truck',
        hiddenByFlags: ['boss_ik_truck'],
        hint: '★ 真结局线 · Boss 血量 -50%',
        onSuccess: {
          log: '你踩下油门。泥头车撞开王座大门，车斗里躺着目瞪口呆的大魔王。「目的地：地球，电子厂，包吃住，双休。」魔王系好安全带，竟有一丝期待。',
          setFlag: 'boss_ik_truck',
        },
      },
      {
        id: 'fight',
        text: '踹门开战！',
        hint: '进入 Boss 战',
        onSuccess: {
          log: '你一脚踹开了王座之门。大魔王吓得钻进被炉，又慢吞吞爬出来：「打、打架可以……请不要一边打一边看着我。」',
          startBattleEnemyId: 'ik_boss_maou',
        },
      },
      {
        id: 'prepare',
        text: '再准备一下（回到地图）',
        onSuccess: { log: '你退出门厅，深吸一口气。门后传来小心翼翼的确认：「那个……勇者走了吗？」' },
      },
    ],
  },

  // =====================================================================
  // B1. 便利店线：深夜来买泡面的大魔王（起点）
  // =====================================================================
  {
    id: 'ik_evt_konbini_1',
    title: '深夜来买泡面的大魔王',
    spriteId: 'ev_vending',
    floors: [1],
    description:
      '新手村唯一一家便利店的深夜。一个戴着兜帽、鬼鬼祟祟的高个子在泡面货架前蹲了半小时，嘴里念叨「杯面……还是袋面……这是地狱难度……」。你认出了那个兜帽——魔王城堡的限定周边。',
    codexLine: '魔王征服世界的第一步：先想清楚今晚吃哪个口味的泡面。',
    world: 'world_isekai',
    choices: [
      {
        id: 'help',
        text: '帮他选：「经典口味，永远的神。」',
        onSuccess: {
          log: '「经典口味……原来如此，是经过市场验证的王者吗！」兜帽下的眼睛亮了。他压低声音：「我是谁不重要。记住，深夜的便利店，是社恐的圣域。」你和他的缘分，从此结下了。',
          setFlag: 'ik_konbini_met',
          energyDelta: 15,
        },
      },
      {
        id: 'pretend',
        text: '假装没看见，专心挑自己的关东煮',
        onSuccess: {
          log: '你专心挑关东煮。结账时收银员小声说：「刚才那位是常客，每周三都来，只买泡面，还以为戴个兜帽没人认得出他。」出门时你发现袋子里多了一串炸鸡——「……多拿的。」不知谁补的一句。',
          setFlag: 'ik_konbini_met',
          goldDelta: 10,
          healPercent: 0.05,
        },
      },
      {
        id: 'scare',
        text: '大喊：「魔王！！」',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50%',
        onSuccess: {
          log: '他吓得原地消失，只留下一地泡面和一个摔开的钱袋。社恐的瞬移，比龙还快。你默默把金币捡好，算作惊吓赔偿金。',
          setFlag: 'ik_konbini_met',
          goldDelta: 30,
        },
        onFail: { log: '他「皮哟」一声弹飞了整排货架，泡面雨把你埋了。社恐受惊时的反击，是纯物理的。', hpDelta: -6 },
      },
    ],
  },

  // =====================================================================
  // B2. 便利店线：打工人的魔王，魔王的打工梦（需 ik_konbini_met）
  // =====================================================================
  {
    id: 'ik_evt_konbini_2',
    title: '打工人的魔王，魔王的打工梦',
    spriteId: 'ev_takeout',
    floors: [2],
    requiresFlags: ['ik_konbini_met'],
    description:
      '商店街拐角，那个兜帽魔王蹲在便利店后门，跟打工店员倒苦水：「魔王城的 KPI 是『征服世界』，可我连早会都不敢主持……你上界打工累吗？」他余光瞥到你，整个人僵成了泡面。',
    codexLine: '魔王和勇者的第二次会面，聊的是时薪。',
    world: 'world_isekai',
    choices: [
      {
        id: 'partner',
        text: '「不如……我们合伙开一家便利店？」',
        onSuccess: {
          log: '魔王的眼眶湿了：「你是第一个不喊打喊杀、跟我聊事业规划的人。」他掏出一份皱巴巴的《魔王城商圈可行性报告》，边角全是画的星。你收下了加盟合同——屠龙剧本，先翻篇了。',
          grantItemId: 'ik_rel_konbini',
          setFlag: 'ik_konbini_ready',
          energyDelta: 20,
        },
      },
      {
        id: 'comfort',
        text: '递给他一串炸鸡：「辛苦了。」',
        onSuccess: {
          log: '他咬着炸鸡哭了出来：「呜……上界加班五年，转生还要征服世界，谁问过我想不想……」哭完，他把加盟合同拍在你手里：「拿着。等我哪天鼓起勇气，一起开店。」',
          grantItemId: 'ik_rel_konbini',
          setFlag: 'ik_konbini_ready',
          healPercent: 0.1,
        },
      },
      {
        id: 'expose',
        text: '当场掏出勇者剧本对着他念',
        check: { stat: 'atk', difficulty: 22 },
        hint: '输出检定',
        onSuccess: {
          log: '你念到第三行「勇者當場掏出聖劍」，魔王已经吓晕了过去。你从他的围裙口袋里翻出了加盟合同，和一张「全勤奖 300 金币」的工资条——比起屠龙，他果然更怕旷工。',
          grantItemId: 'ik_rel_konbini',
          setFlag: 'ik_konbini_ready',
          goldDelta: 30,
        },
        onFail: { log: '剧本念到一半，他启动了社恐最终奥义「三秒遁地」。紧接着商店街的魔王军巡逻队闻声赶到，你抱头跑了三条街。', hpDelta: -8 },
      },
    ],
  },

  // =====================================================================
  // B3. 泥头车线：新手村门口的陌生重卡（起点）
  // =====================================================================
  {
    id: 'ik_evt_truck_1',
    title: '新手村门口的陌生重卡',
    spriteId: 'truck',
    floors: [1],
    description:
      '新手村门口停着一辆眼熟的重卡，车头三个大字在夕阳下闪闪发光：「大——运——」。车斗印着一行小字：「此车负责把有缘人创飞到异世界，准点发车，绝不迟到」。驾驶座上没有人，钥匙插在点火孔里，发动机还是热的。',
    codexLine: '每个异世界人的命运齿轮，都是同一辆车转起来的。',
    world: 'world_isekai',
    choices: [
      {
        id: 'touch',
        text: '摸了摸车头：「老熟人啊。」',
        onSuccess: {
          log: '喇叭「叭」地响了一声，像在打招呼。仪表盘闪过一行字：「检测到老客户，欢迎回锅……啊不，欢迎回来。」你顺手在车斗里捡到一包上界带来的辣条。',
          setFlag: 'ik_truck_seen',
          goldDelta: 15,
          healPercent: 0.05,
        },
      },
      {
        id: 'honk',
        text: '按三声喇叭试试',
        onSuccess: {
          log: '三声喇叭过后，全村的鸡开始打鸣。一张纸条从车窗缝里滑出来：「按 3 声 = 预约科目一考试。恭喜你，已自动报名。」',
          setFlag: 'ik_truck_seen',
          energyDelta: 15,
        },
      },
      {
        id: 'steal',
        text: '歪心思：把车开走',
        check: { stat: 'luck', difficulty: 0.3 },
        hint: '运气检定 30%',
        onSuccess: {
          log: '你刚踩油门，车载广播就响了：「检测到未授权驾驶者。本次创飞目的地：新手村原点。」车自己倒车，把你轻轻放回村口，雨刮器还夹给你 20 金币：「打车费。」',
          setFlag: 'ik_truck_seen',
          goldDelta: 20,
        },
        onFail: {
          log: '你被方向盘弹飞，正好落进猪圈，全村人都看见了。这很异世界。不过混了个整车脸熟。',
          setFlag: 'ik_truck_seen',
          hpDelta: -6,
        },
      },
    ],
  },

  // =====================================================================
  // B4. 泥头车线：大运驾校异界分校（需 ik_truck_seen）
  // =====================================================================
  {
    id: 'ik_evt_truck_2',
    title: '大运驾校异界分校',
    spriteId: 'truck',
    floors: [2],
    requiresFlags: ['ik_truck_seen'],
    description:
      '那辆大运重卡停在魔王城前的空地上，车斗改成了驾驶学校，横幅迎风招展：「大运驾校异界分校 · 科目二全靠撞 · 包教包会不包活」。一个只穿反光背心的骷髅教练敲了敲你的车窗：「上次见过你。上车，考试。」',
    codexLine: '科目二的恐惧，是跨位面通用语言。',
    world: 'world_isekai',
    choices: [
      {
        id: 'exam',
        text: '考驾照：倒车入库（用撞的）',
        check: { stat: 'spd', difficulty: 22 },
        hint: '敏捷检定',
        onSuccess: {
          log: '你一脚油门精准撞进库里，秒表停在一秒半。骷髅教练鼓掌（咯咯作响）：「满分！你天生就该吃这碗饭。」《大运重卡驾驶证》啪地盖了个骷髅头公章。',
          grantItemId: 'ik_rel_truck',
          setFlag: 'ik_truck_ready',
          energyDelta: 20,
        },
        onFail: { log: '你把一个库撞成了两个库。教练扶正了自己的头骨：「扣 100 分，但精神可嘉。」你没敢要补考通知，溜了。', hpDelta: -8 },
      },
      {
        id: 'shortcut',
        text: '掏 30 异界金币买「包过套餐」',
        requiresGold: 30,
        hint: '花费 30 异界金币 · 稳过',
        onSuccess: {
          log: '骷髅教练收起钱，在表格上写下「已通过（人情）」，然后递给你驾照：「规矩我懂。开泥头车的，都是自己人。」',
          grantItemId: 'ik_rel_truck',
          setFlag: 'ik_truck_ready',
        },
      },
      {
        id: 'refuse',
        text: '「我是勇者，我不学开车」',
        onSuccess: {
          log: '骷髅教练耸了耸肩：「行吧。上一个这么说的人，现在在隔壁修仙界开飞剑驾校，科三挂了七次。」你挥手告别，总觉得错过了一条致富路。',
        },
      },
    ],
  },

  // =====================================================================
  // C1. 心跳博弈：真假宝箱怪三选一（下注）
  // =====================================================================
  {
    id: 'ik_evt_chests_1',
    title: '真假宝箱怪三选一',
    spriteId: 'ev_chests',
    floors: [1, 2, 3],
    description:
      '地牢里并排蹲着三只宝箱。左边的微微出汗，锁孔里隐约长着一排小牙；中间的落满了灰，贴着一张褪色的「欢迎光临」贴纸；右边的箱盖缝里，传出有节奏的「皮哟……皮哟……」呼吸声。每只箱子都敞着一条缝，像在期待什么。',
    codexLine: '宝箱怪的最高境界，是让勇者患上海量开箱恐惧症。',
    world: 'world_isekai',
    choices: [
      {
        id: 'bet_left',
        text: '就赌左边的宝箱',
        hint: '线索：它在出汗，锁孔还会长牙',
        onSuccess: {
          log: '你把手放上左箱。「咔。」箱盖下传来一声吞咽的声音——但你可以反悔，开箱之前一切都不算数。你站到了左箱面前。',
          setFlag: 'ik_chest_bet_left',
          nextEventId: 'ik_evt_chests_2',
        },
      },
      {
        id: 'bet_mid',
        text: '就赌中间的宝箱',
        hint: '线索：落灰、有贴纸，像正经二手货',
        onSuccess: {
          log: '你敲了敲中箱，回声实诚，一张「欢迎光临」贴纸翘起了边。开箱之前一切都不算数，但你心里已经有一半答案了。',
          setFlag: 'ik_chest_bet_mid',
          nextEventId: 'ik_evt_chests_2',
        },
      },
      {
        id: 'bet_right',
        text: '就赌右边的宝箱',
        hint: '线索：它在打呼，声中带「皮哟」',
        onSuccess: {
          log: '你贴到右箱缝上听了听，呼吸声突然停了——它发现自己被发现了。将计就计，你站到了右箱面前。',
          setFlag: 'ik_chest_bet_right',
          nextEventId: 'ik_evt_chests_2',
        },
      },
      {
        id: 'leave',
        text: '一个都不赌，捂住钱包撤退',
        onSuccess: { log: '你捂着钱包绕开三只箱子。背后传来三声整齐的叹气，连宝箱怪都觉得你不 give 面子。' },
      },
    ],
  },

  // =====================================================================
  // C2. 心跳博弈：开箱瞬间，幻灭还是暴富
  // =====================================================================
  {
    id: 'ik_evt_chests_2',
    title: '开箱瞬间，幻灭还是暴富',
    spriteId: 'ev_chests',
    floors: [1, 2, 3],
    description:
      '手心冒汗。出汗会喘的、贴纸落灰的、呼吸带皮哟的——三条线索在你脑子里打架。全场的地牢都安静了，就等你掀开箱盖的那一下。',
    codexLine: '开箱前人人都是赌神，开箱后人人都是哲学家。',
    world: 'world_isekai',
    choices: [
      {
        id: 'open_left',
        text: '开箱！（你押的是左箱）',
        requiresFlag: 'ik_chest_bet_left',
        hiddenByFlags: ['ik_chest_bet_mid', 'ik_chest_bet_right'],
        onSuccess: {
          log: '左边宝箱「哇」地张开满口獠牙：「恭喜！你是本季度第 666 位开箱者！奖品是我！」',
          startBattleEnemyId: 'ik_mimic',
        },
      },
      {
        id: 'open_mid',
        text: '开箱！（你押的是中箱）',
        requiresFlag: 'ik_chest_bet_mid',
        hiddenByFlags: ['ik_chest_bet_left', 'ik_chest_bet_right'],
        onSuccess: {
          log: '中箱缓缓开启，金光洒了你一脸！里面躺着一件被灰盖住的宝物，还压着一张手写标签：「二手，九成新，诚心要，便宜卖。」真正的宝箱，朴实无华。',
          grantRandomItem: { minRarity: 'rare' },
          goldDelta: 20,
        },
      },
      {
        id: 'open_right',
        text: '开箱！（你押的是右箱）',
        requiresFlag: 'ik_chest_bet_right',
        hiddenByFlags: ['ik_chest_bet_left', 'ik_chest_bet_mid'],
        onSuccess: {
          log: '右箱盖弹开，里面是一只戴着宝箱壳的史莱姆：「皮哟！（翻译：你怎么知道我在里面？！）」它羞愤地弹了起来，跟你拼了。',
          startBattleEnemyId: 'ik_mimic',
        },
      },
      {
        id: 'watch',
        text: '围观老勇者开箱（保平安）',
        hiddenByFlags: ['ik_chest_bet_left', 'ik_chest_bet_mid', 'ik_chest_bet_right'],
        onSuccess: {
          log: '一位满级老勇者路过，随手开了中间那只，捞出宝物就走，深藏功与名。三只箱子集体沉默。你默默记下了这个选址。',
          energyDelta: 10,
        },
      },
    ],
  },

  // =====================================================================
  // C3. 心跳博弈：酒馆骰子豪赌（押注）
  // =====================================================================
  {
    id: 'ik_evt_dice_1',
    title: '酒馆骰子豪赌',
    spriteId: 'ev_dice',
    floors: [1, 2, 3],
    description:
      '冒险者酒馆的角落，一个独眼哥布林摇着骰盅：「来来来！骰神在上，押大小！今晚的庄家刚输了三把，正是下手的好时机！」桌上散落着几枚骰子，还有一条已经输掉的裤衩。',
    codexLine: '骰子桌上没有勇者，只有「下一把会赢」的人。',
    world: 'world_isekai',
    choices: [
      {
        id: 'bet_20',
        text: '押 20 异界金币：小赌怡情',
        requiresGold: 20,
        hint: '花费 20 异界金币 · 开盅定胜负',
        onSuccess: {
          log: '你把 20 金币拍在桌心。全酒馆瞬间安静，哥布林咧嘴一笑：「有意思。开盅之前，谁也不能反悔。」',
          setFlag: 'ik_dice_bet_20',
          nextEventId: 'ik_evt_dice_2',
        },
      },
      {
        id: 'bet_50',
        text: '押 50 异界金币：有点上头',
        requiresGold: 50,
        hint: '花费 50 异界金币 · 开盅定胜负',
        onSuccess: {
          log: '你把 50 金币推到桌心，酒馆里响起一片「哦——」。独眼哥布林的眼罩都滑了：「这位勇者，有点东西。」',
          setFlag: 'ik_dice_bet_50',
          nextEventId: 'ik_evt_dice_2',
        },
      },
      {
        id: 'bet_100',
        text: '押 100 异界金币：梭哈！',
        requiresGold: 100,
        hint: '花费 100 异界金币 · 开盅定胜负',
        onSuccess: {
          log: '你把 100 金币整个推了出去。角落里弹吉他的吟游诗人当场停弦记词，酒馆老板默默把你的名字写上了「信用客户」黑板。',
          setFlag: 'ik_dice_bet_100',
          nextEventId: 'ik_evt_dice_2',
        },
      },
      {
        id: 'watch',
        text: '只围观，不押注',
        onSuccess: { log: '你倚着柱子看了十把。总结出一条规律：赢的人都在喊「最后一一把」，输的人都在喊「就差一点」。你捂紧了钱包，感觉省下了一个亿。', energyDelta: 10 },
      },
    ],
  },

  // =====================================================================
  // C4. 心跳博弈：开盅（赢双倍或赔掉本金）
  // =====================================================================
  {
    id: 'ik_evt_dice_2',
    title: '开盅！命运的骰子',
    spriteId: 'ev_dice',
    floors: [1, 2, 3],
    description:
      '骰盅在哥布林手里摇出残影，「咔」地扣在桌上。全酒馆的人都围了过来，酒保暂停了续杯，吟游诗人把琴拉到了最高音。现在，是命运的回合。',
    codexLine: '骰盅扣下的声音，是异世界最贵的心跳。',
    world: 'world_isekai',
    choices: [
      {
        id: 'open_20',
        text: '开盅！（你押的是 20）',
        requiresFlag: 'ik_dice_bet_20',
        hiddenByFlags: ['ik_dice_bet_50', 'ik_dice_bet_100'],
        check: { stat: 'luck', difficulty: 0.65 },
        hint: '运气检定 65% · 赢拿双倍，输赔掉本金',
        onSuccess: {
          log: '骰子停在大的那面！哥布林含泪推出双倍金币。你收钱的手都在发光，邻桌的大叔当场拜你为「骰神首席大弟子」。',
          goldDelta: 35,
          setFlag: 'ik_dice_r2',
          nextEventId: 'ik_evt_dice_3',
        },
        onFail: { log: '骰子停在小的那面。本金被骰盅吸走的那一刻，你听见它发出了一声满足的「咕」。哥布林安慰你：「骰神今天没看着你。」', energyDelta: -5 },
      },
      {
        id: 'open_50',
        text: '开盅！（你押的是 50）',
        requiresFlag: 'ik_dice_bet_50',
        hiddenByFlags: ['ik_dice_bet_20', 'ik_dice_bet_100'],
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 赢拿双倍，输赔掉本金',
        onSuccess: {
          log: '骰盅揭开——全场「卧*」声浪掀翻屋顶！你抱着双倍金币摆了个胜利姿势，被吟游诗人写进了今晚的即兴弹唱。',
          goldDelta: 85,
          setFlag: 'ik_dice_r2',
          nextEventId: 'ik_evt_dice_3',
        },
        onFail: { log: '骰子停在了最小的那一面。哥布林把你那一小堆金币扫走时，动作温柔得像在安慰。你的裤衩还在，但心凉了半截。', energyDelta: -5 },
      },
      {
        id: 'open_100',
        text: '开盅！（你押的是 100）',
        requiresFlag: 'ik_dice_bet_100',
        hiddenByFlags: ['ik_dice_bet_20', 'ik_dice_bet_50'],
        check: { stat: 'luck', difficulty: 0.35 },
        hint: '运气检定 35% · 赢拿双倍，输赔掉本金',
        onSuccess: {
          log: '时间变慢了。骰子滚了两圈，停在了最大的一面！哥布林盯着你看了三秒，掏出全部家当推给你：「拿着。庄家输了三把，今晚第四把，认了。」',
          goldDelta: 160,
          setFlag: 'ik_dice_r2',
          nextEventId: 'ik_evt_dice_3',
        },
        onFail: { log: '骰子停下的瞬间，你听到了金币排着队离开的声音。哥布林破天荒地请你喝了一杯：「百金买断今晚的酒馆话题，值。」你：……谢谢？', energyDelta: -5 },
      },
      {
        id: 'sneak_away',
        text: '借口去厕所，从此消失',
        check: { stat: 'spd', difficulty: 18 },
        hint: '敏捷检定 · 开盅前跑路',
        onSuccess: {
          log: '你从厕所的窗户翻了出去，动作丝滑得不像第一次。身后酒馆里传来哥布林的咆哮：「那个押注的！骰子还欠他一次开盅呢——」',
          energyDelta: 15,
        },
        onFail: { log: '你被保安从厕所门缝里拎了出来。虽是虚惊一场，但你在全酒馆的注视下坐回了座位，屁股底下全是针。', hpDelta: -8 },
      },
    ],
  },

  // =====================================================================
  // C5. 心跳博弈：第二把，翻倍还是走人
  // =====================================================================
  {
    id: 'ik_evt_dice_3',
    title: '骰神的第二次注视',
    spriteId: 'ev_dice',
    floors: [1, 2, 3],
    requiresFlags: ['ik_dice_r2'],
    description:
      '你刚把赢来的金币收好，整个酒馆突然安静。独眼哥布林缓缓摘下眼罩，露出另一只完整的眼睛：「客人，赢了钱就走，是会遭骰神嫉恨的。翻倍——还是落袋？」',
    codexLine: '赌狗的尽头，是把「再来一把」听成命运的召唤。',
    world: 'world_isekai',
    choices: [
      {
        id: 'double',
        text: '翻倍：把赢来的全押上！',
        check: { stat: 'luck', difficulty: 0.4 },
        hint: '运气检定 40% · 输了挨揍',
        onSuccess: {
          log: '骰盅揭开——又是大的！全酒馆爆发出今晚第二声「卧*」。哥布林心服口服，额外奉上庄家小费：「骰神今晚认你当干儿子了。」',
          goldDelta: 80,
          grantRandomItem: { minRarity: 'rare' },
        },
        onFail: {
          log: '骰子停在了最小的一面。两个牛头人保安把你抬起来，朝着酒馆大门——平拍出去。经典款挨揍，一点新意都没有，但很疼。',
          hpDelta: -12,
        },
      },
      {
        id: 'cash_out',
        text: '落袋为安：转身就走',
        onSuccess: {
          log: '你顶着全酒馆「切——」的鄙视走出大门。骰神在你身后轻轻说了句：「智者。」今晚你睡得特别香。',
          healPercent: 0.1,
          energyDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // D1. 极稀有招募：城墙外躺平的红魔族少女
  // =====================================================================
  {
    id: 'ik_evt_megumin',
    title: '城墙外躺平的红魔族少女',
    spriteId: 'cp_megumin',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['ik_megumin_recruited'],
    description:
      '城墙外，一个披红斗篷的少女呈大字型躺在坡上，帽檐盖着脸。「爆裂魔法今天也已经用过了……一天一发，用完就是废物时间……」她侧头看到你，「哼，勇者吗。要见识红魔族第一天才的话，明天请早。」',
    codexLine: '一天一发，一发入魂，入魂之后原地躺平。',
    world: 'world_isekai',
    choices: [
      {
        id: 'recruit',
        text: '「加入我吧！我队里正缺一个大招担当」',
        hint: '★ 极稀有跟班 · 一天一发爆裂魔法',
        onSuccess: {
          log: '少女弹了起来，斗篷哗啦作响：「哦？哦哦？！眼光不错嘛！红魔族第一天才·惠惠，就大发慈悲陪你屠个龙吧！爆裂魔法，是浪漫！」她在队伍登记表上签名的字，比魔法阵还花哨。',
          recruitCompanion: 'megumin',
          setFlag: 'ik_megumin_recruited',
          energyDelta: 20,
        },
      },
      {
        id: 'decline',
        text: '「一天一发，产能有点低……」婉拒',
        onSuccess: {
          log: '「哼、哼！你会后悔的！」她翻了个身继续躺。临走时她往你手里塞了张「红魔族炫酷点名卡」：「拿着！本村会员卡，打九折！」不知道打了什么折，但心意收到了。',
          goldDelta: 15,
          energyDelta: 10,
        },
      },
    ],
  },

  // =====================================================================
  // D2. 极稀有招募：教堂门口卖艺的蓝发女神
  // =====================================================================
  {
    id: 'ik_evt_aqua',
    title: '教堂门口卖艺的蓝发女神',
    spriteId: 'cp_aqua',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['ik_aqua_recruited'],
    description:
      '教堂门口，一位蓝发「女神」正对路人表演「神圣之水变烟花」，纸箱里躺着三枚铜币和一角露出来的欠条：「水之女神街头巡演，打赏随意，接债勿扰」。她看到你，眼睛瞬间亮得像看到了行走的花呗。',
    codexLine: '女神的神性有多高，取决于观众的钱包有多厚。',
    world: 'world_isekai',
    choices: [
      {
        id: 'recruit',
        text: '「跟我走吧，管吃管住，不用还债」',
        hint: '★ 极稀有跟班 · 欠债一亿的废柴水之女神',
        onSuccess: {
          log: '女神当场表演了一个原地消失又闪现到你身后的绝技：「成交！从今天起，你就是水之女神唯一认证的代理人！」她打包行李只花了两秒——因为全部家当就一条围巾。',
          recruitCompanion: 'aqua',
          setFlag: 'ik_aqua_recruited',
          healPercent: 0.1,
        },
      },
      {
        id: 'decline',
        text: '放下一枚铜币打赏，然后快步离开',
        onSuccess: {
          log: '你丢下一枚铜币。女神感动得当场唱了一段《女神的祝福》（跑调版），祝福竟然真的生效了。你快步离开，身后传来她对着新路人复述的吆喝声：「打赏随意——」',
          healPercent: 0.1,
          energyDelta: 10,
        },
      },
    ],
  },

  // =====================================================================
  // E1. 民宅与神殿的罐子海（砸罐子老梗）
  // =====================================================================
  {
    id: 'ik_evt_jars',
    title: '民宅门口的罐子海',
    spriteId: 'it_ik_shard',
    floors: [1],
    description:
      '新手村的民宅前摆着一整排罐子，里面若有若无地闪着金光。房东大娘抱着手臂站在一边，眼神明明白白：「砸吧。我知道你想砸，全世界都知道你想砸。」',
    codexLine: '异世界物权法第一条：罐子生来就是给勇者砸的。',
    world: 'world_isekai',
    choices: [
      {
        id: 'bare',
        text: '徒手开砸',
        check: { stat: 'atk', difficulty: 14 },
        hint: '输出检定',
        onSuccess: { log: '咔嚓！金币溅了一地。大娘点点头：「好手法，一看就是科班出身。」', goldDelta: 25 },
        onFail: { log: '第一罐里飞出一只马蜂窝。异世界的罐子里什么都有，包括地形杀。', hpDelta: -6 },
      },
      {
        id: 'license',
        text: '出示《勇者砸罐许可证》，合法洗劫',
        requiresRelic: 'ik_rel_jar',
        hint: '★ 遗物解锁 · 持证上岗',
        onSuccess: {
          log: '证件一亮，大娘立正敬礼：「持证勇者请！」你连砸十八罐，捡到金币、捡到罐子碎片，还收到大娘塞的一颗溏心蛋。带编制的打砸，就是体面。',
          grantItemId: 'ik_eq_shard',
          goldDelta: 30,
          healPercent: 0.1,
        },
      },
      {
        id: 'restrain',
        text: '忍住不砸（反常理操作）',
        onSuccess: {
          log: '你背着手走开了。身后传来大娘失望的叹息和罐子们整齐的一声「哦……」。听说这个村子因为太久没被勇者砸罐，后来申遗成功了。',
          energyDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // E2. 村长发布的勇者剧本
  // =====================================================================
  {
    id: 'ik_evt_script',
    title: '村长发布的勇者剧本',
    spriteId: 'hero',
    floors: [1],
    description:
      '村长把一本厚厚的剧本拍在你手里：《勇者屠龙标准流程（新手适用版）》。第一页写着：「第一章，离别。请对着夕阳说『我一定会回来的』，村口大妈会负责鼓掌。」',
    codexLine: '屠龙是 KPI，煽情是流程，夕阳是标配。',
    world: 'world_isekai',
    choices: [
      {
        id: 'follow',
        text: '照剧本演：对着夕阳念台词',
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '运气检定 60%',
        onSuccess: {
          log: '你念完台词，夕阳准时烧红，大妈的掌声恰到好处，连风都很给面子地掀起了你的披风。村长含泪掏出了出发经费：「有天分啊你。」',
          goldDelta: 40,
          energyDelta: 15,
        },
        onFail: { log: '你刚开口，夕阳被云盖了。大妈咳嗽了两声，村长翻着剧本小声说：「这段 NG 了，重来要加钱。」', hpDelta: -5 },
      },
      {
        id: 'tear',
        text: '把剧本撕了：「我的剧本我自己写」',
        onSuccess: {
          log: '纸页纷飞里，全村人安静地看着你。三秒后，村长掏出备份：「没事，有电子版。勇者有个性是好事，宣传点 +1。」当晚，村口多了一尊你的雕塑：撕剧本状。',
          energyDelta: 20,
        },
      },
      {
        id: 'negotiate',
        text: '跟村长谈片酬',
        check: { stat: 'atk', difficulty: 18 },
        hint: '输出检定',
        onSuccess: {
          log: '你引用了「行业寒冬」「龙难屠」「跨位面艺人价格倒挂」三个论点。村长擦着汗把经费从 20 提到 50：「行业里像你这么能说的，都去当魔王的军师了。」',
          goldDelta: 50,
        },
        onFail: {
          log: '村长微笑着听完，在剧本上圈了一行字给你看：「第四章：谈崩片酬的勇者，会被村民笑话三天。」当晚你在酒馆听到了三个不同版本的笑话。',
          hpDelta: -5,
        },
      },
    ],
  },

  // =====================================================================
  // E3. 冒险者公会的等级测评
  // =====================================================================
  {
    id: 'ik_evt_guild',
    title: '冒险者公会的等级测评',
    spriteId: 'it_ik_bronze',
    floors: [1, 2],
    description:
      '公会窗口前，测评水晶球闪着蓝光。接待员面无表情：「手放上去，水晶会诚实地显示您的等级。上一位勇者测出来是『F-』，水晶还播放了一段嘲讽语音——这是增值服务，关不掉。」',
    codexLine: '水晶球从不撒谎，它只是有时候嘴太脏。',
    world: 'world_isekai',
    choices: [
      {
        id: 'test',
        text: '把手放上水晶球，正面硬测',
        check: { stat: 'atk', difficulty: 16 },
        hint: '输出检定',
        onSuccess: {
          log: '水晶球闪出耀眼的金光：「评定：C+！建议走屠龙专线！」接待员第一次抬起了眼皮：「有点东西。」她递给你一块公会铜牌，附带一句「别骄傲，C+ 在魔王城算路过的」。',
          grantItemId: 'ik_eq_bronze',
        },
        onFail: {
          log: '水晶球闪了三下，蹦出两个字母：F。然后开始循环播放嘲讽语音：「这就是勇者？这就是勇者？」你花了 10 金币买断版权才让它闭嘴。',
          goldDelta: -10,
          hpDelta: -5,
        },
      },
      {
        id: 'backdoor',
        text: '塞 30 异界金币「加快审核」',
        requiresGold: 30,
        hint: '花费 30 异界金币',
        onSuccess: {
          log: '接待员熟练地把金币扫进抽屉，水晶球「配合地」闪出金光：「评定：B-！服务费另计。」你拿到了铜牌，和一套「保过」的心照不宣。',
          grantItemId: 'ik_eq_bronze',
        },
      },
      {
        id: 'skip',
        text: '「我不测，我怕它说我坏话」',
        onSuccess: {
          log: '接待员露出今天第一个笑容：「明智。水晶球上周把一位 S 级剑圣评成了『中二晚期』，公会赔了好几百。」你转身离开时，水晶球在你背后小声说：「胆小鬼。」',
          energyDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // E4. 拦路的中二魔王军干部
  // =====================================================================
  {
    id: 'ik_evt_chuuni',
    title: '拦路的中二魔王军干部',
    spriteId: 'ik_chuuni',
    floors: [2],
    description:
      '一名披黑斗篷的干部挡在路中央，右手死死捂着左眼：「哼……终于来了吗，被选中的愚者。吾之右眼早已封印邪龙，此刻它正躁动不安——你，可敢与吾对话三回合？」路人纷纷绕道，假装不认识他。',
    codexLine: '他的右眼里封印着邪龙，左手里攥着月薪 250 金币的工资条。',
    world: 'world_isekai',
    choices: [
      {
        id: 'battle',
        text: '嘴炮对线：台词含金量对决',
        check: { stat: 'atk', difficulty: 25 },
        hint: '输出检定',
        onSuccess: {
          log: '你连发三段：「此乃深渊凝视之刻」「星辰皆为注脚」「而你是被省略的那一行」。他浑身颤抖，单膝跪地：「这个中二浓度……请务必收我为徒！」临走前他硬塞给你一笔「拜师礼」。',
          goldDelta: 30,
          energyDelta: 30,
        },
        onFail: { log: '你的台词卡壳了。他仰天大笑：「哈哈哈！凡人的词汇量！」他的右眼封印没解开，你的精神先掉了一半。', hpDelta: -10 },
      },
      {
        id: 'praise',
        text: '顺着夸：「您右眼的封印，真美。」',
        check: { stat: 'luck', difficulty: 0.65 },
        hint: '运气检定 65%',
        onSuccess: {
          log: '他红着脸后退半步：「咳！你、你很有眼光！」他从怀里掏出津贴袋塞给你：「这是对鉴赏力的嘉奖。别传出去，尤其别告诉人事部。」',
          goldDelta: 25,
        },
        onFail: {
          log: '夸得太用力，他以为你在嘲讽，当场解锁「右眼封印·第一阶段」——其实只是摘了隐形眼镜。你被溅了一脸眼药水。',
          hpDelta: -8,
        },
      },
      {
        id: 'fight',
        text: '不想对线，直接开打',
        onSuccess: {
          log: '「哦？跳过对话直接进入战斗回合？有点意思。」他斗篷一甩，摆好了架势。',
          startBattleEnemyId: 'ik_chuuni',
        },
      },
    ],
  },

  // =====================================================================
  // E5. 史莱姆养殖场招工
  // =====================================================================
  {
    id: 'ik_evt_slime_farm',
    title: '史莱姆养殖场招工',
    spriteId: 'ik_slime',
    floors: [1, 2],
    description:
      '路边的养殖场挂着招牌：「招勇者兼职：撸史莱姆，日结」。围裙大叔搓着手：「皮哟皮哟地撸，撸得它们开心，凝胶品质才好。干不干？风险自担——它们有时候会开心过头。」',
    codexLine: '异世界基础产业：撸史莱姆，日结，周休七天（因为没人干）。',
    world: 'world_isekai',
    choices: [
      {
        id: 'pet',
        text: '认真撸史莱姆（上岗培训版）',
        check: { stat: 'spd', difficulty: 15 },
        hint: '敏捷检定',
        onSuccess: {
          log: '你撸出了七种手法，史莱姆们集体「皮哟——」地唱起了歌。大叔感动地结了双倍工资：「你是十年来第一个没把它们撸爆的！」',
          goldDelta: 30,
          energyDelta: 15,
        },
        onFail: { log: '你手法太重，最大那只史莱姆「啵」地炸开了。全场史莱姆哀悼三秒，然后集体弹射攻击。', hpDelta: -8 },
      },
      {
        id: 'adopt',
        text: '领养一只当宠物',
        onSuccess: {
          log: '大叔挑了最圆的一只给你：「这只叫皮皮，优点是乖，缺点是饿了自己会变小。」皮皮「皮哟」了一声，在你递过去的瓶子里安了家。',
          grantItemId: 'ik_rel_slime',
        },
      },
      {
        id: 'squeeze',
        text: '直接榨凝胶卖钱（黑心版）',
        check: { stat: 'def', difficulty: 12 },
        hint: '脸皮检定',
        onSuccess: {
          log: '你面无表情地榨了一桶，面不改色地卖了。大叔看着你的背影嘀咕：「这个脸皮……不去魔王军上班可惜了。」',
          goldDelta: 35,
        },
        onFail: {
          log: '史莱姆们集体罢工，把你围在中间跳起了抗议舞。你被「皮哟」声洗脑了一下午，一分钱没拿到，脑子里全是节奏。',
          hpDelta: -5,
        },
      },
    ],
  },

  // =====================================================================
  // E6. 转生客服女神的推销
  // =====================================================================
  {
    id: 'ik_evt_goddess_loan',
    title: '转生客服女神的推销',
    spriteId: 'it_ik_cheat',
    floors: [1],
    description:
      '一位自称「转生售后客服」的女神拦住你：「亲！这边看一下~ 您的转生外挂套餐因系统升级发错了版本，现在可补领高配版哦！先领取，后付款，利息嘛……可以忽略（不可以）。」她背后的账本厚得像城砖。',
    codexLine: '转生套餐四件套：金手指、外挂、说明书——和三十年的分期账单。',
    world: 'world_isekai',
    choices: [
      {
        id: 'buy',
        text: '下单「高配外挂说明书」（60 异界金币）',
        requiresGold: 60,
        hint: '花费 60 异界金币',
        onSuccess: {
          log: '女神麻利地递过来一本烫金说明书，签字画押一气呵成。「亲，好评返现 5 金币哦~」你翻开前言：「本手册由《家畜饲养大全》临时改制，如有不适，请适应。」',
          grantItemId: 'ik_rel_cheat',
        },
      },
      {
        id: 'credit',
        text: '「先赊着，赢了魔王再还」',
        onSuccess: {
          log: '女神眼睛放光：「分期免息（不免税）！成交！」她先垫给你 50 金币应急，然后在小本本上记下你的名字，字迹工整，力透纸背。你隐约觉得，这笔账不会就这么算了。',
          goldDelta: 50,
          setFlag: 'ik_goddess_debt',
        },
      },
      {
        id: 'refuse',
        text: '「我不用外挂，我用手」',
        onSuccess: {
          log: '女神愣了三秒，掏出小本本划掉你的名字，嘟囔着「现在的勇者真是越来越难做了」，转身去找下一位。她的背影，有一种看破红尘的疲惫。',
          energyDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // E7. 女神的债主上门了（需 ik_goddess_debt）
  // =====================================================================
  {
    id: 'ik_evt_creditor',
    title: '女神的债主上门了',
    spriteId: 'ik_creditor',
    floors: [2, 3],
    requiresFlags: ['ik_goddess_debt'],
    description:
      '一位西装革履的讨债人精确地出现在你面前，翻开账本：「您好，受水之女神资产管理委员会委托。当事人以您的勇者资格做了担保，本息合计 80 异界金币。请问您是：一次性结清、现场逃跑，还是……还有一个我私人的选项？」',
    codexLine: '女神的债，勇者来还。很合理，毕竟发票开的是你。',
    world: 'world_isekai',
    choices: [
      {
        id: 'pay',
        text: '一次性结清 80 异界金币',
        requiresGold: 80,
        hint: '花费 80 异界金币 · 销账',
        onSuccess: {
          log: '债主收款后深深鞠躬：「您是本季度唯一结清的客户，协会想给您颁个奖。」他撕掉账单，还把女神抵押在你名下的一张「女神券」还给了你——据说是护身符，保佑不再被骗。',
          healPercent: 0.2,
          energyDelta: 20,
        },
      },
      {
        id: 'run',
        text: '拔腿就跑（勇者的传统艺能）',
        check: { stat: 'spd', difficulty: 22 },
        hint: '敏捷检定',
        onSuccess: {
          log: '你钻小巷、翻围墙、假扮稻草人，一套操作行云流水。债主在远处合上账本：「本次催收失败。备注：目标灵活度 A，建议下季度上调利率。」',
          energyDelta: 20,
        },
        onFail: {
          log: '你没跑过西装革履的债主——他踩着皮鞋追了你三条街。被抓回来签「延迟还款承诺书」的时候，你的手抖得像在筛糠。',
          hpDelta: -10,
        },
      },
      {
        id: 'fight',
        text: '对债主出手（后果自负）',
        onSuccess: {
          log: '债主摘下西装外套，露出里面的竞技服：「难得。我持证上岗之前，是格斗公会 S 级。」',
          startBattleEnemyId: 'ik_creditor',
        },
      },
    ],
  },

  // =====================================================================
  // E8. 拒绝被屠的龙的茶话会
  // =====================================================================
  {
    id: 'ik_evt_dragon_talk',
    title: '拒绝被屠的龙的茶话会',
    spriteId: 'ik_dragon',
    floors: [2, 3],
    description:
      '山谷里，一条古龙盘坐在茶桌旁，爪子上还捏着小茶杯。「又来屠龙的？」它叹了口气，指了指对面的空椅子，「坐下。屠之前先聊聊——我龙生最大的愿望是开蜂蜜蛋糕店，结果剧本非让我当最终 Boss。你说找谁评理？」',
    codexLine: '它拒绝被屠的理由：杀青了就没有盒饭了。',
    world: 'world_isekai',
    choices: [
      {
        id: 'talk',
        text: '坐下来陪它聊「龙生规划」',
        check: { stat: 'def', difficulty: 20 },
        hint: '脸皮检定（要稳住别笑）',
        onSuccess: {
          log: '你面不改色地听完三小时「蜂蜜蛋糕连锁计划」，还提了两条选址建议。龙感动得鳞片都亮了，从茶桌底下拖出一箱珍藏：「知己啊！启动资金我先投你！」',
          goldDelta: 50,
          grantRandomItem: { minRarity: 'rare' },
        },
        onFail: {
          log: '你笑出了声，还打了个鼻涕泡。龙沉默地收起茶具：「剧本说得对，勇者果然都是没礼貌的东西。」一条尾巴把你扫出了山谷。',
          hpDelta: -12,
        },
      },
      {
        id: 'sign',
        text: '跟它签《互不屠龙友好协议》',
        onSuccess: {
          log: '协议签完，龙按了个爪印，你按了个手印。它送你的纪念品是一枚「龙鳞打火机」，还合影挂在了山谷入口，标题：《本谷无龙战》。你们从此是异世界最体面的签约双方。',
          grantRandomItem: { minRarity: 'common' },
          energyDelta: 20,
        },
      },
      {
        id: 'fight',
        text: '坚持剧本：开战！',
        onSuccess: {
          log: '龙慢吞吞地站起来，把茶具收好：「行吧。工作而已。」它伸了个懒腰，山谷的影子暗了一半。',
          startBattleEnemyId: 'ik_dragon',
        },
      },
    ],
  },

  // =====================================================================
  // E9. 商店街炸鸡店的深夜最后一桶
  // =====================================================================
  {
    id: 'ik_evt_fried_chicken',
    title: '商店街炸鸡店的深夜最后一桶',
    spriteId: 'ev_takeout',
    floors: [2],
    description:
      '魔王城前商店街，炸鸡店的灯牌只剩一半在闪：「今日最后一桶」。窗口前排着长队，队里有魔王军、有冒险者，还有一只假装路过的史莱姆。香味是和平的形状。',
    codexLine: '异世界的和平，是炸鸡味的。',
    world: 'world_isekai',
    choices: [
      {
        id: 'queue',
        text: '敏捷抢位：卡进队伍 C 位',
        requiresGold: 15,
        check: { stat: 'spd', difficulty: 22 },
        hint: '花费 15 异界金币 · 敏捷检定',
        onSuccess: {
          log: '你丝滑地卡进队伍空隙，买到了最后一桶。身后魔王军小兵欲哭无泪，你分了他一块——他当场敬礼：「大哥！」异世界的人情味，油炸的。',
          healPercent: 0.25,
          energyDelta: 20,
        },
        onFail: {
          log: '你刚挤进去就被魔王军小兵认出是勇者。全场安静，队伍自动分成两派把你挤了出去，鸡没吃到，还被人多踩了两脚。',
          hpDelta: -8,
        },
      },
      {
        id: 'treat',
        text: '包场！全场炸鸡我请',
        requiresGold: 40,
        hint: '花费 40 异界金币 · 民心爆棚',
        onSuccess: {
          log: '你大手一挥请了全场。魔王军和冒险者在炸鸡面前放下恩怨，合唱了一首《勇者与魔王军友谊之歌》（跑调版）。店主含泪送你「终身九折卡」：这一夜的和平，是你用炸鸡买来的。',
          healPercent: 0.3,
          energyDelta: 25,
          setFlag: 'ik_chicken_hero',
        },
      },
      {
        id: 'smell',
        text: '闻一闻就走（穷人快乐法）',
        onSuccess: {
          log: '你站在窗口深深吸了三口。店主人很好，隔着窗户递给你一块「边角碎料」：「闻也闻半天了，吃吧。」免费的炸鸡，格外香。',
          healPercent: 0.1,
          energyDelta: 10,
        },
      },
    ],
  },

  // =====================================================================
  // E10. 路边闪烁的经验值石碑
  // =====================================================================
  {
    id: 'ik_evt_level_up',
    title: '路边闪烁的经验值石碑',
    spriteId: 'icon_question',
    floors: [1, 2, 3],
    description:
      '路边立着一块古老的石碑，表面流着蓝色的光纹，底座刻着：「触摸即测，命运自负。附：本碑已投保，被电者概不负责」。石碑前排着几个胆怯的新手勇者，谁也不敢当第一个。',
    codexLine: '每个异世界都有一块石碑，专治等级焦虑。',
    world: 'world_isekai',
    choices: [
      {
        id: 'touch',
        text: '单手触摸石碑',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '运气检定 55%',
        onSuccess: {
          log: '金光冲天！石碑浮现一行字：「检测到未被剧本选中的天选之人，装备品质 +1（系统补贴）。」围观新手发出羡慕的怪叫。',
          upgradeSlot: 'weapon',
        },
        onFail: {
          log: '石碑闪出蓝色小字：「您的等级是 0.5。」0.5？！那道电流又是怎么回事？你顶着一头烟离开，新手们纷纷让开一条路。',
          hpDelta: -8,
        },
      },
      {
        id: 'donate',
        text: '往投币口投 20 异界金币「供奉石碑」',
        requiresGold: 20,
        hint: '花费 20 异界金币',
        onSuccess: {
          log: '石碑咕咚吞下金币，浮现一行字：「收到的钱将用于石碑维护与新手抚恤。」然后吐出一件压箱底的老物件：「谢谢惠顾。这个给你，别声张。」',
          grantRandomItem: { kind: 'equipment' },
        },
      },
      {
        id: 'bow',
        text: '鞠一躬就走，不碰不欠',
        onSuccess: {
          log: '你对石碑郑重地鞠了一躬，石碑的光纹柔和地闪了三下，像是在还礼。有个新手问你这是什么高级礼仪，你说：「礼貌，是勇者唯一的免费技能。」',
          energyDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // E11. 捡到一张上界简历
  // =====================================================================
  {
    id: 'ik_evt_resume',
    title: '捡到一张上界简历',
    spriteId: 'emo_sweat',
    floors: [1, 2],
    description:
      '一张 A4 纸被风拍在你脸上。标题：《个人简历（转生专用版）》。「精通 Office 屠龙版」「主导过三次史莱姆降本增效」「抗压能力：被魔王追过」。落款处，你的名字被水渍晕开了一半。',
    codexLine: '转生之后才发现，最甩不掉的装备是班味。',
    world: 'world_isekai',
    choices: [
      {
        id: 'own',
        text: '大方承认：「这简历，我的前世。」',
        onSuccess: {
          log: '围观村民肃然起敬：「上界打工人！」当晚你就被村长请去开了《农具效率管理》讲座，报酬丰厚。散场时一位大妈握着你的手：「孩子，你讲得好，就是别用词太吓人，什么『降本增效』，鸡都听得不下蛋了。」',
          goldDelta: 35,
          energyDelta: 20,
        },
      },
      {
        id: 'deny',
        text: '嘴硬：「不认识，字都不认识。」',
        check: { stat: 'atk', difficulty: 15 },
        hint: '输出检定',
        onSuccess: {
          log: '你面不改色心不跳。风把简历吹给了下一位路人，他看完浑身一颤，落荒而逃。你帅气地整理了披风，深藏功与名。',
          goldDelta: 15,
        },
        onFail: {
          log: '「不认识？」风很配合地翻到了特长页：「会修打印机。」你下意识地伸手去扶那张纸。全村人：「打工人！！」',
          hpDelta: -5,
          energyDelta: 10,
        },
      },
      {
        id: 'burn',
        text: '当场烧掉，斩断前世',
        onSuccess: {
          log: '简历烧成了灰，风一吹就散了。你感觉轻松了一些，但总觉得有什么东西跟着灰一起飘了回来，落在你肩上——哦，是班味。它没有燃烧点。',
          energyDelta: 25,
        },
      },
    ],
  },

  // =====================================================================
  // E12. 哥布林周报互助会
  // =====================================================================
  {
    id: 'ik_evt_goblin_report',
    title: '哥布林周报互助会',
    spriteId: 'ik_goblin',
    floors: [1, 2],
    description:
      '树林空地上，一群哥布林围着篝火传阅纸张，火光里全是「本周击败冒险者 3 名（环比 +50%）」的字样。组长哥布林敲着黑板：「周报是魔王军的眼睛！数据不好看，就写『在正确的方向上持续投入』！」',
    codexLine: '魔王军真正的战斗力，藏在周报的形容词里。',
    world: 'world_isekai',
    choices: [
      {
        id: 'lecture',
        text: '上台分享「大厂黑话讲座」',
        check: { stat: 'atk', difficulty: 18 },
        hint: '输出检定',
        onSuccess: {
          log: '你讲了一小时「抓手、闭环、颗粒度」，哥布林们疯狂记笔记，组长当场聘你为「荣誉文档顾问」，咨询费日结。临走你听见他们计划给魔王的日报加一栏「北极星指标」。',
          goldDelta: 40,
          energyDelta: 20,
        },
        onFail: {
          log: '你讲到一半卡壳了。组长眯起眼睛：「等等……这个话术，你是魔王军哪条线的？还是……大厂卧底？！」你被当成商业间谍追出了树林。',
          hpDelta: -8,
        },
      },
      {
        id: 'eavesdrop',
        text: '躲在树后偷学周报技巧',
        check: { stat: 'spd', difficulty: 16 },
        hint: '敏捷检定',
        onSuccess: {
          log: '你偷学了三招：「数字不够，趋势来凑」「没有产出，强调投入」「实在不行，晒加班」。哥布林中的卷王文化让你倍感亲切，又无比惆怅。',
          energyDelta: 25,
        },
        onFail: {
          log: '你踩断了一根树枝。全场哥布林齐刷刷回头，组长举起火把：「抓活的！周报缺素材！」你连滚带爬地撤退。',
          hpDelta: -6,
        },
      },
      {
        id: 'report',
        text: '向魔王军巡逻队举报这个「违规互助会」',
        onSuccess: {
          log: '巡逻队把互助会一锅端，组长被带走前把周报塞进了篝火。你领了悬赏，心里却有点空——那些周报里，其实有一页写的是「给组里的小哥布林攒学费」。',
          goldDelta: 25,
        },
      },
    ],
  },

  // =====================================================================
  // F. 异世界陷阱（trap 池，可重复）
  // =====================================================================
  {
    id: 'ik_trap_guild_overtime',
    title: '公会强制加班委托',
    spriteId: 'it_ik_bronze',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    description:
      '公会委托板最下面钉着一张泛黄的 S 级委托：「清扫废弃矿洞，报酬 20 异界金币」。你去问了下情况：矿洞里有 300 只史莱姆，清扫要求——一只一只手工清扫。公会职员面无表情：「S 级委托不接受放弃，只接受完成。」',
    codexLine: '屠龙一天，搬砖一年，异世界的委托板也一样。',
    world: 'world_isekai',
    choices: [
      {
        id: 'endure',
        text: '硬抗：撸起袖子清完',
        onSuccess: {
          log: '你清到月亮升起，两只手都变成了史莱姆色。报酬到账，公会还「贴心」地发给你一张「加班勇者之星」贴纸。贴纸不能吃，但确实很闪。',
          hpDelta: -10,
          goldDelta: 20,
        },
      },
      {
        id: 'sneak',
        text: '敏捷检定：把委托撕下来藏进靴子',
        check: { stat: 'spd', difficulty: 18 },
        hint: '敏捷检定',
        onSuccess: {
          log: '你趁职员打盹把委托撕下来塞进靴子。第二天公会换了新委托板，旧的那张再也没人提起。矿洞里的史莱姆们集体给你发来了感谢信（皮哟体）。',
          energyDelta: 15,
        },
        onFail: { log: '你刚撕下来，职员就醒了：「S 级委托是神圣的！」你被按着头签了「自愿加班确认书」。', hpDelta: -8 },
      },
    ],
  },
  {
    id: 'ik_trap_maou_inspect',
    title: '魔王军突击检查',
    spriteId: 'emo_rage',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    description:
      '「魔王军例行检查！」一队士兵举着牌子围住你：「新规：所有路人需出示『非勇者证明』。」队长眯着眼上下打量：「你为什么背着剑？为什么披着披风？为什么长得这么主角？」',
    codexLine: '在异世界，长得太像主角本身就是嫌疑。',
    world: 'world_isekai',
    choices: [
      {
        id: 'endure',
        text: '硬抗：配合检查一小时',
        onSuccess: {
          log: '你配合地翻了背包、展示了剑、还表演了「如何礼貌地跟村民问好」。队长最终盖章：「行吧，你只是个普通的、有点帅的路人。」检查耗时一小时，你错过了饭点。',
          hpDelta: -8,
        },
      },
      {
        id: 'bluff',
        text: '脸皮检定：理直气壮反问回去',
        check: { stat: 'def', difficulty: 20 },
        hint: '脸皮检定',
        onSuccess: {
          log: '「你为什么穿盔甲？为什么举牌子？为什么长得这么执法？」队长被问愣了，两人互相凝视十秒后，他敬礼放行：「同行，失敬。」',
          energyDelta: 20,
        },
        onFail: {
          log: '你的气势先泄了。队长掏出小本本：「勇者嫌疑等级：高。扣留盘查一小时。」他的盘查还包括让你帮他把牌子扛回营地。',
          hpDelta: -10,
        },
      },
    ],
  },
  {
    id: 'ik_trap_chief_task',
    title: '村长的隐藏任务',
    spriteId: 'hero',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    description:
      '村长神秘兮兮地拉住你：「勇者啊，我发现了一个隐藏任务……传说级的。」他带你来到村后的河边——任务是把 100 块砖从河东搬到河西。「传说搬完能变强。哪本的传说？村志，第 3 页。」',
    codexLine: '隐藏任务的隐藏含义：白嫖劳动力。',
    world: 'world_isekai',
    choices: [
      {
        id: 'endure',
        text: '硬抗：搬完 100 块砖',
        onSuccess: {
          log: '你搬完了。村长感动地结了工钱，还颁给你「村志认证·搬砖大师」头衔。你腰酸背痛地躺在河边看属性面板——好像真多了 1 点耐力（错觉）。',
          hpDelta: -10,
          goldDelta: 25,
        },
      },
      {
        id: 'showoff',
        text: '输出检定：表演单手搬砖神功',
        check: { stat: 'atk', difficulty: 17 },
        hint: '输出检定',
        onSuccess: {
          log: '你左右手各摞五十块砖，健步如飞。村长看呆了，连夜修改村志：「本村出过搬砖之神。」工钱翻倍，还外送两筐鸡蛋。',
          goldDelta: 45,
          energyDelta: 15,
        },
        onFail: {
          log: '你表演到第 60 块时腰闪了。村长扶着你叹气：「年轻人别急，砖要一块一块搬，路要一步一步走。」这话从他嘴里说出来，格外欠揍。',
          hpDelta: -8,
        },
      },
    ],
  },

  // =====================================================================
  // G. 可重复填充事件（保证事件格永不落空）
  // =====================================================================
  {
    id: 'ik_evt_filler_well',
    title: '新手村的许愿井',
    spriteId: 'ev_carp',
    floors: [1, 2, 3],
    repeatable: true,
    description:
      '村中心的许愿井旁立着牌子：「投币许愿，童叟无欺；不灵免费再投一次（次数上限：无）」。井底隐约传来金鱼的吐泡声，听起来像在打哈欠。',
    codexLine: '许愿井的 KPI 是投币量，不是愿望达成率。',
    world: 'world_isekai',
    choices: [
      {
        id: 'toss',
        text: '投 5 异界金币，许愿「今天别翻车」',
        requiresGold: 5,
        hint: '花费 5 异界金币',
        onSuccess: {
          log: '「咕咚。」金鱼吐了个泡，浮上来一张小纸条：「愿望已登记，排队中，前方还有 4396 位。」好歹是登记上了。',
          healPercent: 0.05,
        },
      },
      {
        id: 'peek',
        text: '趴在井口看看金鱼',
        onSuccess: {
          log: '金鱼看见你，懒洋洋地翻了个身，鳞片在井底闪了一下，像一枚金币。你揉了揉眼睛，决定把这一幕当成今天的好运。',
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'ik_evt_filler_signpost',
    title: '岔路口的指路牌',
    spriteId: 'icon_question',
    floors: [1, 2, 3],
    repeatable: true,
    description:
      '岔路口立着一块饱经风霜的木牌。左边写着「屠龙之路 · 累计出发 9999 人」，右边写着「便利店 · 24h · 关东煮供应中」。左边风声呜咽，右边飘来香气。',
    codexLine: '每块指路牌都在诚实地说：热血和安稳，只能选一头。',
    world: 'world_isekai',
    choices: [
      {
        id: 'left',
        text: '朝屠龙之路的方向敬个礼',
        onSuccess: {
          log: '你朝着风声肃立了三秒，披风被吹得很配合。木牌背面还有一行小字：「回头的路也在这边，随时欢迎。」你把这句话收进了心里。',
          energyDelta: 15,
        },
      },
      {
        id: 'right',
        text: '朝便利店的方向咽了口口水',
        onSuccess: {
          log: '你朝着香气走了三步，买了串关东煮。萝卜炖得透光，汤是热的。你忽然明白了牌子上为什么写 24h——总得有个地方，永远亮着灯。',
          healPercent: 0.05,
        },
      },
    ],
  },
];

export const ISEKAI_EVENTS: GameEventDef[] = ALL;
