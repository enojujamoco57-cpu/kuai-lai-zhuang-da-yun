// =============================================================================
// 位面八「废土拾荒・核平打工区」全量热梗事件（23 个：2 隐藏链 / 2 连环博弈 / 2 跟班 / 4 陷阱 / 2 填充 / Boss 门前）
// =============================================================================

import type { GameEventDef } from '../engine/types';

export const APOCALYPSE_EVENTS: GameEventDef[] = [
  // ---------------- 连锁线 A：聚变堆手搓线 ----------------
  {
    id: 'ap_evt_fusion_1',
    title: '废弃避难所里的《核聚变手搓指南》',
    spriteId: 'ev_ap_bunker',
    floors: [1, 2],
    excludesFlags: ['ap_fusion_start'],
    world: 'world_apocalypse',
    codexLine: '工科生在废土里最可怕的地方在于，给他一台坏掉的微波炉，他敢给你搓出反应堆。',
    description:
      '你在半掩埋的避难所工具间里翻出一本油污斑斑的手写笔记本，封面上用马克笔写着：《家用电磁炉改小型核聚变堆（含 82 号铁丝接线图）》。',
    choices: [
      {
        id: 'study_blueprint',
        text: '硬顶着微弱辐射背下核心接线图！',
        hint: '开启【聚变堆手搓线】 · 略掉血换高额能量',
        onSuccess: {
          log: '你顶着头发丝隐隐发麻的感觉记牢了磁约束线圈的参数，现在只差一块高能铀磁芯就能开工了！',
          hpDelta: -6,
          energyDelta: 25,
          setFlag: 'ap_fusion_start',
        },
      },
      {
        id: 'salvage_copper',
        text: '算了不搞危险物理实验，拆两圈铜线换瓶盖',
        onSuccess: {
          log: '拆铜线卖给路过商贩换了二十二个亮晶晶瓶盖，平安无事最稳妥。',
          goldDelta: 22,
        },
      },
    ],
  },
  {
    id: 'ap_evt_fusion_2',
    title: '战前核电站地下冷库工作台',
    spriteId: 'ev_ap_nuke',
    floors: [2, 3],
    requiresFlags: ['ap_fusion_start'],
    excludesFlags: ['ap_fusion_ready'],
    world: 'world_apocalypse',
    codexLine: '当其他人还在拿水管互殴的时候，你已经在口袋里揣了一颗能供暖整座城的聚变电池。',
    description:
      '工作台中央的铅罐里正沉睡着一枚发蓝光的浓缩磁芯，旁边还摆着全套电烙铁与银色胶带。「按照上一本手稿接上三根线，微型聚变堆就能直接开机！」',
    choices: [
      {
        id: 'craft_fusion',
        text: '屏住呼吸焊上最后一根线！手搓《小型聚变堆》！',
        hint: '★ 聚变线第二步 · 获关键遗物《手搓小型聚变堆》',
        onSuccess: {
          log: '嗡——一团稳定的蓝色微型太阳在铁盒子里亮了起来！护盾充盈，能量爆棚！',
          setFlag: 'ap_fusion_ready',
          grantItemId: 'ap_rel_fusion',
          goldDelta: 15,
        },
      },
      {
        id: 'grab_supplies',
        text: '不敢轻易通电，拿走旁边的罐头与瓶盖溜走',
        onSuccess: {
          log: '安全第一！你装了一兜干粮和零钱体面撤退。',
          healPercent: 0.16,
          goldDelta: 16,
        },
      },
    ],
  },

  // ---------------- 连锁线 B：废土带货线 ----------------
  {
    id: 'ap_evt_live_1',
    title: '信号满格的废墟网红信号塔',
    spriteId: 'ev_ap_live',
    floors: [1, 2],
    excludesFlags: ['ap_live_start'],
    world: 'world_apocalypse',
    codexLine: '文明或许崩塌了，但废土居民对「九块九包邮」的热爱从未熄灭。',
    description:
      '废土高塔顶端竟然还闪烁着 5G 信号灯！控制台屏幕亮着一个古老的直播推流界面，旁边留着纸条：「只要在废土架好机位喊一句家人们，全宇宙的吃瓜群众都会来打赏！」',
    choices: [
      {
        id: 'start_stream',
        text: '调试好麦克风开播试水！「老铁们核平打工区看我！」',
        hint: '开启【废土带货线】 · +瓶盖与大招能量',
        onSuccess: {
          log: '开播三分钟弹幕瞬间破万！「主播背后那只辐射蟑螂保真吗？」首批打赏瓶盖直接到账！',
          goldDelta: 14,
          energyDelta: 15,
          setFlag: 'ap_live_start',
        },
      },
      {
        id: 'sell_battery',
        text: '拆掉塔底备用蓄电池直接卖给过路人',
        onSuccess: {
          log: '电池成色不错，顺利换了一笔实在的拾荒盘缠。',
          goldDelta: 20,
        },
      },
    ],
  },
  {
    id: 'ap_evt_live_2',
    title: '荒野带货王的百万级补光摄影棚',
    spriteId: 'ev_ap_live',
    floors: [2, 3],
    requiresFlags: ['ap_live_start'],
    excludesFlags: ['ap_live_ready'],
    world: 'world_apocalypse',
    codexLine: '面对全网百万双眼睛和实时弹幕打分，连废土包工头也不敢明目张胆克扣工钱。',
    description:
      '一座建在报废大巴车里的临时直播车灯火通明，后台弹出你的认证通知：「恭喜您达成废土百万粉成就！请领取专属官方带货神器！」',
    choices: [
      {
        id: 'claim_rig',
        text: '接通全频段推流！收下《废土带货补光灯》！',
        hint: '★ 带货线第二步 · 获遗物《废土带货补光灯》',
        onSuccess: {
          log: '环形补光灯「啪」地亮起，辐射尘都被照成了绝美滤镜！包工头那边的好戏开场了！',
          setFlag: 'ap_live_ready',
          grantItemId: 'ap_rel_livestream',
        },
      },
      {
        id: 'cash_ad',
        text: '接一条二手防化服广告商单然后关播撤退',
        onSuccess: {
          log: '念完五秒钟广告词，甲方痛快结了一大笔广告瓶盖。',
          goldDelta: 34,
        },
      },
    ],
  },

  // ---------------- 连环博弈 1：废弃避难所生锈密码库 ----------------
  {
    id: 'ap_evt_vault_1',
    title: '锈蚀的战前避难所密码门（第一轮）',
    spriteId: 'ev_ap_bunker',
    floors: [1, 2, 3],
    world: 'world_apocalypse',
    codexLine: '战前有钱人总喜欢把好东西藏在三重电子锁后面，却忘了把密码改成 123456 以外的数字。',
    description:
      '一扇半米厚的钛合金防爆门挡在角落，键盘屏幕上闪烁着残余电量：「剩余试错次数 1 次！成功开启外层储物槽并可继续挑战内层极品冷库！」',
    choices: [
      {
        id: 'hack_door',
        text: '凭直觉输入「000000」赌开门！冲第二道核心锁',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 赚 18 瓶盖并进入【核心冷库】 / 失败触发高压电击 -9 HP',
        onSuccess: {
          log: '门锁居然真的「咔哒」弹开了！外层掉出一把瓶盖，里面还有一道闪紫光的核心保险柜！',
          goldDelta: 18,
          setFlag: 'ap_vault_step2',
          nextEventId: 'ap_evt_vault_2',
        },
        onFail: {
          log: '密码错误！门把手反手给你来了一记老式防盗高压电弧……',
          hpDelta: -9,
        },
      },
      {
        id: 'pry_edge',
        text: '不碰电门，顺走门缝旁边遗落的矿泉水与零钱',
        onSuccess: {
          log: '捡到半箱瓶装水和几个瓶盖，安稳补充了体力。',
          goldDelta: 10,
          healPercent: 0.08,
        },
      },
    ],
  },
  {
    id: 'ap_evt_vault_2',
    title: '避难所内层核心保险柜（第二轮）',
    spriteId: 'ev_ap_bunker',
    floors: [1, 2, 3],
    requiresFlags: ['ap_vault_step2'],
    world: 'world_apocalypse',
    codexLine: '撬开内层冷库的人要么穿上神装，要么把刚才捡的瓶盖全赔给警报炮台。',
    description:
      '保险柜玻璃窗后静静躺着一套紫色战前军工好货，但警报红灯已经开始滴答倒计时：「要强拆拿紫装，还是拿走刚才的瓶盖立刻开溜？」',
    choices: [
      {
        id: 'crack_safe',
        text: '赌命强撬内层保险柜！直冲紫色战前装备！',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '55% 概率 · 获得随机紫装 / 失败赔光 15 瓶盖并受伤 -10 HP',
        onSuccess: {
          log: '你在倒计时最后一秒扯断警报线，一把抓出里面的紫色战前神装！赚翻了！',
          clearFlag: 'ap_vault_step2',
          grantRandomItem: { kind: 'equipment', minRarity: 'epic' },
        },
        onFail: {
          log: '防盗瓦斯噗地喷了一脸！你狼狈逃出门口时口袋里的瓶盖还撒了一半……',
          clearFlag: 'ap_vault_step2',
          goldDelta: -15,
          hpDelta: -10,
        },
      },
      {
        id: 'bail_out',
        text: '见好就收！揣着刚赢的 18 瓶盖撤退！',
        onSuccess: {
          log: '拾荒老手从不贪最后一口！你稳稳收好瓶盖溜出了避难所。',
          clearFlag: 'ap_vault_step2',
          energyDelta: 15,
        },
      },
    ],
  },

  // ---------------- 连环博弈 2：沙暴黑市瓶盖梭哈 ----------------
  {
    id: 'ap_evt_capbet_1',
    title: '沙暴黑市「大瓶盖猜猜乐」（第一阶段）',
    spriteId: 'ev_ap_trade',
    floors: [1, 2, 3],
    world: 'world_apocalypse',
    codexLine: '三个生锈大油桶底下只藏着一颗金牙，摊主手速快得像开了八倍镜。',
    description:
      '油桶上搭起的黑市赌桌前围满拾荒客，戴防毒面具的庄家晃了晃三只空罐头：「押 12 瓶盖猜中哪只下面有星光瓶盖，不仅翻倍赔付，还能进里屋抽高品盲盒！」',
    choices: [
      {
        id: 'bet_cup',
        text: '押 12 瓶盖跟庄家玩一把！',
        requiresGold: 12,
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '消耗 12 瓶盖 · 60% 猜中并进入【里屋盲盒局】 / 失败打水漂',
        onSuccess: {
          log: '「啪！」罐头掀开，金灿灿的星光瓶盖正躺在那！庄家挑眉掀开后门帘子：「来里屋加注不？」',
          goldDelta: -12,
          setFlag: 'ap_capbet_step2',
          nextEventId: 'ap_evt_capbet_2',
        },
        onFail: {
          log: '罐头底下只有半只干瘪的大蟑螂触角……你的 12 瓶盖打了水漂，气得能量涨了一截。',
          goldDelta: -12,
          energyDelta: 15,
        },
      },
      {
        id: 'skip_bet',
        text: '不信赌桌玄学，去旁边免费领碗仙人掌汤',
        onSuccess: {
          log: '虽然味道有点像刷锅水，但温热解渴，精神立刻好了不少。',
          energyDelta: 12,
          healPercent: 0.08,
        },
      },
    ],
  },
  {
    id: 'ap_evt_capbet_2',
    title: '黑市里屋・神秘军事盲盒局（第二阶段）',
    spriteId: 'ev_ap_trade',
    floors: [1, 2, 3],
    requiresFlags: ['ap_capbet_step2'],
    world: 'world_apocalypse',
    codexLine: '黑市里屋的箱子从不拆封卖，买定离手全靠眼神和运气。',
    description:
      '里屋的桌子上摆着一只军绿色的封铅铁箱和一袋沉甸甸的战前瓶盖：「刚才手气不错啊！现在拿走 40 瓶盖补偿走人，还是换这只极品盲盒？」',
    choices: [
      {
        id: 'pick_crate',
        text: '换走桌上的紫色加密军用盲盒！',
        onSuccess: {
          log: '撬开铅封一看，里面竟然是一整件稀世废土好物！这波血赚！',
          clearFlag: 'ap_capbet_step2',
          grantRandomItem: { minRarity: 'epic' },
        },
      },
      {
        id: 'take_caps',
        text: '拿稳 40 瓶盖现金！落袋为安',
        onSuccess: {
          log: '清脆的瓶盖哗啦倒进你的帆布袋，在废土有钱就是硬道理！',
          clearFlag: 'ap_capbet_step2',
          goldDelta: 40,
        },
      },
    ],
  },

  // ---------------- 2 个极稀有跟班招募 ----------------
  {
    id: 'ap_evt_dogmeat',
    title: '加油站门口的忠诚机械狗肉',
    spriteId: 'cp_ap_dogmeat',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_ap_dogmeat'],
    world: 'world_apocalypse',
    codexLine: '虽然左前腿是拧上去的扳手，耳朵是铁皮剪的，但它叼瓶盖的本事全废土第一。',
    description:
      '废弃红火箭加油站屋檐下蹲着一只半机械流浪犬，嘴里还叼着半根火腿肠包装纸，歪着铁皮脑袋冲你摇了摇生锈的尾巴天线。',
    choices: [
      {
        id: 'adopt_dog',
        text: '掏出 15 瓶盖买两罐肉罐头喂它，收编「机械狗肉」！',
        requiresGold: 15,
        hint: '★ 极稀有跟班「机械狗肉」（开局 ATK+4，每动撕咬 + 几率叼币）',
        onSuccess: {
          log: '「汪呜！」机械狗肉三口吞下肉罐头，蹭了蹭你的裤腿，以后你的背后和瓶盖它全包了！',
          goldDelta: -15,
          setFlag: 'recruited_ap_dogmeat',
          recruitCompanion: 'ap_dogmeat',
        },
      },
      {
        id: 'pet_dog',
        text: '顺两把它的铁皮耳朵就各自上路',
        onSuccess: {
          log: '它开心地朝你吐出一颗刚才捡的薄荷糖和一罐饮用水，状态大好！',
          healPercent: 0.16,
          energyDelta: 18,
        },
      },
    ],
  },
  {
    id: 'ap_evt_bot',
    title: '卡在废铁堆里的废土铁罐机器人',
    spriteId: 'cp_ap_bot',
    floors: [1, 2, 3],
    weight: 0.12,
    excludesFlags: ['recruited_ap_bot'],
    world: 'world_apocalypse',
    codexLine: '出厂设定是「家庭全能管家」，但在废土待了百年后学会了用激光切午餐肉。',
    description:
      '半截圆滚滚的浮空管家铁罐正卡在两块水泥板中间，三只机械臂胡乱挥舞：「请求协助！只要帮我重启核心，我将免费担任您的武装保镖兼移动盾牌！」',
    choices: [
      {
        id: 'reboot_bot',
        text: '帮它拍正电池重启！「废土铁罐机器人」入队！',
        hint: '★ 极稀有跟班「废土铁罐机器人」（开局 +25 盾，每 3 动补盾 + 激光）',
        onSuccess: {
          log: '「嘀嘀——管家系统重启成功！祝您核平打工愉快！」铁罐嗡地升空为你撑起了第一道能量护盾！',
          setFlag: 'recruited_ap_bot',
          recruitCompanion: 'ap_bot',
        },
      },
      {
        id: 'take_laser_cell',
        text: '只借它备用槽里的一节满电核心就走',
        onSuccess: {
          log: '铁罐大方地弹出一节备用电池给你充能，大招气槽瞬间暴涨！',
          energyDelta: 30,
        },
      },
    ],
  },

  // ---------------- 6 个独立废土奇遇（含随身消耗品奖励） ----------------
  {
    id: 'ap_evt_caravan',
    title: '双头牛拉着的废土游商大篷车',
    spriteId: 'ev_ap_trade',
    floors: [1, 2, 3],
    world: 'world_apocalypse',
    codexLine: '只要给得起瓶盖，连刚出炉的冰美式和战前高仿剪刀都能从牛背上掏出来。',
    description:
      '驼铃当啷作响，一位裹着防风披风的游商停下牛车：「大兄弟，前边包工头可不好惹，要来点随身小道具保命，还是抽件高档家伙什？」',
    choices: [
      {
        id: 'buy_consumable_pack',
        text: '花 12 瓶盖买一份「荒野急救盲盒包」',
        requiresGold: 12,
        hint: '随机获得 1 个随身梗道具 + 回复 15% 生命',
        onSuccess: {
          log: '游商顺手给你塞进一件超级实用的随身小道具外加一瓶干净饮水！',
          goldDelta: -12,
          healPercent: 0.15,
          grantRandomConsumable: true,
        },
      },
      {
        id: 'buy_gear',
        text: '花 18 瓶盖挑一件游商压箱底的稀有装备',
        requiresGold: 18,
        onSuccess: {
          log: '游商从牛鞍最底下拽出一件油纸包严实的好货塞给你！',
          goldDelta: -18,
          grantRandomItem: { kind: 'equipment', minRarity: 'rare' },
        },
      },
      {
        id: 'help_wheel',
        text: '搭把手帮他扶正歪掉的木车轮赚点辛苦费',
        onSuccess: {
          log: '三两下修好了车轴，游商笑眯眯丢给你一把零碎瓶盖。',
          goldDelta: 18,
        },
      },
    ],
  },
  {
    id: 'ap_evt_fridge',
    title: '核爆后依然通电的战前复古冰箱',
    spriteId: 'ev_ap_rad',
    floors: [1, 2, 3],
    world: 'world_apocalypse',
    codexLine: '冰箱门上贴着「防核防辐射保鲜」，里面居然冰着一桶不知道谁存的炸鸡全家桶。',
    description:
      '路边废墟里孤零零立着一台外壳完好的老式铁皮冰箱，压缩机居然还在嗡嗡制冷！门缝里飘出一股冰美式与炸鸡混杂的诱人香气。',
    choices: [
      {
        id: 'check_fridge',
        text: '敏捷检定：先确认里面没藏着大蟑螂再火速开抢！',
        check: { stat: 'spd', difficulty: 13 },
        hint: '速度检定 · 抢出「V50 全家桶」+ 回血 / 失败被冰碴砸伤',
        onSuccess: {
          log: '门一拉开居然真的藏着保鲜完好的「V50 全家桶」！你立刻打包收进随身道具栏！',
          grantConsumableId: 'cons_v50_bucket',
          healPercent: 0.1,
        },
        onFail: {
          log: '门刚拉开一只冻僵的辐射蟑螂迎面飞了出来，吓得你撞翻在铁柜上掉血……',
          hpDelta: -10,
        },
      },
      {
        id: 'grab_americano',
        text: '稳妥点只拿侧门格子里的「浓缩冰美式」就撤',
        onSuccess: {
          log: '一瓶结着冰霜的浓缩冰美式稳稳到手，提神又安心！',
          grantConsumableId: 'cons_americano',
        },
      },
    ],
  },
  {
    id: 'ap_evt_workbench',
    title: '避难所遗留的高精尖铁匠工作台',
    spriteId: 'ev_ap_bunker',
    floors: [2, 3],
    world: 'world_apocalypse',
    codexLine: '在废土没有什么是电焊机解决不了的，如果有，就多焊两层废铁皮。',
    description:
      '工棚角落摆着一台电力充足的角磨机与液压焊台，旁边的工具架上贴着告示：「免费焊补改装，先到先得，严禁用来焊接塑料瓶盖。」',
    choices: [
      {
        id: 'weld_weapon',
        text: '把武器拿上工作台打磨升级一档！',
        onSuccess: {
          log: '火花四溅三分钟后，你的武器寒光闪闪，工艺直接提升了一个档次！',
          upgradeSlot: 'weapon',
        },
      },
      {
        id: 'weld_armor',
        text: '把防具加焊一层厚钢板升级一档！',
        onSuccess: {
          log: '焊完这层加厚钢板，哪怕死亡爪扑过来都得先磕掉两颗牙！',
          upgradeSlot: 'armor',
        },
      },
      {
        id: 'pack_tools',
        text: '不改装了，顺走工作台上的战术烟雾弹与零钱',
        onSuccess: {
          log: '你把桌角遗落的一颗摸鱼烟雾弹和一盒瓶盖塞进了背包！',
          grantConsumableId: 'cons_smoke_bomb',
          goldDelta: 16,
        },
      },
    ],
  },
  {
    id: 'ap_evt_rad_spring',
    title: '冒着荧光绿泡的「废土养生温泉」',
    spriteId: 'ev_ap_rad',
    floors: [1, 2, 3],
    world: 'world_apocalypse',
    codexLine: '水温刚好四十二度，至于那层发光的绿色泡沫，当地人管它叫「天然矿物质精华」。',
    description:
      '公路弹坑里蓄满了一池热气腾腾的发光泉水，池边石碑歪斜地写着：「泡五分钟消除疲劳，泡十分钟长出第三只手（概不负责）。」',
    choices: [
      {
        id: 'soak_hard',
        text: '防御检定：咬牙进去泡个透！赌它大补！',
        check: { stat: 'def', difficulty: 13 },
        hint: '防御检定 · 铁皮硬扛大回血 + 随机道具 / 失败辐射伤血 -10 HP',
        onSuccess: {
          log: '浑身酸痛居然瞬间消散一空！你还从池底摸出了一件防水密封的随身道具！',
          healPercent: 0.25,
          grantRandomConsumable: true,
        },
        onFail: {
          log: '泡了三分钟皮肤开始隐隐发绿发热，赶紧爬出来狂灌水，血条掉了一大截……',
          hpDelta: -10,
        },
      },
      {
        id: 'wash_face',
        text: '只用旁边渗出的清水洗把脸补充水分',
        onSuccess: {
          log: '清凉洁净的水流让你恢复了大半精力。',
          healPercent: 0.14,
          energyDelta: 12,
        },
      },
    ],
  },
  {
    id: 'ap_evt_airdrop',
    title: '挂在枯树枝上的战前应急空投箱',
    spriteId: 'ev_ap_nuke',
    floors: [1, 2, 3],
    world: 'world_apocalypse',
    codexLine: '降落伞挂在树梢整整两百年没掉下来，里面保准全是没开封的纯正战前物资。',
    description:
      '头顶十米高的枯死铁杉上挂着一只印有救济徽章的空投铁箱，微风一吹发出诱人的咯吱声响，箱底似乎还挂着一条应急拉绳。',
    choices: [
      {
        id: 'shoot_down',
        text: '输出检定：暴打树干把空投箱震下来！',
        check: { stat: 'atk', difficulty: 15 },
        hint: '攻击检定 · 震落拿随机遗物 + 消耗品 / 失败被箱角砸头 -11 HP',
        onSuccess: {
          log: '咚的一声闷响！箱子精准砸在沙地上弹开，里面掉出一件珍贵遗物和随身补给！',
          grantRandomItem: { kind: 'relic' },
          grantRandomConsumable: true,
        },
        onFail: {
          log: '树枝突然横向弹断，沉重的铁箱擦着你脑门砸下来，差点当场见祖宗……',
          hpDelta: -11,
        },
      },
      {
        id: 'collect_below',
        text: '不硬刚，捡走树根底下当年散落的瓶盖与能量块',
        onSuccess: {
          log: '收获一把瓶盖外加半块能用的蓄电池，安全又省心。',
          goldDelta: 18,
          energyDelta: 15,
        },
      },
    ],
  },
  {
    id: 'ap_evt_radio_tower',
    title: '还在循环播报招工广告的废墟广播站',
    spriteId: 'it_ap_radio',
    floors: [1, 2, 3],
    world: 'world_apocalypse',
    codexLine: '「核平工厂高薪诚聘质检员，管一顿午餐肉，五险一金等文明重建后补发。」',
    description:
      '一座半塌的播音亭里，老式发报机正滋滋啦啦循环播放着招工广告，底下压着一叠待领取的新手入职大礼包和一堆散落遗物。',
    choices: [
      {
        id: 'exchange_badge',
        text: '交出 15 瓶盖工本费，领一份「高级入职遗物盲盒」',
        requiresGold: 15,
        onSuccess: {
          log: '播音亭出货口滑出一只防震铁盒，里面正躺着一件挺靠谱的废土遗物！',
          goldDelta: -15,
          grantRandomItem: { kind: 'relic', minRarity: 'rare' },
        },
      },
      {
        id: 'fix_antenna',
        text: '顺手把歪掉的天线拧正，领一份热心市民小道具奖励',
        onSuccess: {
          log: '信号清晰了十倍！控制台奖励性地弹出了一件随身梗道具和几枚瓶盖。',
          grantRandomConsumable: true,
          goldDelta: 12,
        },
      },
    ],
  },

  // ---------------- 4 个废土陷阱（pool: 'trap', repeatable） ----------------
  {
    id: 'ap_trap_acid_rain',
    title: '突如其来的酸雨带薪淋浴',
    spriteId: 'ev_ap_rad',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_apocalypse',
    codexLine: '废土天气预报唯一准的一句话就是：出门记得带铁锅顶头上。',
    description:
      '头顶黄绿色的云层突然炸开，腐蚀性酸雨劈头盖脸砸了下来，连地面铁皮都被浇得滋滋冒白烟！',
    choices: [
      {
        id: 'dash_shelter',
        text: '速度检定：百米冲刺钻进旁边的翻倒集装箱！',
        check: { stat: 'spd', difficulty: 15 },
        hint: '速度检定 · 躲雨成功反捡道具能量 / 滑倒烫伤',
        onSuccess: {
          log: '你极限滑铲钻进铁箱，顺手在干草垫上翻到了充能电池！',
          energyDelta: 18,
        },
        onFail: {
          log: '刚迈步就踩滑摔了一跤，酸雨把外衣浇出了好几个窟窿……',
          hpDelta: -9,
        },
      },
      {
        id: 'cover_head',
        text: '用背包护住脑袋硬顶着往前走',
        onSuccess: {
          log: '好歹没被淋透，但皮肤刺痛着实掉了点血。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'ap_trap_landmine',
    title: '沙地里埋着的「防摸鱼地雷」',
    spriteId: 'ap_turret',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_apocalypse',
    codexLine: '上面贴着包工头的贴纸：「擅自离开工作岗位超过三步，后果自负」。',
    description:
      '脚底刚踩到沙土突然传来「咔嚓」一声清脆金属响！你低头一看，一只生锈的踏板地雷正亮着幽幽红光……',
    choices: [
      {
        id: 'defuse_mine',
        text: '防御稳度检定：蹲下用螺丝刀拆掉引信！',
        check: { stat: 'def', difficulty: 14 },
        hint: '防御检定 · 拆雷成功赚 16 瓶盖 / 手抖爆炸 -10 HP',
        onSuccess: {
          log: '咔哒剪断蓝线！地雷哑火了，你把里面的火药铜壳顺手卖了 16 瓶盖！',
          goldDelta: 16,
        },
        onFail: {
          log: '手一滑剪到了红线——轰的一声把你掀翻了三米远……',
          hpDelta: -10,
        },
      },
      {
        id: 'roll_away',
        text: '拼命往前一滚硬吃冲击波余波',
        onSuccess: {
          log: '滚出核心杀伤圈保住了小命，但后背还是被碎石弹伤。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'ap_trap_rad_storm',
    title: '遮天蔽日的十级辐射沙尘暴',
    spriteId: 'ev_ap_rad',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_apocalypse',
    codexLine: '风沙大到连盖革计数器都在尖叫「快找个地洞钻进去吧」。',
    description:
      '狂风卷着带电辐射尘迎面扑来，能见度瞬间降为零！空气里弥漫着刺鼻的臭氧味道。',
    choices: [
      {
        id: 'buy_filter',
        text: '立刻掏出 10 瓶盖从应急箱买一次性滤芯保命',
        requiresGold: 10,
        onSuccess: {
          log: '扣款买下防毒滤芯扣在脸上，完美抗住了整波沙暴！',
          goldDelta: -10,
          energyDelta: 10,
        },
      },
      {
        id: 'brace_storm',
        text: '拉高衣领捂住口鼻顶风硬扛',
        onSuccess: {
          log: '呛了一鼻子辐射灰尘掉了一格血，但暴躁的静电反而让大招能量涨了不少！',
          hpDelta: -7,
          energyDelta: 20,
        },
      },
    ],
  },
  {
    id: 'ap_trap_scam_vending',
    title: '卡住取货口的坏核子可乐售货机',
    spriteId: 'it_ap_nuka',
    floors: [1, 2, 3],
    pool: 'trap',
    repeatable: true,
    world: 'world_apocalypse',
    codexLine: '手伸进废土自动售货机之前，先想清楚里面夹住的到底是不是一只弹簧夹。',
    description:
      '这台破机器的玻璃里明明挂着一排物资，取货口却伸着一块锋利的锈铁片，随时准备咬住伸进来的胳膊。',
    choices: [
      {
        id: 'kick_open',
        text: '攻击检定：干脆一脚踹碎玻璃防盗门！',
        check: { stat: 'atk', difficulty: 15 },
        hint: '攻击检定 · 踹开领随机道具 / 震伤反扣血',
        onSuccess: {
          log: '哗啦一声门框震散，你安全掏出里面卡着的随身梗道具！',
          grantRandomConsumable: true,
        },
        onFail: {
          log: '机器铁皮比想象中厚三倍，震得脚踝生疼……',
          hpDelta: -9,
        },
      },
      {
        id: 'pull_back',
        text: '小心抽回手算了，被锈铁片划一道血口子',
        onSuccess: {
          log: '手背还是被划了一道小口，好在没中更深的机关。',
          hpDelta: -7,
        },
      },
    ],
  },

  // ---------------- 2 个可重复填充事件 ----------------
  {
    id: 'ap_evt_campfire',
    title: '高架桥底的拾荒者铁桶篝火堆',
    spriteId: 'ev_ap_bunker',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_apocalypse',
    description: '生锈油桶里烧着温暖的木柴火光，旁边摆着半块加热好的午餐肉罐头，几个过路打工人留了张纸条：「烤烤火再走吧，祝你活到下班。」',
    choices: [
      {
        id: 'warm_rest',
        text: '坐下烤两分钟火顺便喝口热水（回血 20% + 15 能量）',
        onSuccess: {
          log: '暖烘烘的火光烤干了身上的湿冷尘土，生命和能量都稳稳回升！',
          healPercent: 0.2,
          energyDelta: 15,
        },
      },
      {
        id: 'search_ashes',
        text: '翻一翻桶边的废品箱捡漏瓶盖',
        onSuccess: {
          log: '摸到了十二枚被前人遗落的可乐瓶盖！',
          goldDelta: 12,
        },
      },
    ],
  },
  {
    id: 'ap_evt_billboard',
    title: '褪色的「欢迎光临核平打工区」铁皮牌',
    spriteId: 'ev_ap_trade',
    floors: [1, 2, 3],
    repeatable: true,
    world: 'world_apocalypse',
    description: '巨大的广告牌斜插在黄沙里，背面贴满了历代拾荒打工人留下的避坑涂鸦和捡漏坐标图。',
    choices: [
      {
        id: 'read_graffiti',
        text: '研读前辈们写的废土生存笔记（能量 +18 + 回血 10%）',
        onSuccess: {
          log: '「遇到包工头一定要先断他粮草或者全网曝光他！」你心里有了底。',
          energyDelta: 18,
          healPercent: 0.1,
        },
      },
      {
        id: 'scrap_sign',
        text: '撬下广告牌边角松动的铝皮去换瓶盖',
        onSuccess: {
          log: '几块好铝片轻松到手，折算了一把瓶盖零钱！',
          goldDelta: 14,
        },
      },
    ],
  },

  // ---------------- Boss 门前事件 ----------------
  {
    id: 'ap_evt_hoarder_pre',
    title: '垃圾山堡垒门前：直面废土包工头',
    spriteId: 'ap_boss_hoarder',
    floors: [3],
    pool: 'boss',
    keepTile: true,
    world: 'world_apocalypse',
    codexLine: '不管是旧时代大厂还是核平废土，站到最后挡你下班的永远是拿铁锹的包工头。',
    description:
      '你站在由废旧集装箱焊成的巨大堡垒大门前。头戴黄色安全帽的包工头正从哨塔探出头，手里晃着一叠超期加班单冷笑：「拾荒的，交出所有瓶盖留下当苦力，或者跟我硬碰硬！」',
    choices: [
      {
        id: 'fight',
        text: '扛起武器踢开铁门！直接跟包工头算总账！',
        onSuccess: {
          log: '你一脚踹翻门前的铁皮桶，直面「囤囤鼠堡垒・废土包工头」！',
          startBattleEnemyId: 'ap_boss_hoarder',
        },
      },
      {
        id: 'fusion_prep',
        text: '★ 聚变线：启动《手搓小型聚变堆》直接熔穿包工头的废铁堡垒！',
        requiresFlag: 'ap_fusion_ready',
        requiresRelic: 'ap_rel_fusion',
        hiddenByFlags: ['boss_ap_fusion'],
        hint: '解锁隐藏结局「手搓聚变堆」· Boss 血量 -55%、防御 -50%',
        onSuccess: {
          log: '刺眼的蓝光聚变脉冲轰在集装箱外墙上，瞬间把包工头引以为傲的铁皮防御融穿一大半！他吓得安全帽都掉了！',
          setFlag: 'boss_ap_fusion',
          nextEventId: 'ap_evt_hoarder_pre',
        },
      },
      {
        id: 'livestream_prep',
        text: '★ 带货线：架起《废土带货补光灯》全网曝光他克扣瓶盖黑料！',
        requiresFlag: 'ap_live_ready',
        requiresRelic: 'ap_rel_livestream',
        hiddenByFlags: ['boss_ap_livestream'],
        hint: '解锁隐藏结局「废土荒野带货王」· Boss 攻击 -35%、速度 -25%',
        onSuccess: {
          log: '「家人们看好了！就是这个包工头囤了百万瓶盖还不发加班费！」弹幕瞬间刷屏，包工头被围观到手忙脚乱、气势大跌！',
          setFlag: 'boss_ap_livestream',
          nextEventId: 'ap_evt_hoarder_pre',
        },
      },
      {
        id: 'prepare',
        text: '先绕去附近再翻两格装备和补给',
        onSuccess: {
          log: '你默默退回沙丘后方，准备再检查一遍背包和消耗品。',
        },
      },
    ],
  },
];
