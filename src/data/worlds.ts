// =============================================================================
// 十大位面定义：配色 / 楼层 / Boss / 货币 / 三十大结局 / 大运重卡目的地牌
// -----------------------------------------------------------------------------
// 新增世界：只需在此注册一个 WorldDef（并在 data 层补怪物/装备/事件），
// 系统自动纳入大运随机池，体验一次后即解锁「定向撞大运」自选。
// =============================================================================

import type { EndingKind, WorldId } from '../engine/types';

export interface FloorInfo {
  id: number;
  name: string;
  sub: string;
  tint: string;
  intro: string;
}

export interface EndingInfo {
  title: string;
  detail: string;
  hidden: boolean;
}

export interface WorldDef {
  id: WorldId;
  /** 位面全名 */
  name: string;
  /** 短名（用于重卡车头目的地牌 / 老虎机滚动） */
  shortName: string;
  tagline: string;
  currency: string;
  currencyEmoji: string;
  /** 舞台配色 */
  accent: string;
  accentSoft: string;
  fogSprite: string;
  floorSprite: string;
  floors: FloorInfo[];
  bossId: string;
  bossPreEventId: string;
  monsterIds: string[];
  /** 本位面结局：normal 指向常规结局 ID，其余 key 为 EndingKind → 结局详情（1 常规 + 2 隐藏） */
  endings: { normal: EndingKind; [ending: string]: EndingInfo | EndingKind };
  /** 定向撞大运时车头牌子 */
  truckSign: string;
  /** 上局被本位面 Boss 干掉后，再次见面时 Boss 的嘲讽 */
  bossTaunt: string;
  /** 位面内通用物件名：商店 / 回血道具 / 能量饮料 / 宝箱 */
  shopName: string;
  healName: string;
  healNameBig: string;
  drinkName: string;
  chestName: string;
  /** 跟班栏 / 货币 tooltip 等处的一句口头禅 */
  motto: string;
  /** 进入下一层的动词短语（坐电梯 / 传送阵 / 传送门） */
  stairsVerb: string;
}

export const WORLDS: Record<WorldId, WorldDef> = {
  world_corp: {
    id: 'world_corp',
    name: '赛博打工人・大厂深渊',
    shortName: '大厂深渊',
    tagline: '画饼的尽头是更多的饼',
    currency: '窝囊费',
    currencyEmoji: '💰',
    accent: '#22d3ee',
    accentSoft: '#2a3555',
    fogSprite: 'tile_fog',
    floorSprite: 'tile_floor',
    floors: [
      { id: 1, name: '开放式工位区', sub: '茶水间迷雾', tint: '#2a3555', intro: '早上 9 点 59 分 59 秒，你踩点打卡成功。开放式工位区弥漫着茶水间的迷雾……点击高亮的格子开始探索。' },
      { id: 2, name: '无穷会议室', sub: '对齐会对齐中', tint: '#3a2a55', intro: '电梯门「叮」地打开，走廊两侧全是会议室，每间门牌都写着「对齐中」。无穷会议室，到了。' },
      { id: 3, name: '天台与总监办公室', sub: '画饼的尽头', tint: '#552a2a', intro: '你推开天台的门，风很大。总监办公室的灯亮着，门牌上两个大字：P10。空气里有股刚出锅的饼味。' },
    ],
    bossId: 'boss_p10',
    bossPreEventId: 'evt_boss_pre',
    monsterIds: ['req_change', 'ppt_monster', 'alarm_monster', 'shit_mountain', 'juan_king', 'hr_puppet'],
    endings: {
      normal: 'corp_normal',
      corp_normal: { title: '顺利熬到下班', detail: '你把总监的饼糊他脸上了。打卡机显示 18:00:00，大厂深渊通关。', hidden: false },
      corp_takeover: { title: '反向收购大厂', detail: '《离职交接文档》拍在前台上，总监的饼掉在了地上。门牌现在写的是「打工人休息室」。', hidden: true },
      corp_moyu_utopia: { title: '全员带薪摸鱼乌托邦', detail: '暗网全员同时起身如厕，工位空无一人。总监的 KPI 找不到人对接，当场宕机。从此公司 10 点上班 3 点下班，工资照发。', hidden: true },
    },
    truckSign: '开往：大厂深渊',
    bossTaunt: '呦，这不是上次被我画饼撑死那位吗？怎么又来送人头了？',
    shopName: '黑市茶水间',
    healName: '续命冰美式',
    healNameBig: '续命冰美式（大杯）',
    drinkName: '氮泵能量饮料',
    chestName: '快递盒',
    motto: '上班是不可能上班的，这辈子都不可能上班的',
    stairsVerb: '坐电梯下到',
  },
  world_xiuxian: {
    id: 'world_xiuxian',
    name: '抽象修仙界・渡劫摸鱼宗',
    shortName: '修仙界',
    tagline: '三十年河东，三十年河西',
    currency: '赛博灵石',
    currencyEmoji: '🔮',
    accent: '#4ade80',
    accentSoft: '#1f4d3a',
    fogSprite: 'tile_fog_xiuxian',
    floorSprite: 'tile_floor_xiuxian',
    floors: [
      { id: 1, name: '杂役砍柴岭', sub: '灵气稀薄，KPI 浓厚', tint: '#1c4a3a', intro: '你睁开眼，身上是一件打满补丁的杂役道袍。远处山门牌匾写着「渡劫摸鱼宗」，下面一行小字：「杂役考核：今日砍柴 99 斤」。' },
      { id: 2, name: '拍卖黑市坊', sub: '灵石与套路齐飞', tint: '#234a2e', intro: '一条飘着灵光的黑市街，摊主们叫卖着「九块九飞剑」「过期筑基丹」。有人在角落压低声音：「道友，拼单渡劫了解一下？」' },
      { id: 3, name: '雷劫飞升台', sub: '天道也要交 KPI', tint: '#1f3d55', intro: '飞升台上空乌云密布，每一道闪电都写着红色的「KPI」。合体期老祖坐在云端，手里拿着一本厚厚的《飞升考核细则》。' },
    ],
    bossId: 'xx_boss_leijie',
    bossPreEventId: 'xx_evt_leijie_pre',
    monsterIds: ['xx_xijun', 'xx_danlu', 'xx_jiejie', 'xx_tianlei', 'xx_zhangmen', 'xx_feijian'],
    endings: {
      normal: 'xiuxian_normal',
      xiuxian_normal: { title: '苟过雷劫成功筑基', detail: '你蹲在避雷针下吃完了第三根烤肠，雷劫过去了。天道没注意到你。筑基，成了。', hidden: false },
      xiuxian_physics: { title: '科学证道・手搓核弹炸天道', detail: '「这不是法术，是 E=mc²。」核弹升空的那一刻，天道 KPI 系统蓝屏了。你成了第一个用物理必修三证道的人。', hidden: true },
      xiuxian_tuihun: { title: '退婚流大反转・宗门电商帝国', detail: '纳兰家跪着求复合，你只是默默把「退婚书」裱起来挂在直播间背景。未婚妻在旁边核对订单：今日 GMV 破亿。', hidden: true },
    },
    truckSign: '开往：修仙界',
    bossTaunt: '呦，本座记得你。上次被雷劈成炭的那位，这次想换个劈法？',
    shopName: '拍卖黑市坊',
    healName: '过期筑基丹',
    healNameBig: '九转筑基丹（临期特卖）',
    drinkName: '聚气散（兑水）',
    chestName: '储物袋',
    motto: '遇事不决，可问春风；春风不语，即随本心（摆烂）',
    stairsVerb: '踏入传送阵前往',
  },
  world_isekai: {
    id: 'world_isekai',
    name: '日漫异世界・拒绝屠龙的勇者',
    shortName: '异世界',
    tagline: '勇者的工作量是一周 996',
    currency: '异界金币',
    currencyEmoji: '🪙',
    accent: '#ff6ec7',
    accentSoft: '#3b1f5e',
    fogSprite: 'tile_fog_isekai',
    floorSprite: 'tile_floor_isekai',
    floors: [
      { id: 1, name: '新手村', sub: '全村都是可砸的罐子', tint: '#3b2a5e', intro: '你被女神踹下云端，砸进了一个堆满罐子的村庄。村长笑眯眯地说：「勇者大人，请先帮我砍 10 斤木材、送 3 封信、砸 20 个罐子。」' },
      { id: 2, name: '魔王城前商店街', sub: '纪念品与骗局一条街', tint: '#4a2450', intro: '魔王城门口居然是一条商店街。摊位上卖着「魔王同款眼罩」「圣剑（高仿）」。魔王的部下在排队买炸鸡。' },
      { id: 3, name: '魔王城堡王座', sub: '屋里传出游戏音效', tint: '#4d1f3a', intro: '王座大厅里堆满泡面桶和手办。王座上的魔王戴着耳机、口罩，正在打游戏。他看到你，吓得把手柄掉了。' },
    ],
    bossId: 'ik_boss_maou',
    bossPreEventId: 'ik_evt_maou_pre',
    monsterIds: ['ik_slime', 'ik_goblin', 'ik_mimic', 'ik_chuuni', 'ik_creditor', 'ik_dragon'],
    endings: {
      normal: 'isekai_normal',
      isekai_normal: { title: '按剧本勉强打跑魔王', detail: '魔王抱着手柄和泡面桶跑了，临走前留了张纸条：「其实我只想安静打游戏。」勇者剧本完成度 60%，村长很满意。', hidden: false },
      isekai_konbini: { title: '与魔王合伙开 24 小时便利店', detail: '魔王城的王座被改成了收银台。魔王负责夜班，你负责进货。听说关东煮卖得最好，因为魔王往里面加了魔力。', hidden: true },
      isekai_truck: { title: '召唤大运泥头车送魔王回地球打工', detail: '泥头车冲进王座大厅，把魔王创飞回了地球。三个月后你收到他的消息：「我在互联网大厂当上了 P10，这里才是真正的魔王城。」', hidden: true },
    },
    truckSign: '开往：异世界',
    bossTaunt: '呦，这不是上次被我一个手柄砸晕的勇者吗？今天还来送经验？',
    shopName: '魔王城前商店街',
    healName: '勇者药水（草莓味）',
    healNameBig: '圣女特调果汁',
    drinkName: '魔力果冻饮料',
    chestName: '带锁宝箱',
    motto: '异世界也是世界，勇者也要交房租',
    stairsVerb: '穿过传送门前往',
  },
  world_campus: {
    id: 'world_campus',
    name: '早八校园・期末地狱',
    shortName: '早八校园',
    tagline: '早八的尽头是早八，期末的尽头是重修',
    currency: '学分',
    currencyEmoji: '🎓',
    accent: '#38bdf8',
    accentSoft: '#1e3a5f',
    fogSprite: 'tile_fog_campus',
    floorSprite: 'tile_floor_campus',
    floors: [
      { id: 1, name: '早八阶梯教室', sub: '后排全是睡神', tint: '#1e3a5f', intro: '7 点 59 分，你叼着半个肉包冲进阶梯教室。老师刚清了清嗓子准备点名，前排学霸已经记满了三页笔记。' },
      { id: 2, name: '通宵图书馆', sub: '考研与脱发齐飞', tint: '#2a3355', intro: '凌晨两点的图书馆灯火通明，空气里飘着冰美式与《五年高数三年模拟》混杂的焦香。插座全被占满了。' },
      { id: 3, name: '期末考场暨答辩厅', sub: '查重率与心率飙升', tint: '#4a2038', intro: '讲台上方挂着红色横幅：「严打代写・查重红线」。高数教授推了推反光的眼镜，手里攥着一大叠挂科通知书。' },
    ],
    bossId: 'cp_boss_prof',
    bossPreEventId: 'cp_evt_prof_pre',
    monsterIds: ['cp_alarm', 'cp_signer', 'cp_pe', 'cp_printer', 'cp_roommate', 'cp_reviewer'],
    endings: {
      normal: 'campus_normal',
      campus_normal: { title: '低空飘过六十分', detail: '交卷铃响的那一刻你写完最后一个句号。查成绩：60 分！平时分救了一命，早八校园通关。', hidden: false },
      campus_gpa4: { title: '满绩保研神人', detail: '你当场给教授背诵了整本微积分并掏出四篇一作草稿。教授擦了擦汗，直接给你盖了满绩保研推荐章。', hidden: true },
      campus_dropout: { title: '退学创业反向招老师', detail: '你直接拿出天使轮 BP 拍在讲台上：「教授，考虑来我司当首席科学家吗？」教授合上了点名册，扫码投了简历。', hidden: true },
    },
    truckSign: '开往：早八校园',
    bossTaunt: '哦，上次交白卷还敢签「已阅」那位同学？今天带计算器了吗？',
    shopName: '校门口黑心小卖部',
    healName: '冰镇红牛',
    healNameBig: '双倍浓缩冰美式+煎饼果子',
    drinkName: '十全大补维生素',
    chestName: '代取快递盒',
    motto: '早八是反人类设计，补考费是校园税收',
    stairsVerb: '狂奔冲向',
  },
  world_sanguo: {
    id: 'world_sanguo',
    name: '抽象三国・草台赤壁',
    shortName: '草台三国',
    tagline: '既生瑜何生亮，草台班子能打就行',
    currency: '粮票',
    currencyEmoji: '🍚',
    accent: '#fb923c',
    accentSoft: '#4a2818',
    fogSprite: 'tile_fog_sanguo',
    floorSprite: 'tile_floor_sanguo',
    floors: [
      { id: 1, name: '桃园外卖摊', sub: '拜把子送半价券', tint: '#4a2818', intro: '桃园里飘着大肉包香气，刘关张正凑单点拼好饭。看见你路过，递来一碗温酒：「兄弟，拜把子免配送费吗？」' },
      { id: 2, name: '草船借箭江面', sub: '大雾天全靠蒙', tint: '#1f3b4a', intro: '江面大雾伸手不见五指，不知谁在船头放广场舞神曲，对岸曹军正在疯狂射箭当免费打赏。' },
      { id: 3, name: '赤壁草台营寨', sub: '铁索连环 WiFi 差', tint: '#551d1d', intro: '八十万曹军用拼夕夕买的铁索把战船连成一片，信号只有一格。主帐里传来红温拍桌声：「孤的头风又犯了！」' },
    ],
    bossId: 'sg_boss_cao',
    bossPreEventId: 'sg_evt_cao_pre',
    monsterIds: ['sg_drum', 'sg_horse', 'sg_arrow_boat', 'sg_spy', 'sg_guard', 'sg_advisor'],
    endings: {
      normal: 'sanguo_normal',
      sanguo_normal: { title: '草船满载凑合交差', detail: '虽然连战船都是租的拼多多二手货，但曹丞相自己把自己红温烧没了。草台赤壁，勉强通关。', hidden: false },
      sanguo_dance: { title: '接着奏乐接着舞', detail: '你在赤壁架起广场舞大音箱，曹丞相当场被洗脑，丢下兵符跟着跳起了科目三。江东连夜改为网红打卡地。', hidden: true },
      sanguo_unify: { title: '空城计赛博兴复汉室', detail: '你只带了两个扫地机器人坐上城楼弹赛博古琴，曹操连夜撤军三千里把丞相府让了出来。玉玺扫码即用。', hidden: true },
    },
    truckSign: '开往：草台三国',
    bossTaunt: '呦，上次在江上放屁熏晕孤那位？今夜孤要亲手给你写《短歌行》悼词！',
    shopName: '军营黑市粮站',
    healName: '温酒一碗',
    healNameBig: '桃园特供大肉包',
    drinkName: '东风神仙水',
    chestName: '军需木匣',
    motto: '宁教我负天下人，休教老板扣我粮票',
    stairsVerb: '乘草船顺流下至',
  },
  world_cthulhu: {
    id: 'world_cthulhu',
    name: '规则怪谈・赛博克苏鲁',
    shortName: '规则怪谈',
    tagline: '请勿直视热搜榜第零条，如已看见请微笑',
    currency: '理智碎片',
    currencyEmoji: '👁️',
    accent: '#fb7185',
    accentSoft: '#3b1636',
    fogSprite: 'tile_fog_cthulhu',
    floorSprite: 'tile_floor_cthulhu',
    floors: [
      { id: 1, name: '规则 404 公寓', sub: '守则第三条被撕掉了', tint: '#33163b', intro: '电梯门口贴着泛黄的《住户守则》：「1. 凌晨请勿点外卖；2. 如看见穿蓝衣服的管理员，请立刻装作饮水机……」' },
      { id: 2, name: '午夜末班地铁', sub: '车窗倒影不是你', tint: '#1f2947', intro: '末班地铁没有司机，报站广播正在重复：「下一站：不存在的站台」。车窗倒影里的你，刚刚朝你比了个嘘。' },
      { id: 3, name: '算法古神祭坛', sub: '满屏不可名状弹幕', tint: '#47152b', intro: '无数漂浮的屏幕组成巨大的克苏鲁眼球，正在为你精准推送你最害怕的一切。机房角落里，一根网线正在微微发光。' },
    ],
    bossId: 'ct_boss_god',
    bossPreEventId: 'ct_evt_god_pre',
    monsterIds: ['ct_shadow', 'ct_rule_bot', 'ct_mirror', 'ct_static', 'ct_whisper', 'ct_moderator'],
    endings: {
      normal: 'cthulhu_normal',
      cthulhu_normal: { title: '守则背熟苟活天亮', detail: '你严格遵守了第 1 到第 9 条守则（除了第 4 条写反了），勉强熬到早上 6 点太阳升起。门卫大爷对你露出了九颗眼睛的微笑。', hidden: false },
      cthulhu_rule_master: { title: '撕碎守则・我就是新规则', detail: '你当着古神的面把《动物园游览守则》撕了重写第一条：「禁止对玩家收费，违者立刻原地爆金币。」古神当场给你鞠了个躬。', hidden: true },
      cthulhu_alg_god: { title: '拔掉网线・古神掉粉归零', detail: '你摸到机房最深处一脚踢掉了路由器电源。亿万不可名状的触手瞬间变成 404 乱码，算法古神粉丝清零退网。', hidden: true },
    },
    truckSign: '开往：规则怪谈',
    bossTaunt: '欢迎再次上线，第 404 号异常样本。上次你就是因为看了不该看的弹窗才归零的。',
    shopName: '凌晨三点深夜便利屋',
    healName: '蓝色药丸（糖果味）',
    healNameBig: '海盐宁神大蜡烛',
    drinkName: '防幻觉冰水',
    chestName: '未知的黑色快递',
    motto: '如果看见穿蓝衣服的管理员，请立刻假装自己是台饮水机',
    stairsVerb: '乘午夜电梯降至',
  },
  world_palace: {
    id: 'world_palace',
    name: '后宫甄嬛传・大厂冷宫',
    shortName: '大厂冷宫',
    tagline: '这福气给你要不要啊？臣妾做不到啊',
    currency: '宫斗碎银',
    currencyEmoji: '🏮',
    accent: '#f43f5e',
    accentSoft: '#4a1628',
    fogSprite: 'tile_fog_palace',
    floorSprite: 'tile_floor_palace',
    floors: [
      { id: 1, name: '碎玉轩冷宫', sub: '位分虽低，八卦不少', tint: '#4a1628', intro: '你一睁眼发现自己穿着素净常服跪在碎玉轩门口，牌匾旁贴着大红封条：「季度侍寝绩效待优化」。' },
      { id: 2, name: '御茶房八卦回廊', sub: '麝香与绿茶齐飞', tint: '#551c36', intro: '雕花长廊里飘来诡异的甜香，各宫娘娘正端着加了料的御茶互相问安，每句话都带着三层阴阳怪气。' },
      { id: 3, name: '凤仪宫终极汇报厅', sub: '臣妾要告发', tint: '#5c1620', intro: '凤仪宫朱门大开，皇后娘娘端坐凤椅之上，手里攥着一本《六宫年度绩效考核总纲》。' },
    ],
    bossId: 'pl_boss_empress',
    bossPreEventId: 'pl_evt_empress_pre',
    monsterIds: ['pl_maid', 'pl_eunuch', 'pl_concubine', 'pl_prince', 'pl_doctor', 'pl_empress_guard'],
    endings: {
      normal: 'palace_normal',
      palace_normal: { title: '冷宫摸鱼平安养老', detail: '你靠装病推掉了全年请安，成功在碎玉轩熬到退休。大厂冷宫，体面通关。', hidden: false },
      palace_empress: { title: '赏赐一丈红・女帝登基', detail: '一巴掌扇碎了皇后的考核总纲，六宫全票推举你当新主子。从此后宫实行双休与带薪请安。', hidden: true },
      palace_milktea: { title: '御茶房奶茶帝国', detail: '你把御茶房改造成全京城最火的网红奶茶连锁，皇后都得排队领号买多肉葡萄。', hidden: true },
    },
    truckSign: '开往：大厂冷宫',
    bossTaunt: '呦，上次在凤仪宫被本宫罚抄《女戒》的常在？今日怎敢又来献丑？',
    shopName: '御茶房黑市茶摊',
    healName: '安神红枣汤',
    healNameBig: '东阿阿胶燕窝大补盅',
    drinkName: '太医特调提神茶',
    chestName: '朱漆赏赐匣',
    motto: '逆风如解意，容易莫摧残；今天谁卷我，我就赏她一丈红',
    stairsVerb: '摆驾移步至',
  },
  world_apocalypse: {
    id: 'world_apocalypse',
    name: '废土拾荒・核平打工区',
    shortName: '核平废土',
    tagline: '战争从未改变，加班也是',
    currency: '瓶盖',
    currencyEmoji: '☢️',
    accent: '#eab308',
    accentSoft: '#3d3414',
    fogSprite: 'tile_fog_apocalypse',
    floorSprite: 'tile_floor_apocalypse',
    floors: [
      { id: 1, name: '114 号漏风避难所', sub: '辐射值微超，还能打卡', tint: '#3d3414', intro: '避难所铁门吱呀打开，外面黄沙漫天。电子屏闪烁着通知：「末日第 2077 天，请按时上交拾荒 KPI。」' },
      { id: 2, name: '辐射垃圾山交易站', sub: '瓶盖与核子可乐齐飞', tint: '#4a3216', intro: '废旧汽车搭成的集市里人声鼎沸，垃圾佬们正用盖革计数器给二手午餐肉罐头验真伪。' },
      { id: 3, name: '囤囤鼠堡垒反应堆', sub: '废土包工头的老巢', tint: '#522014', intro: '巨大的铁皮堡垒里堆满了过期泡面和手纸，废土包工头戴着焊接面罩正清点全区的瓶盖库存。' },
    ],
    bossId: 'ap_boss_hoarder',
    bossPreEventId: 'ap_evt_hoarder_pre',
    monsterIds: ['ap_radroach', 'ap_scavenger', 'ap_raider', 'ap_mutant', 'ap_turret', 'ap_deathclaw'],
    endings: {
      normal: 'apocalypse_normal',
      apocalypse_normal: { title: '捡够瓶盖体面退隐', detail: '你扛着三麻袋瓶盖和两箱过期午餐肉离开堡垒，在绿洲盖了间免辐射小木屋。废土通关。', hidden: false },
      apocalypse_fusion: { title: '手搓聚变堆・废土灯火通明', detail: '你用废铁和万能胶手搓出小型可控核聚变反应堆，整个废土一夜通电连上了高速 WiFi。', hidden: true },
      apocalypse_livestream: { title: '废土荒野带货之王', detail: '你架起大功率电台搞全废土直播秒杀，掠夺者们放下土枪疯狂抢购九块九防辐射口罩。', hidden: true },
    },
    truckSign: '开往：核平废土',
    bossTaunt: '哈哈，上次被我两发废铁炮炸飞的捡破烂的？今天瓶盖带够了没？',
    shopName: '废土瓶盖黑市站',
    healName: '临期午餐肉罐头',
    healNameBig: '冰镇量子核子可乐套餐',
    drinkName: '抗辐射浓缩液',
    chestName: '生锈军用补给箱',
    motto: '只要万能胶缠得够厚，核冬天也能当空调房过',
    stairsVerb: '钻入防空通道前往',
  },
  world_cyber: {
    id: 'world_cyber',
    name: '赛博朋克 2077・义体欠费区',
    shortName: '义体欠费区',
    tagline: '醒醒，你的义体分期今天到期',
    currency: '信用点',
    currencyEmoji: '💳',
    accent: '#06b6d4',
    accentSoft: '#123548',
    fogSprite: 'tile_fog_cyber',
    floorSprite: 'tile_floor_cyber',
    floors: [
      { id: 1, name: '霓虹城中村黑诊所', sub: '义体保修已过三秒', tint: '#123548', intro: '酸雨砸在全息广告牌上，你的义眼弹出红色弹窗：「尊敬的用户，您的左手分期已逾期，即将降频至 15 FPS。」' },
      { id: 2, name: '催收高架霓虹桥', sub: '黑冰与花呗账单齐飞', tint: '#1e1b4b', intro: '悬浮车从头顶呼啸而过，催收无人机在霓虹雾气中广播着你的信用分。街头黑客正在偷偷蹭巨企 WiFi。' },
      { id: 3, name: '巨企高塔顶层机房', sub: '最终清算时刻', tint: '#4c1130', intro: '玻璃幕墙外是整座夜之城的霓虹海，全副重装义体的亚当加班锤正捏着你的贷款合同等你签字。' },
    ],
    bossId: 'cy_boss_adam',
    bossPreEventId: 'cy_evt_adam_pre',
    monsterIds: ['cy_drone_mob', 'cy_corp_sec', 'cy_netrunner', 'cy_cyberpsycho', 'cy_heavy_mech', 'cy_fixer'],
    endings: {
      normal: 'cyber_normal',
      cyber_normal: { title: '还清分期体面销户', detail: '你打爆了催收主机，把义体分期账单清零并顺手给自己刷了个永久保修。夜之城通关。', hidden: false },
      cyber_burn: { title: '烧毁巨企高塔・夜之城传奇', detail: '你在顶层机房拉响了摇滚全息投影，整栋巨企大厦的服务器化作漫天赛博烟花，你成了街头传说。', hidden: true },
      cyber_pet: { title: '把巨企 AI 改造成电子宠物', detail: '你给终极防卫 AI 装上了电子木鱼和萌宠插件，曾经统治夜之城的巨企中枢如今天天找你要摸头。', hidden: true },
    },
    truckSign: '开往：义体欠费区',
    bossTaunt: '又见面了，逾期客户。上次拆你一条胳膊没长记性，今天连脑机接口一起回收！',
    shopName: '地下义体黑诊所',
    healName: '廉价义体兴奋剂',
    healNameBig: '军用级纳米修复针剂',
    drinkName: '超频散热冷却液',
    chestName: '加密空投数据箱',
    motto: '高科技，低生活，但至少我的义眼能屏蔽广告弹窗',
    stairsVerb: '黑入磁浮电梯直达',
  },
  world_fairy: {
    id: 'world_fairy',
    name: '黑化童话・安徒生打工人集',
    shortName: '黑化童话',
    tagline: '从此以后，他们过上了 996 的幸福生活',
    currency: '童话金币',
    currencyEmoji: '🍎',
    accent: '#c084fc',
    accentSoft: '#3a1d54',
    fogSprite: 'tile_fog_fairy',
    floorSprite: 'tile_floor_fairy',
    floors: [
      { id: 1, name: '糖果屋违建森林', sub: '每一块饼干都在收租金', tint: '#3a1d54', intro: '你沿着面包屑走进森林，发现七个小矮人正在给黑心矿主写周报，路牌上写着：「十二点前必须下班，否则马车变南瓜。」' },
      { id: 2, name: '魔豆云端讨薪梯', sub: '云端之上还是甲方', tint: '#1f3f4a', intro: '参天魔豆直插云霄，云朵上飘着无数未结清的童话外包合同，大灰狼正伪装成外婆在门口查考勤。' },
      { id: 3, name: '魔镜王后黑心城堡', sub: '谁是全服最卷的人', tint: '#4a153b', intro: '水晶大殿里挂满发光的魔镜，恶毒王后举着一颗闪着绿光的「福报毒苹果」朝你露出职业假笑。' },
    ],
    bossId: 'ft_boss_queen',
    bossPreEventId: 'ft_evt_queen_pre',
    monsterIds: ['ft_dwarf', 'ft_wolf', 'ft_witch', 'ft_gingerbread', 'ft_giant', 'ft_fairy_godmother'],
    endings: {
      normal: 'fairy_normal',
      fairy_normal: { title: '打破魔镜准点下班', detail: '魔镜碎成一地渣，午夜十二点的钟声敲响时你优雅打卡走人。黑化童话通关。', hidden: false },
      fairy_charter: { title: '童话打工人劳动法宪章', detail: '你联合七个小矮人和姜饼人签下《童话八小时工作制宪章》，从此仙女教母再也不敢半夜收回马车。', hidden: true },
      fairy_apple_corp: { title: '收购毒苹果集团上市', detail: '你把王后的毒苹果改造成无糖健康果醋并敲钟上市，王后成了你旗下的首席质检顾问。', hidden: true },
    },
    truckSign: '开往：黑化童话',
    bossTaunt: '魔镜告诉我，上次咬了一口毒苹果就躺平的倒霉蛋又来城堡送人头了？',
    shopName: '糖果屋黑心杂货铺',
    healName: '小红帽莓果药水',
    healNameBig: '仙女教母特调恢复浓汤',
    drinkName: '童话下午茶（提神版）',
    chestName: '镶钻童话宝匣',
    motto: '王子与公主的幸福生活，前提是不需要还城堡房贷',
    stairsVerb: '攀爬魔豆藤蔓前往',
  },
};

export const WORLD_IDS: WorldId[] = [
  'world_corp',
  'world_xiuxian',
  'world_isekai',
  'world_campus',
  'world_sanguo',
  'world_cthulhu',
  'world_palace',
  'world_apocalypse',
  'world_cyber',
  'world_fairy',
];

/** 回血道具图标 */
export function healSpriteOf(id: string | null | undefined): string {
  if (id === 'world_xiuxian') return 'it_xx_dan';
  if (id === 'world_isekai') return 'it_ik_slime_bottle';
  if (id === 'world_campus') return 'it_cp_redbull';
  if (id === 'world_sanguo') return 'it_sg_warm_wine';
  if (id === 'world_cthulhu') return 'it_ct_san_pill';
  if (id === 'world_palace') return 'it_pl_soup';
  if (id === 'world_apocalypse') return 'it_ap_spam';
  if (id === 'world_cyber') return 'it_cy_stim';
  if (id === 'world_fairy') return 'it_ft_potion';
  return 'it_iced_americano';
}

/** 能量饮料图标 */
export function drinkSpriteOf(id: string | null | undefined): string {
  if (id === 'world_xiuxian') return 'ev_lots';
  if (id === 'world_isekai') return 'ev_chests';
  if (id === 'world_campus') return 'ev_cp_exam';
  if (id === 'world_sanguo') return 'ev_sg_wind';
  if (id === 'world_cthulhu') return 'ev_ct_rules';
  if (id === 'world_palace') return 'ev_pl_tea';
  if (id === 'world_apocalypse') return 'ev_ap_nuke';
  if (id === 'world_cyber') return 'ev_cy_chip';
  if (id === 'world_fairy') return 'ev_ft_tea';
  return 'ev_vending';
}

export function getWorld(id?: string | null): WorldDef {
  return (id && WORLDS[id as WorldId]) || WORLDS.world_corp;
}

export function floorInfo(worldId: string | null | undefined, floor: number): FloorInfo {
  const w = getWorld(worldId);
  return w.floors[Math.max(0, Math.min(w.floors.length - 1, floor - 1))];
}

/** 三十大结局（每位面 1 常规 + 2 隐藏） */
export const ALL_ENDINGS: EndingKind[] = WORLD_IDS.flatMap((w) => {
  const e = WORLDS[w].endings;
  return Object.keys(e).filter((k) => k !== 'normal') as EndingKind[];
});

export function endingInfo(kind: EndingKind): EndingInfo {
  if (kind === 'none') return { title: '—', detail: '', hidden: false };
  for (const w of WORLD_IDS) {
    const v = WORLDS[w].endings[kind];
    if (typeof v === 'object') return v;
  }
  return { title: kind, detail: '', hidden: false };
}
