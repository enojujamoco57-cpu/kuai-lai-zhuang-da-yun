// =============================================================================
// 位面五「抽象三国・草台赤壁」全量热梗事件（23 个：2 隐藏链 / 2 连环博弈 / 2 跟班 / 4 陷阱 / 2 填充 / Boss 门前）
// =============================================================================

import type { GameEventDef } from '../engine/types';

export const SANGUO_EVENTS: GameEventDef[] = [
  // ---------------- 连锁线 A：接着奏乐接着舞线 ----------------
  {
    id: 'sg_evt_dance_1',
    title: '江东巡防军误入广场舞据点',
    spriteId: 'ev_sg_music',
    floors: [1, 2],
    excludesFlags: ['sg_dance_start'],
    world: 'world_sanguo',
    codexLine: '这世上没有什么战役是一首全功率广场舞神曲解决不了的。',
    description:
      '营寨后面传出震耳欲聋的低音炮，几个东吴老兵居然正戴着墨镜在练一套魔性舞步，领舞大喊：「晚上冲曹营不靠刀剑，靠节奏把他们带歪！」',
    choices: [
      {
        id: 'learn_dance',
        text: '立刻跟跳学全套！掌握草台战舞精髓',
        hint: '开启【接着奏乐接着舞线】 · +能量与少许粮票',
        onSuccess: {
          log: '你扭了三遍节奏就掌握了精髓，老兵感动得给你授了半页舞谱：「继续往前找音响师拿装备！」',
          energyDelta: 22,
          goldDelta: 10,
          setFlag: 'sg_dance_start',
        },
      },
      {
        id: 'raid_snack',
        text: '不管跳舞，顺手蹭几块军营煎饼走',
        onSuccess: {
          log: '你拎了两袋饼默默退下，顺带恢复了不少体力和军粮。',
          healPercent: 0.14,
          goldDelta: 14,
        },
      },
    ],
  },
  {
    id: 'sg_evt_dance_2',
    title: '赤壁江边 DJ 台搭建现场',
    spriteId: 'ev_sg_music',
    floors: [2, 3],
    requiresFlags: ['sg_dance_start'],
    excludesFlags: ['sg_dance_ready'],
    world: 'world_sanguo',
    codexLine: '把两千瓦大音箱架上草船，连曹军战马都能当场蹦迪。',
    description:
      '大雾江面，几个士兵正在把一只发光的高功率大音箱往楼船上抬，缺一个懂节奏的领衔 DJ 把《接着奏乐接着舞》开场音乐点起来。',
    choices: [
      {
        id: 'take_speaker',
        text: '接过麦克风！顺便领走《接着奏乐接着舞大音箱》',
        hint: '★ 奏乐线第二步 · 获遗物《接着奏乐接着舞大音箱》',
        onSuccess: {
          log: '随着你按下重低音播放键，整片赤壁江面震动起来！工匠把镇船重宝大音箱交到了你手里！',
          setFlag: 'sg_dance_ready',
          grantItemId: 'sg_rel_dance',
          energyDelta: 15,
        },
      },
      {
        id: 'sell_wire',
        text: '剪两条备用铜线去黑市换粮票',
        onSuccess: {
          log: '虽然 BGM 声小了点，但你口袋里的粮票叮当响得更清脆了。',
          goldDelta: 32,
        },
      },
    ],
  },

  // ---------------- 连锁线 B：空城计赛博兴复汉室线 ----------------
  {
    id: 'sg_evt_empty_1',
    title: '西城门口扫地机器人的传授',
    spriteId: 'ev_sg_guqin',
    floors: [1, 2],
    excludesFlags: ['sg_empty_start'],
    world: 'world_sanguo',
    codexLine: '司马懿当年没看懂为什么两个老兵扫地扫得那么方正——因为那是激光导航算法。',
    description:
      '一座城门大开的小县城里一个守兵都没有，只有城楼边两个发出「滴滴滴正在清扫中」语音的奇特圆盘机器人，旁边留着一张诸葛孔明的调试说明书。',
    choices: [
      {
        id: 'study_empty',
        text: '研读孔明留下的《心理博弈空城计手册》',
        hint: '开启【空城计兴复汉室线】 · 拿能量',
        onSuccess: {
          log: '手册首页写着：「敌越强我越虚，只要我看起来稳得一批，对面自己就会脑补十万伏兵！」你悟了！',
          energyDelta: 20,
          setFlag: 'sg_empty_start',
        },
      },
      {
        id: 'sell_parts',
        text: '把城楼闲置的废铁盔甲收去抵粮票',
        onSuccess: {
          log: '回收站老板挺实在，给了你一把沉甸甸的粮票。',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'sg_evt_empty_2',
    title: '诸葛军师秘密配件工坊',
    spriteId: 'ev_sg_guqin',
    floors: [2, 3],
    requiresFlags: ['sg_empty_start'],
    excludesFlags: ['sg_empty_ready'],
    world: 'world_sanguo',
    codexLine: '扫地机器人负责淡定打扫卫生，你负责在楼上嗑瓜子弹电子琴。',
    description:
      '隐藏在山崖后的木牛流马工坊正准备把两台改装升级完毕的「空城计扫地机器人」发往赤壁城门前线，正需要你做总验收员！',
    choices: [
      {
        id: 'claim_bot',
        text: '签收领走《空城计扫地机器人》！准备戏耍曹军',
        hint: '★ 空城线第二步 · 获遗物《空城计扫地机器人》',
        onSuccess: {
          log: '机器人「嘀」了一声亮起绿灯，自动开启静音扫叶模式，稳稳跟着你走上赤壁战场！',
          setFlag: 'sg_empty_ready',
          grantItemId: 'sg_rel_unify',
        },
      },
      {
        id: 'take_supply',
        text: '不要机器人，换三箱工坊储备粮与药品',
        onSuccess: {
          log: '工匠给你装了一兜热肉包和粮票，路上够吃三天了！',
          healPercent: 0.2,
          goldDelta: 25,
        },
      },
    ],
  },

  // ---------------- 连环博弈 1：草船借箭江面赌局 ----------------
  {
    id: 'sg_evt_boat_1',
    title: '江面大雾凑船去借箭（第一趟）',
    spriteId: 'ev_sg_wind',
    floors: [1, 2, 3],
    world: 'world_sanguo',
    codexLine: '第一趟掉头叫求稳，第二趟贴脸嘲讽才叫真军师。',
    description:
      '大雾伸手不见五指！江面上飘着一条空草船，舵手低声问你：「曹军营寨就在前头两百米！趁着有雾敢不敢靠过去擂鼓蹭一波军需？」',
    choices: [
      {
        id: 'sail_near',
        text: '擂鼓呐喊蹭箭！蹭成功再去【贴脸挑衅】！',
        check: { stat: 'spd', difficulty: 13 },
        hint: '速度检定 · 赚 18 粮票并可加码第二趟 / 失败吃冷箭 -8 HP',
        onSuccess: {
          log: '咚咚咚一阵鼓响，曹军吓得疯狂放出一片箭雨插在草船上！顺风掉头，舵手问你敢不敢再贴近一点捞把大的？',
          goldDelta: 18,
          setFlag: 'sg_boat_step2',
          nextEventId: 'sg_evt_boat_2',
        },
        onFail: {
          log: '雾散了一秒钟！对岸刚好有几个弓手看清了你的脸，一箭擦着帽子飞过，掉血不少！',
          hpDelta: -8,
        },
      },
      {
        id: 'fish_instead',
        text: '稳妥为主，就在雾里钓两条江鱼补血',
        onSuccess: {
          log: '居然钓上来两条肥嘟嘟的江鱼烤着吃了，血条和精神大好！',
          healPercent: 0.16,
        },
      },
    ],
  },
  {
    id: 'sg_evt_boat_2',
    title: '贴脸 Cao 营水寨再捞一把（第二趟）',
    spriteId: 'ev_sg_wind',
    floors: [1, 2, 3],
    requiresFlags: ['sg_boat_step2'],
    world: 'world_sanguo',
    codexLine: '借箭借到船头压水线还不肯走，曹军后勤官都要写辞职信了。',
    description:
      '草船已经被箭雨压低了一半船身，舵手脸色发青：「将军！再往前五十米就是火攻船队了，要不要再喊一嗓子骗一把军械装备箱？」',
    choices: [
      {
        id: 'taunt_again',
        text: '大喊「谢曹丞相送装备！」博取史诗军需！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 捞出随机史诗以上装备 / 失败被火矢烧伤 -12 HP',
        onSuccess: {
          log: '曹军慌忙丢出压船重物砸你——结果里面裹着一个闪着紫光的军械宝箱！完美收工！',
          clearFlag: 'sg_boat_step2',
          grantRandomItem: { minRarity: 'epic' },
        },
        onFail: {
          log: '曹军终于想起来改用火箭了！草船差点点着，你跳水才游回岸边……',
          clearFlag: 'sg_boat_step2',
          hpDelta: -12,
        },
      },
      {
        id: 'retreat_safe',
        text: '见好就收！顺流划回去交差',
        onSuccess: {
          log: '带着一船干草飞箭安稳靠岸，分了一半奖金充作能量储备！',
          clearFlag: 'sg_boat_step2',
          energyDelta: 20,
        },
      },
    ],
  },

  // ---------------- 连环博弈 2：荆州赌坊押宝大小 ----------------
  {
    id: 'sg_evt_dice_1',
    title: '荆州黑市「桃园骰子摊」（第一盘）',
    spriteId: 'ev_sg_music',
    floors: [1, 2, 3],
    world: 'world_sanguo',
    codexLine: '摇骰子前喊一句「我二弟天下无敌」据说胜率翻倍。',
    description:
      '军营角落支起张草席赌桌，庄家正晃动一只大木碗：「小赌怡情！先押 12 粮票试试手气，连赢两局送祖传宝物！」',
    choices: [
      {
        id: 'bet_open',
        text: '交 12 粮票！喊一句「豹子」开碗！',
        requiresGold: 12,
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '60% 赢 +22 粮票并开第二盘加倍机会 / 输血亏 12 粮票',
        onSuccess: {
          log: '木碗一掀——三个六点！庄家脸色一变：「好手气！敢不敢把奖池翻倍押下一轮宝匣？」',
          goldDelta: 10,
          setFlag: 'sg_dice_step2',
          nextEventId: 'sg_evt_dice_2',
        },
        onFail: {
          log: '庄家笑着收走筹码：「哎呀一二三小点，谢将军惠顾军费啦！」',
          goldDelta: -12,
        },
      },
      {
        id: 'watch_only',
        text: '只在旁边看热闹蹭茶喝',
        onSuccess: {
          log: '看了半小时神仙打架顺便喝了两大碗大麦茶，精神好多了。',
          healPercent: 0.1,
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'sg_evt_dice_2',
    title: '桃园骰子摊・镇摊紫宝赌局（第二盘）',
    spriteId: 'ev_sg_music',
    floors: [1, 2, 3],
    requiresFlags: ['sg_dice_step2'],
    world: 'world_sanguo',
    codexLine: '真正的赌狗从不在连胜一局后下桌。',
    description:
      '庄家从腰间摘下一只黑金锦盒：「赢了我手上的紫装归你！输了，把你刚赢的那 20 粮票还来！」',
    choices: [
      {
        id: 'double_down',
        text: '梭哈压上！抢他这盒紫级镇摊传家宝！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 赢紫色装备或遗物 / 失败倒扣 20 粮票',
        onSuccess: {
          log: '骰子落地还旋转撞成大吉！庄家二话不说双手捧出宝匣，你风风光光收进背包！',
          clearFlag: 'sg_dice_step2',
          grantRandomItem: { minRarity: 'epic' },
        },
        onFail: {
          log: '最后一粒骰子歪进了碗边裂缝……庄家拱手：「承让承让，这把归我！」',
          clearFlag: 'sg_dice_step2',
          goldDelta: -20,
        },
      },
      {
        id: 'walk_away',
        text: '不贪！端着茶碗转身走人',
        onSuccess: {
          log: '保住盈利顺便又拿了庄家一口安神能量酒，不亏！',
          clearFlag: 'sg_dice_step2',
          energyDelta: 15,
        },
      },
    ],
  },

  // ---------------- 2 个极稀有跟班招募 ----------------
  {
    id: 'sg_evt_zhuge',
    title: '茅庐前摇羽扇打瞌睡的草台军师',
    spriteId: 'cp_sg_zhuge',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_sg_zhuge'],
    world: 'world_sanguo',
    codexLine: '不用三顾茅庐，你带两张饼去敲门一顾他就出来了。',
    description:
      '竹篱笆里坐着一名手拿鸡毛拼色扇子的清瘦谋士，见你走近慢悠悠张嘴：「天下大势我算得一清二楚——唯独午饭还缺个拼单搭子，考虑雇我当军师吗？」',
    choices: [
      {
        id: 'invite_zhuge',
        text: '奉上 15 粮票拼单费！「请先生出山带飞！」',
        requiresGold: 15,
        hint: '★ 极稀有跟班「草台诸葛军师」（每 2 回合减敌防或全队充能）',
        onSuccess: {
          log: '军师「唰」地合起鸡毛扇站起身：「主公既已付款，亮自当略尽绵薄之力（先去吃饭）。」',
          goldDelta: -15,
          setFlag: 'recruited_sg_zhuge',
          recruitCompanion: 'sg_zhuge',
        },
      },
      {
        id: 'ask_advice',
        text: '只求他免费指点一句明路就走',
        onSuccess: {
          log: '军师指了指西北角：「往前走必有福气。」说完翻个身接着睡，你莫名充满干劲。',
          energyDelta: 30,
        },
      },
    ],
  },
  {
    id: 'sg_evt_redhare',
    title: '路边甩卖的九五新二手赤兔',
    spriteId: 'cp_sg_redhare',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_sg_redhare'],
    world: 'world_sanguo',
    codexLine: '虽然日行只有一里，但关键时刻尥蹶子踢人一点也不含糊。',
    description:
      '马贩子正举着块硬纸板喊：「吕大将军同款二手赤兔！无重大碰撞，偶尔需要胡萝卜重启，今日挥泪清仓价只需搭点粮票领养！」',
    choices: [
      {
        id: 'adopt_horse',
        text: '牵走这匹「日行一里的二手赤兔」！',
        hint: '★ 极稀有跟班「二手赤兔」（攻速 +12% + 30% 概率尥蹶子冲撞）',
        onSuccess: {
          log: '老马长嘶一声蹭了蹭你的胳膊，四条腿原地狂踩节奏准备冲锋！',
          setFlag: 'recruited_sg_redhare',
          recruitCompanion: 'sg_redhare',
        },
      },
      {
        id: 'feed_carrot',
        text: '顺手喂它一根胡萝卜换点脚程经验',
        onSuccess: {
          log: '赤兔嚼得嘎嘣脆，顺路驮着你跑完了半条泥路，省了一半力气！',
          healPercent: 0.15,
          energyDelta: 15,
        },
      },
    ],
  },

  // ---------------- 6 个独立三国奇遇 ----------------
  {
    id: 'sg_evt_wind',
    title: '借东风气象台临时祭坛',
    spriteId: 'ev_sg_wind',
    floors: [1, 2, 3],
    world: 'world_sanguo',
    codexLine: '看天气预报借风只要三分钟，摆祭坛跳舞纯属做给甲方看的。',
    description:
      '江边高台上插满彩旗，几个假道士在跳大仙求风，台底下却悄悄藏着一台「墨迹天气终端」和几坛风干神仙水。',
    choices: [
      {
        id: 'forecast',
        text: '用攻击气势吓跑假道士独吞祭坛供品！',
        check: { stat: 'atk', difficulty: 14 },
        hint: '攻击检定 · 赢得随机装备 / 失败踩空摔下高台',
        onSuccess: {
          log: '道士们抱头鼠窜，你在法坛底下翻出一件闪亮战利品！',
          grantRandomItem: { minRarity: 'rare' },
        },
        onFail: {
          log: '彩旗缠住了你的脚腕，一路滚下祭坛台阶，摔得鼻青脸肿。',
          hpDelta: -10,
        },
      },
      {
        id: 'drink_wind',
        text: '拧开一坛「东风神仙水」一饮而尽',
        onSuccess: {
          log: '一股凉飕飕的薄荷味顺着喉咙下去，浑身伤口与能量同时涨了不少！',
          healPercent: 0.2,
          energyDelta: 18,
        },
      },
    ],
  },
  {
    id: 'sg_evt_peach_deal',
    title: '桃园结义拼好饭五折券',
    spriteId: 'ev_sg_peach',
    floors: [1, 2, 3],
    world: 'world_sanguo',
    codexLine: '不求同年同月同日生，但求拼单外卖立减五块钱。',
    description:
      '大树底下摆着三碗酒和一大笼热包子，关张二人正在发愁还差一位凑「三人满减大礼包」。',
    choices: [
      {
        id: 'join_meal',
        text: '坐下拜把子凑单！（免费吃大肉包回血 + 拿红包）',
        onSuccess: {
          log: '三个人对着大肉包碰了碗温酒，大哥豪爽塞给你一叠军粮红包！',
          healPercent: 0.18,
          goldDelta: 16,
        },
      },
      {
        id: 'ask_gear',
        text: '不要肉包，厚着脸皮问张飞要件防身装备',
        requiresGold: 10,
        onSuccess: {
          log: '你掏了 10 粮票买下全桌单，三兄弟大赞仗义，立刻打包送你一件实用装备！',
          goldDelta: -10,
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
        },
      },
    ],
  },
  {
    id: 'sg_evt_forge',
    title: '蒲元草台打铁铺借炉炼器',
    spriteId: 'ev_sg_guqin',
    floors: [2, 3],
    world: 'world_sanguo',
    codexLine: '水淬火淬不如拼多多退换货重新刷一遍品相。',
    description:
      '胡子烧焦一半的老铁匠正在往熔炉里扔木柴：「今日淬火炉刚好还剩一口东风真火，帮你把身上哪件家伙什回炉重锻升个品相？」',
    choices: [
      {
        id: 'forge_wep',
        text: '重锻手中武器（品质提升 1 档！）',
        onSuccess: {
          log: '青烟冒过之后，武器泛出一层凌厉宝光，砍瓜切菜感更足了！',
          upgradeSlot: 'weapon',
        },
      },
      {
        id: 'forge_acc',
        text: '精炼身上饰品（品质提升 1 档！）',
        onSuccess: {
          log: '饰品表面镶上了三枚曹营偷来的镀金铜扣，词条全面强化！',
          upgradeSlot: 'accessory',
        },
      },
      {
        id: 'sell_coal',
        text: '帮老头拉半小时风箱赚工钱',
        onSuccess: {
          log: '拉完一百下风箱，胳膊粗了一圈，老板结清了现钱粮票。',
          goldDelta: 25,
        },
      },
    ],
  },
  {
    id: 'sg_evt_chibi_wine',
    title: '曹军军需偷渡暗船',
    spriteId: 'ev_sg_wind',
    floors: [1, 2, 3],
    world: 'world_sanguo',
    codexLine: '战争前夜前线最忙的不是斥候，是倒卖烤串和烈酒的灰产贩子。',
    description:
      '一条贴着「军需免检」的小船悄咪咪靠在芦苇荡里，船夫压低声音：「内部流出极品遗物和陈年温酒，客官拿什么换？」',
    choices: [
      {
        id: 'buy_relic',
        text: '花 16 粮票买下箱底神秘三国遗物',
        requiresGold: 16,
        onSuccess: {
          log: '箱子里摸出一件印着「丞相府特制」的奇特遗物，稳赚！',
          goldDelta: -16,
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
      {
        id: 'steal_wine',
        text: '假装巡江官大吼一声吓跑船夫摸酒喝',
        check: { stat: 'def', difficulty: 13 },
        hint: '防御气场检定 · 成功喝免费酒加充能 / 失败船夫抄桨打人',
        onSuccess: {
          log: '船夫拔锚就逃，甲板上落下两坛好酒和一把粮票！',
          healPercent: 0.14,
          goldDelta: 15,
        },
        onFail: {
          log: '船夫早看出你腰牌是硬纸板剪的！一船桨给你划进了芦苇水坑……',
          hpDelta: -10,
        },
      },
    ],
  },
  {
    id: 'sg_evt_chicken_rib',
    title: '曹军暗号大泄露：「鸡肋」夜宵摊',
    spriteId: 'ev_sg_peach',
    floors: [1, 2, 3],
    world: 'world_sanguo',
    codexLine: '杨修看懂了「食之无味弃之可惜」，可惜没有老板喜欢被一眼看穿画饼的员工。',
    description:
      '大帐外端出两锅炖烂了的鸡肋，传令兵正在高喊今晚口令。杨修冲你使眼色：「要撤退还是要加餐，你自己选！」',
    choices: [
      {
        id: 'pack_bag',
        text: '听杨修的一起提前打包军需撤退费！',
        onSuccess: {
          log: '你们俩动作比别人快半拍，顺走了粮仓角落一袋未拆封的军粮票！',
          goldDelta: 22,
          energyDelta: 12,
        },
      },
      {
        id: 'eat_rib',
        text: '不管那么多！先把锅里鸡肋啃干净补血',
        onSuccess: {
          log: '虽然没什么大肉，但热汤暖胃实实在在拉了一截血条！',
          healPercent: 0.2,
        },
      },
    ],
  },
  {
    id: 'sg_evt_spy_letter',
    title: '蒋干盗书群英会翻车现场',
    spriteId: 'sg_spy',
    floors: [1, 2, 3],
    world: 'world_sanguo',
    codexLine: '在桌上故意放一封假信等别人偷，堪称历史上最古老的「钓鱼邮件」。',
    description:
      '账桌正中央压着一封墨水还没干透的《机密密信》，旁边还贴着一张便利贴：「绝对机密！千万别打开看，真的（真的哦）。」',
    choices: [
      {
        id: 'read_trap',
        text: '撕开密信一探究竟！',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '50% 真情报爆高能量+粮票 / 50% 钓鱼毒粉 -10 HP',
        onSuccess: {
          log: '居然被你反手顺出了蒋干藏在信封夹层里的私房钱与兵书秘要！',
          goldDelta: 25,
          energyDelta: 25,
        },
        onFail: {
          log: '里面只写着四个大字：「傻了吧你！」随信喷出一股辣椒粉呛掉你一管血！',
          hpDelta: -10,
        },
      },
      {
        id: 'sell_letter',
        text: '原封不动高价卖给江东卧底冲绩效',
        onSuccess: {
          log: '卧底激动得流下泪水：「这个月交差全指望它了！」给了你一笔封口润笔费。',
          goldDelta: 16,
        },
      },
    ],
  },

  // ---------------- 4 个三国陷阱（pool: 'trap', repeatable） ----------------
  {
    id: 'sg_trap_arrows',
    title: '对岸乱箭盲射误伤区',
    spriteId: 'sg_arrow_boat',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_sanguo',
    codexLine: '十万支箭里总有三五支是瞎飘过来的。',
    description:
      '江风一吹大雾突然散开半秒，对面望楼的曹军弓弩手正好拿你当移动标靶练手！',
    choices: [
      {
        id: 'dodge_roll',
        text: '速度检定：抱头在草垛里连滚三圈闪避！',
        check: { stat: 'spd', difficulty: 15 },
        hint: '速度检定 · 完美躲过还顺走箭矢 / 失败中箭',
        onSuccess: {
          log: '几支羽箭「嗖嗖」全钉在你身旁草人上，顺便捡了一捆拿去当柴卖！',
          goldDelta: 14,
        },
        onFail: {
          log: '慢了半拍！屁股挨了一支木头平头练习箭，痛得差点跳进江里！',
          hpDelta: -10,
        },
      },
      {
        id: 'tank_it',
        text: '硬顶着护盾扛两发跑出射程',
        onSuccess: {
          log: '叮叮当当弹开两支箭，虽然掉点血但借机攒了不少大招怒气！',
          hpDelta: -7,
          energyDelta: 18,
        },
      },
    ],
  },
  {
    id: 'sg_trap_chain',
    title: '连环铁索连带摔跤阵',
    spriteId: 'sg_guard',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_sanguo',
    codexLine: '船是锁稳了，结果前排一个人滑倒，整排三百人全跟着多米诺骨牌扑街。',
    description:
      '脚下一根生锈的大铁链被前排士兵不小心拽动，整个甲板剧烈摇晃起来，随时要把人甩进江水！',
    choices: [
      {
        id: 'cut_rope',
        text: '攻击检定：一刀砍断牵连铁锁稳住阵脚！',
        check: { stat: 'atk', difficulty: 15 },
        hint: '攻击检定 · 斩断获能量 / 失败一起翻滚撞伤',
        onSuccess: {
          log: '铁链应声断裂！周围士兵纷纷鼓掌叫好，你气势大盛！',
          energyDelta: 20,
        },
        onFail: {
          log: '铁索太粗震麻了虎口，你连带着三个小兵一块滑到了舱底！',
          hpDelta: -9,
        },
      },
      {
        id: 'brace_impact',
        text: '抱紧桅杆硬吃冲击',
        onSuccess: {
          log: '肩膀青了一大片，好歹没掉进长江里喂鱼。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'sg_trap_fire',
    title: '黄盖苦肉计波及小火堆',
    spriteId: 'emo_rage',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_sanguo',
    codexLine: '人家演戏装挨打挣的是剧组盒饭，你凑过去真被点着了可没人报销。',
    description:
      '一艘涂满火油的演习船突然提前失控冒火，热浪夹着浓烟朝你的落脚点卷了过来！',
    choices: [
      {
        id: 'extinguish',
        text: '掏出军水壶扑火并借东风冲过去',
        onSuccess: {
          log: '虽然眉毛被烧焦了两毫米，但及时抢出了未烧坏的物资。',
          hpDelta: -7,
          goldDelta: 12,
        },
      },
      {
        id: 'jump_away',
        text: '直接往后跃开，免得沾一裤脚火星',
        onSuccess: {
          log: '落地没站稳扭到了脚踝，还好没被烧成烤肉。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'sg_trap_duzhou',
    title: '毒奶谋士的「万事大吉旗」',
    spriteId: 'sg_advisor',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_sanguo',
    codexLine: '当他笑着对你说「今天风平浪静」的时候，暴风雨已经在半路上了。',
    description:
      '路边谋士突然对着你大笑：「我看这位壮士吉人天相，今天一定顺风顺水绝不踩雷！」他刚说完，你头顶屋檐一块瓦片就掉了下来……',
    choices: [
      {
        id: 'shut_him',
        text: '捂住他嘴并塞过去一枚堵嘴小饼干',
        onSuccess: {
          log: '他终于闭嘴了，但那枚砖头已经砸在肩膀上。',
          hpDelta: -7,
          energyDelta: 12,
        },
      },
      {
        id: 'counter_jinx',
        text: '大喊一句「毒奶反弹！」顶住头砸',
        onSuccess: {
          log: '砸得眼冒金星，但反手抢走他腰间那把碎粮票作为精神赔偿！',
          hpDelta: -9,
          goldDelta: 15,
        },
      },
    ],
  },

  // ---------------- 2 个可重复填充事件 ----------------
  {
    id: 'sg_evt_ration',
    title: '军营大铁锅免费施舍粥摊',
    spriteId: 'ev_sg_peach',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_sanguo',
    description: '炊事班老哥守着冒热气的大锅：「刚出锅的肉末菜粥与热温酒！路过兄弟顺口喝一碗再走嘛！」',
    choices: [
      {
        id: 'drink_bowl',
        text: '端起大碗炫一口暖粥（回血 18% + 能量 +10）',
        onSuccess: {
          log: '一碗温热的粥下肚，血量舒舒服服涨了一大截！',
          healPercent: 0.18,
          energyDelta: 10,
        },
      },
      {
        id: 'help_chop',
        text: '帮忙劈五捆军营柴火赚工分',
        onSuccess: {
          log: '干活贼利索，炊事长给你结了一小笔现钞粮票！',
          goldDelta: 12,
        },
      },
    ],
  },
  {
    id: 'sg_evt_post',
    title: '八百里加急驿站顺路捎信',
    spriteId: 'ev_sg_wind',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_sanguo',
    description: '驿站门口拴着两匹打盹的瘦马，驿卒喊道：「急件往赤壁大营方向！顺路搭把手的给点跑腿粮票！」',
    choices: [
      {
        id: 'deliver',
        text: '顺手帮忙送封加急鸡毛信',
        onSuccess: {
          log: '虽然信上只写了三个字「已收到」，但邮差还是爽快付了运费。',
          goldDelta: 14,
          energyDelta: 10,
        },
      },
      {
        id: 'rest_horse',
        text: '躲进马棚阴凉处歇五分钟',
        onSuccess: {
          log: '避过了午后大太阳，恢复少许生命与大招精力。',
          healPercent: 0.12,
          energyDelta: 12,
        },
      },
    ],
  },

  // ---------------- Boss 门前事件 ----------------
  {
    id: 'sg_evt_cao_pre',
    title: '赤壁主帅大帐：红温曹丞相前夜',
    spriteId: 'sg_boss_cao',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    world: 'world_sanguo',
    codexLine: '不管是正史还是野史，最终决定赤壁胜负的还是看谁先破防头风发作。',
    description:
      '你掀开写着「魏」字的帅帐门帘。长案之后，曹丞相正揉着太阳穴给你磨墨写悼词：「既然草台班子都凑到孤门前了，孤今天就亲自送你们上热搜！」',
    choices: [
      {
        id: 'fight',
        text: '亮出家伙什！直接夜袭曹丞相大帐！',
        onSuccess: {
          log: '你一脚踢翻案前烛台，直面「魏武遗风・红温曹丞相」！',
          startBattleEnemyId: 'sg_boss_cao',
        },
      },
      {
        id: 'dance_prep',
        text: '★ 奏乐线：架起《大音箱》全功率播放魔性战舞 BGM！',
        requiresFlag: 'sg_dance_ready',
        requiresRelic: 'sg_rel_dance',
        hiddenByFlags: ['boss_sg_dance'],
        hint: '解锁隐藏结局「接着奏乐接着舞」· Boss 速度 & 血量 -35%',
        onSuccess: {
          log: '震天响的舞曲在曹营爆开！曹丞相嘴角抽搐脚底不由自主开始打拍子：「这、这是何方妖曲？！」Boss 节奏大乱！',
          setFlag: 'boss_sg_dance',
          nextEventId: 'sg_evt_cao_pre',
        },
      },
      {
        id: 'unify_prep',
        text: '★ 空城线：放出《扫地机器人》在营门前淡定扫叶！',
        requiresFlag: 'sg_empty_ready',
        requiresRelic: 'sg_rel_unify',
        hiddenByFlags: ['boss_sg_unify'],
        hint: '解锁隐藏结局「空城计赛博兴复汉室」· Boss 血量 -50%、攻击 -25%',
        onSuccess: {
          log: '曹操探头看到门口两个机器人有条不紊地扫地，顿时冷汗直流：「必有赛博伏兵！全军先撤一半观望！」Boss 大幅削弱！',
          setFlag: 'boss_sg_unify',
          nextEventId: 'sg_evt_cao_pre',
        },
      },
      {
        id: 'prepare',
        text: '暂避锋芒，回江边再搜刮一点粮草',
        onSuccess: {
          log: '你轻轻放下门帘，转身再去周边翻一翻未探索的格子。',
        },
      },
    ],
  },
];
