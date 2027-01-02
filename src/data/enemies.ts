// =============================================================================
// 十大位面怪物配置：每位面 6 怪 + 1 Boss（数值随楼层缩放） + 混沌乱入精英
// =============================================================================

import type { EnemyDef, EnemyStats, WorldId } from '../engine/types';
import { ENEMIES_V2 } from './enemiesV2';
import { PALACE_ENEMIES } from './enemiesPalace';
import { APOCALYPSE_ENEMIES } from './enemiesApocalypse';
import { CYBER_ENEMIES } from './enemiesCyber';
import { FAIRY_ENEMIES } from './enemiesFairy';
import { CHAOS_ENEMIES } from './chaosMemePack';

const LIST: EnemyDef[] = [
  // ==================== 位面一：大厂深渊（world_corp） ====================
  {
    id: 'req_change',
    name: '需求变更怪',
    title: 'PRD 终稿（第 18 版）',
    spriteId: 'req_change',
    kind: 'normal',
    world: 'world_corp',
    base: { hp: 46, atk: 10, def: 2, spd: 8 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '改需求',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'atk_down', chance: 0.25, text: '需求变更！攻击 -15%' },
    },
    trait: '命中时 25% 概率施加「需求变更」：攻击 -15%，持续 6 秒',
    intro: '它手里攥着一份还在冒热气的 PRD，封面写着「最终版 V18（绝不再改）」。',
    quotes: ['「这个需求很简单，加个按钮就行」', '「参考竞品，但要有我们的特色」', '「明天上线，今天改一版」', '「我只是改了个字」'],
    defeatLine: '需求变更怪倒下的瞬间，PRD 自动保存了 36 个版本。',
    midLine: '「等等！这个需求我再改最后一版，真的最后一版！」',
    gold: [8, 14],
    codexLine: '它的 PRD 永远有下一版，你的周末永远没有下一版。',
  },
  {
    id: 'ppt_monster',
    name: 'PPT 怪',
    title: '赋能闭环传播者',
    spriteId: 'ppt_monster',
    kind: 'normal',
    world: 'world_corp',
    base: { hp: 48, atk: 9, def: 4, spd: 7 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '赋能闭环',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'spd_down', chance: 0.25, text: '被赋能闭环！速度 -25%' },
    },
    trait: '命中时 25% 概率施加「洗脑」：速度 -25%，持续 6 秒',
    intro: '一块会走路的投影幕布，正在循环播放 120 页的《战略对齐》。',
    quotes: ['「抓手、闭环、颗粒度、护城河」', '「我们要打穿心智，形成组合拳」', '「这个逻辑要拉齐对齐再对齐」', '「赋能你不是目的，赋能我是目的」'],
    defeatLine: 'PPT 怪散架了，掉出一张写着「谢谢聆听」的结束页。',
    midLine: '「我先拉齐一下认知：你这个打法没有形成闭环！」',
    gold: [9, 15],
    codexLine: '它说的每一句话你都认识，连起来一句都听不懂。',
  },
  {
    id: 'alarm_monster',
    name: '催命闹钟怪',
    title: '连环 Ding 执行者',
    spriteId: 'alarm_monster',
    kind: 'normal',
    world: 'world_corp',
    base: { hp: 40, atk: 9, def: 1, spd: 12 },
    crit: 0.08,
    critDmg: 1.5,
    skillName: '连环催',
    behavior: { pattern: 'double3' },
    trait: '每第 3 次行动连击 2 次',
    intro: '一只长了腿的红色闹钟，铃锤已经敲出了残影，屏幕上显示「Ding 99+」。',
    quotes: ['「在吗？」', '「在吗在吗在？」', '「看到请回复」', '「这个今天能给吗？」'],
    defeatLine: '闹钟怪终于停了。世界安静了 0.5 秒，然后另一个群又亮了。',
    midLine: '「在吗？？？在吗？？？看到回一下！！！急！！！」',
    gold: [8, 13],
    codexLine: '凌晨三点，它在你的手机里敲钟。',
  },
  {
    id: 'shit_mountain',
    name: '屎山代码怪',
    title: '祖传遗留系统',
    spriteId: 'shit_mountain',
    kind: 'normal',
    world: 'world_corp',
    base: { hp: 60, atk: 10, def: 3, spd: 6 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '祖传 Bug',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'pollution', chance: 0.3, text: '被屎山熏到！精神污染' },
    },
    trait: '命中时 30% 概率施加「精神污染」：持续掉血 3 秒',
    intro: '一座会呼吸的棕色小山，表面刻满了没有注释的祖传代码。',
    quotes: ['「别动我，动了就崩」', '「这是 2013 年的第三方库」', '「能跑就行，别问为什么」', '「注释：我也不知道为什么这样写」'],
    defeatLine: '屎山轰然倒塌，露出一行注释：「TODO: 以后再优化」。',
    midLine: '「你敢重构我？整个系统都得给我陪葬！」',
    gold: [10, 16],
    codexLine: '每一行代码都在运行，没一行有人敢动。',
  },
  {
    id: 'juan_king',
    name: '卷王',
    title: '工位永动机',
    spriteId: 'juan_king',
    kind: 'normal',
    world: 'world_corp',
    base: { hp: 48, atk: 11, def: 2, spd: 10 },
    crit: 0.1,
    critDmg: 1.6,
    skillName: '内卷',
    behavior: { pattern: 'stack_atk' },
    trait: '每次行动后攻击 +10%，最多叠加 5 层',
    intro: '四只手同时敲四个键盘，眼下挂着两枚黑眼圈，嘴角却带着微笑。',
    quotes: ['「我这不叫加班，叫热爱」', '「你们先走，我再卷一会儿」', '「睡什么睡，起来卷！」', '「我已经把下周的周报写完了」'],
    defeatLine: '卷王倒下的那一刻，终于睡了三个月来的第一个觉。',
    midLine: '「你居然还在摸鱼？看我再卷十倍！」',
    gold: [9, 15],
    codexLine: '它不是在加班，它是在用命换一个「优秀员工」表情贴纸。',
  },
  {
    id: 'hr_puppet',
    name: 'HR 傀儡',
    title: '微笑 PUA 大师',
    spriteId: 'hr_puppet',
    kind: 'normal',
    world: 'world_corp',
    base: { hp: 50, atk: 9, def: 5, spd: 8 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '画饼',
    behavior: {
      pattern: 'heal3',
      onHitDebuff: { id: 'crit_down', chance: 0.25, text: '被 PUA！暴击 -20%' },
    },
    trait: '每第 3 次行动回复 10% 生命，命中时 25% 概率施加「PUA」：暴击 -20%，持续 6 秒',
    intro: '一张永远保持微笑的白色面具，头顶悬着三根细细的线，手里拿着一份《自愿加班申请书》。',
    quotes: ['「我们是一家人」', '「年轻人要多锻炼」', '「公司现在困难，你要共情」', '「这不是加班，是成长机会」'],
    defeatLine: '面具裂开，里面的线松了。那张《自愿加班申请书》自动碎成纸屑。',
    midLine: '「你要相信公司，公司是不会亏待你的～」',
    gold: [10, 17],
    codexLine: '它笑得越温柔，你的年终奖越薄。',
  },
  {
    id: 'boss_p10',
    name: '画饼大魔王・P10 总监',
    title: '位面 Boss · 年终大饼的化身',
    spriteId: 'boss_p10',
    kind: 'boss',
    world: 'world_corp',
    base: { hp: 1120, atk: 49, def: 15, spd: 12 },
    crit: 0.12,
    critDmg: 1.7,
    skillName: '画大饼',
    behavior: {
      pattern: 'boss_nuke4',
      onHitDebuff: { id: 'crit_down', chance: 0.2, text: '被 PUA！暴击 -20%' },
    },
    trait: '每第 4 次行动释放「取消年终奖」（180% 伤害）并回复 6% 生命；命中时 20% 概率施加「PUA」：暴击 -20%',
    intro: '头顶悬浮着一张巨大的金色大饼，西装革履，眼镜片反着光。「来，」他微笑着说，「我们谈谈未来。」',
    quotes: [
      '「明年就给你升 P11」',
      '「期权马上就值钱了」',
      '「我这是在培养你」',
      '「公司是我的，也是你们的」',
      '「你要有主人翁精神」',
    ],
    defeatLine: '大饼从头顶缓缓落下，把总监扣在了下面。天台的空气，第一次没有饼味。',
    midLine: '「年底给你画个大饼：期权、晋升、北极星指标——你信我，还是信你自己？」',
    gold: [80, 120],
    codexLine: '他的饼能充饥，前提是你愿意一直饿着。',
  },

  // ==================== 位面二：修仙界（world_xiuxian） ====================
  {
    id: 'xx_xijun',
    name: '肝帝卷王师兄',
    title: '筑基期卷修 · 灵石永动机',
    spriteId: 'xx_xijun',
    kind: 'normal',
    world: 'world_xiuxian',
    base: { hp: 48, atk: 11, def: 2, spd: 10 },
    crit: 0.1,
    critDmg: 1.6,
    skillName: '疯狂修炼',
    behavior: { pattern: 'stack_atk' },
    trait: '每次行动后攻击 +10%，最多叠加 5 层',
    intro: '别的师兄在打坐，他在打坐、炼丹、画符、种灵田四线开工。见了你第一句话：「道友，卷不卷？」',
    quotes: [
      '「天不亮就起来修炼，我这不叫肝，叫热爱道途」',
      '「你睡什么睡，起来渡劫！」',
      '「我闭关一个月，出关当天又闭关一个月」',
      '「宗门发灵石？我不缺灵石，我缺修炼的时间」',
    ],
    defeatLine: '肝帝师兄缓缓倒下，手里还攥着一份《三千年来最快筑基攻略》……第 108 版。',
    midLine: '「你居然还在打坐摸鱼？看我给你表演一个辟谷三十天！」',
    gold: [8, 17],
    codexLine: '他把修炼卷成了上班，把飞升卷成了 KPI。',
  },
  {
    id: 'xx_danlu',
    name: '炸炉丹炉',
    title: '炼丹失败八百次的老前辈',
    spriteId: 'xx_danlu',
    kind: 'normal',
    world: 'world_xiuxian',
    base: { hp: 60, atk: 10, def: 3, spd: 6 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '炸炉',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'pollution', chance: 0.3, text: '炸炉浓烟！精神污染' },
    },
    trait: '命中时 30% 概率施加「精神污染」：持续掉血 3 秒',
    intro: '一口满脸黑灰的老丹炉，炉身上的裂纹天然组成了「退换货」三个字。走到哪儿炸到哪儿，炸完还很呛。',
    quotes: [
      '「我炸故我在」',
      '「这一炉马上就成——轰！」',
      '「丹成几品不重要，重要的是气势」',
      '「别嫌弃这股烟，这是丹香，收徒都闻不到」',
    ],
    defeatLine: '丹炉散了架，滚出一颗丹药，品相意外不错——可惜你不敢吃。',
    midLine: '「我*，炉子怎么又裂了！站住，让我炸完最后一炉再走！」',
    gold: [8, 17],
    codexLine: '修仙界的事故报告，一半跟它有关，另一半是它炸出来的烟。',
  },
  {
    id: 'xx_jiejie',
    name: '桀桀桀魔修',
    title: '黑袍笑气修炼者',
    spriteId: 'xx_jiejie',
    kind: 'normal',
    world: 'world_xiuxian',
    base: { hp: 55, atk: 9, def: 5, spd: 8 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '桀桀桀',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'crit_down', chance: 0.25, text: '被笑到破防！暴击 -20%' },
    },
    trait: '命中时 25% 概率施加「心态崩了」：暴击 -20%，持续 6 秒',
    intro: '裹着不太合身的黑袍，躲在阴影里发出魔修标配笑声：「桀桀桀——」笑到一半被自己呛到，咳了半分钟。',
    quotes: [
      '「桀桀桀，你的道心由我来碎」',
      '「本座潜伏百年，就为今日……桀桀，你先别走啊」',
      '「魔修也要讲排面，我这袍子是九手货」',
      '「怕了吗？怕了就直说，我等这句话等很久了」',
    ],
    defeatLine: '魔修倒下前还在笑：「桀桀……其实我是散修，伪装的……」',
    midLine: '「你居然不怕我？那我把音量调到最大：桀桀桀桀桀！！」',
    gold: [8, 17],
    codexLine: '杀伤力不在魔功在笑声：它一开口，你的暴击先碎了。',
  },
  {
    id: 'xx_tianlei',
    name: '小天雷',
    title: '天道外包执法单位',
    spriteId: 'xx_tianlei',
    kind: 'normal',
    world: 'world_xiuxian',
    base: { hp: 40, atk: 9, def: 1, spd: 12 },
    crit: 0.08,
    critDmg: 1.5,
    skillName: '劈你',
    behavior: { pattern: 'double3' },
    trait: '每第 3 次行动连击 2 次',
    intro: '一朵只有脸盆大的乌云，营业十分敬业，专劈挡路的行人。雷声很大，电量很少。',
    quotes: [
      '「咔嚓！（翻译：站住）」',
      '「天道有轮回，劈你不用理由」',
      '「本次渡劫服务由天道提供，不接受投诉」',
      '「再往前走一步试试？我就劈一下下」',
    ],
    defeatLine: '小天雷散成几缕白云，飘走前还尴尬地闪了一下，像脚趾抠出了三室一厅。',
    midLine: '「你居然还没被劈服？那我放大招了：咔嚓！咔嚓！」',
    gold: [8, 17],
    codexLine: '天道的雷也要看电量，它的电量明显不太行。',
  },
  {
    id: 'xx_zhangmen',
    name: '画饼掌门',
    title: '宗门首席大饼官',
    spriteId: 'xx_zhangmen',
    kind: 'normal',
    world: 'world_xiuxian',
    base: { hp: 52, atk: 9, def: 4, spd: 7 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '灌顶大饼',
    behavior: {
      pattern: 'heal3',
      onHitDebuff: { id: 'atk_down', chance: 0.25, text: '被画饼噎住！攻击 -15%' },
    },
    trait: '每第 3 次行动回复 10% 生命，命中时 25% 概率施加「道心受挫」：攻击 -15%，持续 6 秒',
    intro: '白发白须，仙风道骨，一张嘴全是「你我有缘」「将来掌门之位非你莫属」。说完转身就让你去后山砍柴。',
    quotes: [
      '「你我有缘，这枚饼……哦不，这枚丹就赐你了」',
      '「好好干，将来掌门之位就是你的」',
      '「吃苦是福，福报在飞升之后兑现」',
      '「别的宗门灵石是多是多，但咱们有情怀」',
    ],
    defeatLine: '掌门倒下时，怀里掉出一叠空头承诺，全是没兑现的「将来」。',
    midLine: '「年轻人，我看你骨骼清奇——先把这架打完，将来好处少不了你的！」',
    gold: [8, 17],
    codexLine: '他的饼比丹药管用：吃饼七分饱，干活的劲头十二分。',
  },
  {
    id: 'xx_feijian',
    name: '回旋镖飞剑',
    title: '出门就后悔的剑修',
    spriteId: 'xx_feijian',
    kind: 'normal',
    world: 'world_xiuxian',
    base: { hp: 46, atk: 10, def: 2, spd: 8 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '回旋斩',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'spd_down', chance: 0.25, text: '被飞剑缠上！速度 -25%' },
    },
    trait: '命中时 25% 概率施加「拖泥带水」：速度 -25%，持续 6 秒',
    intro: '一柄非常恋家的飞剑，飞出去必回来，回来还要再出去，主打一个舍不得。被它蹭到的人浑身发沉，像贴了一张「派送延迟」。',
    quotes: [
      '「我走了……我又回来了」',
      '「本剑的原则：出手必回，回手必出」',
      '「剑修的浪漫，就是永远在往返的路上」',
      '「别追我，我自己会回来的——哎，怎么又飞出去了」',
    ],
    defeatLine: '飞剑「当啷」落地，插在原地不肯走，像个闹脾气的小孩。',
    midLine: '「你以为躲得开？我可是会回来的……剑！我会回来的剑！」',
    gold: [8, 17],
    codexLine: '别的剑追求一往无前，它把自己练成了来回通勤。',
  },
  {
    id: 'xx_boss_leijie',
    name: '天道 KPI 雷劫・合体期老祖',
    title: '位面 Boss · 渡劫现场监工',
    spriteId: 'xx_boss_leijie',
    kind: 'boss',
    world: 'world_xiuxian',
    base: { hp: 1040, atk: 46, def: 15, spd: 11 },
    crit: 0.12,
    critDmg: 1.7,
    skillName: 'KPI 九重雷',
    behavior: {
      pattern: 'boss_nuke4',
      onHitDebuff: { id: 'crit_down', chance: 0.2, text: '绩效考核不合格！暴击 -20%' },
    },
    trait: '每第 4 次行动释放「天道绩效考核」（180% 伤害）并回复 6% 生命；命中时 20% 概率施加「道心受挫」：暴击 -20%',
    intro: '九重雷云在天上排成表格状，雷云下坐着一位合体期老祖，掐诀掐得像在按计算器。「别紧张，」他说，「就当一次季度考核。」',
    quotes: [
      '「天道考核现在开始，请各位保持安静」',
      '「你的渡劫进度落后了，注意优化」',
      '「雷劫不是针对你，是针对所有不肯上进的人」',
      '「劈完这一轮还有下一轮，天道明年也要增长」',
    ],
    defeatLine: '雷云散成一地碎光，老祖掐诀的手停在半空：「考核结果……你竟然通过了？」',
    midLine: '「季度考核进行到一半！你的表现嘛……嗯，先劈为敬。」',
    gold: [80, 120],
    codexLine: '天道也要做增长，雷劫就是它的季度绩效面谈。',
  },

  // ==================== 位面三：异世界（world_isekai） ====================
  {
    id: 'ik_slime',
    name: '会喊皮哟的史莱姆',
    title: '新手村吉祥物',
    spriteId: 'ik_slime',
    kind: 'normal',
    world: 'world_isekai',
    base: { hp: 50, atk: 9, def: 2, spd: 8 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '皮哟撞击',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'spd_down', chance: 0.25, text: '被黏液糊住！速度 -25%' },
    },
    trait: '命中时 25% 概率施加「黏住了」：速度 -25%，持续 6 秒',
    intro: '果冻质感的圆球，每次蹦跳都发出标准发音「皮哟！」。攻击力约等于零，但粘到鞋上非常难甩。',
    quotes: [
      '「皮哟！」',
      '「皮哟皮哟！（翻译：你好）」',
      '「皮哟——？（翻译：要打架吗）」',
      '「皮、皮哟……（翻译：我尽力了）」',
    ],
    defeatLine: '史莱姆「皮哟」了最后一声，化作一滩亮晶晶的水渍，还在冒泡泡。',
    midLine: '「皮哟！！（翻译：我才不会认输，虽然我确实快不行了）」',
    gold: [8, 17],
    codexLine: '异世界战力的地板，叫声萌度的天花板。',
  },
  {
    id: 'ik_goblin',
    name: '会写周报的哥布林',
    title: '哥布林部落文档担当',
    spriteId: 'ik_goblin',
    kind: 'normal',
    world: 'world_isekai',
    base: { hp: 46, atk: 10, def: 2, spd: 9 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '周报突袭',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'atk_down', chance: 0.25, text: '被周报洗脑！攻击 -15%' },
    },
    trait: '命中时 25% 概率施加「本周白干」：攻击 -15%，持续 6 秒',
    intro: '别的哥布林抢钱抢粮，它抢你的时间：先递上一份《本周讨伐活动复盘》，再趁你阅读的时候偷袭。',
    quotes: [
      '「本周 KPI：讨伐冒险者 2 名，目前进度 0」',
      '「打我可以，先在这份复盘上签个字」',
      '「部落要发展，必须做数据沉淀」',
      '「上周的抓人计划又延期了，主要卡在排期」',
    ],
    defeatLine: '哥布林倒下前，坚持把《本次战败复盘》写完并归档。',
    midLine: '「等一下！这场架打完，你得帮我在复盘里补一句『亮点』！」',
    gold: [8, 17],
    codexLine: '哥布林里唯一会写文档的，也因此成了部落最讨厌的哥布林。',
  },
  {
    id: 'ik_mimic',
    name: '宝箱怪',
    title: '开箱瞬间幻灭器',
    spriteId: 'ik_mimic',
    kind: 'normal',
    world: 'world_isekai',
    base: { hp: 56, atk: 10, def: 5, spd: 8 },
    crit: 0.08,
    critDmg: 1.5,
    skillName: '惊喜咬合',
    behavior: { pattern: 'double3' },
    trait: '每第 3 次行动连击 2 次',
    intro: '一只伪装成宝箱的舌头怪，箱盖上贴着「谢惠顾」。你以为是欧皇附体，它以为是干饭时间。',
    quotes: [
      '「开箱啊？来，里面全是好东西（咂嘴）」',
      '「恭喜您，获得：我本人」',
      '「别看标签，看我，我是限时掉落」',
      '「上一批冒险者的手套，还合身吗？」',
    ],
    defeatLine: '宝箱怪合上盖子，里面滚出三枚铜币和一张「下次一定」。',
    midLine: '「草（一种植物），居然没把你咬哭？那我换个姿势再咬！」',
    gold: [8, 17],
    codexLine: '它不是藏在宝箱里的怪，它就是「宝箱」这个概念本身的骗局。',
  },
  {
    id: 'ik_chuuni',
    name: '中二魔王军干部',
    title: '右眼封印着（自称）邪龙',
    spriteId: 'ik_chuuni',
    kind: 'normal',
    world: 'world_isekai',
    base: { hp: 48, atk: 11, def: 2, spd: 10 },
    crit: 0.1,
    critDmg: 1.6,
    skillName: '邪王真燃烧',
    behavior: { pattern: 'stack_atk' },
    trait: '每次行动后攻击 +10%，最多叠加 5 层',
    intro: '身披不合时宜的黑斗篷，右眼缠着绷带，出场自带自报家门的诗朗诵。越打越上头，招式名越念越长。',
    quotes: [
      '「吾之右眼已然躁动……你，有感吗？」',
      '「此技名为『终焉・漆黑・课外辅导』！」',
      '「凡人岂能理解吾之设定集」',
      '「记下来，我出招的时候要念完整招式名」',
    ],
    defeatLine: '干部倒下时绷带松了，右眼里什么都没有，只有一块没撕干净的贴纸。',
    midLine: '「事到如今，吾只好解开封印——喂，你别笑！解封真的很痛的！」',
    gold: [8, 17],
    codexLine: '中二病不伤害任何人，除了他自己的招式名长度上限。',
  },
  {
    id: 'ik_creditor',
    name: '女神的债主',
    title: '持证上门讨债',
    spriteId: 'ik_creditor',
    kind: 'normal',
    world: 'world_isekai',
    base: { hp: 60, atk: 9, def: 6, spd: 7 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '账单拍脸',
    behavior: {
      pattern: 'basic',
      onHitDebuff: { id: 'crit_down', chance: 0.25, text: '被账单砸晕！暴击 -20%' },
    },
    trait: '命中时 25% 概率施加「心态崩了」：暴击 -20%，持续 6 秒',
    intro: '围裙外面套西装的大姐，腋下夹着账本，密密麻麻记着某位女神欠的装备钱、酒钱和「召唤费」。',
    quotes: [
      '「女神跑得了，账跑不了」',
      '「今天还不上，我就住你背包里」',
      '「分期也行，利息按异世界基准利率算」',
      '「别装死，装死也要还钱」',
    ],
    defeatLine: '债主大姐收起账本：「行吧，这笔先记着，跑得了和尚跑不了庙。」',
    midLine: '「小伙子挺能扛啊？要不这样，你来替女神还，我给你打个折。」',
    gold: [8, 17],
    codexLine: '女神的勇者召唤套餐，尾款至今未结。',
  },
  {
    id: 'ik_dragon',
    name: '拒绝被屠的龙',
    title: '主张坐下来谈的古龙',
    spriteId: 'ik_dragon',
    kind: 'normal',
    world: 'world_isekai',
    base: { hp: 64, atk: 10, def: 5, spd: 6 },
    crit: 0.05,
    critDmg: 1.5,
    skillName: '旧时代吐息',
    behavior: {
      pattern: 'heal3',
      onHitDebuff: { id: 'pollution', chance: 0.3, text: '被旧时代吐息熏到！精神污染' },
    },
    trait: '每第 3 次行动回复 10% 生命，命中时 30% 概率施加「精神污染」：持续掉血 3 秒',
    intro: '一条抱着《劳资纠纷调解手册》的古龙，坚决反对被屠，主张双方坐下来谈。谈崩了，就吐你一脸旧时代的火。',
    quotes: [
      '「屠龙是旧时代的陋习，我们要向前看」',
      '「先谈判，谈崩了再吐火，流程不能乱」',
      '「我这把年纪了，屠我一点好处都没有」',
      '「你的剑很锋利，但我的合同更锋利」',
    ],
    defeatLine: '古龙缓缓趴下，把调解手册翻到最后一页：「本次调解，宣告失败。」',
    midLine: '「年轻人，冷静！要不各退一步：你别屠了，我别喷了？」',
    gold: [8, 17],
    codexLine: '第一条看懂时代趋势的龙：打不过冒险者，还打不过律师吗。',
  },
  {
    id: 'ik_boss_maou',
    name: '社恐宅男大魔王',
    title: '位面 Boss · 不想营业的终焉之影',
    spriteId: 'ik_boss_maou',
    kind: 'boss',
    world: 'world_isekai',
    base: { hp: 1080, atk: 47, def: 15, spd: 11 },
    crit: 0.12,
    critDmg: 1.7,
    skillName: '宅居终焉炮',
    behavior: {
      pattern: 'boss_nuke4',
      onHitDebuff: { id: 'spd_down', chance: 0.2, text: '被终焉威压镇住！速度 -20%' },
    },
    trait: '每第 4 次行动释放「别过来啊！」（180% 伤害）并回复 6% 生命；命中时 20% 概率施加「黏住了」：速度 -20%',
    intro: '魔王城最深处，一团裹着被子的黑影从电竞椅上缓缓升起，屏幕还亮着暂停的游戏。「那个……你有预约吗？没有的话，能不能……明天再来？」',
    quotes: [
      '「能、能不能别打上来，我可以给你开会员」',
      '「魔王这个岗位，真的有人自愿应聘吗」',
      '「勇者每年都来，你们能不能排个班」',
      '「我不是怕你，我是怕社交，这是两回事」',
    ],
    defeatLine: '大魔王缩回被子里，发出闷声的宣言：「今天……就先休战到这里……晚安。」',
    midLine: '「你、你别过来啊！这招我是没练熟，但威力是认真的！」',
    gold: [80, 120],
    codexLine: '他征服世界的动机至今成谜，最大嫌疑是想让全世界都别来敲门。',
  },
  // v2.0 三大新位面：早八校园 / 草台三国 / 规则怪谈（21 只）
  ...ENEMIES_V2,
  // v3.0 四大新位面：大厂冷宫 / 核平废土 / 义体欠费区 / 黑化童话（28 只）
  ...PALACE_ENEMIES,
  ...APOCALYPSE_ENEMIES,
  ...CYBER_ENEMIES,
  ...FAIRY_ENEMIES,
  // v1.3~v3.0 混沌抽象扩展包：次元裂缝乱入精英怪（world: 'chaos'，仅抽象浓度 = chaos 时 12% 乱入）
  ...CHAOS_ENEMIES,
];

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(LIST.map((e) => [e.id, e]));

export const ALL_ENEMIES: EnemyDef[] = LIST;
export const NORMAL_ENEMIES: EnemyDef[] = LIST.filter((e) => e.kind === 'normal');
/** 默认位面（大厂深渊）的 Boss，兼容旧引用 */
export const BOSS_ENEMY: EnemyDef = ENEMIES['boss_p10'];

export function getEnemy(id: string | null | undefined): EnemyDef | null {
  if (!id) return null;
  return ENEMIES[id] ?? null;
}

/**
 * 位面难度微调（v1.3）：大厂深渊的装备 / 回血体系最强，怪物按比例加码；
 * 修仙界保持基准；异世界略加码；混沌乱入精英（world 'chaos'）三位面共用同一强度。
 */
const WORLD_TUNING: Record<string, { hp: number; atk: number }> = {
  world_corp: { hp: 1.58, atk: 1.58 },
  world_xiuxian: { hp: 1.38, atk: 1.38 },
  world_isekai: { hp: 1.48, atk: 1.48 },
  world_campus: { hp: 1.48, atk: 1.48 },
  world_sanguo: { hp: 1.48, atk: 1.48 },
  world_cthulhu: { hp: 1.34, atk: 1.34 },
  world_palace: { hp: 1.46, atk: 1.46 },
  world_apocalypse: { hp: 1.46, atk: 1.46 },
  world_cyber: { hp: 1.44, atk: 1.44 },
  world_fairy: { hp: 1.39, atk: 1.39 },
  chaos: { hp: 1.0, atk: 1.0 },
};

/** 按楼层与精英标记缩放数值（Boss 数值即最终值，不做楼层缩放） */
export function getEnemyStats(def: EnemyDef, floor: number, isElite = false): EnemyStats {
  if (def.kind === 'boss') {
    return { hp: def.base.hp, atk: def.base.atk, def: def.base.def, spd: def.base.spd, crit: def.crit, critDmg: def.critDmg };
  }
  const f = Math.max(0, floor - 1);
  // v1.3 难度曲线：第 2 / 3 层怪物成长上调（hp +95%/层，atk +65%/层），凡人玩家通关率落在 50%–65%
  const tune = WORLD_TUNING[def.world] ?? WORLD_TUNING.chaos;
  const hpMul = (1 + 0.95 * f) * (isElite ? 1.9 : 1) * tune.hp;
  const atkMul = (1 + 0.65 * f) * (isElite ? 1.3 : 1) * tune.atk;
  return {
    hp: Math.round(def.base.hp * hpMul),
    atk: Math.round(def.base.atk * atkMul),
    def: def.base.def + 4 * f + (isElite ? 3 : 0),
    spd: def.base.spd + f + (isElite ? 1 : 0),
    crit: def.crit + (isElite ? 0.05 : 0),
    critDmg: def.critDmg,
  };
}

/** 随机一句战斗台词 */
export function enemyQuote(def: EnemyDef): string {
  return def.quotes[Math.floor(Math.random() * def.quotes.length)];
}

/** 掉落窝囊费区间（随楼层提升） */
export function enemyGold(def: EnemyDef, floor: number, isElite = false): number {
  const f = Math.max(1, floor);
  const [lo, hi] = def.gold;
  const base = lo + Math.floor(Math.random() * (hi - lo + 1));
  return Math.round(base * (1 + 0.3 * (f - 1)) * (isElite ? 2 : 1));
}

/** 指定位面的普通怪池 */
export function normalEnemiesOfWorld(world: WorldId): EnemyDef[] {
  return LIST.filter((e) => e.world === world && e.kind === 'normal');
}

/** 指定位面的 Boss */
export function bossOfWorld(world: WorldId): EnemyDef {
  const boss = LIST.find((e) => e.world === world && e.kind === 'boss');
  if (!boss) throw new Error(`bossOfWorld: 位面 ${world} 没有配置 Boss`);
  return boss;
}
