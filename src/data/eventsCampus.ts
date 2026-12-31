// =============================================================================
// 位面四「早八校园・期末地狱」全量热梗事件（23 个：2 隐藏链 / 2 连环博弈 / 2 跟班 / 4 陷阱 / 2 填充 / Boss 门前）
// =============================================================================

import type { GameEventDef } from '../engine/types';

export const CAMPUS_EVENTS: GameEventDef[] = [
  // ---------------- 连锁线 A：满绩保研刷题线 ----------------
  {
    id: 'cp_evt_gpa_1',
    title: '通宵自习室偶遇保研神人',
    spriteId: 'ev_cp_notes',
    floors: [1, 2],
    excludesFlags: ['cp_gpa_start'],
    world: 'world_campus',
    codexLine: '别问他为什么半夜三点还在背拉格朗日，问就是热爱（顺便卷死室友）。',
    description:
      '自习室角落堆着两米高的草稿纸，一位保研学神刚把《高数压轴母题手抄本》忘在桌上去买冰美式了。扉页用红笔写着：「背完这本，教授见你都得喊一声哥。」',
    choices: [
      {
        id: 'cram',
        text: '熬夜连抄带背！硬吃下整本手抄笔记',
        hint: '开启【满绩保研线】 · 掉少许血换高额能量',
        onSuccess: {
          log: '你一口闷完半杯冰美式，顶着黑眼圈抄到凌晨四点，大脑虽然快冒烟了，但高数公式刻进了 DNA！',
          hpDelta: -6,
          energyDelta: 25,
          setFlag: 'cp_gpa_start',
        },
      },
      {
        id: 'sell_notes',
        text: '拍照发闲鱼代印（9.9 元一份）',
        onSuccess: {
          log: '你火速扫了一百张电子版发进新生群，五分钟净赚一笔外快，良心稍微痛了零点一秒。',
          goldDelta: 22,
        },
      },
    ],
  },
  {
    id: 'cp_evt_gpa_2',
    title: '教务处特等奖学金公开答辩',
    spriteId: 'ev_cp_gpa',
    floors: [2, 3],
    requiresFlags: ['cp_gpa_start'],
    excludesFlags: ['cp_gpa_ready'],
    world: 'world_campus',
    codexLine: '只要你的平时分和论文比教授还厚，他就不敢当众让你挂科。',
    description:
      '一排学院大佬坐在长桌后面审视着你的成绩单。评委老师扶了扶眼镜：「这位同学，我看你前面几门课分数挺玄乎，凭什么给你推荐满绩保研？」',
    choices: [
      {
        id: 'recite',
        text: '掏出《高数手抄笔记》当场默写三页定理！',
        hint: '★ 满绩线第二步 · 获关键遗物《4.0 满绩保研神券》',
        onSuccess: {
          log: '你一口气从泰勒展开背到曲面积分，连评委老师都拿出手机偷偷拍你的板书！「天才！保研神券拿去！」',
          setFlag: 'cp_gpa_ready',
          grantItemId: 'cp_rel_gpa4',
          goldDelta: 15,
        },
      },
      {
        id: 'bow_out',
        text: '低调撤退，顺走茶几上的点心和补助',
        onSuccess: {
          log: '你假装走错考场，端着两碟小饼干体面退场。',
          healPercent: 0.15,
          goldDelta: 12,
        },
      },
    ],
  },

  // ---------------- 连锁线 B：退学创业反向招师线 ----------------
  {
    id: 'cp_evt_startup_1',
    title: '宿舍阳台车库画大饼',
    spriteId: 'ev_cp_startup',
    floors: [1, 2],
    excludesFlags: ['cp_startup_start'],
    world: 'world_campus',
    codexLine: '只要 PPT 做得够科幻，宿管阿姨来了都得问一句「招保洁主管不？」。',
    description:
      '隔壁寝室几个穿格子衬衫的哥们凑在一起，用两台游戏本搭建所谓的「元宇宙早八代签到 AI 中台」。他们看你路过，两眼放光：「兄弟，缺个联合创始人兼 CEO！」',
    choices: [
      {
        id: 'join_bp',
        text: '拍胸脯入伙！「先画 18 页融资 PPT！」',
        hint: '开启【退学创业线】 · +学分与大招能量',
        onSuccess: {
          log: '你们熬夜把产品名字从《代签宝》改成了《校园数字孪生出勤协议》，格局瞬间打开！',
          goldDelta: 12,
          energyDelta: 15,
          setFlag: 'cp_startup_start',
        },
      },
      {
        id: 'snitch',
        text: '冷笑转身去买两桶泡面看热闹',
        onSuccess: {
          log: '你拒绝了画饼，倒是从走廊尽头的拾荒猫手里抢到一把零花钱。',
          goldDelta: 18,
        },
      },
    ],
  },
  {
    id: 'cp_evt_startup_2',
    title: '大学生孵化园天使轮路演',
    spriteId: 'ev_cp_startup',
    floors: [2, 3],
    requiresFlags: ['cp_startup_start'],
    excludesFlags: ['cp_startup_ready'],
    world: 'world_campus',
    codexLine: '投资人没听懂你的技术原理，但他被「给高数老师开工资」这个创意爽到了。',
    description:
      '投资人坐在台下皱着眉：「你们这个代签到项目有合规风险啊，怎么敢开价估值五个亿？」你的联合创始人已经在后台汗流浃背了。',
    choices: [
      {
        id: 'pitch',
        text: '大喊「我们要用大语言模型赋能全校早八！」',
        hint: '★ 创业线第二步 · 获《退学创业天使轮 BP》',
        onSuccess: {
          log: '「赋能！闭环！颠覆！」三个词一出，投资人拍案而起：「太抓手了！支票签好，顺便把这份正式天使轮 BP 收好！」',
          setFlag: 'cp_startup_ready',
          grantItemId: 'cp_rel_dropout',
        },
      },
      {
        id: 'cash_out',
        text: '把工位和域名直接卖给外包公司',
        onSuccess: {
          log: '虽然公司没开成，但二手电脑和工位转让费倒赚了一大笔。',
          goldDelta: 35,
        },
      },
    ],
  },

  // ---------------- 连环博弈 1：水课抢答连环赌局 ----------------
  {
    id: 'cp_evt_quiz_1',
    title: '毛概水课突击答题赛（第一轮）',
    spriteId: 'ev_cp_exam',
    floors: [1, 2, 3],
    world: 'world_campus',
    codexLine: '三长一短选最短，遇事不决全选 C。',
    description:
      '大屏幕上突然弹出一个带奖金池的限时选择题：「平时分加倍抢答！答对不仅拿双倍学分，还能冲击终极加试拿稀有装备！答错？不好意思平时分扣血。」',
    choices: [
      {
        id: 'pick_c',
        text: '闭眼秒选 C！冲第二轮终极加试',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 答对 +18 学分并进入【终极加试】 / 答错 -8 HP',
        onSuccess: {
          log: '「恭喜同学蒙对了正确答案 C！」主持人朝你比大拇指：「要不要现在押注冲击终极加试？」',
          goldDelta: 18,
          setFlag: 'cp_quiz_step2',
          nextEventId: 'cp_evt_quiz_2',
        },
        onFail: {
          log: '全场只有你一个人选了 C——而且正确答案是「以上全错」。你当场社死掉血。',
          hpDelta: -8,
        },
      },
      {
        id: 'skip_quiz',
        text: '低头继续睡，拿保底签到分走人',
        onSuccess: {
          log: '你稳稳拿到了 8 分勤劳考勤分，顺便多眯了十分钟。',
          goldDelta: 8,
          healPercent: 0.08,
        },
      },
    ],
  },
  {
    id: 'cp_evt_quiz_2',
    title: '水课突击赛・终极加试（第二轮）',
    spriteId: 'ev_cp_exam',
    floors: [1, 2, 3],
    requiresFlags: ['cp_quiz_step2'],
    world: 'world_campus',
    codexLine: '赌对一次叫运气，连赌两次才叫毕业答辩战神。',
    description:
      '老师笑着从讲台底下抽出一张紫色答题卡：「再答对这道开放附加题，稀有装备归你；要是翻车，刚才赢的学分全扣还要抄十遍教材！」',
    choices: [
      {
        id: 'all_in',
        text: '继续加注！把刚赢的学分全压上冲紫装！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 赢得随机紫装 / 失败扣 15 学分与 10 HP',
        onSuccess: {
          log: '你瞎扯了三百字「从量子力学视角看早八必要性」，居然正中老师研究方向！紫装直接颁到你手里！',
          clearFlag: 'cp_quiz_step2',
          grantRandomItem: { kind: 'equipment', minRarity: 'epic' },
        },
        onFail: {
          log: '你写偏题太离谱了，老师当场划掉你的附加分：「回去抄十遍目录吧！」',
          clearFlag: 'cp_quiz_step2',
          goldDelta: -15,
          hpDelta: -10,
        },
      },
      {
        id: 'take_money',
        text: '见好就收！带着 18 学分溜出后门',
        onSuccess: {
          log: '真男人从不回头看第二题！你把刚赢的学分塞进口袋顺着后门溜之大吉。',
          clearFlag: 'cp_quiz_step2',
          energyDelta: 15,
        },
      },
    ],
  },

  // ---------------- 连环博弈 2：选修课抽签玄学赌桌 ----------------
  {
    id: 'cp_evt_bet_1',
    title: '体育选修抢课系统（第一阶段）',
    spriteId: 'ev_cp_exam',
    floors: [1, 2, 3],
    world: 'world_campus',
    codexLine: '抢「电影赏析」和「太极拳摸鱼班」的难度堪比春运抢票。',
    description:
      '教务系统凌晨 0 点准时开放选课！最抢手的「躺平睡大觉鉴赏课」还剩最后 1 个名额，旁边的网吧老板说可以花 12 学分帮你外挂加速，要冲吗？',
    choices: [
      {
        id: 'spin',
        text: '花 12 学分抢热门躺平选修课！',
        requiresGold: 12,
        hint: '消耗 12 学分 · 60% 抢到转入【换课黑市】 / 失败被踢出系统',
        check: { stat: 'luck', difficulty: 0.6 },
        onSuccess: {
          log: '界面卡顿了五秒钟，突然跳出绿勾：「选课成功！」黑市高年级学长立刻凑过来想高价收购你的名额！',
          goldDelta: -12,
          setFlag: 'cp_bet_step2',
          nextEventId: 'cp_evt_bet_2',
        },
        onFail: {
          log: '系统提示「504 Gateway Timeout」，等重新刷新时只剩下《清晨五点半长跑实战课》了……',
          goldDelta: -12,
          energyDelta: 15,
        },
      },
      {
        id: 'manual',
        text: '算了，手速拼一拼免费公开课',
        onSuccess: {
          log: '虽然没抢到躺平课，但白捡了一门讲摸鱼心理学的网课。',
          energyDelta: 12,
          healPercent: 0.08,
        },
      },
    ],
  },
  {
    id: 'cp_evt_bet_2',
    title: '抢课名额转手拍卖场（第二阶段）',
    spriteId: 'ev_cp_exam',
    floors: [1, 2, 3],
    requiresFlags: ['cp_bet_step2'],
    world: 'world_campus',
    codexLine: '稀缺选修课在毕业季比黄金还要硬通货。',
    description:
      '几个急着凑满学分毕业的大四学长围了上来，有人开价 40 学分现金买断你的名额，还有个神秘大佬愿意用一件传家宝盲盒和你换！',
    choices: [
      {
        id: 'trade_item',
        text: '换大佬手里的紫色传家宝盲盒！',
        onSuccess: {
          log: '大佬爽快点头，把毕业三年一直没舍得卖的压箱底装备塞给了你！',
          clearFlag: 'cp_bet_step2',
          grantRandomItem: { minRarity: 'epic' },
        },
      },
      {
        id: 'sell_cash',
        text: '直接收下 40 学分！落袋为安',
        onSuccess: {
          log: '学长痛快转账，你看着涨了一大截的学分余额嘴角快压不住了。',
          clearFlag: 'cp_bet_step2',
          goldDelta: 40,
        },
      },
    ],
  },

  // ---------------- 2 个极稀有跟班招募 ----------------
  {
    id: 'cp_evt_cat',
    title: '图书馆霸座的橘座猫学长',
    spriteId: 'cp_campus_cat',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_campus_cat'],
    world: 'world_campus',
    codexLine: '它比大一新生还胖两圈，专挑考研座位正中央打呼噜。',
    description:
      '一只重达十六斤的橘猫正仰面躺在高数书堆上晒太阳，脖子上还挂着前年毕业生给它做的「荣誉馆长」校园卡。它眯着眼看了看你书包里的小鱼干。',
    choices: [
      {
        id: 'feed',
        text: '交出 15 学分小鱼干费，邀请它当跟班！',
        requiresGold: 15,
        hint: '★ 极稀有跟班「图书馆橘座猫学长」（每 2 回合挠敌 + 回血）',
        onSuccess: {
          log: '橘座吃完小鱼干打了个满足的饱嗝，优雅地跳上你的肩膀宣布以后罩着你了！',
          goldDelta: -15,
          setFlag: 'recruited_campus_cat',
          recruitCompanion: 'campus_cat',
        },
      },
      {
        id: 'pet',
        text: '只白嫖撸两把猫肚皮就走',
        onSuccess: {
          log: '心情值拉满！橘座敷衍地喵了一声作为告别，你精力恢复了不少。',
          healPercent: 0.15,
          energyDelta: 20,
        },
      },
    ],
  },
  {
    id: 'cp_evt_scholar',
    title: '凌晨四点自习室的卷王学霸',
    spriteId: 'cp_campus_scholar',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_campus_scholar'],
    world: 'world_campus',
    codexLine: '他说自己昨晚完全没复习，然后拿出了五种颜色的高亮重点笔。',
    description:
      '整层楼只剩这哥们一盏台灯亮着，桌上摆着五杯空咖啡和三套写满批注的真题。他抬头推了推反光镜片：「你看起来也要挂科了？我可以顺便带带你，前提是帮我占前排座。」',
    choices: [
      {
        id: 'ally',
        text: '认哥！邀「卷王保研学霸」入队帮你划重点',
        hint: '★ 极稀有跟班「卷王保研学霸」（开局加盾充能 + 大招追加批注）',
        onSuccess: {
          log: '学霸合上书本收进双肩包，掏出三支荧光笔：「走吧，这局我保你平时分满分！」',
          setFlag: 'recruited_campus_scholar',
          recruitCompanion: 'campus_scholar',
        },
      },
      {
        id: 'copy_hw',
        text: '只想拍两页他的错题笔记就溜',
        onSuccess: {
          log: '你飞速拍下了整本重难点总结，感觉解题思路清晰了很多！',
          energyDelta: 30,
        },
      },
    ],
  },

  // ---------------- 独立校园奇遇（6 个） ----------------
  {
    id: 'cp_evt_exam_rush',
    title: '考前最后一夜突击复习',
    spriteId: 'ev_cp_exam',
    floors: [1, 2, 3],
    world: 'world_campus',
    codexLine: '平时一学期学不会的东西，期末前夜六小时全塞进脑子里。',
    description:
      '距离考试只剩 6 小时，桌上一边是一整箱冰镇红牛，另一边是别人传来的《历年原题九成命中大礼包（含密码）》。',
    choices: [
      {
        id: 'cram_hard',
        text: '猛灌三罐红牛硬背！赌能押中原题',
        check: { stat: 'spd', difficulty: 13 },
        hint: '速度检定 · 押中拿稀有装备 / 熬穿了掉血',
        onSuccess: {
          log: '刚背完最后一道证明题，考卷发下来居然一模一样！实力当场暴涨！',
          grantRandomItem: { minRarity: 'rare' },
        },
        onFail: {
          log: '心脏狂跳却只背了第一章，结果期末专考最后一章……吐血倒地。',
          hpDelta: -10,
        },
      },
      {
        id: 'sleep_well',
        text: '拒绝内耗！先睡满 8 小时再说',
        onSuccess: {
          log: '虽然什么都没背，但精神饱满得像大一新生！生命与能量大涨。',
          healPercent: 0.22,
          energyDelta: 20,
        },
      },
    ],
  },
  {
    id: 'cp_evt_canteen',
    title: '食堂二楼新品：草莓炒辣条',
    spriteId: 'ev_cp_food',
    floors: [1, 2, 3],
    world: 'world_campus',
    codexLine: '食堂大师傅永远在用食材探索化学的边界。',
    description:
      '窗口阿姨手抖着给你打了一大勺红配绿的神秘新品，笑容满面地说：「同学，今天试吃免费还送食堂餐券哦！」',
    choices: [
      {
        id: 'eat_it',
        text: '捏着鼻子吃下去！',
        check: { stat: 'def', difficulty: 12 },
        hint: '防御检定 · 铁胃硬扛赢 25 学分 / 吃拉肚子 -11 HP',
        onSuccess: {
          log: '神奇的是草莓酸甜竟然中和了辣条？你面不改色吃完，阿姨大赞好汉送你双份奖励！',
          goldDelta: 25,
          healPercent: 0.1,
        },
        onFail: {
          log: '第二口刚咽下去，胃里直接启动了核反应堆……蹲在路边缓了半小时。',
          hpDelta: -11,
        },
      },
      {
        id: 'only_rice',
        text: '只盛两勺免费汤就溜',
        onSuccess: {
          log: '紫菜蛋花汤虽然紫菜不多、蛋花也不多，但好歹热乎。',
          healPercent: 0.12,
        },
      },
    ],
  },
  {
    id: 'cp_evt_courier',
    title: '校门口菜鸟驿站爆仓寻宝',
    spriteId: 'ev_cp_notes',
    floors: [1, 2, 3],
    world: 'world_campus',
    codexLine: '双十一之后的快递架，堪称全校最刺激的盲盒抽卡池。',
    description:
      '取件架最底下角落里躺着一个无主无名的破损快递盒，旁边站着一位急着下班的快递小哥：「没人认领的测试样本箱，出十块运费就归你拆。」',
    choices: [
      {
        id: 'buy_box',
        text: '出 10 学分运费直接开箱！',
        requiresGold: 10,
        onSuccess: {
          log: '撕开胶带一看，里面居然是上一届学长毕业忘寄走的装备！赚大了！',
          goldDelta: -10,
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
        },
      },
      {
        id: 'help_sort',
        text: '帮小哥扫码找两件包裹赚零花',
        onSuccess: {
          log: '三分钟帮忙找出了五个快递，小哥给你塞了一把辛苦费。',
          goldDelta: 18,
        },
      },
    ],
  },
  {
    id: 'cp_evt_upgrade_lab',
    title: '深夜实验室免费打磨装备台',
    spriteId: 'ev_cp_startup',
    floors: [2, 3],
    world: 'world_campus',
    codexLine: '科研经费花不完的时候，连扳手都能被镀成金色。',
    description:
      '研究生师兄正对着一套闲置的高精尖 3D 打印机发愁：「导师经费月底清零，趁现在还在保修期，拿件随身装备来给你升一档工艺？」',
    choices: [
      {
        id: 'up_weapon',
        text: '把手里武器拿去激光强化一档！',
        onSuccess: {
          log: '经过赛博微雕强化，你的武器光泽直接提升了一个档次！',
          upgradeSlot: 'weapon',
        },
      },
      {
        id: 'up_armor',
        text: '把防具拿去涂一层高强度防弹涂层！',
        onSuccess: {
          log: '师兄给你的衣服喷了三层聚氨酯复合材料，抗揍能力大增！',
          upgradeSlot: 'armor',
        },
      },
      {
        id: 'take_stipend',
        text: '不要强化，直接登记领一份「被试费」',
        onSuccess: {
          log: '填写了一份《大学生摸鱼心理测试问卷》，当场到手 26 学分被试补贴。',
          goldDelta: 26,
        },
      },
    ],
  },
  {
    id: 'cp_evt_group_work',
    title: '小组作业 6 人 5 个在摸鱼',
    spriteId: 'cp_roommate',
    floors: [1, 2, 3],
    world: 'world_campus',
    codexLine: '永远有一个人退群、两个人失联、两个人在发「收到辛苦了」，剩你一个人通宵。',
    description:
      '明天上午展示的小组 PPT 现在只有一页封面《关于某某的若干思考》，群里五个人同时发出了「今天有点忙我明天看」。怎么处理？',
    choices: [
      {
        id: 'carry_all',
        text: '独自一人爆肝做完！顺便把全组功劳全划自己名下',
        check: { stat: 'atk', difficulty: 15 },
        hint: '攻击检定 · 成功独吞高学分 + 遗物 / 失败通宵伤血',
        onSuccess: {
          log: '你把封面写满自己名字，上台汇报震撼全场！老师单独给你发了高额平时分和奖励！',
          goldDelta: 24,
          grantRandomItem: { kind: 'relic' },
        },
        onFail: {
          log: '通宵写完五十页 PPT 结果 U 盘在讲台电脑上中了毒……心态与血量双崩。',
          hpDelta: -12,
        },
      },
      {
        id: 'fight_slacker',
        text: '忍无可忍！直接找深夜打游戏室友理论一番',
        onSuccess: {
          log: '室友心虚地掏出半包零食和两张学分卡请你先应急：「哥，下回我真做美工！」',
          goldDelta: 16,
          energyDelta: 15,
        },
      },
    ],
  },
  {
    id: 'cp_evt_grad_market',
    title: '大四毕业跳蚤清仓甩卖街',
    spriteId: 'ev_cp_notes',
    floors: [1, 2, 3],
    world: 'world_campus',
    codexLine: '两块钱的台灯，五块钱的高数秘籍，毕业生的眼里只有高铁出发时间。',
    description:
      '操场边摆满地摊，大四学长拎着大行李箱大喊：「还有一小时上高铁了！全场跳楼价，给 15 学分直接拎包一件！」',
    choices: [
      {
        id: 'buy_relic',
        text: '花 15 学分掏一件学长留下的压箱底遗物',
        requiresGold: 15,
        onSuccess: {
          log: '「这玩意陪伴了我四年没挂科，现在交给你继续发光！」',
          goldDelta: -15,
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
      {
        id: 'bargain_free',
        text: '帮忙打包行李箱换点零花与饮水回血',
        onSuccess: {
          log: '学长临上车前塞给你半箱没喝完的功能饮料和一把零钞。',
          goldDelta: 14,
          healPercent: 0.14,
        },
      },
    ],
  },

  // ---------------- 4 个校园陷阱（pool: 'trap', repeatable） ----------------
  {
    id: 'cp_trap_rollcall',
    title: '教务处突击人脸识别点名',
    spriteId: 'cp_signer',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_campus',
    codexLine: '室友拿着你的照片对着手机晃了半天，系统提示：「请张张嘴眨眨眼」。',
    description:
      '后门突然被推开，助教举着实时点名平板冲进了教室：「全体起立！现在扫动态活体人脸二维码！」你正躺在宿舍床铺上……',
    choices: [
      {
        id: 'sprint_class',
        text: '穿着拖鞋三分钟百米冲刺赶去教室',
        check: { stat: 'spd', difficulty: 15 },
        hint: '速度检定 · 跑赢助教安全过关 / 失败摔个狗啃泥',
        onSuccess: {
          log: '你在扫码关闭前一秒头发乱蓬蓬地挤进了画面框！不仅保住考勤还触发了运动肾上腺素！',
          energyDelta: 18,
        },
        onFail: {
          log: '狂奔两栋楼还是晚了三秒，助教笑着给你记上了「旷课 -1」。',
          hpDelta: -9,
        },
      },
      {
        id: 'accept_miss',
        text: '算了，扣点血量原地装死继续睡',
        onSuccess: {
          log: '被子很暖和，代价是平时分和生命条一块瘪了下去。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'cp_trap_wifi',
    title: '交卷前一分钟校园网断开认证',
    spriteId: 'cp_printer',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_campus',
    codexLine: '网页右上角的小感叹号，是当代大学生最害怕的恐怖符号。',
    description:
      '线上期末报告提交倒计时 00:59，你点击发送的瞬间，右上角 WiFi 图标跳出了刺眼的：「请重新登录校园认证网（余额不足 0.5 元）」。',
    choices: [
      {
        id: 'hotspot',
        text: '忍痛掏出 10 学分应急流量开手机热点',
        requiresGold: 10,
        onSuccess: {
          log: '倒数第 3 秒顺利弹出「已提交」！虽然钱包小出血，但心态保住了！',
          goldDelta: -10,
          energyDelta: 12,
        },
      },
      {
        id: 'panic_click',
        text: '疯狂连点 F5 硬等学校服务器回暖',
        onSuccess: {
          log: '页面转了整整两分钟然后变成了 502 错误……心脏骤停掉血。',
          hpDelta: -10,
        },
      },
    ],
  },
  {
    id: 'cp_trap_aunt',
    title: '宿管阿姨突击查大功率电器',
    spriteId: 'emo_rage',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_campus',
    codexLine: '全楼跳闸那一刻，三十个宿舍同时响起收锅与藏吹风机的叮当声。',
    description:
      '宿管阿姨拿着万能钥匙站在门外大喊：「三零七寝室！我闻到红油火锅和卷发棒焦味了，快开门！」',
    choices: [
      {
        id: 'hide_fast',
        text: '迅速把小火锅藏进被窝假装盖了两床被子',
        check: { stat: 'def', difficulty: 14 },
        hint: '防御检定 · 瞒天过海 / 失败被没收罚款',
        onSuccess: {
          log: '你顶着满头大汗说这是刚出锅的艾灸理疗，阿姨摇摇头走了，顺手保住了设备。',
          energyDelta: 15,
        },
        onFail: {
          log: '被窝里突然冒出一股红油火锅蒸汽，阿姨一掀被子当场开单扣分！',
          hpDelta: -9,
        },
      },
      {
        id: 'surrender',
        text: '老实坦白认罚 8 HP 求放过锅具',
        onSuccess: {
          log: '写完一千字安全保证书后被放行，人快虚脱了。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'cp_trap_grade',
    title: '教务系统半夜误发「59 分提醒」',
    spriteId: 'cp_boss_prof',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_campus',
    codexLine: '59 分是教师对学生最大的精神污染，比 30 分还难受一万倍。',
    description:
      '凌晨一点，你的手机突然震动，弹窗显示：「《高等数学》总评更新：59 分」。你的心跳瞬间飙到两百。',
    choices: [
      {
        id: 'argue_email',
        text: '连夜写八百字小作文邮件求教授捞一分',
        onSuccess: {
          log: '邮件石沉大海，但你气得血压拉满，反而爆出了一波攻击势头（扣少许血，暴涨能量）。',
          hpDelta: -7,
          energyDelta: 25,
        },
      },
      {
        id: 'calm_sleep',
        text: '深呼吸忍痛接受：「重修就重修吧」',
        onSuccess: {
          log: '气血两亏，睡不着觉睁眼到天亮。',
          hpDelta: -9,
        },
      },
    ],
  },

  // ---------------- 2 个可重复填充事件 ----------------
  {
    id: 'cp_evt_vending',
    title: '教学楼角落的冰红牛贩卖机',
    spriteId: 'ev_vending',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_campus',
    description: '贩卖机玻璃柜里整齐码着红牛、冰美式与大包纸巾，屏幕贴着便签：「扫码投币续命，严禁摇晃机身」。',
    choices: [
      {
        id: 'buy_heal',
        text: '花 12 学分买冰镇红牛（回血 25% + 15 能量）',
        requiresGold: 12,
        onSuccess: {
          log: '拉环清脆一声响，冰凉气体直冲天灵盖，早八困意一扫而光！',
          goldDelta: -12,
          healPercent: 0.25,
          energyDelta: 15,
        },
      },
      {
        id: 'kick_machine',
        text: '看看出货口有没有前人忘拿的零钱',
        onSuccess: {
          log: '伸手一摸，还真抠出来两枚掉在缝隙里的学分硬币！',
          goldDelta: 6,
          energyDelta: 5,
        },
      },
    ],
  },
  {
    id: 'cp_evt_wall',
    title: '学校表白墙匿名吃瓜专栏',
    spriteId: 'ev_cp_notes',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_campus',
    description: '校园网表白墙刚刚更新到第 404 期，评论区都在刷「蹲一个后续」「踢踢我」「高数楼三层有人求捞」。',
    choices: [
      {
        id: 'gossip',
        text: '吃瓜五分钟！顺手回血 + 涨能量',
        onSuccess: {
          log: '看完别人的抽象倒霉故事，突然觉得自己挂一科也不是那么难受了。',
          healPercent: 0.12,
          energyDelta: 15,
        },
      },
      {
        id: 'post_ad',
        text: '混在评论区发个代拿快递广告',
        onSuccess: {
          log: '立刻有两位懒人同学找你代拿外卖跑腿，净赚一点跑腿学分。',
          goldDelta: 10,
        },
      },
    ],
  },

  // ---------------- Boss 门前事件 ----------------
  {
    id: 'cp_evt_prof_pre',
    title: '答辩厅门口：直面高数教授',
    spriteId: 'cp_boss_prof',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    world: 'world_campus',
    codexLine: '无论你在前两层摸了多少鱼，期末考场永远不会缺席。',
    description:
      '你站在期末考场兼答辩厅厚重的木门前。高数教授的红笔正透过门缝散发出令人窒息的「59 分」威压。准备好了吗？',
    choices: [
      {
        id: 'fight',
        text: '推门交卷！跟高数教授硬碰硬！',
        onSuccess: {
          log: '你把书包往桌上一甩，直面「挂科魔神・高数教授」！',
          startBattleEnemyId: 'cp_boss_prof',
        },
      },
      {
        id: 'gpa4_prep',
        text: '★ 满绩线：先拍出《4.0 满绩保研神券》碾压平时分！',
        requiresFlag: 'cp_gpa_ready',
        requiresRelic: 'cp_rel_gpa4',
        hiddenByFlags: ['boss_cp_gpa4'],
        hint: '解锁隐藏结局「满绩保研神人」· Boss 血量 -45%、防御 -30%',
        onSuccess: {
          log: '教授接过你的满绩保研神券手一抖，粉笔当场断成三截：「这、这论文数量比我今年还多？！」Boss 气势暴跌！',
          setFlag: 'boss_cp_gpa4',
          nextEventId: 'cp_evt_prof_pre',
        },
      },
      {
        id: 'dropout_prep',
        text: '★ 创业线：拍出《天使轮 BP》当场反聘教授！',
        requiresFlag: 'cp_startup_ready',
        requiresRelic: 'cp_rel_dropout',
        hiddenByFlags: ['boss_cp_dropout'],
        hint: '解锁隐藏结局「退学创业反向招老师」· Boss 攻击 -30%、血量 -35%',
        onSuccess: {
          log: '「教授，考虑来我司当首席科学家吗？年薪百万带原始股。」教授盯着 BP 眼睛直了：「这……其实这门课平时分好商量！」',
          setFlag: 'boss_cp_dropout',
          nextEventId: 'cp_evt_prof_pre',
        },
      },
      {
        id: 'prepare',
        text: '再背两眼公式，待会儿再进来',
        onSuccess: {
          log: '你轻轻把门合上，回到走廊再翻翻背包和地图做足准备。',
        },
      },
    ],
  },
];
