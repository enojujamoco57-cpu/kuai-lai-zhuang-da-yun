// =============================================================================
// 位面九「赛博朋克 2077・义体欠费区」全量热梗事件（23 个：2 隐藏链 / 2 连环博弈 / 2 跟班 / 6 独立 / 4 陷阱 / 2 填充 / Boss 门前）
// =============================================================================

import type { GameEventDef } from '../engine/types';

export const CYBER_EVENTS: GameEventDef[] = [
  // ---------------- 连锁线 A：把公司烧成灰线 ----------------
  {
    id: 'cy_evt_burn_1',
    title: '地下摇滚酒吧里的黑塔爆破蓝图',
    spriteId: 'ev_cy_neon',
    floors: [1, 2],
    excludesFlags: ['cy_burn_start'],
    world: 'world_cyber',
    codexLine: '只要你手里握着高塔地下核炉的设计图，巨企总监在群里说话都要客气三分。',
    description:
      '霓虹闪烁的地下酒吧角落，一张泛黄的数据芯片贴在吧台底下。插进脑机一看，里面竟是荒坂百层高塔能源中枢的致命结构漏洞图，末尾留着一行红字：「想要烧毁这座塔，先去地铁二层取回爆破核芯。」',
    choices: [
      {
        id: 'copy_blueprint',
        text: '硬扛黑冰反噬强行背下全部爆破坐标！',
        hint: '开启【把公司烧成灰线】 · -6 HP 换 +25 能量',
        onSuccess: {
          log: '滚烫的数据流冲得太阳穴突突直跳，但整座高塔的通风管与高炉节点已被你刻进内存！',
          hpDelta: -6,
          energyDelta: 25,
          setFlag: 'cy_burn_start',
        },
      },
      {
        id: 'sell_info',
        text: '不去掺和爆破计划，把芯片倒卖给八卦狗仔队',
        onSuccess: {
          log: '酒吧外面的消息贩子爽快地给你转了一笔封口费，安全又实惠。',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'cy_evt_burn_2',
    title: '废弃地铁深处的核爆燃料私藏点',
    spriteId: 'ev_cy_corp',
    floors: [2, 3],
    requiresFlags: ['cy_burn_start'],
    excludesFlags: ['cy_burn_ready'],
    world: 'world_cyber',
    codexLine: '这颗微型核芯平时能当移动电源烤串，关键时刻能把老板的会议室送上天。',
    description:
      '顺着蓝图坐标撬开生锈的地铁检修井盖，一个贴着「危险品・武侍遗留」封条的铅盒正静静闪着红光。密码锁正在等你输入刚才记下的高炉节点编号！',
    choices: [
      {
        id: 'take_burn_core',
        text: '输入坐标密码！领走《黑塔高炉微型爆破核芯》',
        hint: '★ 烧塔线第二步 · 获遗物《黑塔高炉微型爆破核芯》',
        onSuccess: {
          log: '铅盒「咔哒」弹开！一颗烫手的高能爆破核芯稳稳落进背包——今夜巨企高塔注定变成大型烟花秀！',
          setFlag: 'cy_burn_ready',
          grantItemId: 'cy_rel_burn',
          energyDelta: 15,
        },
      },
      {
        id: 'take_batteries',
        text: '不拿高危核芯，只拆两块民用电池换信用点',
        onSuccess: {
          log: '还是平安第一！你拆了两块高纯度锂电去废品站换了笔安家费。',
          healPercent: 0.15,
          goldDelta: 25,
        },
      },
    ],
  },

  // ---------------- 连锁线 B：赛博萌宠降维线 ----------------
  {
    id: 'cy_evt_pet_1',
    title: '夜市垃圾箱里捡到的巨企主控源码',
    spriteId: 'ev_cy_pet',
    floors: [1, 2],
    excludesFlags: ['cy_pet_start'],
    world: 'world_cyber',
    codexLine: '别看荒坂主控系统平时冷酷无情，把参数微调一下其实比电子哈基米还粘人。',
    description:
      '电子垃圾堆里亮着一块荒坂外泄的系统开发板，里面竟然挂载着巨企顶层全套安保 AI 的热更新接口！「如果把它的底层情绪模块改成『电子猫娘萌宠』……」你突然想到了一个绝妙的骚操作。',
    choices: [
      {
        id: 'rewrite_personality',
        text: '立刻接驳写入「全自动撒娇卖萌补丁」！',
        hint: '开启【赛博萌宠降维线】 · +20 能量',
        onSuccess: {
          log: '三百行二次元猫猫颜文字成功覆盖了主控核心测试区！只差把完整改写盘烧录成实体钥匙了！',
          energyDelta: 20,
          setFlag: 'cy_pet_start',
        },
      },
      {
        id: 'wipe_sell',
        text: '格式化开发板拿去电子城论斤卖',
        onSuccess: {
          log: '摊主摸了摸芯片成色不错，当场微信扫码付了你一笔信用点。',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'cy_evt_pet_2',
    title: '全城广告牌深夜同步刷起猫猫表情包',
    spriteId: 'ev_cy_pet',
    floors: [2, 3],
    requiresFlags: ['cy_pet_start'],
    excludesFlags: ['cy_pet_ready'],
    world: 'world_cyber',
    codexLine: '当全夜之城的巨幅广告都在循环「喵呜~」时，再凶残的机甲也会卡成 PPT。',
    description:
      '你写的萌宠补丁已在城市边缘节点悄悄扩散，头顶三十米高的荒坂全息广告牌突然变成了一只戴墨镜的赛博大橘猫！地下信号站正在为你打包最终控制密钥！',
    choices: [
      {
        id: 'compile_pet_disk',
        text: '最终编译！收下《巨企 AI 电子萌宠改写盘》',
        hint: '★ 萌宠线第二步 · 获遗物《巨企 AI 电子萌宠改写盘》',
        onSuccess: {
          log: '光盘吐出的瞬间响起一声清脆的「喵呜~」，等会见到终极 Boss 就能直接用萌宠弹幕把它卡死！',
          setFlag: 'cy_pet_ready',
          grantItemId: 'cy_rel_pet',
        },
      },
      {
        id: 'cash_ad_click',
        text: '趁机劫持广告分润链接赚一笔外快',
        onSuccess: {
          log: '短短两分钟点击量破十万，分润打进你的匿名账户顺便买了份急救包！',
          healPercent: 0.2,
          goldDelta: 22,
        },
      },
    ],
  },

  // ---------------- 连环博弈 1：黑市义体分期盲盒局 ----------------
  {
    id: 'cy_evt_implant_bet_1',
    title: '后巷义体诊所「半价拆盲盒」（第一阶段）',
    spriteId: 'ev_cy_chip',
    floors: [1, 2, 3],
    world: 'world_cyber',
    codexLine: '无证黑医开出来的快递箱，里面不是军用级山德威斯坦，就是上任客户的二手脚蹬子。',
    description:
      '巷尾诊所闪烁着紫色霓虹，无证义体医生叼着电子烟晃了晃两只军用物流箱：「12 信用点挑一箱，拆出好货还能加注开二层终极加密锁！敢不敢赌手气？」',
    choices: [
      {
        id: 'bet_implant',
        text: '掏 12 信用点！开第一层军工物流箱！',
        requiresGold: 12,
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '花费 12 信用点 · 60% 赚回 30 信用点并开启【二层加密锁】 / 失败踩雷 -6 HP',
        onSuccess: {
          log: '箱子里躺着一叠崭新的军用礼券和一把紫光钥匙！医生瞪大眼：「好手气！要不要再拼一把二层加密柜？」',
          goldDelta: 30,
          setFlag: 'cy_implant_step2',
          nextEventId: 'cy_evt_implant_bet_2',
        },
        onFail: {
          log: '箱子里弹出两把生锈的共享单车车锁，还漏电电得你手腕一阵发麻……',
          hpDelta: -6,
        },
      },
      {
        id: 'buy_bandaid',
        text: '不赌盲盒，免费蹭两片创可贴压压惊',
        onSuccess: {
          log: '医生看你老实，顺手送了你两片清凉止痛贴外加一点能量电池。',
          healPercent: 0.12,
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'cy_evt_implant_bet_2',
    title: '军工加密柜・二层暴力拆箱（第二阶段）',
    spriteId: 'ev_cy_chip',
    floors: [1, 2, 3],
    requiresFlags: ['cy_implant_step2'],
    world: 'world_cyber',
    codexLine: '赢了紫装会所蹦迪，输了交出刚赚的信用点顺便挨一记防盗高压电。',
    description:
      '二层加密柜里透出一抹耀眼的紫色装备微光，黑医搓着双手：「赌不赌？拿刚赚的 20 信用点当撬锁费拼一次史诗装备，或者直接揣钱出门！」',
    choices: [
      {
        id: 'crack_vault',
        text: '梭哈强撬！赌一件史诗级以上硬核装备！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 获随机史诗以上装备 / 失败退还 20 信用点并遭电击 -9 HP',
        onSuccess: {
          log: '加密锁啪地弹开！一件沉甸甸的史诗军工装备安稳躺在绒布垫上，赚麻了！',
          clearFlag: 'cy_implant_step2',
          grantRandomItem: { kind: 'equipment', minRarity: 'epic' },
        },
        onFail: {
          log: '柜门防盗电弧猛然炸响！刚赢的信用点被医生当维修费扣走，人还震掉一截血！',
          clearFlag: 'cy_implant_step2',
          goldDelta: -20,
          hpDelta: -9,
        },
      },
      {
        id: 'cash_out',
        text: '见好就收！揣着刚赢的信用点溜之大吉',
        onSuccess: {
          log: '真黑客从不在黑医诊所贪第二杯！你揣稳钞票从后门闪人。',
          clearFlag: 'cy_implant_step2',
          energyDelta: 15,
        },
      },
    ],
  },

  // ---------------- 连环博弈 2：荒坂地下黑客攻防战 ----------------
  {
    id: 'cy_evt_hack_bet_1',
    title: '夜市加密芯片破解擂台（第一轮）',
    spriteId: 'ev_cy_hack',
    floors: [1, 2, 3],
    world: 'world_cyber',
    codexLine: '潜入巨企内网就像去老虎口里拔牙——拔一颗算赚，拔两颗就看撤离网速了。',
    description:
      '全息擂台正在高价悬赏攻破荒坂外围中继站！第一道防火墙后存着现成信用点，更深处的「核心金库」则锁着绝密藏品。上不上？',
    choices: [
      {
        id: 'jack_in',
        text: '插线接入！拼手速强破一级防火墙！',
        check: { stat: 'spd', difficulty: 13 },
        hint: '速度检定 · 赚 18 信用点并潜入【核心金库】 / 失败遭黑冰灼伤 -8 HP',
        onSuccess: {
          log: '十指在虚空键盘残影翻飞！第一道账密库瞬间泄洪，面前弹出了直通核心金库的黄金通道！',
          goldDelta: 18,
          setFlag: 'cy_hack_step2',
          nextEventId: 'cy_evt_hack_bet_2',
        },
        onFail: {
          log: '手速慢了半毫秒，防盗黑冰直接顺着脖子线缆灼烧了你的神经接口！',
          hpDelta: -8,
        },
      },
      {
        id: 'farm_ads',
        text: '不碰内网，帮擂台清理垃圾弹窗赚点零花',
        onSuccess: {
          log: '顺手清了五十条牛皮癣广告弹窗，老板发了点茶水钱和能量棒。',
          goldDelta: 10,
          energyDelta: 10,
        },
      },
    ],
  },
  {
    id: 'cy_evt_hack_bet_2',
    title: '巨企内网金库・最后十秒撤离（第二轮）',
    spriteId: 'ev_cy_hack',
    floors: [1, 2, 3],
    requiresFlags: ['cy_hack_step2'],
    world: 'world_cyber',
    codexLine: '黑客界铁律：进度条跑到 99% 时最容易被黑冰锁住 IP 地址。',
    description:
      '追踪倒计时已剩 10 秒！金库正中央悬浮着一个紫光闪烁的绝密文件包，强行打包可能会触发全额追踪罚款，立即拔线则可安全带走首轮战利品。',
    choices: [
      {
        id: 'download_epic',
        text: '顶着倒计时强行打包紫色绝密藏品！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 获随机史诗以上物品 / 失败赔光 18 信用点并 -10 HP',
        onSuccess: {
          log: '下载完成 100% 的刹那你一脚踹断连接线！一个闪着紫光的稀有大货已进包！',
          clearFlag: 'cy_hack_step2',
          grantRandomItem: { minRarity: 'epic' },
        },
        onFail: {
          log: '安保追踪弹窗啪地锁死了你的电子钱包！不但扣回收益还震伤了脑机接口！',
          clearFlag: 'cy_hack_step2',
          goldDelta: -18,
          hpDelta: -10,
        },
      },
      {
        id: 'pull_plug',
        text: '安全第一！立刻拔线带着首轮盈利撤离',
        onSuccess: {
          log: '你果断抽走数据线关机走人，保住全部收益还恢复了一波大招气势！',
          clearFlag: 'cy_hack_step2',
          energyDelta: 18,
        },
      },
    ],
  },

  // ---------------- 2 个极稀有跟班招募 ----------------
  {
    id: 'cy_evt_johnny',
    title: '大脑芯片里醒来的摇滚幽灵',
    spriteId: 'cp_cy_johnny',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_cy_johnny'],
    world: 'world_cyber',
    codexLine: '他平时只会在你脑子里骂街和催你抽烟，但大招一开那段摇滚吉他索罗是真的炸。',
    description:
      '一阵刺耳的电吉他失真音突然直接在你颅骨内炸响！一个戴墨镜的半透明全息摇滚幽灵坐在街角路灯上朝你歪头一笑：「醒醒，打工人——要不要一起去把那座塔烧了？」',
    choices: [
      {
        id: 'sync_rock',
        text: '吐掉阻断剂！「来吧强尼，今天咱俩炸场！」',
        hint: '★ 极稀有跟班「脑内摇滚幽灵」（暴击 +12% / 充能 +20% / 大招追加 120% 摇滚怒吼）',
        onSuccess: {
          log: '全息墨镜人咧嘴吹了声口哨，弹了一记炸裂和弦正式入驻你的神经插槽！',
          setFlag: 'recruited_cy_johnny',
          recruitCompanion: 'cy_johnny',
        },
      },
      {
        id: 'borrow_riff',
        text: '礼貌婉拒同居邀请，只借他一句摇滚鸡汤提提神',
        onSuccess: {
          log: '幽灵耸了耸肩：「行，那记得给我放点硬摇滚。」你莫名燃起一股高昂斗志！',
          energyDelta: 30,
        },
      },
    ],
  },
  {
    id: 'cy_evt_drone',
    title: '叛变掉粉的荒坂巡逻无人机',
    spriteId: 'cp_cy_drone',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_cy_drone'],
    world: 'world_cyber',
    codexLine: '给它刷完免年费破解固件之后，它最喜欢干的事是帮前主人精准找防弹漏洞。',
    description:
      '垃圾箱后面躲着一只垂头丧气的四旋翼审计无人机，机身贴着「荒坂裁员优化对象」的黄条，见了你立刻举起小机械爪：「老板，给我充 15 信用点电费，我帮你扫描敌人护甲漏洞！」',
    choices: [
      {
        id: 'hire_drone',
        text: '掏 15 信用点刷入破解固件！收编入队！',
        requiresGold: 15,
        hint: '花费 15 信用点 · ★ 极稀有跟班「叛变审计无人机」（每 2 动推条 -18 并降敌防 20%）',
        onSuccess: {
          log: '无人机螺旋桨瞬间转成开心的小风车：「已断开荒坂云端！漏洞扫描模块随时待命！」',
          setFlag: 'recruited_cy_drone',
          recruitCompanion: 'cy_drone',
        },
      },
      {
        id: 'take_capacitor',
        text: '只要它丢出来的一块备用电池回血就走',
        onSuccess: {
          log: '无人机乖乖吐出一颗应急小电容感谢你没把它卖废铁。',
          healPercent: 0.15,
          energyDelta: 18,
        },
      },
    ],
  },

  // ---------------- 6 个独立赛博奇遇（含随身消耗品奖励） ----------------
  {
    id: 'cy_evt_ripperdoc',
    title: '老字号义体医生地下改装台',
    spriteId: 'ev_cy_chip',
    floors: [2, 3],
    world: 'world_cyber',
    codexLine: '老医生手艺极稳，从不问零件来路，只问你今天想给哪块铁皮镀金。',
    description:
      '地下诊所的无影灯亮起，白发义体医生正擦拭着激光焊枪：「看你这身拼好件都快散架了，免费帮你调校一处核心装备，或者拿支战术兴奋剂走？」',
    choices: [
      {
        id: 'tune_weapon',
        text: '打磨武器神经同步接口（武器品质 +1 档）',
        onSuccess: {
          log: '蓝色激光一闪而过，你的武器响应延迟归零，档次肉眼可见地飙升！',
          upgradeSlot: 'weapon',
        },
      },
      {
        id: 'tune_armor',
        text: '加焊防具钛合金防弹涂层（防具品质 +1 档）',
        onSuccess: {
          log: '医生焊完三道加强筋拍了拍你的肩膀：「这下耐揍多了！」',
          upgradeSlot: 'armor',
        },
      },
      {
        id: 'take_iv',
        text: '不改装备，直接领走一袋「红牛静脉点滴」',
        hint: '获得战斗消耗品「红牛静脉点滴」',
        onSuccess: {
          log: '老医生从冰柜里捞出一袋冒冷气的红牛静脉点滴塞进你兜里：「打架快撑不住就扎上！」',
          grantConsumableId: 'cons_redbull_iv',
        },
      },
    ],
  },
  {
    id: 'cy_evt_vending_bd',
    title: '24 小时自动超梦与合成补给机',
    spriteId: 'ev_cy_neon',
    floors: [1, 2, 3],
    world: 'world_cyber',
    codexLine: '永远别用拳头硬刚街角贩卖机——除非你的攻击力真的能一拳震开出货口。',
    description:
      '昏暗街角立着一台半边屏幕花屏的自动售货机，货架里摆着冰美式、键盘炸弹和一堆写着「打工人盲盒」的小袋子。',
    choices: [
      {
        id: 'buy_supply',
        text: '花 12 信用点购买补给礼包（随机消耗品 + 回血 15%）',
        requiresGold: 12,
        onSuccess: {
          log: '叮咚！售货机滑出热气腾腾的战术小包外加一罐高蛋白营养糊！',
          grantRandomConsumable: true,
          healPercent: 0.15,
        },
      },
      {
        id: 'kick_vending',
        text: '攻击检定：一脚踹向出货口卡扣白嫖！',
        check: { stat: 'atk', difficulty: 14 },
        hint: '攻击检定 · 成功震出浓缩冰美式 + 14 信用点 / 失败被防盗电流电飞',
        onSuccess: {
          log: '咣当一声！出货口哗啦啦掉出一杯浓缩冰美式和一把没找出去的零钱！',
          grantConsumableId: 'cons_americano',
          goldDelta: 14,
        },
        onFail: {
          log: '这台机器居然买了荒坂防盗险！高压电弧瞬间把你弹退三步。',
          hpDelta: -9,
        },
      },
    ],
  },
  {
    id: 'cy_evt_net_bounty',
    title: '暗网黑客群「拼单外包悬赏贴」',
    spriteId: 'ev_cy_hack',
    floors: [1, 2, 3],
    world: 'world_cyber',
    codexLine: '在夜之城接私活，最怕客户说「就顺手帮我黑一下荒坂服务器，预算五十」。',
    description:
      '加密频道里突然跳出一条加急标红任务：「急招黑客帮我冲垮催债公司的后台排队系统，报酬丰厚还附送手搓爆破道具！」',
    choices: [
      {
        id: 'take_ddos',
        text: '速度检定：手速拉满接单冲垮服务器！',
        check: { stat: 'spd', difficulty: 14 },
        hint: '速度检定 · 赚 24 信用点 +「青轴键盘炸弹」/ 失败反遭追踪 -10 HP',
        onSuccess: {
          log: '三秒钟瘫痪对方节点！雇主火速转账并把自制「青轴键盘炸弹」快递到了你手边！',
          goldDelta: 24,
          grantConsumableId: 'cons_keyboard_bomb',
        },
        onFail: {
          log: '服务器反手给你推了个超负荷数据包，脑袋差点冒烟……',
          hpDelta: -10,
        },
      },
      {
        id: 'sell_cache',
        text: '不接高危大单，倒卖点垃圾日志赚稳钱',
        onSuccess: {
          log: '把闲置数据打包发给广告商，稳赚一笔外快顺带充了一波能量。',
          goldDelta: 15,
          energyDelta: 15,
        },
      },
    ],
  },
  {
    id: 'cy_evt_fixer_bar',
    title: '来生酒吧门口的画饼中间人',
    spriteId: 'cy_fixer',
    floors: [1, 2, 3],
    world: 'world_cyber',
    codexLine: '中间人手里总有几件前任雇佣兵「忘在柜子里没拿走」的高级装备。',
    description:
      '戴着亮片墨镜的中间人靠在霓虹吧台边向你比手势：「刚有一票上家留下的优质装备盲盒，给 15 信用点交个朋友直接拿走！」',
    choices: [
      {
        id: 'buy_gear_box',
        text: '掏 15 信用点拿下他的「传奇前辈遗产箱」',
        requiresGold: 15,
        onSuccess: {
          log: '中间人笑眯眯地把密码箱推给你：「用得顺手记得下次多照顾生意啊！」',
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
        },
      },
      {
        id: 'swipe_smoke',
        text: '揭穿他画饼套路，顺走桌上的烟雾弹和零钱',
        onSuccess: {
          log: '趁他转身吹牛的功夫，你顺手把桌角的「摸鱼烟雾弹」和零钞装进了口袋！',
          grantConsumableId: 'cons_smoke_bomb',
          goldDelta: 12,
        },
      },
    ],
  },
  {
    id: 'cy_evt_debt_collector',
    title: '十字路口堵人的花呗催收小队',
    spriteId: 'cy_drone_mob',
    floors: [1, 2, 3],
    world: 'world_cyber',
    codexLine: '躲得过初一的自动扣款，躲不过十五的无人机堵门。',
    description:
      '红绿灯刚变绿，一只闪着刺眼警灯的催债无人机突然悬停在你鼻尖前三寸：「检测到异常高额义体消费！请立刻配合核查或缴纳过路滞纳金！」',
    choices: [
      {
        id: 'fight_drone',
        text: '不交一分钱！抄起家伙直接砸了这破铁罐！',
        onSuccess: {
          log: '你一甩手把滞纳金通知单拍回它摄像头上：「要钱没有，要揍管够！」',
          startBattleEnemyId: 'cy_drone_mob',
        },
      },
      {
        id: 'pay_bribe',
        text: '塞 10 信用点封口费顺手换件扣押遗物',
        requiresGold: 10,
        onSuccess: {
          log: '无人机扫描完二维码立马变绿灯，还按程序把仓库无主遗物当「赠品」吐给了你！',
          grantRandomItem: { kind: 'relic' },
        },
      },
      {
        id: 'slip_alley',
        text: '速度检定：钻进城中村霓虹窄巷甩开扫描',
        check: { stat: 'spd', difficulty: 13 },
        hint: '速度检定 · 甩掉追踪获随机随身道具 + 20 能量 / 失败被刮伤',
        onSuccess: {
          log: '你在晾衣杆和空调外机之间极限穿梭甩掉无人机，顺手在窗口摸到一件小道具！',
          energyDelta: 20,
          grantRandomConsumable: true,
        },
        onFail: {
          log: '转角一头撞上广告灯箱，被电弧刮掉一格血才逃出生天……',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'cy_evt_cyber_clinic',
    title: '九龙城寨开源义体义诊摊',
    spriteId: 'it_cy_stim',
    floors: [1, 2, 3],
    world: 'world_cyber',
    codexLine: '正规医院植个皮十万信用点，这儿的老极客只要两句好听话加点开源精神。',
    description:
      '天桥底下支着张折叠桌，桌前挂着横幅：「开源义体互助会・免费清灰点焊」。几个老哥正帮流浪佣兵刷新开源防排异补丁。',
    choices: [
      {
        id: 'free_maintenance',
        text: '排队领免费清灰保养 + 赠品小道具',
        onSuccess: {
          log: '吹掉散热片里二两灰尘后浑身舒畅！老哥还塞给你一份随身黑科技小道具！',
          healPercent: 0.22,
          grantRandomConsumable: true,
        },
      },
      {
        id: 'donate_clinic',
        text: '赞助 14 信用点支持开源事业，换件手工稀罕遗物',
        requiresGold: 14,
        onSuccess: {
          log: '老极客感动得擦了擦赛博义眼，从工具箱最底层抽出一件私藏遗物送给你！',
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
    ],
  },

  // ---------------- 4 个赛博陷阱（pool: 'trap', repeatable） ----------------
  {
    id: 'cy_trap_subscription',
    title: '义体肺部呼吸会员已到期',
    spriteId: 'it_cy_loan',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_cyber',
    codexLine: '在这个连氧气吸入频率都要按月订阅的城市，穷人只配先看三十秒广告再喘气。',
    description:
      '你正迈步往前走，视网膜正中央突然弹出红色全屏遮罩：「您的『尊享丝滑呼吸会员』已到期！请观看 60 秒广告或立即续费，否则肺活量降至 10%！」',
    choices: [
      {
        id: 'jailbreak_lung',
        text: '速度检定：0.5 秒盲敲控制台刷入越狱补丁！',
        check: { stat: 'spd', difficulty: 15 },
        hint: '速度检定 · 成功破解白嫖能量 / 失败缺氧扣血',
        onSuccess: {
          log: '一行 `sudo lung --free` 敲进终端，呼吸广告弹窗当场爆碎，顺带还超频了一波能量！',
          energyDelta: 18,
        },
        onFail: {
          log: '手滑点进了「自动续费年包确认页」，吓得赶紧强行断网憋气逃跑！',
          hpDelta: -9,
        },
      },
      {
        id: 'pay_breath',
        text: '忍痛掏 10 信用点买一张 24 小时呼吸体验卡',
        requiresGold: 10,
        onSuccess: {
          log: '付款成功提示弹出那一刻空气终于重新流进肺叶……这破城市简直有病！',
        },
      },
      {
        id: 'hold_breath',
        text: '硬憋着一口气冲出信号覆盖区',
        onSuccess: {
          log: '憋得两眼发黑总算跑出了基站范围，血条直接瘪了一截。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'cy_trap_blackice',
    title: '街边免费高速 WiFi 藏着盗版黑冰',
    spriteId: 'cy_netrunner',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_cyber',
    codexLine: '名叫「Arasaka_Free_5G_NoPassword」的热点，九成九是黑客钓肉鸡的鱼饵。',
    description:
      '义体后台刚自动连上一个满格免费热点，脑后神经插槽立刻发出滋滋电流警告——有人顺着 WiFi 往你大脑里灌盗版黑冰病毒！',
    choices: [
      {
        id: 'tank_ice',
        text: '防御检定：靠厚实本地防火墙硬抗病毒反杀！',
        check: { stat: 'def', difficulty: 14 },
        hint: '防御检定 · 硬抗成功反薅 14 信用点 / 失败遭脑机烧伤',
        onSuccess: {
          log: '黑冰撞上你加厚版防火墙当场崩碎，还从对方节点反吸了一把零散信用点！',
          goldDelta: 14,
          energyDelta: 12,
        },
        onFail: {
          log: '脑后神经插口冒起白烟，剧痛顺着脊椎劈了下来！',
          hpDelta: -10,
        },
      },
      {
        id: 'reboot_brain',
        text: '拔掉网线强制重启义体系统',
        onSuccess: {
          log: '重启过程卡了十秒掉了一截血，但病毒总算清干净了，大招条反而涨了不少。',
          hpDelta: -8,
          energyDelta: 15,
        },
      },
    ],
  },
  {
    id: 'cy_trap_update',
    title: '战斗前义眼强制安装「V20.77 补丁」',
    spriteId: 'it_cy_optic',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_cyber',
    codexLine: '最崩溃的瞬间莫过于敌人冲到脸前，你的双眼却开始转圈「正在配置更新 1%」。',
    description:
      '眼眶里突然弹出无法关闭的蓝色进度条：「系统即将重启安装视觉驱动更新，预计耗时 18 分钟，请勿关闭电源。」',
    choices: [
      {
        id: 'skip_update',
        text: '运气检定：狂点隐形「暂不重启」按钮！',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50% · 取消成功 +18 能量 / 失败被强制黑屏摔伤',
        onSuccess: {
          log: '在 0.1 秒倒计时前精准点中「推迟到明年」！视野瞬间清晰无比！',
          energyDelta: 18,
        },
        onFail: {
          log: '系统霸道地原地重启黑屏三秒，你一脚踩进路边施工深坑里……',
          hpDelta: -10,
        },
      },
      {
        id: 'walk_blind',
        text: '闭着眼睛凭肌肉记忆摸索前进',
        onSuccess: {
          log: '磕磕绊绊撞了两次电线杆总算等完更新，身上青一块紫一块。',
          hpDelta: -9,
        },
      },
    ],
  },
  {
    id: 'cy_trap_malware',
    title: '九块九拼好臂过载冒烟',
    spriteId: 'cy_cyberpsycho',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_cyber',
    codexLine: '一分钱一分货，拼好件机械臂平时能拧瓶盖，超负荷起来能先拧自己。',
    description:
      '左臂义体连接处突然飙出 98 度高温告警，螺丝开始往外乱蹦，眼看就要在手臂里炸膛！',
    choices: [
      {
        id: 'vent_heat',
        text: '强行撬开散热挡板把热气导出去',
        onSuccess: {
          log: '烫得手心起泡扣了一点血，但余热能量全灌进了核心电池！',
          hpDelta: -7,
          energyDelta: 20,
        },
      },
      {
        id: 'endure_shock',
        text: '咬牙硬扛这一波过载电流回流',
        onSuccess: {
          log: '浑身抖得像电动马达，直到电路自己保险丝烧断才消停。',
          hpDelta: -9,
        },
      },
    ],
  },

  // ---------------- 2 个可重复填充事件 ----------------
  {
    id: 'cy_evt_ramen',
    title: '霓虹雨夜自动合成拉面摊',
    spriteId: 'ev_cy_neon',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_cyber',
    description: '机械臂摊主正在暴雨伞棚下煮面，霓虹招牌亮着：「99% 合成蛋白质汤底，热乎管饱，谢绝赊账」。',
    choices: [
      {
        id: 'eat_ramen',
        text: '花 12 信用点嗦一碗热汤面（回血 25% + 15 能量）',
        requiresGold: 12,
        onSuccess: {
          log: '虽然肉片是 3D 打印的，但热汤下肚之后义体排异感一下子舒缓了大半！',
          healPercent: 0.25,
          energyDelta: 15,
        },
      },
      {
        id: 'bus_tables',
        text: '顺手帮机械摊主擦擦桌面换点小费',
        onSuccess: {
          log: '机械臂朝你比了个赞，从硬币口吐出十来个温热的信用点硬币。',
          goldDelta: 10,
          energyDelta: 5,
        },
      },
    ],
  },
  {
    id: 'cy_evt_adwall',
    title: '街头全息广告牌黑市补贴墙',
    spriteId: 'ev_cy_corp',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_cyber',
    description: '巨大的全息投影正在循环播放荒坂新款义体广告：「看满 15 秒即可领取街头体能恢复补贴」。',
    choices: [
      {
        id: 'watch_ad',
        text: '老老实实盯满 15 秒广告白嫖能量与回血',
        onSuccess: {
          log: '虽然被洗脑听完三遍「贷款买义体快乐每一天」，但补贴回血和能量确实到账了！',
          healPercent: 0.14,
          energyDelta: 15,
        },
      },
      {
        id: 'claim_coupon',
        text: '扫一扫角落的新人优惠码薅信用点',
        onSuccess: {
          log: '领完新人立减直接提现，钱包稳稳多了一小笔进账！',
          goldDelta: 12,
        },
      },
    ],
  },

  // ---------------- Boss 门前事件 ----------------
  {
    id: 'cy_evt_adam_pre',
    title: '巨企高塔顶层：直面亚当加班锤',
    spriteId: 'cy_boss_adam',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    world: 'world_cyber',
    codexLine: '无论你在底层赚了多少信用点，高塔顶停机坪上永远站着那台 99% 公司资产级绞肉机。',
    description:
      '全透明观光电梯直抵荒坂高塔第 100 层。狂风卷着霓虹雨点拍打停机坪，全身泛着冷酷黑金光泽的「义体终局・亚当加班锤」正拎着重锤缓缓转身。终局已至，如何接招？',
    choices: [
      {
        id: 'fight',
        text: '开启义体过载！正面对决亚当加班锤！',
        onSuccess: {
          log: '你把所有武器接口插满神经插槽，踏上停机坪直面「义体终局・亚当加班锤」！',
          startBattleEnemyId: 'cy_boss_adam',
        },
      },
      {
        id: 'burn_prep',
        text: '★ 烧塔线：引爆《黑塔高炉微型爆破核芯》把整座荒坂高塔点成烟花！',
        requiresFlag: 'cy_burn_ready',
        requiresRelic: 'cy_rel_burn',
        hiddenByFlags: ['boss_cy_burn'],
        hint: '解锁隐藏结局「烧毁巨企高塔」· Boss 血量 -50%、攻击 -30%',
        onSuccess: {
          log: '轰隆巨响震碎了百层落地窗！冲天烈焰吞没了荒坂标识，亚当加班锤的外接供能管半数熔毁，战力骤降！',
          setFlag: 'boss_cy_burn',
          nextEventId: 'cy_evt_adam_pre',
        },
      },
      {
        id: 'pet_prep',
        text: '★ 萌宠线：刷入《巨企 AI 电子萌宠改写盘》把主控系统改成撒娇猫娘！',
        requiresFlag: 'cy_pet_ready',
        requiresRelic: 'cy_rel_pet',
        hiddenByFlags: ['boss_cy_pet'],
        hint: '解锁隐藏结局「巨企 AI 电子宠物」· Boss 速度 -35%、防御 -50%、血量 -35%',
        onSuccess: {
          log: '顶层全部战术屏幕瞬间弹出「喵呜~请先摸摸头再开火！」亚当加班锤的火控系统陷入萌宠弹幕死循环，甲片松动卡顿！',
          setFlag: 'boss_cy_pet',
          nextEventId: 'cy_evt_adam_pre',
        },
      },
      {
        id: 'prepare',
        text: '先退回观光电梯口整备一下',
        onSuccess: {
          log: '你按住电梯开门键退回楼道，打算先检查背包、道具和装备再来决战。',
        },
      },
    ],
  },
];
