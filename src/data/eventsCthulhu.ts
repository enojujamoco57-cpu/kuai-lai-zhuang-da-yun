// =============================================================================
// 位面六「规则怪谈・赛博克苏鲁」全量热梗事件（23 个：2 隐藏链 / 2 连环博弈 / 2 跟班 / 4 陷阱 / 2 填充 / Boss 门前）
// =============================================================================

import type { GameEventDef } from '../engine/types';

export const CTHULHU_EVENTS: GameEventDef[] = [
  // ---------------- 连锁线 A：撕碎守则成神线 ----------------
  {
    id: 'ct_evt_rule_1',
    title: '公告栏后隐藏的第零版管理员手稿',
    spriteId: 'ev_ct_rules',
    floors: [1, 2],
    excludesFlags: ['ct_rule_start'],
    world: 'world_cthulhu',
    codexLine: '守则越多的地方，证明这里写守则的家伙其实非常慌。',
    description:
      '走廊公告栏背板松动了一块，里面塞着一本用红笔批改到密密麻麻的草稿本，封皮写着：《千万别相信门口贴的那十条（原作者：真管理员）》。',
    choices: [
      {
        id: 'memorize',
        text: '拆下草稿本背熟漏洞法则！（开启成神线）',
        hint: '开启【撕碎守则线】 · 略掉 San 值换 +25 能量',
        onSuccess: {
          log: '文字像活鱼一样钻进你脑海——原来蓝衣管理员怕的是被玩家直视发问！你拿到了改写权限钥匙的线索！',
          hpDelta: -5,
          energyDelta: 25,
          setFlag: 'ct_rule_start',
        },
      },
      {
        id: 'burn_note',
        text: '稳妥起见不去触碰禁忌原稿，顺走缝里碎币',
        onSuccess: {
          log: '你不去直视多余文字，只捡走角落散落的几片理智碎片就走。',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'ct_evt_rule_2',
    title: '404 公寓总控制台规则打印室',
    spriteId: 'ev_ct_rules',
    floors: [2, 3],
    requiresFlags: ['ct_rule_start'],
    excludesFlags: ['ct_rule_ready'],
    world: 'world_cthulhu',
    codexLine: '谁掌握了守则 Word 文档的最终编辑权，谁就是新古神。',
    description:
      '推开一道写着「非工作人员请假装没看见」的铁门，台式机正在打印最新的《住户守则总纲》。打印机上方贴着一张便利贴：「权限密码见上册手稿」。',
    choices: [
      {
        id: 'claim_master',
        text: '输入管理员密码！带走《404 公寓总守则原稿》',
        hint: '★ 守则线第二步 · 获遗物《404 公寓总守则原稿》',
        onSuccess: {
          log: '打印机吐出盖着红色「最高修改权」公章的总纲原稿！从现在起，你也能当场给古神现场现编一条守则！',
          setFlag: 'ct_rule_ready',
          grantItemId: 'ct_rel_rule',
          energyDelta: 15,
        },
      },
      {
        id: 'take_toner',
        text: '把旁边的急救宁神糖果装兜里溜走',
        onSuccess: {
          log: '你把一盘蓝色薄荷糖抓进兜里，顺手多抓了点零花理智碎片。',
          healPercent: 0.2,
          goldDelta: 18,
        },
      },
    ],
  },

  // ---------------- 连锁线 B：拔网线断流线 ----------------
  {
    id: 'ct_evt_unplug_1',
    title: '午夜配电室闪烁的备用光缆',
    spriteId: 'ev_ct_cable',
    floors: [1, 2],
    excludesFlags: ['ct_unplug_start'],
    world: 'world_cthulhu',
    codexLine: '再不可名状的信息茧房神明，归根到底也要跑在本地机柜网线上。',
    description:
      'B2 层阴暗拐角处有个被藤蔓（其实是黑网线）缠紧的弱电箱，指示灯用摩斯密码闪烁：「主路由位于算法祭坛机房后门，需物理拔线卡进入」。',
    choices: [
      {
        id: 'trace_cable',
        text: '记下光缆端口编号并抄走拓扑图！',
        hint: '开启【拔网线断流线】 · 获得物理断网关口情报',
        onSuccess: {
          log: '你蹲下来看清了标注着「Core-God-UpLink」的粗黑网线走向，连耳边烦人的推送低语都小了一半！',
          energyDelta: 20,
          setFlag: 'ct_unplug_start',
        },
      },
      {
        id: 'grab_copper',
        text: '剪一段废旧网线换点理智碎片跑路',
        onSuccess: {
          log: '收好几米铜芯备用，顺便卖了二十理智碎片补给。',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'ct_evt_unplug_2',
    title: '总机房巡检员的落锁安全柜',
    spriteId: 'ev_ct_cable',
    floors: [2, 3],
    requiresFlags: ['ct_unplug_start'],
    excludesFlags: ['ct_unplug_ready'],
    world: 'world_cthulhu',
    codexLine: '物理拔网线卡是全宇宙对付费推荐算法最有力的降维打击工具。',
    description:
      '配电柜玻璃背后锁着一张发着蓝光的《机房主路由器的拔线卡》，旁边写着一行字：「唯有找到光缆端口者方可安全拔插，不会遭电击反噬。」',
    choices: [
      {
        id: 'take_unplug',
        text: '核对端口编号！果断取出《拔线卡》',
        hint: '★ 拔线线第二步 · 获遗物《机房主路由器的拔线卡》',
        onSuccess: {
          log: '柜门「咔哒」弹开！拔线卡在手，等会见着算法古神直接先让它断网掉粉！',
          setFlag: 'ct_unplug_ready',
          grantItemId: 'ct_rel_unplug',
        },
      },
      {
        id: 'skip_cabinet',
        text: '不敢动高危设备，拿柜顶应急箱血包溜了',
        onSuccess: {
          log: '拎走半箱蓝色宁神糖和理智碎片，心里踏实了不少。',
          healPercent: 0.2,
          goldDelta: 22,
        },
      },
    ],
  },

  // ---------------- 连环博弈 1：不存在的四零四号电梯赌局 ----------------
  {
    id: 'ct_evt_elev_1',
    title: '本楼没有 13 层的午夜电梯（第一段）',
    spriteId: 'ev_ct_rules',
    floors: [1, 2, 3],
    world: 'world_cthulhu',
    codexLine: '电梯面板上亮起「-404」按钮的时候，按下去会掉理智还是进隐藏仓库全看命。',
    description:
      '电梯厢灯光明灭不定，按键板上突然多出一个泛红的按钮【-404】。角落贴纸提醒：「按下它或许能在夹缝层捡到好东西，也可能直面镜中阴影。」',
    choices: [
      {
        id: 'press_404',
        text: '胆子够肥！按下去看看到底通往哪！',
        check: { stat: 'def', difficulty: 13 },
        hint: '防御稳度检定 · 成功卡进夹缝赚钱 & 解锁【极深层仓库】 / 失败扣 9 HP',
        onSuccess: {
          log: '电梯停在了一段不存在的白色夹层！地上滚落一把闪亮理智碎片，前面还有扇亮紫光的神秘门！',
          goldDelta: 20,
          setFlag: 'ct_elev_step2',
          nextEventId: 'ct_evt_elev_2',
        },
        onFail: {
          log: '楼层显示器变成一只巨眼瞪了你两秒钟，吓得你按响警铃逃出来狂喘气！',
          hpDelta: -9,
        },
      },
      {
        id: 'take_stairs',
        text: '遵守守则老老实实走步行楼梯',
        onSuccess: {
          log: '爬楼梯虽然累了点，但神志清醒，大招能量也更凝实。',
          energyDelta: 15,
          healPercent: 0.1,
        },
      },
    ],
  },
  {
    id: 'ct_evt_elev_2',
    title: '不存在夹层的失物招领密室（第二段）',
    spriteId: 'ev_ct_rules',
    floors: [1, 2, 3],
    requiresFlags: ['ct_elev_step2'],
    world: 'world_cthulhu',
    codexLine: '以前所有违反过电梯守则的人留下的装备，全都堆在这里吃灰。',
    description:
      '夹层货架上摆着满满一墙沾满数据蓝光的遗留行囊！门外已经传来电梯缆绳断裂的咯吱声，你只有一轮机会抢一件就闪！',
    choices: [
      {
        id: 'grab_epic',
        text: '伸手去摸最高那格闪着紫光的箱子！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 抓出史诗装备或遗物 / 失败被门夹伤 -11 HP',
        onSuccess: {
          log: '趁缆绳还没卡死，你飞身把紫盒抱进怀里滚出电梯门！血赚不亏！',
          clearFlag: 'ct_elev_step2',
          grantRandomItem: { minRarity: 'epic' },
        },
        onFail: {
          log: '盒子里伸出一条小触手甩了你一巴掌，好在你赶紧跑了出来！',
          clearFlag: 'ct_elev_step2',
          hpDelta: -11,
        },
      },
      {
        id: 'stay_safe',
        text: '揣好刚才赚的 20 碎片原路退回现实',
        onSuccess: {
          log: '见好就收才是遵守怪谈的第一守则！你安稳回到了走廊。',
          clearFlag: 'ct_elev_step2',
          energyDelta: 20,
        },
      },
    ],
  },

  // ---------------- 连环博弈 2：San 值对赌轮盘 ----------------
  {
    id: 'ct_evt_san_1',
    title: '地下室不可名状盲盒售卖机（第一回合）',
    spriteId: 'ev_ct_cable',
    floors: [1, 2, 3],
    world: 'world_cthulhu',
    codexLine: '机器不要硬币只收理智碎片，每投一次屏幕的触手就笑得更开心一分。',
    description:
      '一台通体漆黑的售卖机亮着粉红屏幕：「投 12 理智碎片即可抽取『神秘盲盒体验券』，连中两次直出紫色藏品！」',
    choices: [
      {
        id: 'roll_san',
        text: '投 12 理智碎片赌一发！',
        requiresGold: 12,
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '60% 回本 +32 理智碎片并打开【隐藏加码盘】 / 40% 打水漂',
        onSuccess: {
          log: '「叮咚——」机器居然吐出两倍理智碎片，并弹出了隐藏高配抽奖开关！',
          goldDelta: 20,
          setFlag: 'ct_san_step2',
          nextEventId: 'ct_evt_san_2',
        },
        onFail: {
          log: '售卖机发出「啊哈哈哈哈」的白噪音然后黑屏了……碎片吞了个干净。',
          goldDelta: -12,
        },
      },
      {
        id: 'unplug_machine',
        text: '不去碰来路不明的机器，捡点地上的安全蜡烛',
        onSuccess: {
          log: '从旁边便利箱拿到两颗蓝色薄荷镇定糖，回血安神。',
          healPercent: 0.14,
        },
      },
    ],
  },
  {
    id: 'ct_evt_san_2',
    title: '黑色售卖机・隐藏直视古神模式（第二回合）',
    spriteId: 'ev_ct_cable',
    floors: [1, 2, 3],
    requiresFlags: ['ct_san_step2'],
    world: 'world_cthulhu',
    codexLine: '如果机器反过来盯着你打分，说明它也想看看你的理智底线。',
    description:
      '隐藏槽位弹出一颗散发微光的紫色神秘礼盒，屏幕提示：「拿这把刚刚赢来的 20 碎片拼一次，或者立刻揣钱离开！」',
    choices: [
      {
        id: 'pull_secret',
        text: '押 20 碎片强抽神秘紫盒！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 直出紫级以上藏品 / 失败扣 20 理智碎片',
        onSuccess: {
          log: '咔哒——全彩跑马灯亮起！一件高维紫色装备稳稳落进取物口！',
          clearFlag: 'ct_san_step2',
          goldDelta: -20,
          grantRandomItem: { minRarity: 'epic' },
        },
        onFail: {
          log: '滚出来一张印着「谢谢惠顾，请多看两眼」的小纸条……刚赢的钱全收回去了。',
          clearFlag: 'ct_san_step2',
          goldDelta: -20,
        },
      },
      {
        id: 'run_with_cash',
        text: '赶紧抱着赚来的碎片转身走！',
        onSuccess: {
          log: '你用极快速度逃离机器视野，赚到的碎片一点没少！',
          clearFlag: 'ct_san_step2',
          energyDelta: 15,
        },
      },
    ],
  },

  // ---------------- 2 个极稀有跟班招募 ----------------
  {
    id: 'ct_evt_tentacle',
    title: '茶水间顺奶茶的摸鱼触手怪・小章',
    spriteId: 'cp_ct_tentacle',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_ct_tentacle'],
    world: 'world_cthulhu',
    codexLine: '虽然长着八条触手，但它最大的愿望是每天能按时下班去买珍珠奶茶。',
    description:
      '休息区饮水机旁蹲着一只圆滚滚的紫皮小触手怪，四只触手正在翻手机短视频，另一只触手朝你举起牌子：「古神工资太低了，给口饭吃我跟你混吧？」',
    choices: [
      {
        id: 'hire_tentacle',
        text: '花 15 理智碎片请它喝杯珍珠奶茶！收编入队！',
        requiresGold: 15,
        hint: '★ 极稀有跟班「摸鱼触手怪・小章」（每次行动抽击 + 几率回血）',
        onSuccess: {
          log: '小章吸溜完半杯奶茶开心地把吸盘吸附在你背包上：「出发吧老板，今天谁挡路我拍谁！」',
          goldDelta: -15,
          setFlag: 'recruited_ct_tentacle',
          recruitCompanion: 'ct_tentacle',
        },
      },
      {
        id: 'high_five',
        text: '跟它的空闲触手击个掌换点安慰血包',
        onSuccess: {
          log: '小章随手给你摸出一袋急救软糖，味道意外地不错！',
          healPercent: 0.18,
          energyDelta: 15,
        },
      },
    ],
  },
  {
    id: 'ct_evt_eye',
    title: '被你用贴纸策反的弹幕监控之眼',
    spriteId: 'cp_ct_eye',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_ct_eye'],
    world: 'world_cthulhu',
    codexLine: '全天候无死角抓对手后摇的活体摄像头，还自带实况弹幕解说功能。',
    description:
      '走廊天花板掉下来一只飘浮的赛博眼球监控探头，镜头盖上不知被谁贴了一张笑脸贴纸，正用机械音嘟囔：「只要不用我拍鬼片，让我跟着主角刷弹幕吃瓜也行！」',
    choices: [
      {
        id: 'recruit_eye',
        text: '撕掉它的出厂封条！收编「弹幕监控之眼」',
        hint: '★ 极稀有跟班「弹幕监控之眼」（暴击 +10% + 暴击推退敌人行动条）',
        onSuccess: {
          log: '监控眼镜头发出一阵欢快的「咔嚓」，开始悬浮在你肩头实时锁定敌人漏洞！',
          setFlag: 'recruited_ct_eye',
          recruitCompanion: 'ct_eye',
        },
      },
      {
        id: 'check_footage',
        text: '只看看它存储卡里拍到的宝箱坐标就走',
        onSuccess: {
          log: '看完前段回放，你记熟了一整套避坑动作与节奏感！',
          energyDelta: 30,
        },
      },
    ],
  },

  // ---------------- 6 个独立怪谈奇遇 ----------------
  {
    id: 'ct_evt_disguise',
    title: '当蓝衣巡逻员路过走廊时的标准伪装',
    spriteId: 'ev_ct_rules',
    floors: [1, 2, 3],
    world: 'world_cthulhu',
    codexLine: '当不知如何应对巡逻员时，假装一台安静工作的饮水机永远是最优解。',
    description:
      '走廊尽头响起规律的脚步声！一只身穿深蓝制服的巡逻员正向这边走来，旁边刚好空出一个饮水机电源插座和一瓶冰蓝糖果药丸。',
    choices: [
      {
        id: 'become_cooler',
        text: '立刻原地蹲下发出一声「咕噜噜」假装饮水机！',
        check: { stat: 'def', difficulty: 13 },
        hint: '防御稳度检定 · 成功混过去捡走遗落宝箱 / 失败被踢一脚',
        onSuccess: {
          log: '蓝衣管理员甚至走过来拧了拧你的衣领以为是水龙头，没出水摇摇头走了，地上落下件装备！',
          grantRandomItem: { minRarity: 'rare' },
        },
        onFail: {
          log: '肚子不小心叫了一声，巡逻员回头看了你两秒然后一记罚单劈头砸下……',
          hpDelta: -10,
        },
      },
      {
        id: 'hide_closet',
        text: '躲进旁边杂物间偷偷啃两颗蓝色糖果压压惊',
        onSuccess: {
          log: '躲到蓝衣身影彻底消失才出门，吃糖恢复了不少精神！',
          healPercent: 0.16,
          energyDelta: 15,
        },
      },
    ],
  },
  {
    id: 'ct_evt_mirror_quiz',
    title: '地铁车窗倒影突然和你抢对话控制权',
    spriteId: 'ct_mirror',
    floors: [1, 2, 3],
    world: 'world_cthulhu',
    codexLine: '千万别跟自己的倒影比谁黑眼圈更深，你赢不过通宵刷手机的自己。',
    description:
      '车厢灯光闪黑了一瞬，再亮起时车窗玻璃里的那个你居然自己掏出了一只黑色盒子晃了晃：「和我交换半件属性？不亏的哟。」',
    choices: [
      {
        id: 'stare_down',
        text: '硬气瞪回去！用高攻击力气势震碎幻觉！',
        check: { stat: 'atk', difficulty: 15 },
        hint: '攻击检定 · 震碎倒影赢紫装 / 失败被吸掉 10 HP',
        onSuccess: {
          log: '倒影被你一记眼神震得裂成碎片，盒子里留下一把紫色道具归你了！',
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
        },
        onFail: {
          log: '对视三秒后你的脑袋嗡一声炸开，还是老老实实别开视线才恢复清醒……',
          hpDelta: -10,
        },
      },
      {
        id: 'ignore_it',
        text: '低头看手机假装根本没注意窗户',
        onSuccess: {
          log: '倒影尴尬地站了五秒自己消失了，你还顺手攒了点理智碎片。',
          goldDelta: 16,
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'ct_evt_altar_tune',
    title: '古神祭坛的匿名「规则改写工作台」',
    spriteId: 'ev_ct_cable',
    floors: [2, 3],
    world: 'world_cthulhu',
    codexLine: '把规则上的「造成伤害」划掉改成「强化玩家」，连古神都直呼内行。',
    description:
      '工作台上一张会发光的符文电路板正在自动刷新你的随身行装，仿佛在征询要优先强化哪个部位的规则代码。',
    choices: [
      {
        id: 'patch_armor',
        text: '重写防具守则代码（防具品质 +1 档）',
        onSuccess: {
          log: '防具周围浮起一圈不可名状却十分好用的防御弹幕，品阶上升！',
          upgradeSlot: 'armor',
        },
      },
      {
        id: 'patch_acc',
        text: '重写饰品幸运参数（饰品品质 +1 档）',
        onSuccess: {
          log: '饰品内部闪过几行绿代码，随机效果显得更加高深莫测了！',
          upgradeSlot: 'accessory',
        },
      },
      {
        id: 'collect_bug_bounty',
        text: '上报两个规则漏洞领取安全研究员奖金',
        onSuccess: {
          log: '控制台吐出一份「感谢反馈 404 边界条件」奖金包！',
          goldDelta: 26,
        },
      },
    ],
  },
  {
    id: 'ct_evt_pop_ad',
    title: '深夜弹出窗口：「是男人就坚持不点跳过」',
    spriteId: 'ct_whisper',
    floors: [1, 2, 3],
    world: 'world_cthulhu',
    codexLine: '虚假的关闭按钮只有 2×2 像素大，点偏半个像素直接跳去下载页。',
    description:
      '一块全息弹窗突兀地悬浮在你正前方一尺处，上面挂着微小的灰色「×」与巨大的闪光「领取古神祝福（可能扣血）」。',
    choices: [
      {
        id: 'click_tiny_x',
        text: '精准狙击那个 2 像素大的真关闭按钮！',
        check: { stat: 'spd', difficulty: 14 },
        hint: '速度精度检定 · 精准关掉广告爆高额能量与遗物 / 点歪扣血',
        onSuccess: {
          log: '一指命中右上角隐藏小叉叉！系统判定你免疫广告诱导，掉落一件护身遗物！',
          grantRandomItem: { kind: 'relic' },
          energyDelta: 15,
        },
        onFail: {
          log: '手指偏了一毫米直接触发了全屏强制震动弹窗，脑袋震掉一截血！',
          hpDelta: -9,
        },
      },
      {
        id: 'close_eyes',
        text: '直接闭眼等五秒弹窗自动超时关闭',
        onSuccess: {
          log: '安静等待确实很明智，虽然没捞到额外装备但精神稳定了下来。',
          healPercent: 0.14,
        },
      },
    ],
  },
  {
    id: 'ct_evt_delivery',
    title: '凌晨三点的跨位面外卖员',
    spriteId: 'ct_rule_bot',
    floors: [1, 2, 3],
    world: 'world_cthulhu',
    codexLine: '不管外面是克苏鲁降临还是百鬼夜行，准时送达的配送费必须给满五星好评。',
    description:
      '一名提着黄色保温箱的外卖骑士正核对门牌号：「404 号楼？守则说不准半夜下单，但这单是上一个住户点给后来有缘人的！」',
    choices: [
      {
        id: 'tip_courier',
        text: '给 14 理智碎片小费并给出五星好评领遗物',
        requiresGold: 14,
        onSuccess: {
          log: '外卖哥连连道谢，从保温箱最底层递给你一件能抵挡怪谈的低语道具！',
          goldDelta: -14,
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
      {
        id: 'eat_leftover',
        text: '只吃里面没过期的小蛋糕补充体力',
        onSuccess: {
          log: '一块平平无奇却无比香甜的奶油蛋糕让你血槽稳了不少！',
          healPercent: 0.2,
          energyDelta: 12,
        },
      },
    ],
  },
  {
    id: 'ct_evt_subway',
    title: '末班地铁无名站的自动祈愿机',
    spriteId: 'ev_ct_rules',
    floors: [1, 2, 3],
    world: 'world_cthulhu',
    codexLine: '投下理智碎片许愿的时候，请不要抬头数站台上站了几个没影子的人。',
    description:
      '月台柱子旁立着一台老旧的银色许愿机，槽口还闪烁着微弱的绿光：「请在此投入碎念或金钱，系统将返还对等混沌价值。」',
    choices: [
      {
        id: 'pray_gear',
        text: '虔诚许愿求一件高品防身装备',
        requiresGold: 15,
        onSuccess: {
          log: '许愿机叮咚一响，滑出一件裹着蓝色防尘纸的高配装备！',
          goldDelta: -15,
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
        },
      },
      {
        id: 'search_coin',
        text: '蹲下来翻找机器底座下面遗落的理智碎片',
        onSuccess: {
          log: '清扫了半圈灰尘，居然捞出来整整二十一片亮晶晶碎片！',
          goldDelta: 21,
        },
      },
    ],
  },

  // ---------------- 4 个怪谈陷阱（pool: 'trap', repeatable） ----------------
  {
    id: 'ct_trap_hot0',
    title: '手滑点开了热搜第零条',
    spriteId: 'ct_whisper',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_cthulhu',
    codexLine: '守则第一条：无论封面看起来多么像你最爱的搞笑视频，千万别点第零条。',
    description:
      '你的手指刚在空气中划了一下，误触到了虚空弹出来的灰色热搜第零条！瞬间一万个低语弹幕涌进脑海！',
    choices: [
      {
        id: 'force_close',
        text: '立刻闭眼狂点退出并重启脑内降噪',
        onSuccess: {
          log: '脑袋一阵眩晕掉了一格血，但因为退出极快反向截留了一截能量。',
          hpDelta: -8,
          energyDelta: 18,
        },
      },
      {
        id: 'endure_whisper',
        text: '硬扛精神冲击继续走路',
        onSuccess: {
          log: '耳边整整嗡鸣了十秒才消散，精神力受到重创。',
          hpDelta: -10,
        },
      },
    ],
  },
  {
    id: 'ct_trap_shadow',
    title: '背后多出来一位没影子的同行者',
    spriteId: 'ct_shadow',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_cthulhu',
    codexLine: '感觉到后颈发凉的时候，加快步伐往前跑不要回头数人头。',
    description:
      '楼道声控灯啪地灭掉，黑暗里你听到身后半米外响起一模一样的脚步声，并且正贴着你的鞋跟一步步逼近……',
    choices: [
      {
        id: 'sprint_light',
        text: '速度检定：头也不回百米加速冲进下一盏灯区！',
        check: { stat: 'spd', difficulty: 15 },
        hint: '速度检定 · 跑脱反捡碎片 / 没跑掉摔伤',
        onSuccess: {
          log: '冲进明亮灯圈那一瞬身后声响倏然消失，顺手还摸了一把逃跑掉出的理智碎片！',
          goldDelta: 14,
        },
        onFail: {
          log: '跑太猛一脚踩空台阶，在走廊滑了五米远……',
          hpDelta: -9,
        },
      },
      {
        id: 'pretend_cooler',
        text: '原地停住深呼吸，等它自己走开',
        onSuccess: {
          log: '被它在后背戳了两下冷冰冰地掉了一管血，好在最终没被附身。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'ct_trap_ban',
    title: '违规弹窗警告：您刚刚抬头看了不该看的东西',
    spriteId: 'ct_moderator',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_cthulhu',
    codexLine: '在规则怪谈世界里，哪怕抬头打个哈欠都可能触发风控机制。',
    description:
      '四周屏幕同时弹出红色弹窗：「检测到违规视线角度！请在 3 秒内提交合规说明，否则扣除理智惩罚！」',
    choices: [
      {
        id: 'appeal',
        text: '防御检定：淡定申诉这是正常的颈椎保健操！',
        check: { stat: 'def', difficulty: 14 },
        hint: '防御稳度检定 · 申诉过关加能量 / 驳回扣血',
        onSuccess: {
          log: '审核员看了一秒，居然判定「申诉合理」，撤销了你的违规记录！',
          energyDelta: 20,
        },
        onFail: {
          log: '系统秒拒了你的申诉，发来一道强制理智扣除电击！',
          hpDelta: -9,
        },
      },
      {
        id: 'pay_fine',
        text: '花 10 理智碎片交合规罚金免得掉血',
        requiresGold: 10,
        onSuccess: {
          log: '扣款成功的提示弹出来那一刻，红灯瞬间转绿。破财免灾！',
          goldDelta: -10,
        },
      },
    ],
  },
  {
    id: 'ct_trap_noise',
    title: '404 雪花电波爆音突袭',
    spriteId: 'ct_static',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_cthulhu',
    codexLine: '戴着耳机最怕遇到的不是歌不好听，而是突然切到凌晨白噪音满格音量。',
    description:
      '走廊大屏幕忽然失去全部画面，变成雪花黑白噪点并爆发出一声震耳的尖锐啸叫，直穿耳膜！',
    choices: [
      {
        id: 'block_ears',
        text: '捂住耳朵硬撑过去',
        onSuccess: {
          log: '震得两耳嗡嗡发响，但还好迅速稳住了心跳。',
          hpDelta: -8,
        },
      },
      {
        id: 'smash_screen',
        text: '暴脾气直接一拳拍在机箱顶端！',
        onSuccess: {
          log: '画面果然恢复了（还掉落几枚震出来的碎币），代价是手背砸麻了一大块……',
          hpDelta: -7,
          goldDelta: 12,
        },
      },
    ],
  },

  // ---------------- 2 个可重复填充事件 ----------------
  {
    id: 'ct_evt_candy',
    title: '街角饮水机旁的一碟蓝色薄荷糖',
    spriteId: 'it_ct_san_pill',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_cthulhu',
    description: '饮水机顶部摆着一盒免费自取的小糖果，便签纸写着：「保持微笑与足够理智即可平安天亮，祝您夜班愉快。」',
    choices: [
      {
        id: 'eat_candy',
        text: '抓两颗薄荷糖含进嘴里（回血 18% + 能量 +12）',
        onSuccess: {
          log: '清凉感直冲大脑！混乱和疲劳一下子退散了大半！',
          healPercent: 0.18,
          energyDelta: 12,
        },
      },
      {
        id: 'collect_dust',
        text: '搜刮底座边掉出的理智碎片币',
        onSuccess: {
          log: '稳稳摸到十几个掉落的闪烁理智碎片！',
          goldDelta: 12,
        },
      },
    ],
  },
  {
    id: 'ct_evt_terminal',
    title: '公寓一楼大堂的旧规则查询终端',
    spriteId: 'ev_ct_rules',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_cthulhu',
    description: '查询机的屏幕上还停留着前一位住户输入的问题：「今晚值班的是真保安还是饮水机？」',
    choices: [
      {
        id: 'check_tips',
        text: '顺便看一眼今天最新避坑提示并回神',
        onSuccess: {
          log: '看懂了几条核心避雷指南，大招气势瞬间充盈了不少！',
          energyDelta: 20,
          healPercent: 0.1,
        },
      },
      {
        id: 'clear_cache',
        text: '帮机器顺手清理两条冗余数据换点酬劳',
        onSuccess: {
          log: '弹出一小笔系统维护赏金！',
          goldDelta: 14,
        },
      },
    ],
  },

  // ---------------- Boss 门前事件 ----------------
  {
    id: 'ct_evt_god_pre',
    title: '祭坛中心：直面流量算法古神',
    spriteId: 'ct_boss_god',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    world: 'world_cthulhu',
    codexLine: '无论你在前两层看过多少守则，到最后你依然得和给你推送它的幕后算法对账。',
    description:
      '无数块发光屏幕围成一个圆环，巨型克苏鲁眼球正透过全网弹幕俯视着你，发出温和又压迫的电子播报：「欢迎来到最终推荐流——这次，你点不掉跳过广告了吧？」',
    choices: [
      {
        id: 'fight',
        text: '硬顶着百万弹窗冲上去！单挑算法古神！',
        onSuccess: {
          log: '你把所有守则踩在脚下，直面「全知全能・流量算法古神」！',
          startBattleEnemyId: 'ct_boss_god',
        },
      },
      {
        id: 'rule_prep',
        text: '★ 守则线：展开《404 总守则原稿》当场新增第一条限制古神！',
        requiresFlag: 'ct_rule_ready',
        requiresRelic: 'ct_rel_rule',
        hiddenByFlags: ['boss_ct_rule'],
        hint: '解锁隐藏结局「撕碎守则・我就是新规则」· Boss 防御 -60%、血量 -40%',
        onSuccess: {
          log: '你把纸张啪地按在眼球正前方并划上红笔：「第一条：禁止古神叠加护甲与完整血条！」规则立即强制生效！',
          setFlag: 'boss_ct_rule',
          nextEventId: 'ct_evt_god_pre',
        },
      },
      {
        id: 'unplug_prep',
        text: '★ 拔线线：甩出《拔线卡》直接一脚踹掉机房总路由器！',
        requiresFlag: 'ct_unplug_ready',
        requiresRelic: 'ct_rel_unplug',
        hiddenByFlags: ['boss_ct_unplug'],
        hint: '解锁隐藏结局「拔掉网线・古神掉粉归零」· Boss 血量 -50%、攻击 -40%',
        onSuccess: {
          log: '啪的一声总闸跳开！祭坛半数屏幕瞬间弹出「无网络连接」小恐龙！古神气焰骤降一半！',
          setFlag: 'boss_ct_unplug',
          nextEventId: 'ct_evt_god_pre',
        },
      },
      {
        id: 'prepare',
        text: '先去楼道里再翻两格做做准备',
        onSuccess: {
          log: '你默默退出眼球视野范围，准备再去补充点装备与血量。',
        },
      },
    ],
  },
];
