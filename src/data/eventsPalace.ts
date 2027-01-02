// =============================================================================
// 位面七「后宫甄嬛传・大厂冷宫」全量热梗事件（23 个：2 隐藏链 / 2 连环博弈 / 2 跟班 / 4 陷阱 / 2 填充 / Boss 门前）
// =============================================================================

import type { GameEventDef } from '../engine/types';

export const PALACE_EVENTS: GameEventDef[] = [
  // ---------------- 隐藏链 A：掌嘴废后线 ----------------
  {
    id: 'pl_evt_empress_1',
    title: '冷宫夹壁搜出「掌嘴批文」底稿',
    spriteId: 'ev_pl_edict',
    floors: [1, 2],
    excludesFlags: ['pl_empress_start'],
    world: 'world_palace',
    codexLine: '能在冷宫砖缝里藏这么久的批文，多半写着某位大人物的真把柄。',
    description:
      '你在冷宫斑驳的墙砖后摸到一个油纸包，里面竟藏着前任宫斗冠军留下的《晋升黑幕口供》和半枚内廷急递玉印，扉页赫然批着：「持此印者，可见不臣之人先掌其嘴」。',
    choices: [
      {
        id: 'keep_draft',
        text: '贴身藏好底稿与玉印！日后要拿回属于自己的一切',
        hint: '开启【掌嘴废后线】 · 略损气血换 +20 能量',
        onSuccess: {
          log: '你把油纸包揣进袖口暗袋，虽然翻砖划伤了指尖，但通往凤座的底气已经点亮！',
          hpDelta: -5,
          energyDelta: 20,
          setFlag: 'pl_empress_start',
        },
      },
      {
        id: 'sell_paper',
        text: '低调行事，把空白黄绸卖给御前抄手换零花',
        onSuccess: {
          log: '御前文书房的小太监爽快收下了上等黄绸，留下一把赏银。',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'pl_evt_empress_2',
    title: '景仁宫外截获正式「掌嘴圣旨」',
    spriteId: 'it_pl_slap',
    floors: [2, 3],
    requiresFlags: ['pl_empress_start'],
    excludesFlags: ['pl_empress_ready'],
    world: 'world_palace',
    codexLine: '圣旨盖上章的那一刻，谁是贵人谁是打工人立刻调了个个儿。',
    description:
      '内务府总管正抱着一卷明黄圣旨鬼祟穿过回廊，上面写的正是当年克扣冷宫预算的实锤。见你掏出半枚内廷急递玉印核对印纹，总管冷汗瞬间流了下来。',
    choices: [
      {
        id: 'claim_slap',
        text: '拍案而起！「把《「翠果，打烂她的嘴」圣旨》交出来！」',
        hint: '★ 废后线第二步 · 获关键遗物《「翠果，打烂她的嘴」圣旨》',
        onSuccess: {
          log: '总管哆嗦着双手捧上明黄圣旨和一袋封口赏银！「小主息怒，往后见到娘娘您尽管先扇为敬！」',
          setFlag: 'pl_empress_ready',
          grantItemId: 'pl_rel_slap',
          goldDelta: 15,
        },
      },
      {
        id: 'take_bribe',
        text: '懒得纠缠旧账，收下赔礼糕点与银两走人',
        onSuccess: {
          log: '总管松了一口气，连忙送上几盒御膳点心与一锭赏银让你好生歇息。',
          healPercent: 0.18,
          goldDelta: 18,
        },
      },
    ],
  },

  // ---------------- 隐藏链 B：御茶房奶茶店线 ----------------
  {
    id: 'pl_evt_milktea_1',
    title: '御茶房后厨飘来黑糖珍珠香气',
    spriteId: 'ev_pl_tea',
    floors: [1, 2],
    excludesFlags: ['pl_milktea_start'],
    world: 'world_palace',
    codexLine: '在后宫卖苦丁茶只有死路一条，卖全糖去冰加双份芋圆才是降维打击。',
    description:
      '御茶房小太监正对着一堆滞销的陈年御茶发愁。你灵机一动，教他把牛乳、黑糖和御膳木薯粉熬成滚烫的波波奶茶，整个西六宫的宫女都闻着香味排起了长队。',
    choices: [
      {
        id: 'craft_recipe',
        text: '记下皇家奶茶黄金配比！顺手先干为敬试喝一杯',
        hint: '开启【御茶房奶茶店线】 · +能量与启动赏银',
        onSuccess: {
          log: '一口丝滑黑糖撞奶下肚，疲劳一扫而空！你与御茶房约定去申请正式御批经营牌！',
          energyDelta: 20,
          goldDelta: 10,
          setFlag: 'pl_milktea_start',
        },
      },
      {
        id: 'cash_tea',
        text: '只帮他把库存茶叶转手倒卖赚一笔快钱',
        onSuccess: {
          log: '趁着宫外茶商收货，你顺手把陈茶倒腾成了一笔现银。',
          goldDelta: 22,
        },
      },
    ],
  },
  {
    id: 'pl_evt_milktea_2',
    title: '御茶房连锁品牌御批挂牌仪式',
    spriteId: 'it_pl_milktea',
    floors: [2, 3],
    requiresFlags: ['pl_milktea_start'],
    excludesFlags: ['pl_milktea_ready'],
    world: 'world_palace',
    codexLine: '没有哪位娘娘能拒绝一杯买一送一且免配送费的杨枝甘露。',
    description:
      '御茶房门前已经挂起了「妃尝可口」金字招牌，只差总管大笔一挥颁发全宫特许经营牌。门前排队的各宫大丫鬟都等着你今天开张发福利。',
    choices: [
      {
        id: 'get_license',
        text: '奉上新品杨枝甘露！拿下《御茶房连锁奶茶特许牌》',
        hint: '★ 奶茶线第二步 · 获关键遗物《御茶房连锁奶茶特许牌》',
        onSuccess: {
          log: '大总管喝完一口眼睛发亮，当场把金漆特许牌塞进你手里：「全宫分店你说了算，皇后来了都得排队扫码！」',
          setFlag: 'pl_milktea_ready',
          grantItemId: 'pl_rel_milktea',
        },
      },
      {
        id: 'sell_brand',
        text: '把品牌商标高价打包卖给宫外商号',
        onSuccess: {
          log: '商号掌柜痛快拍下大笔转手银票，落袋为安最实在。',
          goldDelta: 35,
        },
      },
    ],
  },

  // ---------------- 连环博弈 1：敬事房翻绿头牌暗局 ----------------
  {
    id: 'pl_evt_dice_1',
    title: '敬事房深夜翻牌赌局（第一轮）',
    spriteId: 'ev_pl_dice',
    floors: [1, 2, 3],
    world: 'world_palace',
    codexLine: '谁说绿头牌只能等着被翻，懂行情的小主都是自己先摇骰子锁号。',
    description:
      '敬事房值班公公趁着夜深在后院摆了个小局：「今晚天子翻牌暗盘开注！押中头彩不仅赏银翻倍，还能进里屋冲内府紫装贡品；押空了就罚扫冷宫落叶扣血！」',
    choices: [
      {
        id: 'bet_token',
        text: '闭眼抽一张绿头牌！冲第二轮内府加注！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 赢 +20 货币并进入【内府加注】 / 输 -8 HP',
        onSuccess: {
          log: '竹签一翻正好是天字一号牌！公公朝你竖起大拇指：「好手气！要不要进里屋直接冲紫装贡品？」',
          goldDelta: 20,
          setFlag: 'pl_dice_step2',
          nextEventId: 'pl_evt_dice_2',
        },
        onFail: {
          log: '翻出来的牌子写着「明日早朝取消」，公公黑着脸罚你去门口挨了顿冷风。',
          hpDelta: -8,
        },
      },
      {
        id: 'stay_safe',
        text: '不跟庄家赌运气，领份夜班补贴茶水钱就走',
        onSuccess: {
          log: '稳稳拿到夜巡补助并喝口热茶，安全第一。',
          goldDelta: 8,
          healPercent: 0.08,
        },
      },
    ],
  },
  {
    id: 'pl_evt_dice_2',
    title: '敬事房・内府紫贡终极翻倍（第二轮）',
    spriteId: 'ev_pl_dice',
    floors: [1, 2, 3],
    requiresFlags: ['pl_dice_step2'],
    world: 'world_palace',
    codexLine: '赢了一把敢不敢押上全部彩头，是答应和贵妃的本质区别。',
    description:
      '公公掀开红绸盖着的紫檀木盒：「再猜对最后一次暗牌花色，盒里这件紫色内府贡品装备直接归你；要是看走眼，刚才赢的彩头退回还要挨板子！」',
    choices: [
      {
        id: 'all_in',
        text: '继续押注！全押冲击紫色内府贡品！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 获随机紫装 / 失败扣 15 货币与 10 HP',
        onSuccess: {
          log: '「头彩开出！」公公笑着合不拢嘴，把紫檀盒里的精品装备恭敬捧给了你！',
          clearFlag: 'pl_dice_step2',
          grantRandomItem: { kind: 'equipment', minRarity: 'epic' },
        },
        onFail: {
          log: '牌面翻出来竟然是「重修宫规」，护卫上来拍了两板子并扣走了彩头！',
          clearFlag: 'pl_dice_step2',
          goldDelta: -15,
          hpDelta: -10,
        },
      },
      {
        id: 'walk_away',
        text: '见好就收！揣着 20 货币潇洒离席',
        onSuccess: {
          log: '在敬事房能笑着带着钱走出来，已经赢过九成后宫人了！',
          clearFlag: 'pl_dice_step2',
          energyDelta: 15,
        },
      },
    ],
  },

  // ---------------- 连环博弈 2：冷宫旧物黑市暗拍 ----------------
  {
    id: 'pl_evt_auction_1',
    title: '深宫暗巷无主锦盒竞拍（第一阶段）',
    spriteId: 'it_pl_token',
    floors: [1, 2, 3],
    world: 'world_palace',
    codexLine: '前朝妃嫔搬走时落下的盒子里，一半是发霉手帕，一半是稀世奇珍。',
    description:
      '太监私下倒腾出一只封蜡未拆的旧锦盒，压低声音道：「冷宫废井边捞上来的好东西，出 12 赏银给你拼个手气拆一拆，里头要是真货立马有人高价回收！」',
    choices: [
      {
        id: 'bid_box',
        text: '掏 12 货币拍下锦盒赌里面有硬货！',
        requiresGold: 12,
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '消耗 12 货币 · 60% 拆出真品转入【大总管私下竞价】 / 失败开出空盒',
        onSuccess: {
          log: '封蜡敲开瞬间宝光一闪！暗巷里的大总管立刻眼神火热地迎上来出价！',
          goldDelta: -12,
          setFlag: 'pl_auction_step2',
          nextEventId: 'pl_evt_auction_2',
        },
        onFail: {
          log: '打开一看里面只装着两张过期的请安考勤表，不过气得你大招斗志暴涨！',
          goldDelta: -12,
          energyDelta: 15,
        },
      },
      {
        id: 'skip_bid',
        text: '冷宫井里的东西少碰，喝口热粥回点血就走',
        onSuccess: {
          log: '不沾不明来历的旧物反而省心，顺路补充了些精力。',
          healPercent: 0.1,
          energyDelta: 12,
        },
      },
    ],
  },
  {
    id: 'pl_evt_auction_2',
    title: '内务府大总管私下竞价（第二阶段）',
    spriteId: 'it_pl_mirror',
    floors: [1, 2, 3],
    requiresFlags: ['pl_auction_step2'],
    world: 'world_palace',
    codexLine: '只要货够稀罕，连内务府总管都得掏私房钱来求着你换。',
    description:
      '大总管搓着手围着你刚拆出的珍品打转：「小主，这玩意儿太对老奴胃口了！您是要直接收 40 赏银现结，还是换我压箱底的那件紫色秘宝？」',
    choices: [
      {
        id: 'trade_epic',
        text: '换大总管手里压箱底的紫色秘宝！',
        onSuccess: {
          log: '大总管爽快点头，从内兜摸出一件紫色品质的稀罕珍藏塞进了你手里！',
          clearFlag: 'pl_auction_step2',
          grantRandomItem: { minRarity: 'epic' },
        },
      },
      {
        id: 'sell_cash',
        text: '还是 40 货币现银最香，直接成交！',
        onSuccess: {
          log: '沉甸甸的银锭落进荷包，冷宫的伙食瞬间能加三个鸡腿！',
          clearFlag: 'pl_auction_step2',
          goldDelta: 40,
        },
      },
    ],
  },

  // ---------------- 2 个极稀有跟班招募（weight: 0.12） ----------------
  {
    id: 'pl_evt_cuiguo',
    title: '廊下正甩手腕热身的「翠果」',
    spriteId: 'cp_pl_cuiguo',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_pl_cuiguo'],
    world: 'world_palace',
    codexLine: '全紫禁城巴掌最响、下手最稳的大丫鬟，专治各种嘴硬阴阳怪气。',
    description:
      '红墙边站着一位眼神凌厉的小丫鬟，正把指节捏得咯吱作响。她看见你走近，行了个干脆利落的万福礼：「小主，奴婢刚辞了上家没赏钱的差事，您这儿缺不缺个掌嘴帮手？」',
    choices: [
      {
        id: 'hire_cuiguo',
        text: '掏 15 货币聘金！邀「掌嘴狂魔・翠果」入队！',
        requiresGold: 15,
        hint: '★ 极稀有跟班「翠果」（35% 概率掌嘴 55% 伤 + 降敌攻 10%）',
        onSuccess: {
          log: '翠果接过赏银往袖口一塞，活动了下右掌：「奴婢遵命！待会儿谁敢在您面前啰嗦，奴婢直接帮您打烂她的嘴！」',
          goldDelta: -15,
          setFlag: 'recruited_pl_cuiguo',
          recruitCompanion: 'pl_cuiguo',
        },
      },
      {
        id: 'chat_cuiguo',
        text: '今日暂不招人，请她帮着递两块茶点歇歇脚',
        onSuccess: {
          log: '翠果爽朗一笑，分了你两块荷花酥，精力顿时充沛了不少。',
          healPercent: 0.15,
          energyDelta: 20,
        },
      },
    ],
  },
  {
    id: 'pl_evt_doctor_cat',
    title: '太医院屋檐上把脉的「御医猫」',
    spriteId: 'cp_pl_doctor_cat',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_pl_doctor_cat'],
    world: 'world_palace',
    codexLine: '比太医院院判还懂养生的三花御猫，开方从来不放麝香，只收猫条。',
    description:
      '一只头戴迷你太医官帽的三花猫蹲在药柜顶上，爪子里居然抓着一根听诊用的银丝线。它喵了一声朝你伸出毛茸茸的前爪，似乎愿意跟着你出冷宫闯荡。',
    choices: [
      {
        id: 'adopt_cat',
        text: '献上薄荷叶与承诺！邀请「太医院御医猫」同行！',
        hint: '★ 极稀有跟班「御医猫」（每 2 次行动回血 6% + 驱散 1 个负面状态）',
        onSuccess: {
          log: '御医猫甩着大尾巴稳稳跳上你的肩头，用肉垫按了按你的脉门：「喵～你的内耗和红温都归我治了！」',
          setFlag: 'recruited_pl_doctor_cat',
          recruitCompanion: 'pl_doctor_cat',
        },
      },
      {
        id: 'pet_cat',
        text: '只白嫖撸两把猫下巴顺便讨个平安脉',
        onSuccess: {
          log: '猫医呼噜噜帮你顺了两下气息，顿时神清气爽！',
          healPercent: 0.18,
          energyDelta: 20,
        },
      },
    ],
  },

  // ---------------- 6 个独立冷宫奇遇（含随身梗道具奖励） ----------------
  {
    id: 'pl_evt_soup_pot',
    title: '冷宫灶台冒泡的「神秘大补汤」',
    spriteId: 'ev_pl_soup',
    floors: [1, 2, 3],
    world: 'world_palace',
    codexLine: '在后宫喝来历不明的汤之前，最好先用银针试毒再用铁胃硬扛。',
    description:
      '小厨房无人看守的砂锅里正沸腾着一锅香气扑鼻的鸽子莲子汤，锅盖旁压着一张不知谁写的纸条：「绝无红花，饮尽强身——或者拿旁边那杯提神洋黑汤也行」。',
    choices: [
      {
        id: 'drink_soup',
        text: '是祸躲不过，端起汤碗闷头喝完！',
        check: { stat: 'def', difficulty: 12 },
        hint: '防御检定 · 铁胃通关回血 22% 并获随机随身道具 / 翻车掉 10 HP',
        onSuccess: {
          log: '竟然真没加料！不仅浑身暖洋洋的，还在灶台边摸到一件打包好的随身梗道具！',
          healPercent: 0.22,
          grantRandomConsumable: true,
        },
        onFail: {
          log: '刚咽下去第三口就感觉里头拌了过量巴豆……蹲在墙角缓了好半天！',
          hpDelta: -10,
        },
      },
      {
        id: 'grab_americano',
        text: '不喝来历不明的汤，顺走旁边的「浓缩冰美式」',
        hint: '获得随身梗道具【浓缩冰美式】 + 10 能量',
        onSuccess: {
          log: '还是现代打工人硬核提神水最靠谱！你把冰美式塞进荷包。',
          grantConsumableId: 'cons_americano',
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'pl_evt_cat_tree',
    title: '御花园老梅树梢上的八卦宫猫',
    spriteId: 'ev_pl_cat',
    floors: [1, 2, 3],
    world: 'world_palace',
    codexLine: '宫猫叼回来的东西，往往比敬事房密档还要值钱。',
    description:
      '太后最宠的大狸花正蹲在梅树高枝上打盹，爪子下面好像压着某位娘娘昨天落下的闪亮首饰盒。要试着爬上去跟猫主子交涉吗？',
    choices: [
      {
        id: 'climb_tree',
        text: '展示轻功翻上梅树讨好猫主子！',
        check: { stat: 'spd', difficulty: 13 },
        hint: '速度检定 · 成功获随机稀有以上装备/遗物 / 失败被猫爪挠伤',
        onSuccess: {
          log: '你用两根草茎把狸花逗得翻肚皮，顺手接住了树杈上滚落的珍贵御赐宝贝！',
          grantRandomItem: { minRarity: 'rare' },
        },
        onFail: {
          log: '树枝咔嚓一响惊了猫驾，大狸花反手赏了你两记猫猫拳！',
          hpDelta: -9,
        },
      },
      {
        id: 'collect_dropped',
        text: '老实在树底下捡猫主子拨下来的零碎赏银',
        onSuccess: {
          log: '猫主子随爪拍下来好几颗金瓜子，刚好够去茶摊花销。',
          goldDelta: 18,
          energyDelta: 12,
        },
      },
    ],
  },
  {
    id: 'pl_evt_forge_edict',
    title: '内务府深夜私改装备小作坊',
    spriteId: 'ev_pl_palace',
    floors: [2, 3],
    world: 'world_palace',
    codexLine: '内务府老师傅收了黑钱之后，连冷宫木梳都能给你镀成御前宝器。',
    description:
      '内务府造办处后门半掩着，一位老匠人正趁值班偷闲擦拭金漆炉：「小主，今天炉火正旺，手里哪件行头想让我免费帮您提一档成色？」',
    choices: [
      {
        id: 'up_weapon',
        text: '把趁手武器镀上一层「御前镇压金漆」（品质 +1 档）',
        onSuccess: {
          log: '老师傅三下五除二开炉淬火，你的武器寒光骤增一个档次！',
          upgradeSlot: 'weapon',
        },
      },
      {
        id: 'up_armor',
        text: '给身上宫装绣一圈「防甩锅金丝护边」（品质 +1 档）',
        onSuccess: {
          log: '金线走完最后一道针脚，你的防具立刻显得气度非凡、抗揍倍增！',
          upgradeSlot: 'armor',
        },
      },
      {
        id: 'take_reverse',
        text: '装备不改了，求老师傅送一张保命「UNO 反转神牌」',
        hint: '获得随身梗道具【UNO 反转神牌】 + 12 货币',
        onSuccess: {
          log: '「这玩意儿专克皇后乱扣帽子！」老匠人塞给你一张神秘反转牌和一把碎银。',
          grantConsumableId: 'cons_uno_reverse',
          goldDelta: 12,
        },
      },
    ],
  },
  {
    id: 'pl_evt_gossip_tea',
    title: '西六宫午后茶话会阴阳交锋',
    spriteId: 'ev_pl_tea',
    floors: [1, 2, 3],
    world: 'world_palace',
    codexLine: '一场没有刀光剑影的下午茶，往往比战场还要消耗精神力。',
    description:
      '几位正闲得发慌的贵人把你拉进凉亭喝茶，明里暗里都在打听你今年晋升考核还差多少指标。桌角不知谁忘了一枚奇特香包。',
    choices: [
      {
        id: 'out_talk',
        text: '正面对线！用绝佳话术把她们全怼到哑口无言',
        check: { stat: 'atk', difficulty: 15 },
        hint: '攻击检定 · 成功赢走 24 货币 + 随机遗物 / 失败被气到内伤',
        onSuccess: {
          log: '你三句话把各位贵人老底全抖了出来，她们灰溜溜散席，留下一堆茶资和一件遗物！',
          goldDelta: 24,
          grantRandomItem: { kind: 'relic' },
        },
        onFail: {
          log: '你一激动呛了半口龙井茶，反倒被她们笑话了一下午……心塞掉血。',
          hpDelta: -11,
        },
      },
      {
        id: 'smoke_away',
        text: '假装突然头晕溜走！顺手摸个「摸鱼烟雾弹」防身',
        hint: '获得随身梗道具【摸鱼烟雾弹】 + 12 能量',
        onSuccess: {
          log: '「各位姐姐慢聊，妹妹突然想起药罐还熬着～」你溜出亭子顺手还摸到一枚烟雾弹！',
          grantConsumableId: 'cons_smoke_bomb',
          energyDelta: 12,
        },
      },
    ],
  },
  {
    id: 'pl_evt_courier_palace',
    title: '宫墙外递进来的「热搜密信」小哥',
    spriteId: 'it_pl_edict',
    floors: [1, 2, 3],
    world: 'world_palace',
    codexLine: '哪怕是在冷宫，买一条六宫头版热搜也比干等召见管用一百倍。',
    description:
      '一个伪装成送菜夫的地下情报贩子蹲在墙根：「小主，今天全宫邸报头版还有空位！出 14 赏银就能给对家强制挂上黑历史置顶！」',
    choices: [
      {
        id: 'buy_hot_search',
        text: '花 14 货币买下【热搜强制置顶卡】！',
        requiresGold: 14,
        hint: '消耗 14 货币 · 获得【热搜强制置顶卡】 + 15 能量',
        onSuccess: {
          log: '你收好盖了暗戳的置顶卡，心里已经想好要挂谁的黑料上榜一了！',
          goldDelta: -14,
          grantConsumableId: 'cons_hot_search',
          energyDelta: 15,
        },
      },
      {
        id: 'help_deliver',
        text: '帮他代递两封家书，赚点跑腿费和随身小玩意',
        hint: '获得 +15 货币与 1 个随机随身梗道具',
        onSuccess: {
          log: '信息贩子感激地塞给你一把散碎银两和一件顺手带进宫的小道具！',
          goldDelta: 15,
          grantRandomConsumable: true,
        },
      },
    ],
  },
  {
    id: 'pl_evt_cold_treasure',
    title: '冷宫偏殿灰尘厚重的旧嫁妆箱',
    spriteId: 'it_pl_hairpin',
    floors: [1, 2, 3],
    world: 'world_palace',
    codexLine: '打不开的旧木箱里，十有八九藏着前任宫主留下的翻盘底牌。',
    description:
      '偏殿佛龛后面藏着一口雕花紫檀箱，守殿的老太监眨了眨眼：「小主，添 15 赏银买把铜钥匙开箱，保底一件稀有以上的传世遗物；不然拿颗提神豆压惊也行。」',
    choices: [
      {
        id: 'open_box',
        text: '花 15 货币买铜钥匙！带走传世遗物',
        requiresGold: 15,
        hint: '消耗 15 货币 · 必得稀有及以上品质遗物',
        onSuccess: {
          log: '箱盖吱呀掀开，里面静静躺着一件散发着古朴光泽的宫廷遗物！',
          goldDelta: -15,
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
      {
        id: 'take_bean',
        text: '囊中羞涩，先讨一颗「深烘觉醒咖啡豆」并领点碎银',
        hint: '获得随身梗道具【深烘觉醒咖啡豆】 + 10 货币',
        onSuccess: {
          log: '老太监笑眯眯塞给你一颗黑亮提神丸（据说是西域咖啡豆），祝你冷宫长命百岁。',
          grantConsumableId: 'cons_coffee_bean',
          goldDelta: 10,
        },
      },
    ],
  },

  // ---------------- 4 个深宫陷阱（pool: 'trap', repeatable） ----------------
  {
    id: 'pl_trap_musk',
    title: '熏香炉里莫名多出半钱麝香',
    spriteId: 'it_pl_incense',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_palace',
    codexLine: '这宫里最可怕的不是刀剑，是哪位好姐妹亲手给你送来的那盒熏香。',
    description:
      '一阵诡异的甜香从门缝飘进屋内，你的鼻子瞬间发痒——又是谁在通风口偷偷烧掺了料的欢宜香！',
    choices: [
      {
        id: 'hold_breath',
        text: '屏住呼吸靠内功硬扛到香气散尽',
        check: { stat: 'def', difficulty: 14 },
        hint: '防御检定 · 扛住毒气 +16 能量 / 没憋住掉血',
        onSuccess: {
          log: '你用湿帕子捂住口鼻稳稳挺了过去，反而被这下作手段激出了满满怒气值！',
          energyDelta: 16,
        },
        onFail: {
          log: '没忍住吸了一大口，头昏眼花扶墙咳了半天，气血大损！',
          hpDelta: -9,
        },
      },
      {
        id: 'smash_pot',
        text: '忍着头晕一脚踹翻香炉，少吸一点算一点',
        onSuccess: {
          log: '香炉碎了一地，虽然呛了几口烟，总算保住了大半元气。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'pl_trap_kneel',
    title: '景仁宫外石板地罚跪一炷香',
    spriteId: 'pl_empress_guard',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_palace',
    codexLine: '清晨的汉白玉石板看着气派，跪上去才知道什么叫冰火两重天。',
    description:
      '刚路过景仁宫就被冷宫铁卫拦下：「今日早朝仪态不合体统，请小主在此罚跪一炷香！」烈日晒得地砖滚烫。',
    choices: [
      {
        id: 'bribe_guard',
        text: '悄悄塞给铁卫 10 货币求帮忙垫个厚蒲团',
        requiresGold: 10,
        onSuccess: {
          log: '铁卫咳嗽一声假装转身，你底下立刻多了一张双层软垫，不仅没伤膝盖还顺便回了不少气势！',
          goldDelta: -10,
          energyDelta: 12,
        },
      },
      {
        id: 'tough_kneel',
        text: '没钱打点，咬着牙硬跪完整炷香',
        onSuccess: {
          log: '膝盖磨得生疼，勉强熬完罚跪后走路直打颤。',
          hpDelta: -10,
        },
      },
    ],
  },
  {
    id: 'pl_trap_rumor',
    title: '六宫茶水间疯传你的黑料流言',
    spriteId: 'pl_concubine',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_palace',
    codexLine: '造谣一张嘴，辟谣跑断腿，甩锅甩得比谁都快才是硬道理。',
    description:
      '阴阳贵人不知从哪编了个故事，说你昨晚偷喝了御膳房最后两碗冰糖燕窝。此刻全宫都在盯着你交出个说法！',
    choices: [
      {
        id: 'dodge_rumor',
        text: '脚底抹油甩出不在场证明，顺手反咬一口！',
        check: { stat: 'spd', difficulty: 15 },
        hint: '速度检定 · 完美甩锅成功 / 失败百口莫辩掉血',
        onSuccess: {
          log: '你当场甩出敬事房夜班打卡签字记录，把流言原封不动甩了回去，痛快至极！',
          energyDelta: 18,
        },
        onFail: {
          log: '嘴皮子没抢过对面三个大丫鬟，被气得太阳穴突突直跳！',
          hpDelta: -9,
        },
      },
      {
        id: 'ignore_rumor',
        text: '懒得争辩，闷声吃下这记哑巴亏',
        onSuccess: {
          log: '嘴上没还击，心口堵得慌，掉了一截血量。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'pl_trap_report',
    title: '皇后深夜突击抽查冷宫述职折子',
    spriteId: 'pl_boss_empress',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_palace',
    codexLine: '哪怕打入冷宫，季度 OKR 总结和八百字心得体会照样一字不能少。',
    description:
      '更鼓刚响三声，掌事姑姑便敲门催缴：《本季度冷宫反省与感恩心得》半个时辰内呈交皇后御览！',
    choices: [
      {
        id: 'write_fast',
        text: '熬夜现编八百字宫廷废话文学交差（掉少血换充能）',
        onSuccess: {
          log: '你把「臣妾蒙恩反省、受益匪浅」换着花样写了八遍交上去，手指抽筋但斗志飙升！',
          hpDelta: -7,
          energyDelta: 25,
        },
      },
      {
        id: 'skip_write',
        text: '实在写不出来了，直接挨一记绩效红牌扣血',
        onSuccess: {
          log: '姑姑冷哼一声在名册上画了个大叉，你当场感到一阵气血翻涌。',
          hpDelta: -9,
        },
      },
    ],
  },

  // ---------------- 2 个可重复填充事件 ----------------
  {
    id: 'pl_evt_tea_stall',
    title: '冷宫暗巷小太监的特调茶摊',
    spriteId: 'ev_pl_tea',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_palace',
    description: '冷宫墙角摆着一只不显眼的小茶炉，热气腾腾地煮着冰糖雪梨与薄荷凉茶，专供受气小主下火续命。',
    choices: [
      {
        id: 'buy_tea',
        text: '花 12 货币买一盏去火御茶（回血 25% + 15 能量）',
        requiresGold: 12,
        onSuccess: {
          log: '清甜甘润的御茶入喉，被宫斗熏出来的火气瞬间全消！',
          goldDelta: -12,
          healPercent: 0.25,
          energyDelta: 15,
        },
      },
      {
        id: 'listen_gossip',
        text: '不花钱，顺耳打听两句六宫风向白嫖能量',
        onSuccess: {
          log: '听懂了几位主子的软肋所在，趁机摸了点茶水边掉落的碎银。',
          goldDelta: 6,
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'pl_evt_palace_wall',
    title: '御膳房后门飘香的桂花糕窗口',
    spriteId: 'ev_pl_soup',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_palace',
    description: '刚出笼的枣泥糕和桂花酥被摆在冷宫交接窗台上，值班老厨子正探头吆喝谁能帮忙搭把手洗两只大青瓷碗。',
    choices: [
      {
        id: 'eat_pastry',
        text: '趁热垫两口桂花糕回血补精力',
        onSuccess: {
          log: '甜丝丝的桂花香直冲心脾，血条和斗志都稳稳回升了！',
          healPercent: 0.14,
          energyDelta: 15,
        },
      },
      {
        id: 'help_wash',
        text: '帮忙刷几个瓷碗换一把零花赏银',
        onSuccess: {
          log: '手脚麻利三分钟搞定，老厨子笑眯眯塞了你一串铜钱碎银。',
          goldDelta: 12,
        },
      },
    ],
  },

  // ---------------- Boss 门前事件 ----------------
  {
    id: 'pl_evt_empress_pre',
    title: '景仁宫正殿门前：直面皇后娘娘',
    spriteId: 'pl_boss_empress',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    world: 'world_palace',
    codexLine: '不论你在冷宫藏了多少块点心，到了年终大考依然得走进景仁宫跟皇后娘娘算总账。',
    description:
      '朱漆鎏金的正殿大门在眼前缓缓开启，殿内香雾升腾。皇后娘娘端坐凤位，居高临下地审视着你这座冷宫小透明：「哀家……本宫的茶已沏好，你要如何述职？」',
    choices: [
      {
        id: 'fight',
        text: '昂首跨进殿门！跟皇后娘娘正面硬刚！',
        onSuccess: {
          log: '你把冷宫门牌往地上一摔，直面「皇后娘娘・宫斗总策划」！',
          startBattleEnemyId: 'pl_boss_empress',
        },
      },
      {
        id: 'empress_prep',
        text: '★ 废后女帝线：亮出《「翠果，打烂她的嘴」圣旨》先掌嘴再谈废后！',
        requiresFlag: 'pl_empress_ready',
        requiresRelic: 'pl_rel_slap',
        hiddenByFlags: ['boss_pl_empress'],
        hint: '解锁隐藏结局「女帝登基」· Boss 血量 -50%、防御 -40%',
        onSuccess: {
          log: '明黄圣旨凌空展开，大老板亲印金光压顶！皇后当场凤冠歪斜：「你、你哪来的内廷急递？！」气势惨遭腰斩！',
          setFlag: 'boss_pl_empress',
          nextEventId: 'pl_evt_empress_pre',
        },
      },
      {
        id: 'milktea_prep',
        text: '★ 御茶房奶茶线：请全殿姑姑喝全糖波波奶茶瓦解军心！',
        requiresFlag: 'pl_milktea_ready',
        requiresRelic: 'pl_rel_milktea',
        hiddenByFlags: ['boss_pl_milktea'],
        hint: '解锁隐藏结局「御茶房奶茶帝国」· Boss 攻击 -35%、血量 -40%',
        onSuccess: {
          log: '百杯「妃尝可口」一字排开！殿前侍卫与姑姑全抱着吸管猛嗦，连皇后都被甜到忘了扣绩效！Boss 战意骤降！',
          setFlag: 'boss_pl_milktea',
          nextEventId: 'pl_evt_empress_pre',
        },
      },
      {
        id: 'prepare',
        text: '先退出回廊整理仪容，待会儿再来请安',
        onSuccess: {
          log: '你轻拂袖口暂退回廊，准备再翻几格攒足底气与道具。',
        },
      },
    ],
  },
];
