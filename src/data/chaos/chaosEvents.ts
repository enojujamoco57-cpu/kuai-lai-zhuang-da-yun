// =============================================================================
// v3.0「高浓度抽象奇遇」混沌扩展包：30 个全位面通用 chaos 事件（含 2 个链式步骤共 32 条）
// -----------------------------------------------------------------------------
// 仅在主界面「抽象浓度 = chaos」时进入事件池（engine 按 chaos 标记过滤）。
// 连锁线【技能五子棋三步博弈】：evt_chaos_wuziqi(flag cx_wq_r1)
//   → evt_chaos_wuziqi_2(flag cx_wq_r2) → evt_chaos_wuziqi_3（终局拿《技能五子棋棋盘》）
// 连锁步骤事件均为 weight 0 + requiresFlags，不会从随机池抽到，只能由上一步 nextEventId 进入。
// 合规红线：不含任何现实政治内容与真人真名，全部以手势 / 动作 / 缩写 / 台词符号化。
// =============================================================================

import type { GameEventDef } from '../../engine/types';
import { CHAOS_V3_EVENTS } from './chaosV3';

export const CHAOS_EVENTS: GameEventDef[] = [
  // =====================================================================
  // 1. 街头挑衅：以下犯上！
  // =====================================================================
  {
    id: 'evt_chaos_yixiafanshang',
    title: '街头挑衅：以下犯上！',
    spriteId: 'ev_chaos_yixiafanshang',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '一个路人突然拦住你的去路，双手在胸前交叠——左手食指中指并拢斜斜指天，右手食指中指并拢狠狠指地，金红霓虹在他身后凭空亮起：「以下犯上！！」围观群众已经开始举手机直播，弹幕飘过一片「急了急了」「典！」。',
    codexLine: '上指天，下指地，中间夹着一个不服的你。',
    choices: [
      {
        id: 'gesture_back',
        text: '比回去！当场开团',
        hint: '硬刚 · 触发单挑，赢了有掉落',
        onSuccess: {
          log: '你反手就是一个镜像以下犯上，上指天、下指地，指得比他还标准。路人瞳孔地震，弹幕瞬间刷爆：「包赢的！包赢的！」——那就别怪下手不留情面了。',
          startBattleEnemyId: 'chaos_enemy_kk',
        },
      },
      {
        id: 'bao_de',
        text: '「包的，懂你意思。」',
        hiddenByFlags: ['cx_bao_de'],
        check: { stat: 'def', difficulty: 11 },
        hint: '脸皮检定 · 对上暗号拿增益',
        onSuccess: {
          log: '你不紧不慢地回了一句「包的，懂你意思」，还意味深长地点了点头。路人比手势的手僵在半空——对上暗号了？他激动地握住你的手：「同志！」你的攻击欲和手机电量同时被拉满。',
          setFlag: 'cx_bao_de',
          energyDelta: 30,
          goldDelta: 10,
        },
        onFail: {
          log: '你紧张之下比成了「六七八」，路人愣了三秒，周围爆发出震耳欲聋的笑声。你社死到血条当场薄了一格。',
          hpDelta: -8,
        },
      },
      {
        id: 'clip',
        text: '默默拍下来发群里',
        onSuccess: {
          log: '你全程冷静录像，回去随手一剪。播放量 99+，流量分成到账。抽象，也是一种生产力。',
          goldDelta: 20,
          energyDelta: 10,
        },
      },
    ],
  },

  // =====================================================================
  // 2. 凌晨三点的 kskbl 刷屏
  // =====================================================================
  {
    id: 'evt_chaos_kskbl',
    title: '凌晨三点的 kskbl 刷屏',
    spriteId: 'ev_chaos_kskbl',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '半夜手机疯震：群里有 99+ 条新消息，全群都在刷同一个缩写「kskbl」。没人解释，没人睡觉，刷屏速度堪比弹幕雨。群名赫然写着「抽象浓度超标预警群」，群主头像是一台冒着雪花的旧电视机。',
    codexLine: 'kskbl 的全称没人敢问，问了就自动退群。',
    choices: [
      {
        id: 'zdjd',
        text: '回复「zdjd」抽奖',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 抽奖随机正负',
        onSuccess: {
          log: '你跟风回了句「zdjd」，群主当场发包：手气最佳！红包雨劈头盖脸砸下来，你的钱包和运气同时到账。',
          goldDelta: 45,
          energyDelta: 15,
        },
        onFail: {
          log: '你回完「zdjd」就被全员 @，99+ 条消息像弹幕雨一样把你手机砸到死机，你顶着黑眼圈结结实实挨了个精神暴击。',
          hpDelta: -10,
        },
      },
      {
        id: 'wkzkbl',
        text: '回复「wkzkbl」对暗号',
        hiddenByFlags: ['cx_kskbl_sent'],
        check: { stat: 'spd', difficulty: 12 },
        hint: '敏捷检定 · 成功获得《kskbl 弹幕机》',
        onSuccess: {
          log: '你指尖翻飞回了句「wkzkbl」，全群瞬间安静，随后刷起满屏「牛*！！」。群主私聊你：「自己人。这台祖传弹幕机归你了，进战自动刷屏，包爽的。」',
          grantItemId: 'chaos_kskbl_radio',
          setFlag: 'cx_kskbl_sent',
          energyDelta: 20,
        },
        onFail: {
          log: '你手一抖，发到了公司大群。凌晨三点，全公司都看到了你在什么群、聊了什么。你红温到原地蒸发。',
          hpDelta: -8,
        },
      },
      {
        id: 'sleep',
        text: '关机睡觉，明天再看',
        onSuccess: {
          log: '你长按电源键，世界瞬间清净。抽象浓度归零，血条缓缓回满。放心，明天永远会有新的缩写。',
          healPercent: 0.2,
        },
      },
    ],
  },

  // =====================================================================
  // 3. 散发红茶香的数字密码箱
  // =====================================================================
  {
    id: 'evt_chaos_114514_box',
    title: '散发红茶香的数字密码箱',
    spriteId: 'ev_chaos_114514_box',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '路边纸箱上刻着一排小字：「此箱以数学论证封印，答案是一个数字。」箱缝里不断渗出诡异的红茶香气，你凑近时，仿佛听见极遥远的地方传来一声「哼哼哼啊啊啊」。',
    codexLine: '数学界最高成就：把一个数字论证成了全世界的暗号。',
    choices: [
      {
        id: 'code',
        text: '输入 114514',
        check: { stat: 'spd', difficulty: 11 },
        hint: '敏捷检定 · 成功获得《神秘昏睡红茶》',
        onSuccess: {
          log: '六位数字落下的瞬间，箱盖弹开，一罐泛着红光的红茶悬浮而起：「论·证·成·功。」你接住它，手心微微出汗——总觉得喝一口会睡得很沉，或者很不沉。',
          grantItemId: 'chaos_114514_tea',
          energyDelta: 15,
        },
        onFail: {
          log: '你手滑输成了 1919810。箱子发出不满的电流音，「哼哼哼啊啊啊」的声波实体化，把你掀翻在地。',
          hpDelta: -10,
        },
      },
      {
        id: 'smash',
        text: '不论证了，直接砸箱',
        hint: '危险 · 大量掉血，但货可能是真的',
        onSuccess: {
          log: '你抡起拳头砸下去——箱子是纸糊的，但你吸入了整整一箱浓缩红茶蒸汽，世界开始摇晃，血条跟着摇晃。货倒是真的，从箱底骨碌碌滚了出来。',
          hpDelta: -25,
          grantRandomItem: { minRarity: 'rare' },
        },
      },
    ],
  },

  // =====================================================================
  // 4. 狂比 6-7 的蓝脸小孩
  // =====================================================================
  {
    id: 'evt_chaos_67_kid',
    title: '狂比 6-7 的蓝脸小孩',
    spriteId: 'ev_chaos_67_kid',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '路口一个小孩把脸涂成了蓝色，双手掌心朝上一高一低疯狂掂量，嘴里循环输出：「SIX! SEVEN!」音调魔性上头，路过的三个大人已经不受控制地跟着比划了起来。',
    codexLine: '6-7 的意思是 6-7，问就是 6-7。',
    choices: [
      {
        id: 'shout',
        text: '跟着喊 SIX-SEVEN!!',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 赌《67 魔咒手势》',
        onSuccess: {
          log: '你双手一高一低，掂量得比小孩还标准。蓝脸小孩眼睛一亮，郑重其事地把「魔咒」传给了你：「你，有天赋。」一股玄学力量顺着手势爬上了你的手臂。',
          grantItemId: 'chaos_67_curse',
          energyDelta: 15,
        },
        onFail: {
          log: '你喊破了音。空气凝固三秒，魔咒反噬，你脑内开始无限循环 6-7 的音调，血压直接拉满。',
          hpDelta: -9,
        },
      },
      {
        id: 'roast',
        text: '吐槽：「这梗都烂到脚踝了」',
        onSuccess: {
          log: '你当众锐评烂梗。小孩的脸蓝得更深了，掏出哨子「哔——」吹了一声。你听到背后传来熟悉的脚步声——他叫人来真打你了。',
          startBattleEnemyId: 'chaos_enemy_kk',
        },
      },
      {
        id: 'nose',
        text: '邪魅捏鼻梁：硬控他 3 秒',
        check: { stat: 'spd', difficulty: 12 },
        hint: '敏捷检定 · 成功白嫖战利品',
        onSuccess: {
          log: '你伸手捏住鼻梁，眼神冷冽。小孩当场被硬控在原地，你从他书包侧袋顺走了一包辣条和几张零花钱。硬控，就是正义。',
          goldDelta: 25,
          energyDelta: 15,
        },
        onFail: {
          log: '你捏鼻梁的动作做到一半，小孩突然放大音量：「SIX! SEVEN!」你反被硬控了 3 秒，他还趁机踩了你一脚。',
          hpDelta: -6,
        },
      },
    ],
  },

  // =====================================================================
  // 5-1. 公园老大爷的技能五子棋（三步博弈 · 起点）
  // =====================================================================
  {
    id: 'evt_chaos_wuziqi',
    title: '公园老大爷的技能五子棋',
    spriteId: 'ev_chaos_wuziqi',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '公园石桌前，一位老大爷朝你招手：「小伙子，来把五子棋？」他的棋盘泛着金光，棋子落在盘上会自己站起来放技能——上一颗黑子刚刚原地念了个咒，白子直接被炸飞三格。',
    codexLine: '大爷的技能池没有逻辑，只有脑腐。',
    choices: [
      {
        id: 'learn',
        text: '认输，但蹭一页大爷的棋谱',
        hint: '养生流 · 回血收场',
        onSuccess: {
          log: '大爷爽朗大笑：「不打不打，喝茶喝茶。」保温杯里的枸杞棋子给你表演了一段养生功法。你靠在石桌边听了半小时人生经验，血条莫名回了一截。',
          healPercent: 0.15,
          goldDelta: 10,
        },
      },
      {
        id: 'move1',
        text: '落子第一手「飞沙走石」',
        check: { stat: 'atk', difficulty: 14 },
        hint: '输出检定 · 赢了进入第二手',
        onSuccess: {
          log: '你的棋子砸下，卷起一阵飞沙走石，大爷的白子被吹得东倒西歪。大爷扶了扶老花镜：「有点意思。再来。」——棋局进入了第二手。',
          setFlag: 'cx_wq_r1',
          nextEventId: 'evt_chaos_wuziqi_2',
          energyDelta: 15,
        },
        onFail: {
          log: '你的棋子刚落下，就被大爷的反向技能「连子归位」弹回你脸上。大爷摇头：「年轻人，不讲棋德。」',
          hpDelta: -10,
        },
      },
    ],
  },

  // =====================================================================
  // 5-2. 技能五子棋·第二手（连锁步骤，不进随机池）
  // =====================================================================
  {
    id: 'evt_chaos_wuziqi_2',
    title: '技能五子棋·第二手',
    spriteId: 'ev_chaos_wuziqi',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 0,
    requiresFlags: ['cx_wq_r1'],
    description:
      '棋局进入中盘，棋盘上的技能碰撞声引来了半个公园的大爷围观。老大爷捋了捋袖子：「这手是『静如止水』。接得住，咱再谈终局。」',
    codexLine: '五子棋下到第二手，观战大爷比棋子还多。',
    choices: [
      {
        id: 'cash2',
        text: '见好就收：抱走「棋盘同款保温杯」',
        hint: '落袋为安 · 至少稀有品质',
        onSuccess: {
          log: '大爷点点头：「识时务。」他把保温杯塞给你，杯里的枸杞排成了棋阵。围观大爷们发出一阵惋惜的惊叹——但东西是实在的。',
          grantRandomItem: { minRarity: 'rare' },
          goldDelta: 15,
        },
      },
      {
        id: 'move2',
        text: '落子第二手「静如止水」',
        check: { stat: 'def', difficulty: 12 },
        hint: '脸皮检定 · 赢了进入终局',
        onSuccess: {
          log: '你面不改色落子，棋盘上掀起的水波纹全被你稳稳接下。大爷猛地站起身：「好小子！有一手！」——终局，开始了。',
          setFlag: 'cx_wq_r2',
          nextEventId: 'evt_chaos_wuziqi_3',
          energyDelta: 15,
        },
        onFail: {
          log: '水波纹直接把你冲了个趔趄。大爷叹了口气，往你手里塞了两颗枸杞：「心态崩了就回去补补。」话糙，枸杞是真枸杞。',
          healPercent: 0.12,
        },
      },
    ],
  },

  // =====================================================================
  // 5-3. 技能五子棋·终局（连锁步骤，不进随机池）
  // =====================================================================
  {
    id: 'evt_chaos_wuziqi_3',
    title: '技能五子棋·终局',
    spriteId: 'ev_chaos_wuziqi',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 0,
    requiresFlags: ['cx_wq_r2'],
    description:
      '决胜局。大爷把外套一脱，露出里面的「棋协元老」背心。棋盘金光大作，终局技能「力拔山兮」已经在他指尖凝聚。围观人群自动让出一片空地。',
    codexLine: '大爷脱外套的瞬间，你就知道这局不是娱乐赛。',
    choices: [
      {
        id: 'cash3',
        text: '见好就收：换走「元老级奖品」',
        hint: '落袋为安 · 至少史诗品质',
        onSuccess: {
          log: '大爷惋惜地收起棋盘：「可惜，差一手。」他从帆布包里掏出奖品塞给你。围观大爷集体鼓掌——在公园，拿奖本身就是传说。',
          grantRandomItem: { minRarity: 'epic' },
        },
      },
      {
        id: 'final',
        text: '落子终局手「力拔山兮」',
        check: { stat: 'atk', difficulty: 14 },
        hint: '输出检定 · 赢下传家棋盘',
        onSuccess: {
          log: '你的棋子带着山岳之势落下——「力拔山兮」对轰「力拔山兮」，棋盘中央炸出一朵蘑菇云形状的金光。尘埃落定，大爷把金光闪闪的棋盘推到你面前：「拿去。这棋盘认你了。」',
          grantItemId: 'chaos_wuziqi',
          energyDelta: 25,
        },
        onFail: {
          log: '你的「力拔山兮」力量确实拔过来了——把旁边的健身器材拔塌了，砸中了你自己的后脑勺。大爷一边摇头一边拨打公园服务热线：「哎哟。」',
          hpDelta: -14,
        },
      },
    ],
  },

  // =====================================================================
  // 6. 误入深夜鉴宝连麦
  // =====================================================================
  {
    id: 'evt_chaos_jianbao',
    title: '误入深夜鉴宝连麦',
    spriteId: 'ev_chaos_jianbao',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '你被拉进一间挂满暖光灯的直播间。主播端着放大镜凑近镜头：「来，老弟，把东西举起来，让家人们开开眼。」弹幕齐刷刷分成「开门」「不开门」两派对轰。他放大镜一转，对准了你的装备。',
    codexLine: '一眼开门：你的穷，是现代工艺品。',
    choices: [
      {
        id: 'appraise_weapon',
        text: '交出武器：「您给掌掌眼」',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '运气检定 55% · 成功升档 / 失败当场变现',
        onSuccess: {
          log: '主播的放大镜突然定格，呼吸急促：「开门！！大博金啊家人们！！」金光从镜头里溢出来，你的武器品质当场拔高一档，弹幕刷起了整屏的「牛*」。',
          upgradeSlot: 'weapon',
        },
        onFail: {
          log: '主播端详三秒，缓缓摇头：「现代工艺品，老弟。」弹幕哄笑成一片。不过他当场报价收走，给了个实在价——烂是烂了点，但钱是真的。',
          goldDelta: 45,
        },
      },
      {
        id: 'bluff',
        text: '连麦吹牛：「这是传家宝，您眼水不行」',
        check: { stat: 'atk', difficulty: 14 },
        hint: '输出检定 · 吹上去就是巨款',
        onSuccess: {
          log: '你引经据典、术语连发，把主播绕得连连点头：「有点东西……我出高价！」你怀里的破烂当场变现成巨款，弹幕齐刷「高手在民间」。',
          goldDelta: 85,
        },
        onFail: {
          log: '主播冷笑一声，放大镜怼到你脸上：「这个裂纹是上周的，你跟我讲传家？」全网直播锐评，你社死到血条掉了半格。',
          hpDelta: -9,
        },
      },
      {
        id: 'lag',
        text: '突然卡住：「哎我网卡了……」',
        onSuccess: {
          log: '你火速假装掉线退出连麦。主播对着黑屏讲完了整整二十分钟鉴宝知识，你一句没落全听进了脑子——白嫖的经验也是经验。',
          energyDelta: 25,
        },
      },
    ],
  },

  // =====================================================================
  // 7. 餐桌上的丝瓜汤灵魂拷问
  // =====================================================================
  {
    id: 'evt_chaos_sigua',
    title: '餐桌上的丝瓜汤灵魂拷问',
    spriteId: 'ev_chaos_sigua',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '饭桌上，一碗热气腾腾的丝瓜汤被端到你面前，全桌长辈齐刷刷看过来：「喝！败火！」汤面上浮着的丝瓜片摆成了一个意味深长的阵型。气氛告诉你：这碗汤，不喝是不行的。',
    codexLine: '丝瓜汤的火，专灭肝火，也专点肝火。',
    choices: [
      {
        id: 'drink',
        text: '硬着头皮喝下',
        hint: '稳妥 · 获得保温杯',
        onSuccess: {
          log: '你闭眼一口闷。清甜！降火！从头顶到脚底的燥热一扫而空。长辈们满意地点头，桌上那位还把同款保温杯塞给了你：「会喝，是福气。」',
          grantItemId: 'chaos_sigua_soup',
          healPercent: 0.15,
        },
      },
      {
        id: 'refuse',
        text: '拍桌大喊：「我肝火不旺！」',
        check: { stat: 'def', difficulty: 11 },
        hint: '脸皮检定 · 失败后果严重',
        onSuccess: {
          log: '你一巴掌拍在桌上，声震屋瓦：「我！肝火不旺！」全桌死寂三秒，随后集体起立鼓掌。汤碗都为你让路，你的气势拉满，口袋里还被长辈偷偷塞了红包。',
          goldDelta: 20,
          energyDelta: 25,
        },
        onFail: {
          log: '「肝火不旺？！」长辈们被这句话点燃了真正的肝火。三碗丝瓜汤被强行灌下，你红温到头顶冒烟，血条在「都是为你好」的火力覆盖下大幅缩水。',
          hpDelta: -22,
        },
      },
    ],
  },

  // =====================================================================
  // 8. 自称始皇帝的打钱骗局（纯古代人物冒充梗，与任何现实无关）
  // =====================================================================
  {
    id: 'evt_chaos_qinshihuang',
    title: '自称始皇帝的打钱骗局',
    spriteId: 'ev_chaos_qinshihuang',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '天桥下，一个披着床单、头戴纸质冕旒的男人拦住你，压低声音：「朕，是始皇帝。朕的兵马俑被冻结了，只要 50 金币解冻费，朕就封你为——护俑大将军。」床单一角还印着「影视道具租赁，押金 30」。',
    codexLine: '两千年过去了，骗局的配方没变：先给你封个官。',
    choices: [
      {
        id: 'counter',
        text: '反骗：「放肆！朕才是始皇，你何人？」',
        check: { stat: 'atk', difficulty: 14 },
        hint: '输出检定 · 以骗制骗',
        onSuccess: {
          log: '你气场全开，反客为主。床单男当场愣住，扑通……没有下跪，但掏出了「返程路费」塞给你：「皇……皇上，臣有眼不识泰山！」说完抱着床单一路小跑消失在天桥尽头。',
          goldDelta: 60,
          energyDelta: 10,
        },
        onFail: {
          log: '他眼神一变：「大胆贼子，竟敢冒充朕！」床单袖子甩了你一脸。骗子反被你搞得红温，但你的脸也被床单抽肿了。',
          hpDelta: -8,
        },
      },
      {
        id: 'pay',
        text: '真给钱：万一是真的呢？',
        requiresGold: 50,
        check: { stat: 'luck', difficulty: 0.15 },
        hint: '支出 50 · 运气检定 15% · 隐藏欧皇返利 / 打水漂',
        onSuccess: {
          log: '你刚转账，床单男突然掏出一部停在「录屏中」的手机：「恭喜！你通过了我们街头整活实验！」——原来是个剧组，欧皇返利奖金当场到账，金额大到床单都在发光。',
          goldDelta: 500,
        },
        onFail: {
          log: '转账成功。对方秒把你拉黑，床单、冕旒、兵马俑，连同你的解冻费一起消失在天桥的人流里。远处传来他同伙的击掌声。',
        },
      },
      {
        id: 'stream',
        text: '掏出手机开直播挂他',
        onSuccess: {
          log: '你打开直播对准床单男：「家人们，今天遇到一个讲历史的。」在线人数破万，礼物刷个不停。床单男见势不妙溜了，你靠流量小赚一笔。',
          goldDelta: 18,
          energyDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // 9. 深夜球场的背带裤身影
  // =====================================================================
  {
    id: 'evt_chaos_trainee_gym',
    title: '深夜球场的背带裤身影',
    spriteId: 'ev_chaos_trainee_gym',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '凌晨的灯光球场，一个穿中分背带裤的身影独自运球。他的节奏带着某种韵律：转身、背身、靠打——每个动作都像在修炼某种失传身法。计分板上被人用马克笔写着：「练习时长：两年半」。',
    codexLine: '个人练习生，喜欢唱、跳、rap 和背身靠打。',
    choices: [
      {
        id: 'learn',
        text: '偷偷观摩，领悟「铁山靠」',
        check: { stat: 'atk', difficulty: 13 },
        hint: '输出检定 · 悟出武器',
        onSuccess: {
          log: '你盯着他背身靠打的动作看了两分半，突然福至心灵——原来力从地起，靠的是整座球场的灵魂！你当场领悟，转身对着空气一记标准铁山靠，球场的灯泡都被震得闪了闪。',
          grantItemId: 'chaos_basketball_25',
          energyDelta: 20,
        },
        onFail: {
          log: '你看得太入神，被他一记背转身靠打结结实实撞飞。倒地瞬间你只学会了一件事：疼。',
          hpDelta: -8,
        },
      },
      {
        id: 'steal',
        text: '趁他运球，顺走中分背带裤',
        check: { stat: 'spd', difficulty: 12 },
        hint: '敏捷检定 · 得防具',
        onSuccess: {
          log: '你猫着腰摸到长椅边，精准拎起背带裤就跑。身后传来一声划破夜空的：「你干嘛~哎哟！」——但你已经带着战利品消失在夜色里，跑位相当丝滑。',
          grantItemId: 'chaos_overalls',
        },
        onFail: {
          log: '你刚碰到背带裤，一颗篮球就精准砸中你的后脑勺——他根本没回头。中分背带裤的主人，对背后发生的一切了如指掌。',
          hpDelta: -10,
        },
      },
      {
        id: 'battle',
        text: '直接上去单挑',
        onSuccess: {
          log: '你走上球场把篮球拍飞：「别练了，打一场。」背带裤身影缓缓转身，运球声停了。他微微一笑：「你干嘛。」',
          startBattleEnemyId: 'chaos_enemy_trainee',
        },
      },
    ],
  },

  // =====================================================================
  // 10. Italian Brainrot 斗兽场（可重复 · 低权重填充）
  // =====================================================================
  {
    id: 'evt_chaos_brainrot_rift',
    title: 'Italian Brainrot 斗兽场',
    spriteId: 'ev_chaos_brainrot_rift',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 0.6,
    repeatable: true,
    description:
      '一道次元裂缝在墙上裂开，里面传出意大利语念经般的解说声。斗兽场中央，一只穿球鞋的鲨鱼正和一架鳄鱼轰炸机对峙——鲨鱼原地小碎步热身，鳄鱼的螺旋桨已经开始预热。场边电子屏滚动：「下注倒计时 00:30」。',
    codexLine: '左边会跑，右边会飞，你的金币只会没。',
    choices: [
      {
        id: 'bet_shark',
        text: '押 30 押穿球鞋的鲨鱼',
        requiresGold: 30,
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '下注 30 · 运气检定 60% · 输了被拉进斗兽场',
        onSuccess: {
          log: '鲨鱼蹬地起步，球鞋摩擦出火星，一个变向过掉了鳄鱼的炸弹！「TRALALERO TRALALA——」解说声浪掀翻屋顶，赔率兑现，你的钱包当场膨胀。',
          goldDelta: 75,
          setFlag: 'cx_rift_shark_win',
          energyDelta: 10,
        },
        onFail: {
          log: '鳄鱼的炸弹精准命中鲨鱼的鞋带，鲨鱼当场绊倒。安保螃蟹转头看向押输的你，钳子一挥：「输了？下场自己补。」本金没收，人进斗兽场。',
          startBattleEnemyId: 'chaos_enemy_shark',
        },
      },
      {
        id: 'bet_croc',
        text: '押 30 押鳄鱼轰炸机',
        requiresGold: 30,
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '下注 30 · 运气检定 60% · 输了被拉进斗兽场',
        onSuccess: {
          log: '鳄鱼轰炸机拉升、盘旋、投弹，一气呵成！「BOMBARDIRO CROCODILO——」炸弹雨点般落下，鲨鱼的球鞋都被炸飞了一只。赔率到账，抽象的世界也有金融秩序。',
          goldDelta: 80,
          setFlag: 'cx_rift_croc_win',
          energyDelta: 10,
        },
        onFail: {
          log: '鲨鱼用尾巴把炸弹全部拍回天上，鳄鱼被自己的炸弹削成了鳄鱼切片。安保螃蟹看向灰头土脸的你：「你，下场比赛。」本金没收，人进斗兽场。',
          startBattleEnemyId: 'chaos_enemy_croc',
        },
      },
      {
        id: 'watch',
        text: '不押，场边嗑瓜子看戏',
        hint: '精神股东 · 零风险',
        onSuccess: {
          log: '你在场边找了个好位置，嗑着瓜子看完整场对决。什么都没赢，但精神状态赢麻了——看戏，是最高级的参与。',
          energyDelta: 20,
          healPercent: 0.1,
        },
      },
    ],
  },

  // =====================================================================
  // 11. 误闯小区跷跷板圣地
  // =====================================================================
  {
    id: 'evt_chaos_disney',
    title: '误闯小区跷跷板圣地',
    spriteId: 'ev_chaos_disney',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '你抄近路穿过小区，却闯进了一片圣地：花园中央的跷跷板被围了三层人，有人排队两小时就为坐上去三秒钟。喇叭里循环播放着节拍，每个下来的人都满脸泪光，嘴里念念有词：「值得……都值得……」',
    codexLine: '世界最大的主题乐园：门票免费，排队自费。',
    choices: [
      {
        id: 'diss',
        text: '坐上去大喊：「我要 Diss 你！」',
        check: { stat: 'atk', difficulty: 14 },
        hint: '输出检定 · 攻击增益 flag + 能量',
        onSuccess: {
          log: '你坐上跷跷板，压下另一头，对着夜空喊出那句「我要 Diss 你！」全场沸腾，节拍声、欢呼声炸成一片。一股莫名的攻击欲涌上手臂——从今天起，谁挡你，你就 Diss 谁。',
          setFlag: 'cx_diss_shouted',
          energyDelta: 30,
        },
        onFail: {
          log: '你喊得太用力，跷跷板另一头的大姐直接被弹飞。全场安静，你被圣地保安请了出去，摔在花坛边上。',
          hpDelta: -6,
        },
      },
      {
        id: 'photo',
        text: '站外围观，拍照发短视频',
        onSuccess: {
          log: '你举着手机录下全过程：跷跷板、人群、节拍、泪光。视频发出去播放量爆炸，评论区齐刷「这就是抽象的圣地吗」。窝囊费加流量费，双份到账。',
          goldDelta: 35,
          energyDelta: 10,
        },
      },
      {
        id: 'queue',
        text: '老实排队，等下一轮',
        onSuccess: {
          log: '你排了四十分钟，终于轮到你坐了 3 秒。下来的时候你也满脸泪光。说不清为什么，但血条确实回了一截，精神状态领先版本。',
          healPercent: 0.12,
          energyDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // 12. 传统武馆：年轻人不讲武德
  // =====================================================================
  {
    id: 'evt_chaos_wulianbian',
    title: '传统武馆：年轻人不讲武德',
    spriteId: 'ev_chaos_wulianbian',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '一家老式武馆大门敞开，匾额写着「以和为贵」。白发馆主负手而立，对着空气缓缓出掌——掌风过处，五道残影连环抽鞭，檐下的灯笼全被抽灭。他回头看你：「年轻人，接得住吗？」',
    codexLine: '耗子尾汁之后，是闪电五连鞭。',
    choices: [
      {
        id: 'dodge',
        text: '切磋：躲过五连鞭',
        check: { stat: 'spd', difficulty: 13 },
        hint: '敏捷检定 · 成功获传家武器',
        onSuccess: {
          log: '五道鞭影连环抽来，你侧身、下蹲、翻滚，五连鞭全部落空！馆主收势大笑：「好！有神武！」他把一卷鞭法塞进你手里：「不讲武德的，就该用不讲武德的兵器治。」',
          grantItemId: 'chaos_wulianbian',
          energyDelta: 20,
        },
        onFail: {
          log: '第一鞭你就没躲过，剩下四鞭属于是鞭魂附体、自动索敌。你躺在武馆的软垫上反思人生：大意了，没有闪。',
          hpDelta: -12,
        },
      },
      {
        id: 'admit',
        text: '大喊：「大意了！我没有闪！」',
        onSuccess: {
          log: '你诚实得惊天动地。馆主收鞭抚掌：「年轻人诚实，难能可贵。」他泡了壶老茶让你坐下，边喝边给你讲养生之道。血条在茶香里缓缓回满。',
          healPercent: 0.2,
        },
      },
      {
        id: 'tank',
        text: '扎稳马步，硬接五连鞭',
        onSuccess: {
          log: '你扎稳马步：「来！」馆主点头赞许，然后五连鞭货真价实地全套招呼上来，武馆的牌匾都震掉了一角。既然这么想打——那就正式打。',
          startBattleEnemyId: 'chaos_enemy_master',
        },
      },
    ],
  },

  // =====================================================================
  // 13. 凌晨的「叮咚鸡」大喇叭
  // =====================================================================
  {
    id: 'evt_chaos_dingdong',
    title: '凌晨的「叮咚鸡」大喇叭',
    spriteId: 'ev_chaos_dingdong',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '凌晨的小巷里，一只接了回音效果的大喇叭正在循环播放魔性节奏：「叮咚鸡！叮咚叮咚鸡！」地面上亮起一串音符光点——这是一条节奏排雷走廊，踩错一步，喇叭音量翻倍。',
    codexLine: '别人排雷靠工兵，你排雷靠乐感。',
    choices: [
      {
        id: 'rhythm',
        text: '跟着节奏跳过去',
        check: { stat: 'spd', difficulty: 11 },
        hint: '敏捷检定 · 成功拿全套补给',
        onSuccess: {
          log: '叮咚！叮咚！叮咚鸡！你踩着音符光点一路舞过去，动作魔性但精准，最后一跳还自带转身。大喇叭为你播放胜利音效，走廊尽头的补给箱自动弹开。',
          healPercent: 0.15,
          goldDelta: 30,
          energyDelta: 20,
        },
        onFail: {
          log: '你在第二个音节就踩错了。喇叭音量翻倍，回音叠加到十个「叮咚鸡」同时轰炸，你捂着耳朵踉跄冲出走廊，血条被音波磨掉一截。',
          hpDelta: -12,
        },
      },
      {
        id: 'cover',
        text: '捂耳朵硬冲',
        hint: '无检定 · 纯掉血',
        onSuccess: {
          log: '你捂紧耳朵闷头狂奔。物理防御生效了一半，另一半魔性节奏顺着脚底板传了上来——冲出走廊时，你的腿还在不受控地打拍子。',
          hpDelta: -10,
        },
      },
      {
        id: 'record',
        text: '录下来发到群里',
        onSuccess: {
          log: '你录了十秒发进群。三分钟后，全群都在发「叮咚鸡」表情包，还有人给你转了红包：「谢谢，现在我也睡不着了。」',
          goldDelta: 15,
          energyDelta: 10,
        },
      },
    ],
  },

  // =====================================================================
  // 14. 「你后面有车！」
  // =====================================================================
  {
    id: 'evt_chaos_behind_car',
    title: '「你后面有车！」',
    spriteId: 'ev_chaos_behind_car',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '你正走在路上，身后突然传来一声撕心裂肺的大吼：「你后面有车————！！」声源不明，真假不明，但你的腿已经开始犹豫，要不要当场表演一个飞身扑倒。',
    codexLine: '这句话每年在全世界骗出无数个漂亮的翻滚。',
    choices: [
      {
        id: 'dive',
        text: '立刻飞身扑倒',
        check: { stat: 'spd', difficulty: 12 },
        hint: '敏捷检定 · 失败大额掉血',
        onSuccess: {
          log: '你标准团身前滚翻，动作干净利落。身后「唰」地刮过一阵风——一辆大运货车的残影擦着你的后背呼啸而过，车斗里洒出一地金币，哗啦啦砸在你周围。大运，真的来撞你了。',
          goldDelta: 40,
          energyDelta: 15,
        },
        onFail: {
          log: '你扑倒了，但车不存在的。你结结实实摔在路牙子上，围观群众齐声倒数打分：动作分 9.5，安全分 0。',
          hpDelta: -20,
        },
      },
      {
        id: 'calm',
        text: '纹丝不动：「那咋了」',
        hint: '精神流 · 能量增益 + flag',
        onSuccess: {
          log: '你连头都没回，淡淡吐出两个字：「那咋了。」吼声戛然而止。身后仿佛真的有车，但你纹丝不动，车流绕着你走。有人补了一句「如何呢，又能怎」，你的精神力突破天际。',
          setFlag: 'cx_na_zha_le',
          energyDelta: 25,
        },
      },
      {
        id: 'look',
        text: '回头确认到底有没有车',
        onSuccess: {
          log: '你回头看了整整三秒。没有车，但所有人都盯着你，仿佛在等你给出一个交代。你被这种沉默的注视烫得后退半步，崴了下脚。',
          hpDelta: -6,
        },
      },
    ],
  },

  // =====================================================================
  // 15. 「鸡汤来咯！」
  // =====================================================================
  {
    id: 'evt_chaos_soup_pangolin',
    title: '「鸡汤来咯！」',
    spriteId: 'ev_chaos_soup_pangolin',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '一阵苍老的吆喝由远及近：「鸡汤来咯——鸡汤来咯——！」一位端着汤锅的身影出现在路口，锅盖缝隙里冒着可疑的紫烟。你隐约看到锅边探出一只带鳞片的爪子，又飞快缩了回去。',
    codexLine: '鸡汤来咯，穿山甲也是这么说的。',
    choices: [
      {
        id: 'drink',
        text: '喝！赌一个高攻狂暴',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 成功狂暴 / 失败掉血',
        onSuccess: {
          log: '汤一入口，全身毛孔轰然张开——上头了！但这次是好的那种：力量顺着脊椎往上冲，你感觉自己能一拳打穿一面墙。狂暴，但可控（大概）。',
          setFlag: 'cx_soup_rage',
          energyDelta: 30,
          healPercent: 0.1,
        },
        onFail: {
          log: '汤一入口，世界开始旋转。紫烟版本的鸡汤果然加了料，你扶着墙缓了半天，血条跟着汤一起见了底的一半。',
          hpDelta: -14,
        },
      },
      {
        id: 'expose',
        text: '识破：「这锅里炖的是穿山甲吧！」',
        hint: '识破阴谋 · 获得解毒遗物',
        onSuccess: {
          log: '你一声喝破。端锅的身影僵在原地，锅盖底下传出心虚的窸窣声。「……老弟，你眼睛毒啊。」他默默从怀里掏出一件护身物件塞给你：「拿着，解百毒。今天的事，就当没发生。」',
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
      {
        id: 'ask',
        text: '先问一句：「这汤谁炖的？」',
        onSuccess: {
          log: '「我炖的！纯……纯鸡汤！」对方答得越快，锅盖底下的窸窣声越响。你婉拒了汤，但对方为了让你闭嘴，硬塞给你一笔「封口费」。',
          goldDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // 16. 「动物园夜游守则（撕掉的那一页）」
  // =====================================================================
  {
    id: 'evt_chaos_zoo_trip',
    title: '「动物园夜游守则」',
    spriteId: 'ev_chaos_zoo_trip',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '路边公告栏里贴着一张沾满黑渍的《动物园游览守则》：「1. 大象耳朵很大，请不要相信水母区地图；2. 若看见蓝衣管理员在喂食兔子，请立刻……」后面一半被一只毛茸茸的爪子撕走了。',
    codexLine: '如果看见大象长着兔子的牙齿，请迅速前往海洋馆买一杯冰美式。',
    choices: [
      {
        id: 'follow_blue',
        text: '顺着蓝衣管理员的方向走',
        check: { stat: 'spd', difficulty: 0.5 },
        hint: '速度检定 · 成功避开异变拿装备 / 失败遭规则反噬 -16 HP',
        onSuccess: {
          log: '你假装自己也是一只找不到北的水母，完美融入背景噪音，顺手从海洋馆柜台捡回一件强力规则遗物。',
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
        onFail: {
          log: '你刚走到狮子园门口，所有兔子的头同时一百八十度转了过来！吓得你连滚带爬掉了一大管血。',
          hpDelta: -16,
        },
      },
      {
        id: 'rewrite',
        text: '掏出圆珠笔在守则底下加一条：「禁止扣血」',
        onSuccess: {
          log: '写完那一刻，空气中传来一声叹息：「……行吧，这届游客真难带。」一只看不见的爪子给你塞了笔补偿费。',
          goldDelta: 22,
          energyDelta: 15,
        },
      },
    ],
  },

  // =====================================================================
  // 17. 「帕鲁打工面试现场」
  // =====================================================================
  {
    id: 'evt_chaos_palworld_offer',
    title: '「帕鲁打工面试现场」',
    spriteId: 'ev_chaos_palworld_offer',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '一台自助招工机竖在十字路口，屏幕循环播放：「诚聘帕鲁：每日仅工作 23.5 小时，提供免费红色野莓管饱！老实肯干者优先发放帕鲁球认证工牌！」旁边蹲着两只帕鲁正在拿镐子敲地面。',
    codexLine: '只要你足够像帕鲁，老板就真的会把你丢进矿场。',
    choices: [
      {
        id: 'work_hard',
        text: '现场拧螺丝打工半小时',
        onSuccess: {
          log: '你拧螺丝速度比流水线还快，工头感动得流下两行热泪，当场给你发了一笔高薪加班费。',
          goldDelta: 30,
          hpDelta: -4,
        },
      },
      {
        id: 'steal_ball',
        text: '趁机把旁边的粉色装备框抱走',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 摸走盲盒 / 失败被工头发现扣血',
        onSuccess: {
          log: '工头正在开早会，你神不知鬼不觉拖走了一整箱高配装备盲盒！',
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
        },
        onFail: {
          log: '「你不干，怎么还敢顺东西？」两只帕鲁抡着锤子追了你三条街。',
          hpDelta: -10,
        },
      },
    ],
  },

  // =====================================================================
  // 18. 「404 Not Found 神秘暗门」
  // =====================================================================
  {
    id: 'evt_chaos_404_door',
    title: '「404 Not Found 暗门」',
    spriteId: 'ev_chaos_404_door',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '本该是一堵水泥墙的地方突然浮现出一扇闪烁着马赛克的门，门牌只印着三个大字：「404」。门缝里时不时飘出「网页已丢失」「请检查网络连接」和金币叮当响的声音。',
    codexLine: '只要你不去刷新页面，BUG 就会变成你的外挂。',
    choices: [
      {
        id: 'kick_router',
        text: '一脚踢进去捡漏',
        check: { stat: 'atk', difficulty: 0.55 },
        hint: '攻击检定 · 成功卡进后台仓库拿紫装 / 失败遭 404 乱码雷击',
        onSuccess: {
          log: '你一脚踹开马赛克门，发现里面堆满程序员忘删的测试道具！随便捡了一件紫装出来。',
          grantRandomItem: { kind: 'equipment', minRarity: 'epic' },
        },
        onFail: {
          log: '「502 Bad Gateway！」门里喷出一股强电流把你电成了爆炸头！',
          hpDelta: -18,
        },
      },
      {
        id: 'refresh',
        text: '按 F5 礼貌刷新两次',
        onSuccess: {
          log: '页面重新加载完成！你的血条与能量莫名其妙同步刷新回满一大截！',
          healPercent: 0.15,
          energyDelta: 25,
        },
      },
    ],
  },

  // =====================================================================
  // 19. 「草台班子临时搭台」
  // =====================================================================
  {
    id: 'evt_chaos_caotai_stage',
    title: '「草台班子临时搭台」',
    spriteId: 'ev_chaos_caotai_stage',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '几个戴着塑料皇冠的路人正用木板和纸箱在空地中央拼一个舞台，旁边横幅写着：「宇宙第一跨界巅峰决赛（缺一名拉二胡或挨打的替补）」。导演拿着保温杯问你能不能顶个场。',
    codexLine: '这世上所有的名场面，背后都是两卷透明胶带粘出来的。',
    choices: [
      {
        id: 'perform',
        text: '上台来一段《退堂鼓十级》',
        onSuccess: {
          log: '你一首节奏极其敷衍但氛围感拉满的退堂鼓征服了所有观众，打赏的零钱直接把保温杯塞满了。',
          goldDelta: 25,
          energyDelta: 15,
        },
      },
      {
        id: 'loot_prop',
        text: '用胶带帮导演固定舞台换件道具',
        onSuccess: {
          log: '舞台终于不晃了！导演感激涕零，把剧组压箱底的特效道具全打包塞给你。',
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
    ],
  },

  // =====================================================================
  // 20. 「凌晨两点曼波电台」
  // =====================================================================
  {
    id: 'evt_chaos_mambo_radio',
    title: '「凌晨两点曼波电台」',
    spriteId: 'ev_chaos_mambo_radio',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '一台生锈的收音机自己亮起了绿灯，里面传出甜美又魔性的声音：「哈基米、哈基米、曼波~ 欢迎收听深夜补血频道，请选择你的今晚歌单……」',
    codexLine: '不要小看任何一首只在二创区活着的魔性 BGM。',
    choices: [
      {
        id: 'listen_mambo',
        text: '单曲循环《曼波摇摆》（回血 + 充能）',
        onSuccess: {
          log: '虽然脑子已经彻底洗脑成了曼波形状，但脚步莫名轻快，伤口也愈合了一大块！',
          healPercent: 0.18,
          energyDelta: 20,
        },
      },
      {
        id: 'donate_coin',
        text: '投币点播《铁山靠 Remix》',
        requiresGold: 15,
        hint: '花费 15 货币 · 换取高稀有装备盲盒',
        onSuccess: {
          log: '收音机吐出一张金光闪闪的神秘黑胶兑换券——上面缠着件强力装备！',
          goldDelta: -15,
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
        },
      },
    ],
  },

  // =====================================================================
  // 21. 「冰红茶曼巴深夜球场」
  // =====================================================================
  {
    id: 'evt_chaos_mamba_court',
    title: '「曼巴深夜篮球场」',
    spriteId: 'ev_chaos_mamba_court',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '探照灯骤然打开，一个空荡荡的露天球场出现在你眼前。三分线外放着两瓶没开封的 2L 装冰红茶，篮板上面用粉笔写着：「你见过凌晨四点的掉落表吗？」',
    codexLine: '冰红茶越冰，后仰跳投越离谱。',
    choices: [
      {
        id: 'shoot_three',
        text: '来一记超远后仰三分！',
        check: { stat: 'atk', difficulty: 0.55 },
        hint: '攻击检定 · 投中获紫装 / 投歪砸中自己 -16 HP',
        onSuccess: {
          log: '唰——空心入网！探照灯一闪，记分牌里掉出一件闪着紫光的传说装备箱！',
          grantRandomItem: { kind: 'equipment', minRarity: 'epic' },
        },
        onFail: {
          log: '球砸到篮筐沿以三倍速弹回来正中你鼻梁！「孩子们，这球确实有点难防……」',
          hpDelta: -16,
        },
      },
      {
        id: 'drink_tea',
        text: '拧开冰红茶猛灌半瓶就溜',
        onSuccess: {
          log: '一口冰镇甜味冲进天灵盖！瞬间清醒回血，大招能量也咕嘟嘟往上涨。',
          healPercent: 0.14,
          energyDelta: 30,
        },
      },
    ],
  },

  // =====================================================================
  // 22. 「《禁止反转》魔幻厨房」
  // =====================================================================
  {
    id: 'evt_chaos_pan_kitchen',
    title: '「禁止反转魔幻厨房」',
    spriteId: 'ev_chaos_pan_kitchen',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '路口一口悬浮的黑色大铁锅正在自己颠勺，锅底刻着四个醒目的红色大字：「禁止反转」。刚一靠近，旁边跳出字幕：【你以为这是毒锅？反转了！其实是补锅——又反转了！】',
    codexLine: '看到第四重反转的时候，锅里的菜已经凉了。',
    choices: [
      {
        id: 'eat_spoon',
        text: '赌一赌！直接盛一勺吃下去',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '50% 概率 · 吃到真补药升装备 / 吃到毒菜掉 18 HP',
        onSuccess: {
          log: '反转成真补药了！锅底还藏着一块磨刀石，帮你把随身武器打磨了一番。',
          upgradeSlot: 'weapon',
          healPercent: 0.12,
        },
        onFail: {
          log: '字幕跳出：【其实根本没反转，就是加了半斤朝天椒！】辣得你原地掉了一大管血。',
          hpDelta: -18,
        },
      },
      {
        id: 'wash_pan',
        text: '帮它刷一遍锅底换打赏',
        onSuccess: {
          log: '铁锅舒服得发出嗡嗡共鸣，倒出几十枚之前掉在锅灰里的硬币给你。',
          goldDelta: 24,
        },
      },
    ],
  },

  // =====================================================================
  // 23. 「九块九拼单卡出金 Bug」
  // =====================================================================
  {
    id: 'evt_chaos_lottery_bug',
    title: '「九块九卡出金 Bug 现场」',
    spriteId: 'ev_chaos_lottery_bug',
    floors: [1, 2, 3],
    world: 'all',
    chaos: true,
    weight: 1,
    description:
      '路边摆着一个快散架的扭蛋机，上面贴着纸条：「程序员手滑把出金概率多写了个零，趁热修复前赶紧薅！」旁边已经排了三个史莱姆和一只大鹅。',
    codexLine: '每次看到「程序员忘改系数」，钱包都蠢蠢欲动。',
    choices: [
      {
        id: 'pull_ten',
        text: '交 20 货币趁 Bug 没修连抽十发！',
        requiresGold: 20,
        hint: '花费 20 货币 · 保底出稀有以上装备/遗物',
        onSuccess: {
          log: '咔哒咔哒一通乱响，金光差点照瞎你的眼睛！趁系统回档前你把最闪那件揣兜里就跑！',
          goldDelta: -20,
          grantRandomItem: { minRarity: 'epic' },
        },
      },
      {
        id: 'report_bug',
        text: '截图反馈给客服换安慰奖',
        onSuccess: {
          log: '客服发来回执：「感谢反馈，Bug 已修复，为您发放 15 货币与少量能量作为封口费。」',
          goldDelta: 15,
          energyDelta: 20,
        },
      },
    ],
  },
  // ----- v3.0 混沌加料（+7 个顶级事件，共 30 个顶级事件） -----
  ...CHAOS_V3_EVENTS,
];
