// =============================================================================
// 位面十「黑化童话・安徒生打工人集」全量热梗事件（23 个：2 隐藏链 / 2 连环博弈 / 2 跟班 / 6 独立 / 4 陷阱 / 2 填充 / Boss 门前）
// =============================================================================

import type { GameEventDef } from '../engine/types';

export const FAIRY_EVENTS: GameEventDef[] = [
  // ---------------- 连锁线 A：童话劳动法维权线 ----------------
  {
    id: 'ft_evt_charter_1',
    title: '黑森林矿洞七矮人罢工密会',
    spriteId: 'ft_dwarf',
    floors: [1, 2],
    excludesFlags: ['ft_charter_start'],
    world: 'world_fairy',
    codexLine: '只要七个矿工同时把稿子一扔，公主就得自己学着洗碗了。',
    description:
      '树洞后面的矿井里挤满了举着小木牌抗议的小矮人。领头的矮人把一份写满爪印的《童话打工人八小时工作制倡议书》塞到你手里：「兄弟，帮我们把请愿书送到城堡法务部行不行？」',
    choices: [
      {
        id: 'sign_petition',
        text: '当场签字领衔！接下【童话劳动法维权线】',
        hint: '开启【童话劳动法维权线】 · +大招能量并开启后续宪章线',
        onSuccess: {
          log: '你在倡议书首页摁下了鲜红的手印，七个小矮人激动得把矿灯拧成激光灯舞给你壮行！',
          energyDelta: 24,
          goldDelta: 10,
          setFlag: 'ft_charter_start',
        },
      },
      {
        id: 'take_gems',
        text: '算了，只顺走两块边角矿石当路费',
        onSuccess: {
          log: '小矮人见你不想掺和，叹着气塞给你几枚碎宝石当辛苦费。',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'ft_evt_charter_2',
    title: '白雪工会与城堡仲裁委员会',
    spriteId: 'it_ft_charter',
    floors: [2, 3],
    requiresFlags: ['ft_charter_start'],
    excludesFlags: ['ft_charter_ready'],
    world: 'world_fairy',
    codexLine: '当矿工、木偶和姜饼人全部联合起来，连恶毒王后的魔镜都得按规定交五险一金。',
    description:
      '隐藏在老橡树下的童话秘密仲裁庭挤满了林间打工人。法官猫头鹰敲响法槌：「这份《童话劳动法宪章》只差最后一位证人签名就能正式生效对抗恶毒王后了！」',
    choices: [
      {
        id: 'ratify_charter',
        text: '大笔一挥盖章生效！领走《童话劳动法宪章》',
        hint: '★ 维权线第二步 · 获关键遗物《童话劳动法宪章》',
        onSuccess: {
          log: '金光闪过，整本宪章自动飞入你的背包！所有森林劳工同时欢呼，王后城堡里的加班警报瞬间哑火了一半！',
          setFlag: 'ft_charter_ready',
          grantItemId: 'ft_rel_charter',
          goldDelta: 15,
        },
      },
      {
        id: 'settle_cash',
        text: '选择私下庭外和解，拿笔补偿金走人',
        onSuccess: {
          log: '仲裁庭给了你一袋金苹果和点心券作为调解补助。',
          healPercent: 0.16,
          goldDelta: 24,
        },
      },
    ],
  },

  // ---------------- 连锁线 B：毒苹果收购王后线 ----------------
  {
    id: 'ft_evt_apple_1',
    title: '森林有机水果合作社的阴谋',
    spriteId: 'ev_ft_apple',
    floors: [1, 2],
    excludesFlags: ['ft_apple_start'],
    world: 'world_fairy',
    codexLine: '王后还在用手工泡毒药的作坊模式，而你已经看上了生鲜供应链垄断权。',
    description:
      '果园深处停着一车刚摘下来的红苹果，一只戴着墨镜的乌鸦经纪人悄悄凑过来：「老板，恶毒王后全靠毒苹果搞宫斗，咱只要先抢注『毒苹果®』商标，就能直接卡死她的原材料！」',
    choices: [
      {
        id: 'register_brand',
        text: '立刻投资抢注商标！布局【毒苹果收购线】',
        hint: '开启【毒苹果收购线】 · +能量并解锁资本并购后续',
        onSuccess: {
          log: '你用三张收据和一枚树叶印章火速抢注了品牌专利，乌鸦朝你竖起翅膀：「下一站去找投行递招股书！」',
          energyDelta: 18,
          goldDelta: 12,
          setFlag: 'ft_apple_start',
        },
      },
      {
        id: 'eat_fresh',
        text: '不搞资本运作，挑两颗没泡药的啃了回血',
        onSuccess: {
          log: '嘎嘣脆的甜苹果下肚，体力恢复了不少！',
          healPercent: 0.15,
          goldDelta: 12,
        },
      },
    ],
  },
  {
    id: 'ft_evt_apple_2',
    title: '毒苹果集团 Pre-IPO 资本路演',
    spriteId: 'it_ft_apple',
    floors: [2, 3],
    requiresFlags: ['ft_apple_start'],
    excludesFlags: ['ft_apple_ready'],
    world: 'world_fairy',
    codexLine: '既然打不过黑心城堡的毒苹果，那就把毒苹果公司买下来送去敲钟上市。',
    description:
      '几名穿着燕尾服的森林风投大佬正围着你的「毒苹果®轻食概念 PPT」狂点头：「把『一吃就睡』包装成『深度零焦虑助眠果』，这估值直接起飞！就差董事长签字敲钟了！」',
    choices: [
      {
        id: 'go_public',
        text: '签字敲钟上市！拿下《毒苹果集团招股书》',
        hint: '★ 收购线第二步 · 获关键遗物《毒苹果集团招股书》',
        onSuccess: {
          log: '铜钟敲响，全童话王国的果园股份瞬间汇入你名下！拿着这份招股书，连恶毒王后的御用果盘都归你管了！',
          setFlag: 'ft_apple_ready',
          grantItemId: 'ft_rel_apple',
        },
      },
      {
        id: 'sell_patent',
        text: '把商标直接卖给隔壁柠檬水连锁店',
        onSuccess: {
          log: '对方痛快付了一大笔现金收购款，落袋为安也不赖。',
          goldDelta: 36,
        },
      },
    ],
  },

  // ---------------- 连环博弈 1：疯帽子午夜茶会连环赌局 ----------------
  {
    id: 'ft_evt_tea_1',
    title: '疯帽子永不落幕的茶会赌局（第一轮）',
    spriteId: 'ev_ft_tea',
    floors: [1, 2, 3],
    world: 'world_fairy',
    codexLine: '只要时钟永远停在下午六点，喝茶赌局就永远不算迟到。',
    description:
      '长桌铺满奇形怪状的茶杯，三月兔和疯帽子正拿扑克牌当筹码：「客官来一杯玄学盲茶吗？猜中哪杯没被睡鼠加料，先赢 18 金币，还能加注冲击我们的压箱底紫装！」',
    choices: [
      {
        id: 'guess_cup',
        text: '闭眼挑中间那杯冒粉烟的！冲击第二轮加注',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 猜中 +18 货币并进入【茶会压轴盲盒】 / 猜错 -8 HP',
        onSuccess: {
          log: '居然是一杯香醇极品红茶！疯帽子拍手叫绝：「好手气！敢不敢再猜一局压轴瓷壶？」',
          goldDelta: 18,
          setFlag: 'ft_tea_step2',
          nextEventId: 'ft_evt_tea_2',
        },
        onFail: {
          log: '杯底钻出一只打喷嚏的睡鼠把热茶全泼你脸上了……烫得直跳脚。',
          hpDelta: -8,
        },
      },
      {
        id: 'sip_safe',
        text: '谢绝赌局，端起白开水安静蹭两块方糖',
        onSuccess: {
          log: '你稳稳拿了一小把餐桌零花钱和方糖，平平安安歇了口气。',
          goldDelta: 8,
          healPercent: 0.08,
        },
      },
    ],
  },
  {
    id: 'ft_evt_tea_2',
    title: '疯帽子茶会・压轴金壶局（第二轮）',
    spriteId: 'ev_ft_tea',
    floors: [1, 2, 3],
    requiresFlags: ['ft_tea_step2'],
    world: 'world_fairy',
    codexLine: '喝茶喝到第二轮还在加注的，不是赌神就是疯帽子本人。',
    description:
      '疯帽子掀起天鹅绒茶罩，底下摆着两把闪闪发光的茶壶：「最后一把！猜对就把稀有紫装抱走；猜错？刚才赢的零花钱收回，外加吃一记怀表重击！」',
    choices: [
      {
        id: 'double_down',
        text: '全部梭哈！掀开左边那把刻着兔子的茶壶！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 赢得随机紫装 / 失败扣 15 货币与 10 HP',
        onSuccess: {
          log: '壶盖弹开，里面藏着疯帽子珍藏多年的紫色神装！「今天你比兔子还走运，拿走吧！」',
          clearFlag: 'ft_tea_step2',
          grantRandomItem: { kind: 'equipment', minRarity: 'epic' },
        },
        onFail: {
          log: '壶里跳出十几个乱敲的发条闹钟，把你撞了个鼻青脸肿，钱包也被顺手抹平了。',
          clearFlag: 'ft_tea_step2',
          goldDelta: -15,
          hpDelta: -10,
        },
      },
      {
        id: 'cash_safe',
        text: '见好就收！揣着第一轮的赏金溜之大吉',
        onSuccess: {
          log: '不贪最后一口汤才是真高手！你拍拍衣袖带着战利品优雅离席。',
          clearFlag: 'ft_tea_step2',
          energyDelta: 15,
        },
      },
    ],
  },

  // ---------------- 连环博弈 2：灰姑娘零点马车黑市竞拍 ----------------
  {
    id: 'ft_evt_bet_1',
    title: '灰姑娘午夜马车黑市牌照（第一阶段）',
    spriteId: 'it_ft_pumpkin',
    floors: [1, 2, 3],
    world: 'world_fairy',
    codexLine: '十一点五十五分抢到的不止是舞会入场券，还有转手翻倍的稀缺车牌。',
    description:
      '皇宫舞会门口挤满急着打车回家的贵族，一位鼠车夫悄悄拉住你：「12 金币买张半夜加急马车预约号？只要赶在仙女教母清场前出票，转手就能去黑市翻倍换紫装！」',
    choices: [
      {
        id: 'buy_ticket',
        text: '掏 12 货币抢这张午夜头等马车牌照！',
        requiresGold: 12,
        hint: '消耗 12 货币 · 60% 抢票成功进入【贵族转手拍卖场】 / 失败变成普通南瓜',
        check: { stat: 'luck', difficulty: 0.6 },
        onSuccess: {
          log: '号牌「叮」一声变成金色通行证！几位落单的大公爵瞬间围上来出高价求购！',
          goldDelta: -12,
          setFlag: 'ft_bet_step2',
          nextEventId: 'ft_evt_bet_2',
        },
        onFail: {
          log: '钟声提前敲响，车牌在手里「噗」地变回了一片烂菜叶……好在看着搞笑涨了点气势。',
          goldDelta: -12,
          energyDelta: 15,
        },
      },
      {
        id: 'walk_home',
        text: '省钱走路回家，顺便捡点沿路糖果',
        onSuccess: {
          log: '你拒绝当黄牛韭菜，走路锻炼反而神清气爽。',
          energyDelta: 12,
          healPercent: 0.08,
        },
      },
    ],
  },
  {
    id: 'ft_evt_bet_2',
    title: '皇宫门前黄牛竞价拍卖会（第二阶段）',
    spriteId: 'ev_ft_castle',
    floors: [1, 2, 3],
    requiresFlags: ['ft_bet_step2'],
    world: 'world_fairy',
    codexLine: '零点过一分之前，一张马车票在皇宫门口比宝石王冠还抢手。',
    description:
      '两位急着赶末班车回封地的领主同时朝你伸手：一位直接捧出 40 货币现金，另一位神秘收藏家愿意拿随身紫色宝物盲盒跟你当场等价交换！',
    choices: [
      {
        id: 'trade_epic',
        text: '换收藏家手里的紫色传承宝物！',
        onSuccess: {
          log: '收藏家毫不含糊地摘下传家宝物塞给你，自己跳上南瓜车一溜烟跑了！',
          clearFlag: 'ft_bet_step2',
          grantRandomItem: { minRarity: 'epic' },
        },
      },
      {
        id: 'sell_gold',
        text: '直接收下 40 货币现钱！稳赚不赔',
        onSuccess: {
          log: '领主痛快数清金币递到你手上，你看着鼓起来的钱袋心花怒放。',
          clearFlag: 'ft_bet_step2',
          goldDelta: 40,
        },
      },
    ],
  },

  // ---------------- 2 个极稀有跟班招募 ----------------
  {
    id: 'ft_evt_cat',
    title: '树梢上只剩一张笑脸的柴郡猫',
    spriteId: 'cp_ft_cat',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_ft_cat'],
    world: 'world_fairy',
    codexLine: '它能把身体全部隐身只留一排大白牙，专治各种甲方抓人开会。',
    description:
      '黑森林树杈上凭空浮现出一轮弯弯的猫脸微笑，紧接着一只紫条纹胖猫慢慢显形：「这里的童话角色个个都疯了，要不请我当你的战术跟班？只收 15 个金币罐头费～」',
    choices: [
      {
        id: 'hire_cat',
        text: '交出 15 货币罐头费，邀请【柴郡猫】入队！',
        requiresGold: 15,
        hint: '★ 极稀有跟班「柴郡猫」（闪避 +10%，闪避/暴击追加 50% 偷袭 + 8 能量）',
        onSuccess: {
          log: '柴郡猫优雅地舔了舔爪子，化作一抹紫色残影跳到你的肩头：「别眨眼，待会儿一起偷袭！」',
          goldDelta: -15,
          setFlag: 'recruited_ft_cat',
          recruitCompanion: 'ft_cat',
        },
      },
      {
        id: 'wave_cat',
        text: '预算不够，对着它的笑脸挥挥手告别',
        onSuccess: {
          log: '柴郡猫朝你眨眨眼散成一缕紫烟，留下一股提神薄荷味帮你恢复状态。',
          healPercent: 0.15,
          energyDelta: 20,
        },
      },
    ],
  },
  {
    id: 'ft_evt_pinocchio',
    title: '正在背诵周报话术的匹诺曹',
    spriteId: 'cp_ft_pinocchio',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_ft_pinocchio'],
    world: 'world_fairy',
    codexLine: '他说「我绝对没有摸鱼」，话音刚落木头鼻子已经把对面城墙捅穿了。',
    description:
      '一个穿着背带短裤的小木偶正对着树洞练发言：「项目进度 99%……昨晚我真没早退……」每念一句鼻子就「嘎吱」长出半米。看见你路过，他眼睛一亮：「带我走吧！我撒谎时战斗力超高！」',
    choices: [
      {
        id: 'hire_pinocchio',
        text: '欢迎入队！邀【长鼻子匹诺曹】一起并肩瞎扯',
        hint: '★ 极稀有跟班「匹诺曹」（每 3 动长鼻子 140% 真伤 + 眩晕 0.6 秒）',
        onSuccess: {
          log: '匹诺曹郑重敬礼：「我发誓以后只说实话！」——话音刚落鼻子又长了两寸，威慑力拉满！',
          setFlag: 'recruited_ft_pinocchio',
          recruitCompanion: 'ft_pinocchio',
        },
      },
      {
        id: 'give_paint',
        text: '送他一点木蜡油，顺便讨杯咖啡豆提神',
        onSuccess: {
          log: '老木匠的儿子感激地塞给你一颗咖啡豆和一点心得笔记！',
          energyDelta: 25,
          grantConsumableId: 'cons_coffee_bean',
        },
      },
    ],
  },

  // ---------------- 6 个独立童话奇遇（含消耗品奖励） ----------------
  {
    id: 'ft_evt_match_girl',
    title: '卖火柴小女孩的深夜杂货摊',
    spriteId: 'it_ft_stick',
    floors: [1, 2, 3],
    world: 'world_fairy',
    codexLine: '现在的小女孩早就不傻站着挨冻了，人家改卖高毛利火柴盲盒与热美式。',
    description:
      '雪夜墙角点着一盏暖融融的小火炉，卖火柴的小女孩裹着羽绒服推着货车：「客官买盒幸运火柴盲盒吗？10 货币一盒保底开蓝装，不买也可以免费领杯提神冰美式暖暖手！」',
    choices: [
      {
        id: 'buy_matchbox',
        text: '花 10 货币买一盒！顺便试试擦亮第一根',
        requiresGold: 10,
        onSuccess: {
          log: '火光闪过，里面居然真蹦出了一件闪亮装备，小女孩还附赠了一包随身梗道具！',
          goldDelta: -10,
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
          grantRandomConsumable: true,
        },
      },
      {
        id: 'free_coffee',
        text: '钱包紧，接过她递来的免费浓缩冰美式',
        onSuccess: {
          log: '「加油啊打工人！」你收好浓缩冰美式，寒夜里心里暖了不少。',
          healPercent: 0.12,
          grantConsumableId: 'cons_americano',
        },
      },
    ],
  },
  {
    id: 'ft_evt_red_hood',
    title: '小红帽同城闪送超时危机',
    spriteId: 'ft_wolf',
    floors: [1, 2, 3],
    world: 'world_fairy',
    codexLine: '大灰狼在前面堵路，外婆在屋里催单，还剩三分钟就要超时扣钱了。',
    description:
      '穿着红色外卖冲锋衣的小红帽骑着小电驴停在岔路口满头大汗：「兄弟搭把手！大灰狼把近路堵了，帮我跑赢这单送去外婆家，配送赏金和提神点滴分你一半！」',
    choices: [
      {
        id: 'sprint_deliver',
        text: '接过竹篮全速冲刺绕过狼窝！',
        check: { stat: 'spd', difficulty: 13 },
        hint: '速度检定 · 准时送达拿 22 货币 + 红牛静脉点滴 / 失败摔进荆棘 -10 HP',
        onSuccess: {
          log: '你在倒计时最后一秒把餐盒塞进木屋门口！外婆和平台同时发来五星好评与神级补给！',
          goldDelta: 22,
          grantConsumableId: 'cons_redbull_iv',
        },
        onFail: {
          log: '光顾着加速结果拐弯踩滑滚进刺槐丛，餐没超时但腿先划破了。',
          hpDelta: -10,
        },
      },
      {
        id: 'share_basket',
        text: '不赶时间，陪她原地歇息分吃两块糕点',
        onSuccess: {
          log: '虽然平台扣了超时费，但篮子里的红糖蛋糕真香，血量与精神都稳住了。',
          healPercent: 0.2,
          energyDelta: 18,
        },
      },
    ],
  },
  {
    id: 'ft_evt_emperor_show',
    title: '皇帝的新衣高定新品发布会',
    spriteId: 'it_ft_crown',
    floors: [1, 2, 3],
    world: 'world_fairy',
    codexLine: '只要甲方说这套空气织物价值连城，台下就必须全体鼓掌说好。',
    description:
      '皇宫红毯上，大腹便便的皇帝正穿着空气大步走秀，礼仪官拿着小本本盯紧每个观众：「凡是夸出花样的，重赏 25 金币；敢说看不见的，拖出去挨板子！」',
    choices: [
      {
        id: 'praise_hard',
        text: '硬着头皮猛夸：「这隐形剪裁太有高级感了！」',
        check: { stat: 'def', difficulty: 12 },
        hint: '防御检定 · 脸皮够厚拿 25 货币 + 回血 / 笑场穿帮挨打 -11 HP',
        onSuccess: {
          log: '你面不改色吹了三分钟空气面料质感，皇帝大悦当场给你打赏！',
          goldDelta: 25,
          healPercent: 0.1,
        },
        onFail: {
          log: '夸到一半你自己没忍住「噗嗤」笑出声，被御林军拿着鞋拔子赶出了会场……',
          hpDelta: -11,
        },
      },
      {
        id: 'snatch_buffet',
        text: '趁大伙盯着空气走秀，偷偷打包台边神秘道具开溜',
        onSuccess: {
          log: '你顺手揣走了一个没人注意的战术包裹和一碟点心，悄悄溜出大门。',
          healPercent: 0.1,
          grantRandomConsumable: true,
        },
      },
    ],
  },
  {
    id: 'ft_evt_beanstalk_forge',
    title: '魔豆云端仙女免费精炼工坊',
    spriteId: 'ev_ft_bean',
    floors: [2, 3],
    world: 'world_fairy',
    codexLine: '在童话王国，连给铁锅镀金的活都外包给了云顶打铁矮人。',
    description:
      '顺着魔豆藤挂在半空的小亭子里，一位戴着护目镜的精灵铁匠正百无聊赖地抡锤：「王子公主们的魔法装备我都修腻了，拿件随身家伙上来免费帮你升级一档工艺？」',
    choices: [
      {
        id: 'forge_weapon',
        text: '把武器交上去做一次星尘淬火！',
        onSuccess: {
          log: '叮叮当当一阵火星过后，你的武器光芒瞬间拔高了一个品阶！',
          upgradeSlot: 'weapon',
        },
      },
      {
        id: 'forge_armor',
        text: '把防具拿去缝一层银线魔法内衬！',
        onSuccess: {
          log: '精灵裁缝刷刷几针下去，你的护甲变得轻盈又抗揍！',
          upgradeSlot: 'armor',
        },
      },
      {
        id: 'take_pack',
        text: '装备够用了，直接讨一盒工坊补给和零花钱',
        onSuccess: {
          log: '铁匠给你塞了一包热腾腾的吃食补贴外加一笔路费！',
          goldDelta: 22,
          grantConsumableId: 'cons_v50_bucket',
        },
      },
    ],
  },
  {
    id: 'ft_evt_swan_lake',
    title: '丑小鸭天鹅湖颜值内卷现场',
    spriteId: 'ev_ft_mirror',
    floors: [1, 2, 3],
    world: 'world_fairy',
    codexLine: '丑小鸭后来成了白天鹅，主要是因为它爸妈原本就是白天鹅，不是因为鸭子够努力。',
    description:
      '天鹅湖边支着巨型美颜补光灯，一群刚化形的天鹅正在比翼齐飞拍宣传照，看到浑身尘土的你路过，纷纷挡住镜头：「外来的土鸭子，敢不敢和我们拼一局气场？」',
    choices: [
      {
        id: 'flex_aura',
        text: '亮出真本事当场镇住全场！抢走冠军遗物奖杯',
        check: { stat: 'atk', difficulty: 15 },
        hint: '攻击检定 · 气场碾压赢 22 货币 + 随机遗物 / 失败被羽毛扇飞 -12 HP',
        onSuccess: {
          log: '你一挥衣袖把补光灯全震成了舞台追光，主办方颤颤巍巍把压轴遗物捧到了你手里！',
          goldDelta: 22,
          grantRandomItem: { kind: 'relic' },
        },
        onFail: {
          log: '几只暴躁大天鹅扑棱着翅膀把你一路扇进了芦苇荡……真疼。',
          hpDelta: -12,
        },
      },
      {
        id: 'use_lake_smoke',
        text: '懒得陪她们拍照，丢颗烟雾弹找湖水顺带摸件随身道具',
        onSuccess: {
          log: '趁着水雾弥漫，你顺手捞起了岸边一件被落下的烟雾道具并泡了会儿泉水。',
          healPercent: 0.14,
          grantConsumableId: 'cons_smoke_bomb',
        },
      },
    ],
  },
  {
    id: 'ft_evt_cinderella_market',
    title: '零点皇宫后门遗失物跳蚤摊',
    spriteId: 'it_ft_slipper',
    floors: [1, 2, 3],
    world: 'world_fairy',
    codexLine: '公主跑得太急只掉了一只水晶鞋，剩下的半只舞裙和魔杖全被门房拿去摆地摊了。',
    description:
      '皇宫后花园小门摆着一张铺开的丝绸布，看门大爷晃着手里的钥匙串吆喝：「昨晚舞会散场捡的一堆遗落珍品！15 货币任意拎走一件罕见遗物，不砍价！」',
    choices: [
      {
        id: 'buy_relic',
        text: '花 15 货币挑一件大爷压箱底的罕见遗物',
        requiresGold: 15,
        onSuccess: {
          log: '「眼光真毒！这玩意儿昨晚差点被皇家魔法师收回呢，归你了！」',
          goldDelta: -15,
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
      {
        id: 'help_sweep',
        text: '帮大爷把舞会彩带扫干净，赚点零花顺带摸个道具',
        onSuccess: {
          log: '三分钟把台阶扫得锃亮，大爷高兴地递给你一把硬币和一个小礼盒。',
          goldDelta: 12,
          grantRandomConsumable: true,
        },
      },
    ],
  },

  // ---------------- 4 个童话陷阱（pool: 'trap', repeatable） ----------------
  {
    id: 'ft_trap_midnight',
    title: '十二点魔法逾期强制追缴',
    spriteId: 'ft_fairy_godmother',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_fairy',
    codexLine: '钟声响过十二下之后，所有免费试用的魔法道具都会变成账单砸在你头上。',
    description:
      '广场钟楼突然响起「当——当——」的午夜倒计时！天空降下紫色催收光柱，试图把你身上所有看起来像是借来的魔法buff全数剥夺！',
    choices: [
      {
        id: 'dodge_beam',
        text: '一个滑铲钻进阴影躲避回收光柱！',
        check: { stat: 'spd', difficulty: 15 },
        hint: '速度检定 · 躲过收回还反攒能量 / 失败被魔法余波擦伤',
        onSuccess: {
          log: '你在最后零点一秒翻滚躲进门廊！光柱擦空，你反而借着紧张肾上腺素暴涨一波能量！',
          energyDelta: 18,
        },
        onFail: {
          log: '光柱结结实实砸在肩头，魔法反噬疼得你直抽凉气。',
          hpDelta: -9,
        },
      },
      {
        id: 'tank_hit',
        text: '懒得跑了，硬吃一点反噬留着体力',
        onSuccess: {
          log: '反正身上全是靠自己拼来的真家伙，硬扛一记余波继续赶路。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'ft_trap_candy',
    title: '糖果屋超标焦糖地面黏陷',
    spriteId: 'ft_witch',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_fairy',
    codexLine: '糖果屋最危险的不是女巫的烤箱，是刚化开的麦芽糖地板。',
    description:
      '你一脚踩进一条看似正常的林间石板路，结果脚底瞬间发出「吧唧」一声黏响——整条小路都是女巫用沸腾焦糖浇筑的捕人陷阱！',
    choices: [
      {
        id: 'pull_out',
        text: '咬牙硬拔！连靴子带焦糖一块拽出来',
        check: { stat: 'def', difficulty: 14 },
        hint: '防御检定 · 挣脱焦糖池安然脱身 / 失败被烫伤掉血',
        onSuccess: {
          log: '你稳稳扛住烫手糖浆拔出双腿，不仅毫发无伤还震出一股战斗斗志！',
          energyDelta: 15,
        },
        onFail: {
          log: '糖浆黏性太强，拔腿时扯掉一大块护甲外皮，脚踝也被烫肿了。',
          hpDelta: -9,
        },
      },
      {
        id: 'pay_sugar_tax',
        text: '交出 10 货币请路边姜饼车把你拖出来',
        requiresGold: 10,
        onSuccess: {
          log: '虽然破了点财，总算干净利落地离开了糖浆沼泽。',
          goldDelta: -10,
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'ft_trap_spindle',
    title: '塔楼暗格弹出的自动毒纺锤',
    spriteId: 'it_ft_spindle',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_fairy',
    codexLine: '就算王宫把所有纺车都烧光了，总还有一台藏在楼梯拐角等着扎手。',
    description:
      '楼梯扶手旁毫无征兆弹出一根泛着幽绿光芒的细尖纺锤，离你的指尖只有半寸距离，周围瞬间弥漫起令人昏昏欲睡的魔咒雾气！',
    choices: [
      {
        id: 'buy_antidote',
        text: '火速掏 10 货币买下墙角急救仙女粉中和毒性',
        requiresGold: 10,
        onSuccess: {
          log: '清凉的解毒粉撒在指尖，睡意瞬间消散，精神反倒更集中了！',
          goldDelta: -10,
          energyDelta: 12,
        },
      },
      {
        id: 'pinch_self',
        text: '狠狠掐自己大腿强行抗住毒刺与困意',
        onSuccess: {
          log: '虽然成功没当场睡死一百年，但手指和腿上都留下了一道血印。',
          hpDelta: -10,
        },
      },
    ],
  },
  {
    id: 'ft_trap_mirror',
    title: '魔镜街头弹窗强制颜值焦虑',
    spriteId: 'ev_ft_mirror',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_fairy',
    codexLine: '每天早上打开魔镜，它先给你扣十分气色分再推销十瓶王室精华液。',
    description:
      '路边一块黑曜石落地镜突然自动点亮屏幕，用刺耳的播音腔循环播报：「警告！检测到您的黑眼圈与发际线已严重低于童话王国及格线！」',
    choices: [
      {
        id: 'smash_talk',
        text: '对着镜面大骂回去！以暴躁抵消焦虑',
        onSuccess: {
          log: '被它气得血压飙升掉了点血，但满腔怒火全转化成了大招能量！',
          hpDelta: -7,
          energyDelta: 25,
        },
      },
      {
        id: 'look_away',
        text: '默默低头绕过镜子，内心还是受了点内伤',
        onSuccess: {
          log: '你拒绝理会那面破镜子，但总觉得今天的脚步沉重了不少。',
          hpDelta: -9,
        },
      },
    ],
  },

  // ---------------- 2 个可重复填充事件 ----------------
  {
    id: 'ft_evt_tea_cart',
    title: '白雪森林暖心续命茶水车',
    spriteId: 'ev_ft_tea',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_fairy',
    description: '林间空地上停着一辆涂着苹果标志的小推车，锅里咕嘟咕嘟冒着热气腾腾的红茶、蜂蜜水与烤苹果片香气。',
    choices: [
      {
        id: 'buy_tea',
        text: '花 12 货币喝一大杯林间热蜜茶（回血 25% + 15 能量）',
        requiresGold: 12,
        onSuccess: {
          log: '香甜微热的蜂蜜红茶落肚，赶路积攒的寒气与疲惫瞬间散去！',
          goldDelta: -12,
          healPercent: 0.25,
          energyDelta: 15,
        },
      },
      {
        id: 'check_tray',
        text: '帮老板扶正歪掉的茶盘顺便找找掉落的硬币',
        onSuccess: {
          log: '老板道了声谢，桌缝里正好掉出几枚亮晶晶的零钱！',
          goldDelta: 6,
          energyDelta: 5,
        },
      },
    ],
  },
  {
    id: 'ft_evt_castle_board',
    title: '童话王国匿名打工人留言墙',
    spriteId: 'ev_ft_castle',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_fairy',
    description: '城堡外墙的公告栏贴满了各路童话角色的匿名吐槽便签：「小矮人何时涨薪」「别信十二点不收费」「杰克的魔豆又把云层WiFi压断了」。',
    choices: [
      {
        id: 'read_notes',
        text: '摸鱼围观五分钟！心情变好回血 + 涨能量',
        onSuccess: {
          log: '原来王子和白马都在吐槽城堡伙食难吃，你瞬间被安慰到了。',
          healPercent: 0.12,
          energyDelta: 15,
        },
      },
      {
        id: 'post_errand',
        text: '在角落贴一张同城跑腿代办小广告',
        onSuccess: {
          log: '刚贴上去就有只忙着参加舞会的青蛙找你代买王冠擦亮膏，净赚一笔外快。',
          goldDelta: 10,
        },
      },
    ],
  },

  // ---------------- Boss 门前事件 ----------------
  {
    id: 'ft_evt_queen_pre',
    title: '黑曜石镜厅门口：直面恶毒王后',
    spriteId: 'ft_boss_queen',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    world: 'world_fairy',
    codexLine: '推开镜厅大门的那一刻，所有人都是童话故事里的最后一名候选人。',
    description:
      '黑曜石大门倒映着你略显狼狈却无比坚定的身影。门后传来恶毒王后用银勺敲打毒苹果果盘的清脆声响——终极 Boss 就在一门之隔。',
    choices: [
      {
        id: 'fight',
        text: '推开镜门！直面「魔镜狂魔・恶毒王后」！',
        onSuccess: {
          log: '你一脚踢开沉重的黑曜石门，迎战「魔镜狂魔・恶毒王后」！',
          startBattleEnemyId: 'ft_boss_queen',
        },
      },
      {
        id: 'charter_prep',
        text: '★ 维权线：亮出《童话劳动法宪章》勒令城堡全员停工！',
        requiresFlag: 'ft_charter_ready',
        requiresRelic: 'ft_rel_charter',
        hiddenByFlags: ['boss_ft_charter'],
        hint: '解锁隐藏结局「童话劳动法宪章」· Boss 攻击 -40%、血量 -40%',
        onSuccess: {
          log: '宪章金光炸裂！矿洞小矮人、城堡侍卫和魔镜同步宣布带薪休假，恶毒王后瞬间孤立无援，气势与战力暴跌！',
          setFlag: 'boss_ft_charter',
          nextEventId: 'ft_evt_queen_pre',
        },
      },
      {
        id: 'apple_prep',
        text: '★ 收购线：甩出《毒苹果集团招股书》强行并购果园供应链！',
        requiresFlag: 'ft_apple_ready',
        requiresRelic: 'ft_rel_apple',
        hiddenByFlags: ['boss_ft_apple'],
        hint: '解锁隐藏结局「毒苹果集团上市」· Boss 血量 -50%、速度 -25%',
        onSuccess: {
          log: '「不好意思王后，您的毒苹果专柜已被我司全资收购。」王后看着停供函呆立当场，血量与速度大受打击！',
          setFlag: 'boss_ft_apple',
          nextEventId: 'ft_evt_queen_pre',
        },
      },
      {
        id: 'prepare',
        text: '先合上门清点背包，调整好状态再来',
        onSuccess: {
          log: '你悄悄退出门廊，决定再探索一番或调整装备道具。',
        },
      },
    ],
  },
];
