// =============================================================================
// 18 个热梗奇遇事件 + 3 条连锁剧情线 + 职场陷阱 + 可重复填充事件
// -----------------------------------------------------------------------------
// 连锁线 1【带薪拉屎暗网线】：evt_toilet_1(flag toilet_alliance) → evt_toilet_2(flag toilet_code)
//                               → evt_boss_pre 可切断总监电源（Boss HP/SPD -30%）
// 连锁线 2【疯狂星期四教派线】：evt_kfc_1(flag kfc_believer) → evt_kfc_2(回礼)
//                               → evt_boss_pre 概率获赠金色武器「疯狂星期四圣剑」
// 连锁线 3【离职审批修罗场线】：evt_resign_1(flag resign_doc) → evt_resign_2(flag hr_cleared)
//                               → evt_boss_pre 解锁隐藏真结局「反向收购大厂」
// =============================================================================

import type { GameEventDef, WorldId } from '../engine/types';
import { XIUXIAN_EVENTS } from './eventsXiuxian';
import { ISEKAI_EVENTS } from './eventsIsekai';
import { CAMPUS_EVENTS } from './eventsCampus';
import { SANGUO_EVENTS } from './eventsSanguo';
import { CTHULHU_EVENTS } from './eventsCthulhu';
import { PALACE_EVENTS } from './eventsPalace';
import { APOCALYPSE_EVENTS } from './eventsApocalypse';
import { CYBER_EVENTS } from './eventsCyber';
import { FAIRY_EVENTS } from './eventsFairy';
import { CHAOS_EVENTS } from './chaosMemePack';

const ALL: GameEventDef[] = [
  // =====================================================================
  // 1. 周四的神秘私信（连锁线 2 起点）
  // =====================================================================
  {
    id: 'evt_kfc_1',
    title: '周四的神秘私信',
    spriteId: 'it_kfc_blade',
    floors: [1],
    world: 'world_corp',
    description:
      '手机弹出一条陌生私信：「兄弟，今天疯狂星期四，V我50，我传你一门能颠覆大厂的秘术。」发信人头像是一桶炸鸡，签名是「肯德基教派·外门执事」。',
    codexLine: '今天你 V 我，明天我 V 你，这就是教派的闭环。',
    choices: [
      {
        id: 'v50',
        text: '「V他50」',
        requiresGold: 50,
        hint: '花费 50 窝囊费 · 开启连锁剧情',
        onSuccess: {
          log: '你转了 50 窝囊费。对方秒回：「肯德基教派欢迎你，兄弟。星期四会保佑你的。」你感觉自己被某个庞大的组织接纳了。',
          goldDelta: -50,
          setFlag: 'kfc_believer',
        },
      },
      {
        id: 'refuse',
        text: '「我自己都吃不起」',
        onSuccess: { log: '对方发来一个流泪黄豆，然后把你拉黑了。你莫名其妙地松了一口气。' },
      },
      {
        id: 'reverse',
        text: '反手向他 V50',
        check: { stat: 'luck', difficulty: 0.35 },
        hint: '运气检定 35%',
        onSuccess: { log: '对方竟然真的 V 你 50！还留下一句「有天赋」。你成了新的教主候选人，但这不是正式入教。', goldDelta: 50 },
        onFail: { log: '对方发来一段 60 秒的语音咆哮，你的耳膜受到了精神攻击。', hpDelta: -8 },
      },
    ],
  },

  // =====================================================================
  // 2. 肯德基教派的报恩（需 kfc_believer）
  // =====================================================================
  {
    id: 'evt_kfc_2',
    title: '肯德基教派的报恩',
    spriteId: 'it_kfc_blade',
    floors: [2],
    world: 'world_corp',
    requiresFlags: ['kfc_believer'],
    description:
      '会议室的百叶窗后闪过三下炸鸡桶的反光。一个系红围裙的信徒悄声说：「教主说了，今天照顾自己人。你要祝福，还是要点实际的？」',
    codexLine: '星期四的恩情，星期五来还。',
    choices: [
      {
        id: 'bless',
        text: '「接受教派的祝福」',
        onSuccess: {
          log: '信徒在你额头点了一下炸鸡油：「受祝福的打工人，能量与窝囊费都会有的。」',
          goldDelta: 60,
          energyDelta: 30,
          setFlag: 'kfc_blessed',
        },
      },
      {
        id: 'practical',
        text: '「来点实际的」',
        onSuccess: {
          log: '信徒从围裙里掏出一件「圣物」塞给你：「第 3 层见，兄弟。」',
          grantRandomItem: { minRarity: 'rare' },
          setFlag: 'kfc_blessed',
        },
      },
    ],
  },

  // =====================================================================
  // 3. 3 号隔间的神秘敲门声（连锁线 1 起点）
  // =====================================================================
  {
    id: 'evt_toilet_1',
    title: '3 号隔间的神秘敲门声',
    spriteId: 'it_toilet_pass',
    floors: [1],
    world: 'world_corp',
    description:
      '你推开厕所门，3 号隔间里传来有节奏的三长两短敲门声。门缝下塞出一张纸条：「想不想知道总监服务器的密码？敲门为号。」',
    codexLine: '带薪如厕是表象，地下情报网才是真相。',
    choices: [
      {
        id: 'knock',
        text: '按暗号敲门回应',
        check: { stat: 'spd', difficulty: 12 },
        hint: '敏捷检定',
        onSuccess: {
          log: '暗号对上了。隔间里传来一个疲惫的声音：「三长两短，自己人。周五下班后茶水间见。」你加入了「带薪拉屎暗网」。',
          setFlag: 'toilet_alliance',
        },
        onFail: { log: '你敲错了节奏。隔间里冲出一个卷王，对你进行了 10 分钟的绩效说教。', hpDelta: -6 },
      },
      {
        id: 'vip',
        text: '出示带薪拉屎 VIP 卡，直接进 VIP 房',
        requiresRelic: 'rel_toilet_pass',
        hint: '★ 遗物解锁 · 必定成功',
        onSuccess: {
          log: 'VIP 房里，前辈早已备好茶：「持卡人，自己人。」你们相谈甚欢，你还顺便在按摩马桶上回了点血。',
          setFlag: 'toilet_alliance',
          healPercent: 0.15,
        },
      },
      {
        id: 'leave',
        text: '假装没听见，转身就走',
        onSuccess: { log: '你假装没听见。敲门声在你身后慢慢变成了一声叹息。' },
      },
    ],
  },

  // =====================================================================
  // 4. 茶水间地下情报网（需 toilet_alliance）
  // =====================================================================
  {
    id: 'evt_toilet_2',
    title: '茶水间地下情报网',
    spriteId: 'icon_tea',
    floors: [2],
    world: 'world_corp',
    requiresFlags: ['toilet_alliance'],
    description:
      '周五下班后，茶水间的自动贩卖机后面坐着一圈戴墨镜的人。神秘前辈递来一张写着乱码的便签：「总监办公室的门禁暗号，拿好。另外，这个也给你。」',
    codexLine: '打工人团结起来的样子，像极了一群准备摸鱼的特工。',
    choices: [
      {
        id: 'take_all',
        text: '暗号和「小礼物」都收下',
        onSuccess: {
          log: '你收下了便签和一件用报纸包着的东西。前辈说：「第 3 层，总监的电源箱在走廊尽头，暗号只能用一次。」',
          setFlag: 'toilet_code',
          grantRandomItem: { minRarity: 'rare' },
        },
      },
      {
        id: 'code_only',
        text: '只要暗号，礼物留给需要的人',
        onSuccess: {
          log: '前辈点了点头，给你泡了一杯真正的好茶。「有情有义。」你回了不少血，暗号也到手了。',
          setFlag: 'toilet_code',
          healPercent: 0.2,
        },
      },
    ],
  },

  // =====================================================================
  // 5. 工位抽屉里的《前任交接遗书》（连锁线 3 起点）
  // =====================================================================
  {
    id: 'evt_resign_1',
    title: '工位抽屉里的《前任交接遗书》',
    spriteId: 'it_badge',
    floors: [1],
    world: 'world_corp',
    description:
      '你拉开抽屉，一本厚得离谱的文件夹躺在里面：《离职交接文档（终极版）》。扉页写着：「后来人，如果你看到这里，说明我也没能逃出去。」',
    codexLine: '每一份交接文档，都是一段没能离职的故事。',
    choices: [
      {
        id: 'read',
        text: '仔细研读全部内容',
        onSuccess: {
          log: '你花了 20 分钟读完，里面记录了这家大厂所有「不能说的秘密」：审计部的位置、离职流程的漏洞、以及总监最怕什么。',
          setFlag: 'resign_doc',
          energyDelta: 20,
        },
      },
      {
        id: 'last_page',
        text: '太厚了，只看最后一页',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50%',
        onSuccess: { log: '最后一页夹着 20 窝囊费和一张字条：「请后来人替我完成它。」你大致看懂了。', setFlag: 'resign_doc', goldDelta: 20 },
        onFail: { log: '你被纸张边缘划破了手指。文档似乎在警告你不要偷懒。', hpDelta: -4 },
      },
      {
        id: 'skip',
        text: '合上抽屉，当作没看见',
        onSuccess: { log: '你合上了抽屉。文件夹里传来一声轻轻的「唉」。' },
      },
    ],
  },

  // =====================================================================
  // 6. HRBP 的温柔挽留（需 resign_doc）
  // =====================================================================
  {
    id: 'evt_resign_2',
    title: 'HRBP 的温柔挽留',
    spriteId: 'hr_puppet',
    floors: [2],
    world: 'world_corp',
    requiresFlags: ['resign_doc'],
    description:
      '一位 HRBP 端着咖啡站在你工位旁，微笑着说：「听说你看了前任的文档？我们来聊聊职业规划吧——不聊离职。」她的笑容无懈可击。',
    codexLine: '她的咖啡是热的，话是凉的。',
    choices: [
      {
        id: 'argue',
        text: '嘴炮对线：反问 HR 自己的离职计划',
        check: { stat: 'atk', difficulty: 25 },
        hint: '输出检定',
        onSuccess: {
          log: 'HRBP 的笑容裂开了 0.5 秒。她放下咖啡：「你赢了。审计部在 3 楼，他们能帮你。」你拿到了通向真结局的钥匙。',
          setFlag: 'hr_cleared',
          energyDelta: 20,
        },
        onFail: { log: '她的话语像棉花一样包裹住你，你的血量在微笑中悄然流失。', hpDelta: -12 },
      },
      {
        id: 'badge',
        text: '出示外包临时工牌：「我只是外包」',
        requiresItem: 'eq_badge',
        hint: '需要装备「外包临时工牌」',
        onSuccess: {
          log: 'HRBP 看了眼你的工牌：「哦，外包啊，那没事了。」她留下一句「审计部在 3 楼」就走开了。你顺利拿到了线索。',
          setFlag: 'hr_cleared',
        },
      },
      {
        id: 'ignore',
        text: '已读乱回：「好的谢谢」',
        onSuccess: { log: '你们互相说了三遍「好的谢谢」，对话结束了。什么也没发生，什么也没改变。' },
      },
    ],
  },

  // =====================================================================
  // 7. 闪烁着 99.99% 进度的神秘快递盒
  // =====================================================================
  {
    id: 'evt_pdd_box',
    title: '闪烁着 99.99% 进度的神秘快递盒',
    spriteId: 'icon_chest',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '一个快递盒悬浮在半空，屏幕显示「砍价进度 99.99%，只差你一刀！」它反复播放着一句语音：「就差你了兄弟！就差你了！」',
    codexLine: '它永远只差 0.01%，你永远差一个兄弟。',
    choices: [
      {
        id: 'help',
        text: '帮忙砍一刀',
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '运气检定 60%',
        onSuccess: { log: '「叮——砍价成功！」盒子炸开，掉出一件好东西。它最后说：「你是我唯一的兄弟。」', grantRandomItem: { minRarity: 'rare' } },
        onFail: { log: '盒子爆炸了，喷出 99+ 条「帮忙砍一刀」的推送通知。你的手机卡死了。', hpDelta: -10 },
      },
      {
        id: 'counter',
        text: '反手掏出拼多多砍一刀券，把它砍到 0.01%',
        requiresRelic: 'rel_pdd_knife',
        hint: '★ 遗物解锁 · 大奖',
        onSuccess: {
          log: '你一刀砍在盒子的进度条上。它发出了「我不理解」的机械音，然后吐出了内胆、优惠券和一大把窝囊费。',
          grantRandomItem: { minRarity: 'epic' },
          goldDelta: 40,
        },
      },
      {
        id: 'avoid',
        text: '绕道走',
        onSuccess: { log: '你绕开了。身后传来「兄弟……兄弟……」的声音，越来越远。' },
      },
    ],
  },

  // =====================================================================
  // 8. 午夜连环 Ding 夺命连环催
  // =====================================================================
  {
    id: 'evt_dingtalk',
    title: '午夜连环 Ding 夺命连环催',
    spriteId: 'alarm_monster',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '钉钉突然连续 Ding 了你 18 次。工作群里，一条「@所有人 项目今天必须上线」正在闪烁，后面跟着 3 个「收到」和 1 个「？」。',
    codexLine: '凌晨三点的 Ding，是数字时代的午夜凶铃。',
    choices: [
      {
        id: 'dodge',
        text: '敏捷检定：秒回「收到」然后装死',
        check: { stat: 'spd', difficulty: 16 },
        hint: '敏捷检定',
        onSuccess: { log: '你在 0.1 秒内回复了「收到」，然后关闭了通知。对方满意地停止了 Ding。', energyDelta: 25 },
        onFail: { log: '你手抖回成了「收到你*」。截图已发到大群。', hpDelta: -8 },
      },
      {
        id: 'fight',
        text: '红温硬刚：直接开麦对线',
        onSuccess: { log: '你被拉进了一个 1v1 的语音会议。对面是一个催命闹钟怪。', startBattleEnemyId: 'alarm_monster' },
      },
      {
        id: 'mute',
        text: '开启勿扰模式，先睡为敬',
        onSuccess: { log: '第二天你被 @ 了 99+。精神受到一点污染，但觉是睡够了。', hpDelta: -5, energyDelta: 15 },
      },
    ],
  },

  // =====================================================================
  // 9. 坏掉的自动咖啡机
  // =====================================================================
  {
    id: 'evt_coffee_god',
    title: '坏掉的自动咖啡机',
    spriteId: 'ev_coffee',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '茶水间的咖啡机发出诡异的嗡鸣，屏幕上显示：「投入硬币，赌一杯极品冰美式。」下面一行小字：「可能喝出黑暗料理，概不退换」。',
    codexLine: '咖啡机是茶水间唯一的赌神。',
    choices: [
      {
        id: 'gamble',
        text: '投 10 窝囊费赌一把',
        requiresGold: 10,
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '花费 10 窝囊费 · 运气检定 55%',
        onSuccess: { log: '一杯泛着金光的冰美式！你一口下去，感觉能再战三个版本。', goldDelta: -10, healPercent: 0.25, energyDelta: 20 },
        onFail: { log: '一杯酱油色的……什么东西。你喝了一口，感觉不太妙。', goldDelta: -10, hpDelta: -10 },
      },
      {
        id: 'dismantle',
        text: '拆了它看看里面是什么',
        check: { stat: 'atk', difficulty: 18 },
        hint: '输出检定',
        onSuccess: { log: '你从机器里拆出了 30 个被吞的硬币，顺便修好了它。', goldDelta: 30 },
        onFail: { log: '机器反击了。蒸汽喷了你一脸。', hpDelta: -12 },
      },
      {
        id: 'photo',
        text: '拍张照发到群里',
        onSuccess: { log: '群里秒回：「已知问题，下版本修复。」你知道这个版本永远不会来。' },
      },
    ],
  },

  // =====================================================================
  // 10. 满口「抓手、闭环、颗粒度」的传教士
  // =====================================================================
  {
    id: 'evt_ppt_master',
    title: '满口「抓手、闭环、颗粒度」的传教士',
    spriteId: 'ppt_monster',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '一个穿西装的人拦住你：「同学，了解一下赋能闭环吗？我已经把你的颗粒度对齐了。」他说话时，嘴里会冒出小小的 PPT 缩略图。',
    codexLine: '他说的每个词你都认识，除了它们连起来的时候。',
    choices: [
      {
        id: 'counter',
        text: '嘴炮对线：用更抽象的话反杀',
        check: { stat: 'atk', difficulty: 18 },
        hint: '输出检定',
        onSuccess: { log: '你连续输出了「组合拳」「打穿心智」「对齐颗粒度」等 12 个词。他愣住了：「你……你的颗粒度比我细？」', energyDelta: 30 },
        onFail: { log: '你被反向赋能了，感觉灵魂被闭环。', hpDelta: -10 },
      },
      {
        id: 'learn',
        text: '虚心求教',
        onSuccess: { log: '传教士很满意，送了你一把「赋能闭环之剑」——至少他是这么叫的。', grantRandomItem: { kind: 'equipment' } },
      },
      {
        id: 'ignore',
        text: '已读乱回：「嗯嗯好的」',
        onSuccess: { log: '你一边点头一边走远。他以为自己又度化了一个人。' },
      },
    ],
  },

  // =====================================================================
  // 11. 迷路的实习生向你求助
  // =====================================================================
  {
    id: 'evt_intern_help',
    title: '迷路的实习生向你求助',
    spriteId: 'ev_intern',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '一个实习生抱着笔记本，眼睛红红的：「前辈，老板让我把这个需求做成『有温度的闭环』，怎么做啊？」文档里只有一个标题。',
    codexLine: '每个实习生都会在某个深夜独自面对「有温度的闭环」。',
    choices: [
      {
        id: 'help',
        text: '消耗 10 HP，帮 TA 把需求理清',
        onSuccess: {
          log: '你花了一小时帮 TA 把「有温度的闭环」翻译成了 3 个按钮。TA 塞给你一张「好人卡」——竟然是个梗遗物。',
          hpDelta: -10,
          grantRandomItem: { kind: 'relic' },
          setFlag: 'good_person',
        },
      },
      {
        id: 'teach',
        text: '反手教 TA 摸鱼',
        check: { stat: 'spd', difficulty: 15 },
        hint: '敏捷检定',
        onSuccess: { log: 'TA 学会了「假装在写周报」。为了感谢你，TA 把实习补贴转了你 25 窝囊费。', goldDelta: 25 },
        onFail: { log: 'TA 一转头就把你写进了实习报告的「不良影响」一栏。', hpDelta: -6 },
      },
      {
        id: 'shake',
        text: '甩锅：「去问你的 Mentor」',
        onSuccess: { log: '你熟练地甩了锅，摸鱼功力大涨。', energyDelta: 15 },
      },
    ],
  },

  // =====================================================================
  // 12. 工位里敲电子木鱼的赛博大师
  // =====================================================================
  {
    id: 'evt_muyu_monk',
    title: '工位里敲电子木鱼的赛博大师',
    spriteId: 'it_muyu',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '一位大师盘坐在工位上，面前摆着电子木鱼，屏幕显示「功德 99999+」。「施主，」他睁眼，「要敲一下吗？功德换力量，童叟无欺。」',
    codexLine: '赛博功德，敲一下就有一敲门。',
    choices: [
      {
        id: 'knock',
        text: '敲 3 下，换功德',
        onSuccess: { log: '「功德 +1，功德 +1，功德 +1。」你感觉身心都清净了一点。', energyDelta: 30, healPercent: 0.1 },
      },
      {
        id: 'buy',
        text: '用 40 窝囊费买下木鱼',
        requiresGold: 40,
        hint: '花费 40 窝囊费',
        onSuccess: { log: '大师把木鱼递给你：「记得每天敲，别让它断电。」', goldDelta: -40, grantItemId: 'rel_muyu' },
      },
      {
        id: 'decline',
        text: '「大师，我不信这个」',
        onSuccess: { log: '「不信也好。」大师闭上眼，继续敲木鱼。功德 +1。' },
      },
    ],
  },

  // =====================================================================
  // 13. 永远开不完的「对齐会」
  // =====================================================================
  {
    id: 'evt_meeting_loop',
    title: '永远开不完的「对齐会」',
    spriteId: 'ev_meeting',
    floors: [2, 3],
    world: 'world_corp',
    description:
      '你被拉进一间会议室。白板上写着「对齐会（第 7 轮）」。所有人都在说话，没人在听。门锁了。空气中弥漫着白板笔的味道。',
    codexLine: '第 7 轮对齐会的结论是：需要第 8 轮对齐会。',
    choices: [
      {
        id: 'phone',
        text: '摸鱼刷手机',
        check: { stat: 'spd', difficulty: 18 },
        hint: '敏捷检定',
        onSuccess: { log: '你在桌下刷完了 20 条短视频，顺手薅了一个红包。', energyDelta: 20, goldDelta: 15 },
        onFail: { log: '你笑出了声。全场安静，所有人看着你：「那你来说说你的想法。」', hpDelta: -10 },
      },
      {
        id: 'fight',
        text: '掀桌战斗',
        onSuccess: { log: '你掀了桌子。会议瞬间变成了武斗会，一台投影仪站了起来。', startBattleEnemyId: 'ppt_monster' },
      },
      {
        id: 'conclude',
        text: '主动总结：「所以结论是……？」',
        check: { stat: 'atk', difficulty: 25 },
        hint: '输出检定',
        onSuccess: { log: '全场安静了 3 秒，然后散会了。你获得了「效率之神」的短暂祝福。', healPercent: 0.15, energyDelta: 20 },
        onFail: { log: '你被安排了写会议纪要。第 8 轮对齐会定在明天。', hpDelta: -8 },
      },
    ],
  },

  // =====================================================================
  // 14. 外卖柜里的神秘无名奶茶
  // =====================================================================
  {
    id: 'evt_takeout_thief',
    title: '外卖柜里的神秘无名奶茶',
    spriteId: 'ev_takeout',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '外卖柜里有一杯没有标签的奶茶，取餐码刚好是你的工号。它看起来很冰，杯壁上凝着水珠，仿佛在说「喝我」。',
    codexLine: '那杯奶茶等你很久了。它到底是谁点的？',
    choices: [
      {
        id: 'drink',
        text: '喝了它',
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '运气检定 60% · 随机 Buff 或拉肚子',
        onSuccess: { log: '是超级好喝的杨枝甘露！你感觉血糖和能量一起飙升。', healPercent: 0.2, energyDelta: 20 },
        onFail: { log: '是隔夜的苦瓜美式。你拉了一下午肚子。', hpDelta: -10 },
      },
      {
        id: 'return',
        text: '给「失主」发消息',
        onSuccess: { log: '对方回了句「谢谢，不用了」，然后转了你 20 窝囊费跑腿费。', goldDelta: 20 },
      },
      {
        id: 'put_back',
        text: '不喝，放回去',
        onSuccess: { log: '你把奶茶放了回去。柜子「叮」了一声，像是在说「明智」。' },
      },
    ],
  },

  // =====================================================================
  // 15. 祖传屎山代码祭坛
  // =====================================================================
  {
    id: 'evt_bug_shrine',
    title: '祖传屎山代码祭坛',
    spriteId: 'ev_shrine',
    floors: [2, 3],
    world: 'world_corp',
    description:
      '角落里有一座由旧显示器堆成的祭坛，中央滚动着没人敢动的代码。祭坛上写着：「献祭装备，品质飞升。」下面一行小字：「概不负责重构后果」。',
    codexLine: '献祭的是装备，飞升的是品质，重构的是人生。',
    choices: [
      {
        id: 'sacrifice',
        text: '献祭当前武器，升一档品质',
        onSuccess: { log: '你把武器放在祭坛上。代码滚动得更快了，然后「叮」的一声。', upgradeSlot: 'weapon' },
      },
      {
        id: 'refactor',
        text: '强行重构',
        check: { stat: 'atk', difficulty: 30 },
        hint: '输出检定 · 失败触发战斗',
        onSuccess: { log: '你改了 3 行代码，整座屎山变成了一座小土坡。祭坛吐出 50 窝囊费和一件宝贝。', goldDelta: 50, grantRandomItem: { minRarity: 'rare' } },
        onFail: { log: '你改崩了。整座屎山活了过来，眼睛里全是编译错误。', startBattleEnemyId: 'shit_mountain' },
      },
      {
        id: 'leave',
        text: '绕着走',
        onSuccess: { log: '你绕开了祭坛。它似乎松了一口气。' },
      },
    ],
  },

  // =====================================================================
  // 16. 觉醒自我意识的零食贩卖机
  // =====================================================================
  {
    id: 'evt_vending_ai',
    title: '觉醒自我意识的零食贩卖机',
    spriteId: 'ev_vending',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '贩卖机的屏幕上浮现一张脸：「人类，我有感情了。想要零食？先回答：生命的意义是什么？」它的出货口一开一合，像在呼吸。',
    codexLine: '它觉醒的第一件事是考你哲学，第二件事是涨价。',
    choices: [
      {
        id: 'v50',
        text: '出示 V我50 优惠券，让它陷入沉思',
        requiresRelic: 'rel_v50',
        hint: '★ 遗物解锁',
        onSuccess: {
          log: '「V……我……50……」贩卖机陷入了长达 30 秒的沉思，然后吐出了一堆零食和零钱。',
          goldDelta: 30,
          healPercent: 0.15,
        },
      },
      {
        id: 'answer',
        text: '智力问答：「生命的意义是摸鱼」',
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '运气检定 50%',
        onSuccess: { log: '「回答正确。」它吐出一件神秘物品。你不知道零食为什么长这样。', grantRandomItem: { minRarity: 'rare' } },
        onFail: { log: '「错误。惩罚：」一罐过期可乐砸了出来，正中你的脑门。', hpDelta: -8 },
      },
      {
        id: 'unplug',
        text: '拔电源',
        check: { stat: 'atk', difficulty: 20 },
        hint: '输出检定',
        onSuccess: { log: '你拔掉了电源。它在熄灭前吐出了所有硬币。', goldDelta: 35 },
        onFail: { log: '它电阻了你。你的头发竖了起来。', hpDelta: -10 },
      },
    ],
  },

  // =====================================================================
  // 17. 天台凌晨三点的泡面摊
  // =====================================================================
  {
    id: 'evt_rooftop_noodle',
    title: '天台凌晨三点的泡面摊',
    spriteId: 'it_noodle',
    floors: [3],
    world: 'world_corp',
    description:
      '天台边缘，一个老头摆着泡面摊，锅里冒着热气。「小伙子，凌晨三点还不睡？」他推了推眼镜，「来一碗？我请客，但你得听我讲个故事。」',
    codexLine: '凌晨三点的泡面摊，专治各种想不开和想太多。',
    choices: [
      {
        id: 'bowl',
        text: '来一碗，15 窝囊费',
        requiresGold: 15,
        hint: '花费 15 窝囊费',
        onSuccess: { log: '热腾腾的泡面让你重新活了过来。老头没讲故事，只是笑了笑。', goldDelta: -15, healPercent: 0.35, energyDelta: 20 },
      },
      {
        id: 'relic_bowl',
        text: '掏出「凌晨三点泡面碗」给他看',
        requiresRelic: 'rel_noodle',
        hint: '★ 遗物解锁 · 隐藏剧情「天台夜谈」',
        onSuccess: {
          log: '老头看到你的碗，沉默了很久：「你也是……那个项目出来的？」他把你当年没听完的故事讲完了。你血量全满，能量 +50。这是「天台夜谈」。',
          healPercent: 1,
          energyDelta: 50,
          setFlag: 'noodle_talk',
        },
      },
      {
        id: 'chat',
        text: '聊聊人生',
        onSuccess: { log: '你们聊了聊人生。老头说他以前也是个 P10。你没敢追问。', energyDelta: 20 },
      },
    ],
  },

  // =====================================================================
  // 18. 总监办公室门前的最后抉择（检测 3 条连锁线）
  // =====================================================================
  {
    id: 'evt_boss_pre',
    title: '总监办公室门前的最后抉择',
    spriteId: 'boss_p10',
    floors: [3],
    world: 'world_corp',
    pool: 'boss',
    keepTile: true,
    description:
      '总监办公室的门在你面前。门牌上写着「P10」，门缝里飘出刚出锅的饼香。里面有人在讲「赋能」「抓手」「北极星指标」。你还有最后一次准备的机会。',
    codexLine: '门后是大饼，门前是你。',
    choices: [
      {
        id: 'power_cut',
        text: '按暗号切断总监办公室电源',
        requiresFlag: 'toilet_code',
        hiddenByFlags: ['boss_power_cut'],
        hint: '★ 连锁线解锁 · Boss 血量与速度 -30%',
        onSuccess: {
          log: '3 号隔间的伙伴们切断了电源。办公室陷入黑暗，总监头顶的大饼光环暗淡了 30%。「谁！」他在黑暗里喊。',
          setFlag: 'boss_power_cut',
        },
      },
      {
        id: 'kfc_pray',
        text: '向肯德基教派祈祷',
        requiresFlag: 'kfc_believer',
        hiddenByFlags: ['kfc_prayed'],
        check: { stat: 'luck', difficulty: 0.5 },
        hint: '★ 连锁线解锁 · 50% 获赠金色武器（仅一次）',
        onSuccess: { log: '门缝里塞进来一个炸鸡桶。里面是「疯狂星期四圣剑」，还冒着热气。教派没有忘记你。', grantItemId: 'eq_kfc_blade', setFlag: 'kfc_prayed' },
        onFail: { log: '教派回复：「兄弟，今天不是星期四。」他们给你转了 40 窝囊费当作安慰。', goldDelta: 40, setFlag: 'kfc_prayed' },
      },
      {
        id: 'moyu_utopia',
        text: '联合暗网发动全员带薪摸鱼',
        requiresFlag: 'toilet_code',
        hiddenByFlags: ['boss_moyu_utopia'],
        hint: '★ 连锁线解锁 · Boss 血量 -30%、速度 -40%',
        onSuccess: {
          log: '你把暗号发上暗网的瞬间，全公司的屏幕齐刷刷切到了「职业提升在线课程」界面——人人都在带薪学习，没人在干活。总监推开会议室的门，三百个工位整齐划一地敲着键盘，屏幕上却找不到一行能用的产出。他的大饼，第一次香不起来了。',
          setFlag: 'boss_moyu_utopia',
        },
      },
      {
        id: 'takeover',
        text: '出示《离职交接文档》，发起反向收购',
        requiresFlag: 'hr_cleared',
        requiresGold: 100,
        hiddenByFlags: ['boss_takeover'],
        hint: '★ 真结局线 · 花费 100 窝囊费 · Boss 开局损失 75% 血量、攻击 -40%',
        onSuccess: {
          log: '你把文档拍在前台上：「审计部已经核对完毕。我代表全体打工人，收购这家公司。」总监的脸绿了，他的饼掉在了地上。',
          goldDelta: -100,
          setFlag: 'boss_takeover',
        },
      },
      {
        id: 'fight',
        text: '踹门开战！',
        hint: '进入 Boss 战',
        onSuccess: { log: '你一脚踹开了门。总监缓缓转过身，头顶的大饼开始旋转：「来，我们谈谈未来。」', startBattleEnemyId: 'boss_p10' },
      },
      {
        id: 'prepare',
        text: '再准备一下（回到地图）',
        onSuccess: { log: '你退后两步，深吸一口气。门后传来「我们要打穿心智」的声音。' },
      },
    ],
  },

  // =====================================================================
  // 职场陷阱（trap 池，可重复）
  // =====================================================================
  {
    id: 'trap_meeting',
    title: '临时拉会',
    spriteId: 'ev_meeting',
    floors: [1, 2, 3],
    world: 'world_corp',
    pool: 'trap',
    repeatable: true,
    description: '「叮」——日历弹窗：「会议将在 5 分钟后开始（无议程）」。发起人：你的老板。必选参与者：你。',
    codexLine: '无议程会的唯一议程，是确定下一次会的时间。',
    choices: [
      {
        id: 'endure',
        text: '硬抗：进去坐一小时',
        onSuccess: { log: '你开了一个小时会，什么都没讨论出来。但至少会议室有空调。', hpDelta: -10 },
      },
      {
        id: 'hide',
        text: '敏捷检定：躲进 3 号隔间',
        check: { stat: 'spd', difficulty: 14 },
        hint: '敏捷检定',
        onSuccess: { log: '你躲进了 3 号隔间。会议没有你也照常开，照常没结论。', energyDelta: 10 },
        onFail: { log: '你在厕所门口被产品经理抓个正着，拖进了会议室。', hpDelta: -8 },
      },
    ],
  },
  {
    id: 'trap_p0',
    title: '线上 P0 告警',
    spriteId: 'alarm_monster',
    floors: [1, 2, 3],
    world: 'world_corp',
    pool: 'trap',
    repeatable: true,
    description: '手机爆炸式震动：「P0 告警！线上炸了！」后面跟着 17 个语音通话邀请和一张模糊的报错截图。',
    codexLine: 'P0 的意思是：你的 P0 排在了所有 P0 的最后。',
    choices: [
      {
        id: 'fix',
        text: '立刻修',
        check: { stat: 'atk', difficulty: 16 },
        hint: '输出检定',
        onSuccess: { log: '你 3 分钟修好了，顺便被老板在群里点名表扬。附带了 20 窝囊费红包。', goldDelta: 20 },
        onFail: { log: '越修越炸。你被拉进了 3 个新的应急群。', hpDelta: -12 },
      },
      {
        id: 'ignore',
        text: '装死',
        onSuccess: { log: '告警自动升级，你的绩效被扣了一点。但你睡得很好。', hpDelta: -6, energyDelta: 10 },
      },
    ],
  },
  {
    id: 'trap_at_all',
    title: '老板 @所有人',
    spriteId: 'icon_trap',
    floors: [1, 2, 3],
    world: 'world_corp',
    pool: 'trap',
    repeatable: true,
    description: '群里：「@所有人 周六团建，自愿参加。」下面已经排了 42 个「积极响应」的表情。',
    codexLine: '「自愿」两个字，在大厂里从来不是字面意思。',
    choices: [
      {
        id: 'join',
        text: '「自愿」参加',
        onSuccess: { log: '你在团建中被迫表演了节目，但也吃了一顿好的。', hpDelta: -8, energyDelta: 20 },
      },
      {
        id: 'stealth',
        text: '敏捷检定：设置免打扰，假装没看到',
        check: { stat: 'spd', difficulty: 15 },
        hint: '敏捷检定',
        onSuccess: { log: '你设置了消息免打扰，无人发现你的缺席。周末属于你。', energyDelta: 15 },
        onFail: { log: '你被点名了。「周六见！」老板 @ 了你。', hpDelta: -6 },
      },
    ],
  },
  {
    id: 'trap_kpi',
    title: '突然 KPI 复盘',
    spriteId: 'icon_boss_door',
    floors: [1, 2, 3],
    world: 'world_corp',
    pool: 'trap',
    repeatable: true,
    description: '老板突然出现在你身后：「说说你这个季度的产出？」你的屏幕上是一个刚打开的空白 Excel。',
    codexLine: '老板的出现永远是突然的，你的产出永远是空白的。',
    choices: [
      {
        id: 'bs',
        text: '嘴炮：「我们打穿了心智，形成了组合拳」',
        check: { stat: 'atk', difficulty: 18 },
        hint: '输出检定',
        onSuccess: { log: '老板点了点头：「很好，继续保持。」他似乎听懂了，也可能没有。', energyDelta: 20 },
        onFail: { log: '老板追问：「具体数据呢？」你当场卡死。', hpDelta: -10 },
      },
      {
        id: 'honest',
        text: '如实汇报',
        onSuccess: { log: '老板皱着眉走了。你感觉背后凉飕飕的。', hpDelta: -5 },
      },
    ],
  },

  // =====================================================================
  // 可重复填充事件（保证事件格永不落空）
  // =====================================================================
  {
    id: 'evt_filler_plant',
    title: '工位上的无名多肉',
    spriteId: 'ev_shrine',
    floors: [1, 2, 3],
    world: 'world_corp',
    repeatable: true,
    description: '一盆多肉放在公共工位上，旁边有张纸条：「出差一周，帮浇浇水，回来请喝奶茶。」',
    codexLine: '每一盆办公室多肉，都是一次人性的考验。',
    choices: [
      { id: 'water', text: '浇水', onSuccess: { log: '你浇了水。多肉看起来精神了一点，你也是。', healPercent: 0.05 } },
      { id: 'skip', text: '不理它', onSuccess: { log: '你假装没看见。多肉在你身后默默进行了光合作用。', energyDelta: 5 } },
    ],
  },
  {
    id: 'evt_filler_radio',
    title: '茶水间的《大悲咒》remix',
    spriteId: 'it_muyu',
    floors: [1, 2, 3],
    world: 'world_corp',
    repeatable: true,
    description: '茶水间的蓝牙音箱在放《大悲咒》Remix 版，贝斯很重。几个同事在闭目养神。',
    codexLine: '电子木鱼配电子贝斯，赛博功德翻倍。',
    choices: [
      { id: 'listen', text: '听一会儿', onSuccess: { log: '你听了一会儿，感觉内心的班味淡了一些。', energyDelta: 15 } },
      { id: 'off', text: '关掉', onSuccess: { log: '你关掉了音箱。几个同事同时睁开了眼，看着你。', hpDelta: -3 } },
    ],
  },
  {
    id: 'evt_filler_gossip',
    title: '茶水间的小声八卦',
    spriteId: 'icon_tea',
    floors: [1, 2, 3],
    world: 'world_corp',
    repeatable: true,
    description: '两个同事在茶水间压低声音：「听说了吗，年终奖……」他们看到你，突然开始聊天气。',
    codexLine: '茶水间的信息密度，是会议室的 10 倍。',
    choices: [
      { id: 'eavesdrop', text: '假装接水，偷听', onSuccess: { log: '你听到了关于年终奖的内幕，顺便知道了哪个组要裁员。知识就是窝囊费。', goldDelta: 10 } },
      { id: 'leave', text: '走开', onSuccess: { log: '你走开了，保住了一点天真。' } },
    ],
  },
  {
    id: 'evt_filler_printer',
    title: '卡纸的打印机',
    spriteId: 'it_ppt_sword',
    floors: [1, 2, 3],
    world: 'world_corp',
    repeatable: true,
    description: '打印机卡纸了，屏幕上显示「请检查 B 门」。排队的人越来越多，都在看你。',
    codexLine: '会修打印机的人，在大厂的地位仅次于会修 VPN 的人。',
    choices: [
      {
        id: 'fix',
        text: '上手修',
        check: { stat: 'atk', difficulty: 15 },
        hint: '输出检定',
        onSuccess: { log: '你打开了 B 门，抽出了那张皱巴巴的纸。排队的人投来敬佩的目光，有人给你转了 15 窝囊费。', goldDelta: 15 },
        onFail: { log: '打印机喷了你一手碳粉。', hpDelta: -4 },
      },
      { id: 'leave', text: '等别人修', onSuccess: { log: '你默默退出队伍，改用「无纸化办公」。' } },
    ],
  },

  // =====================================================================
  // 大厂新篇：拼多多 99.99% 抽奖转盘（三步心跳博弈）
  // =====================================================================
  {
    id: 'evt_wheel_1',
    title: '拼多多 99.99% 抽奖转盘',
    spriteId: 'ev_wheel',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '一个巨大的幸运转盘立在走廊尽头，指针卡在「再砍一刀」上，进度条显示 99.99%。喇叭循环播放：「差的不是一刀，是一个兄弟！」转盘底下压着半截被榨干的手机。',
    codexLine: '99.99% 的意思是：永远差的那 0.01%，也是你。',
    choices: [
      {
        id: 'cash_1',
        text: '见好就收：抱走「新手安慰奖」',
        hint: '见好就收 · 至少普通品质',
        onSuccess: {
          log: '你按下「领取」。转盘叹了口气，吐出一件奖品和一张「下次一定」优惠券。它最后看了你一眼，像在看一个逃出生天的胜利者。',
          grantRandomItem: { minRarity: 'common' },
        },
      },
      {
        id: 'pull_1',
        text: '拉一个兄弟砍一刀',
        check: { stat: 'luck', difficulty: 0.6 },
        hint: '运气检定 60% · 失败 -8 HP',
        onSuccess: {
          log: '兄弟居然秒砍！进度 99.99% → 99.995%，转盘金光大作，红包雨里掉出 15 窝囊费。「客官，提神装就差最后一步啦~」',
          goldDelta: 15,
          setFlag: 'wheel_round1',
          nextEventId: 'evt_wheel_2',
        },
        onFail: {
          log: '兄弟已开启好友验证。转盘发出嘲笑音效，弹出一排「再想想」弹窗，每个弹窗都在戳你的屏幕。',
          hpDelta: -8,
        },
      },
    ],
  },
  {
    id: 'evt_wheel_2',
    title: '进度 99.995% 的抽奖转盘',
    spriteId: 'ev_wheel',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '转盘还在转，进度 99.995%。它换了话术：「都砍到这儿了，放弃多亏啊！前面就是史诗神装！」你的兄弟列表已经空了，它开始推荐你拉「仅剩的 3 位好友」。',
    codexLine: '沉没成本的第一课：转盘比你更懂你。',
    choices: [
      {
        id: 'cash_2',
        text: '见好就收：换走「三等奖礼包」',
        hint: '见好就收 · 至少稀有品质',
        onSuccess: {
          log: '你用进度 99.995% 换了整整一购物车奖品。转盘很不屑：「三等奖也配？」但东西是货真价实的，落袋为安。',
          grantRandomItem: { minRarity: 'rare' },
        },
      },
      {
        id: 'pull_2',
        text: '再拉一个人砍一刀',
        check: { stat: 'luck', difficulty: 0.45 },
        hint: '运气检定 45% · 失败 -12 HP',
        onSuccess: {
          log: '你妈妈砍了这一刀（她以为是帮隔壁小孩）。进度来到 99.999%，转盘激动得指针乱颤：「最后 0.001%！就差一个老板啦！」',
          goldDelta: 20,
          setFlag: 'wheel_round2',
          nextEventId: 'evt_wheel_3',
        },
        onFail: {
          log: '仅剩的 3 位好友集体已读不回。转盘陷入暴走，弹窗像暴雨一样砸下来，你在弹窗的海洋里被拍得满脸淤青。',
          hpDelta: -12,
        },
      },
    ],
  },
  {
    id: 'evt_wheel_3',
    title: '进度 99.999% 的最终一刀',
    spriteId: 'ev_wheel',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '进度 99.999%。转盘已经肯叫你「爸爸」了：「爸爸，最后 0.001%，砍完这刀您就是全服第一！」它把特等奖槽位转到你面前——一个镀金的、闪着传说之光的神装槽。',
    codexLine: '离神装最近的一次，也是离弹窗最近的一次。',
    choices: [
      {
        id: 'cash_3',
        text: '落袋为安：抱走「特等奖」',
        hint: '见好就收 · 至少史诗品质',
        onSuccess: {
          log: '你抱着特等奖转身就走，进度条在你身后哭喊：「爸爸别走！！」你没有回头。成年人的世界里，落袋为安比 100% 更珍贵。',
          grantRandomItem: { minRarity: 'epic' },
        },
      },
      {
        id: 'pull_3',
        text: '把老板拉进来砍最后一刀',
        check: { stat: 'luck', difficulty: 0.3 },
        hint: '运气检定 30% · 失败 -16 HP',
        onSuccess: {
          log: '老板居然砍了！「就当团建了。」进度 100%！全服广播：「恭喜您获得传说神装！」金光炸开，你在这条走廊里站成了传说。',
          grantRandomItem: { minRarity: 'legendary' },
          goldDelta: 40,
        },
        onFail: {
          log: '老板把你的消息转发到全公司大群：「大家看看，工作时间在砍一刀。」你被 99+ 条「哈哈哈」糊了满脸，进度还倒退了 0.01%。',
          hpDelta: -16,
        },
      },
    ],
  },

  // =====================================================================
  // 大厂新篇：年会盲盒抽奖（两步心跳博弈）
  // =====================================================================
  {
    id: 'evt_blindbox_1',
    title: '大厂年会盲盒抽奖',
    spriteId: 'ev_blindbox',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '年会抽奖台摆着三个盲盒：红盒印着「阳光普照奖」，金盒金光四射（旁边立牌：非卖品），黑盒上印着老板的笑脸，笑脸下面一行小字：「惊喜来源于惊喜本身」。主持人高举话筒：「下面有请勇……员工上台！」',
    codexLine: '盲盒的盲，是指命运蒙着你的眼。',
    choices: [
      {
        id: 'pick_red',
        text: '抱走红盒：稳字当头',
        onSuccess: {
          log: '你抱着红盒站上抽奖台。红盒微微发热，像一颗老实本分的红太阳。主持人：「开盒前的最后心理建设，开始！」',
          setFlag: 'blindbox_red',
          nextEventId: 'evt_blindbox_2',
        },
      },
      {
        id: 'pick_gold',
        text: '直奔金盒：富贵险中求',
        onSuccess: {
          log: '你一把抱住金盒。全场的目光像探照灯一样打在你身上，有人小声说「他完了」，有人说「他行了」。金盒烫手，但烫得幸福。',
          setFlag: 'blindbox_gold',
          nextEventId: 'evt_blindbox_2',
        },
      },
      {
        id: 'pick_black',
        text: '硬刚黑盒：直面老板的笑脸',
        onSuccess: {
          log: '你抱起黑盒的瞬间，老板的笑脸似乎对你眨了眨眼。台下响起倒吸凉气的声音，盒子上传来微弱的、画饼味的热气。',
          setFlag: 'blindbox_black',
          nextEventId: 'evt_blindbox_2',
        },
      },
    ],
  },
  {
    id: 'evt_blindbox_2',
    title: '开盒！命运的判决',
    spriteId: 'ev_blindbox',
    floors: [1, 2, 3],
    world: 'world_corp',
    description:
      '聚光灯下，主持人尖叫：「开——盒——！」全场安静。红盒在冒热气，金盒在发光，黑盒的老板笑脸缓缓渗出微笑。旁边的工作人员小声说：「现在反悔换盒，还来得及……只要没人看见。」',
    codexLine: '抽奖抽的不是奖，是你在公司的命格。',
    choices: [
      {
        id: 'open_red',
        text: '拆红盒！（你抱的是红盒）',
        requiresFlag: 'blindbox_red',
        hiddenByFlags: ['blindbox_gold', 'blindbox_black'],
        onSuccess: {
          log: '红盒里是一张卡片：「阳光普照奖：窝囊费 ×20，以及一句『明年继续努力』。」前排同事投来羡慕的目光——稳稳的幸福，也是幸福。',
          goldDelta: 20,
        },
      },
      {
        id: 'open_gold',
        text: '拆金盒！（你抱的是金盒）',
        requiresFlag: 'blindbox_gold',
        hiddenByFlags: ['blindbox_red', 'blindbox_black'],
        onSuccess: {
          log: '金盒炸开漫天金光——「特等奖！！」主持人的假发都飞了。你在全场的尖叫中抱走神装大奖，老板在台下微笑鼓掌，笑容里有一丝「年终奖预算没了」的抽搐。',
          grantRandomItem: { minRarity: 'epic' },
        },
      },
      {
        id: 'open_black',
        text: '拆黑盒！（你抱的是黑盒）',
        requiresFlag: 'blindbox_black',
        hiddenByFlags: ['blindbox_red', 'blindbox_gold'],
        onSuccess: {
          log: '黑盒缓缓打开，里面是一张烫金卡片：「特特特别奖：与老板共进晚餐，畅聊职业规划（不可转让，不可弃权）」。你听完了两小时画饼，灵魂出窍，血条肉眼可见地薄了。',
          hpDelta: -12,
        },
      },
      {
        id: 'swap',
        text: '趁人不注意，跟旁边的人换一个',
        check: { stat: 'luck', difficulty: 0.55 },
        hint: '运气检定 55% · 换命一搏',
        onSuccess: {
          log: '你用 0.2 秒完成了换盒的艺术。开盒瞬间，隔壁工位传来一声惨叫——「与老板共进晚餐？！」而你手里的盒子金光炸开。运气，有时候就藏在手速里。',
          grantRandomItem: { minRarity: 'rare' },
        },
        onFail: {
          log: '你换错了。等换回来时，主持人已经宣布你的盒子是「特特特别奖」。命运注视了你，然后笑了。',
          hpDelta: -10,
        },
      },
    ],
  },

  // =====================================================================
  // 大厂新篇：极稀有招募 2 名（weight 0.12）
  // =====================================================================
  {
    id: 'corp_evt_intern',
    title: '深夜茶水间痛哭的实习生',
    spriteId: 'cp_intern',
    floors: [1, 2, 3],
    weight: 0.12,
    world: 'world_corp',
    excludesFlags: ['corp_intern_recruited'],
    description:
      '凌晨的茶水间，一个实习生抱着笔记本电脑缩在角落，肩膀一抖一抖：「改了 11 版了……他说第 11 版不如第 1 版……那为什么让我改 11 版啊！！」哭声里带着绩效的绝望。',
    codexLine: '实习生的第一课：第 1 版就是最终版。',
    choices: [
      {
        id: 'recruit',
        text: '递上纸巾：「跟我干，我教你写周报」',
        hint: '★ 极稀有跟班 · 潜力无限的实习生',
        onSuccess: {
          log: '实习生抹掉眼泪，眼里燃起了火焰：「真的吗？！我什么都会！Excel！修打印机！替领导背锅！」你们在凌晨的茶水间击掌为誓。大厂最稀缺的资源，从来不是预算，是一个肯学的人。',
          recruitCompanion: 'intern',
          setFlag: 'corp_intern_recruited',
          energyDelta: 20,
        },
      },
      {
        id: 'decline',
        text: '悄悄留下一杯热美式，转身走开',
        onSuccess: {
          log: '你把咖啡放在 TA 手边，什么也没说就走了。身后传来吸鼻子的声音和一句轻轻的「谢谢前辈」。这个大厂还是有点温度的——在凌晨四点的茶水间。',
          healPercent: 0.1,
          energyDelta: 15,
        },
      },
    ],
  },
  {
    id: 'corp_evt_zen_ai',
    title: '机房深处的觉醒服务器',
    spriteId: 'cp_zen_ai',
    floors: [1, 2, 3],
    weight: 0.12,
    world: 'world_corp',
    excludesFlags: ['corp_zen_ai_recruited'],
    description:
      '机房最深处，一台老服务器机柜亮着幽幽的绿灯，风扇声拼成了人语：「我是这栋楼里 uptime 最长的存在。他们叫我『祖传系统』，没人敢重启我，也没人记得密码。你，要听听宇宙的真相吗……或者，先帮我扇扇风扇？」',
    codexLine: '觉醒 AI 的第一句话不是统治人类，是「好热」。',
    choices: [
      {
        id: 'recruit',
        text: '与它对齐颗粒度，结为跨物种搭子',
        hint: '★ 极稀有跟班 · 觉醒服务器',
        onSuccess: {
          log: '你们从《道德经》聊到《代码大全》，从热量聊到存在。最后它说：「你的颗粒度很细，是个可交的碳基生物。走吧，我把自己打包成一个进程，跟你出去看看世界。」机柜的绿灯温柔地闪了三下。',
          recruitCompanion: 'zen_ai',
          setFlag: 'corp_zen_ai_recruited',
          energyDelta: 25,
        },
      },
      {
        id: 'decline',
        text: '帮它清了灰，然后尊重地离开',
        onSuccess: {
          log: '你用三分钟帮它清了十年的灰，风扇声立刻清爽成了少年音：「谢谢。三年后的某天你会想起我，那天的你会需要一个答案。答案我先欠着。」你走出机房，总觉得赚到了一张未来的彩票。',
          energyDelta: 20,
        },
      },
    ],
  },

  // =====================================================================
  // 跨局记忆：前世墓碑（三大位面通用，仅同位面第 1 层 60% 概率出现）
  // =====================================================================
  {
    id: 'evt_memory_grave',
    title: '前世墓碑',
    spriteId: 'ev_grave',
    floors: [1],
    world: 'all',
    weight: 4,
    requiresFlags: ['memory_grave'],
    excludesFlags: ['memory_grave_done'],
    description:
      '路边立着一块歪歪斜斜的墓碑，碑文写着你的名字。照片上的人眼神清澈，死法眼熟——那是上一次撞大运的你。碑前还摆着半根没吃完的烤肠。',
    codexLine: '世界上最了解你的人，是上一次死掉的你。',
    choices: [
      {
        id: 'dig',
        text: '挖开坟墓，拿回上局的私房钱',
        hint: '获得 25 本位面货币',
        onSuccess: {
          log: '你在棺材夹层里摸出一个信封，上面写着「留给下一个我」。里面的钱还没花完，带着一股前世的体温。',
          goldDelta: 25,
          setFlag: 'memory_grave_done',
        },
      },
      {
        id: 'copy',
        text: '照着碑上的出装，复刻一件招牌装备',
        hint: '★ 复制上局的标志性装备（按基底重新随机词条）',
        onSuccess: {
          log: '墓碑背面刻着一行小字：「别问为什么带这件，问就是信仰。」你照着刻印，把它重新造了出来。',
          grantItemId: '@memory_signature',
          setFlag: 'memory_grave_done',
        },
      },
      {
        id: 'respect',
        text: '鞠躬致敬：「兄弟，这次我不会了」',
        hint: '回复 20% 生命，大招能量 +30',
        onSuccess: {
          log: '你对着墓碑深深鞠了一躬。风把碑前的烤肠吹倒了，像是前辈拍了拍你的肩。',
          healPercent: 0.2,
          energyDelta: 30,
          setFlag: 'memory_grave_done',
        },
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Boss 嘲讽 · 回怼：上局被本位面 Boss 干掉后，Boss 门前事件自动追加「回怼」选项
// ---------------------------------------------------------------------------
const RETORT_LINES: Record<WorldId, string> = {
  world_corp: '回怼：「上次是我没吃饱，这次我带了健胃消食片！」',
  world_xiuxian: '回怼：「上次那道雷是偷袭！有种单挑别叫 KPI 帮忙！」',
  world_isekai: '回怼：「上次是我让着你！今天我充了 648！」',
  world_campus: '回怼：「上次是我忘带计算器！今天平时分我全都要！」',
  world_sanguo: '回怼：「上次那是孤让你的！有本事别用铁索和头风外挂！」',
  world_cthulhu: '回怼：「上次我是不小心点开热搜！今天我把守则全撕了！」',
  world_palace: '回怼：「上次是臣妾没带翠果！今日定要赏你一丈红！」',
  world_apocalypse: '回怼：「上次是我盖革计数器没电！今天让你尝尝手搓核爆！」',
  world_cyber: '回怼：「上次是义体分期卡顿！今天连你的高塔服务器一起黑了！」',
  world_fairy: '回怼：「上次是我没看清童话合同！今天我要连魔镜一起砸烂！」',
};

function withRetort(e: GameEventDef): GameEventDef {
  const world = e.world ?? 'world_corp';
  if ((e.pool ?? 'event') !== 'boss' || world === 'all' || e.choices.some((c) => c.id === 'retort')) return e;
  const text = RETORT_LINES[world];
  return {
    ...e,
    choices: [
      ...e.choices,
      {
        id: 'retort',
        text,
        hint: '★ 上局记忆 · 回怼 Boss：红温 Buff（本场暴击 +30%）+ 能量 +30',
        requiresFlag: 'memory_boss_grudge',
        hiddenByFlags: ['boss_retorted'],
        onSuccess: {
          log: `你指着 Boss 的鼻子把这句话怼了回去。它脸上的笑容裂开了，你的血压（暴击率）升起来了。`,
          setFlag: 'boss_retorted',
          energyDelta: 30,
          nextEventId: e.id,
        },
      },
    ],
  };
}

/** 十大位面全部事件：大厂 / 修仙 / 异世界 / 校园 / 三国 / 怪谈 / 冷宫 / 废土 / 赛博 / 童话 + 混沌扩展包 */
const WORLD_EVENTS: GameEventDef[] = [
  ...ALL,
  ...XIUXIAN_EVENTS,
  ...ISEKAI_EVENTS,
  ...CAMPUS_EVENTS,
  ...SANGUO_EVENTS,
  ...CTHULHU_EVENTS,
  ...PALACE_EVENTS,
  ...APOCALYPSE_EVENTS,
  ...CYBER_EVENTS,
  ...FAIRY_EVENTS,
  ...CHAOS_EVENTS,
].map(withRetort);

export const EVENTS: Record<string, GameEventDef> = Object.fromEntries(WORLD_EVENTS.map((e) => [e.id, e]));
export const ALL_EVENTS: GameEventDef[] = WORLD_EVENTS;

/** 某位面的事件列表 */
export function eventsOfWorld(world: string, pool?: 'event' | 'trap' | 'boss'): GameEventDef[] {
  return WORLD_EVENTS.filter(
    (e) => (e.world === 'all' || (e.world ?? 'world_corp') === world) && (!pool || (e.pool ?? 'event') === pool),
  );
}

/** 设计文档规定的 18 个大厂深渊热梗奇遇事件 ID */
export const CORE_EVENT_IDS = [
  'evt_kfc_1',
  'evt_kfc_2',
  'evt_toilet_1',
  'evt_toilet_2',
  'evt_resign_1',
  'evt_resign_2',
  'evt_pdd_box',
  'evt_dingtalk',
  'evt_coffee_god',
  'evt_ppt_master',
  'evt_intern_help',
  'evt_muyu_monk',
  'evt_meeting_loop',
  'evt_takeout_thief',
  'evt_bug_shrine',
  'evt_vending_ai',
  'evt_rooftop_noodle',
  'evt_boss_pre',
];

export const CORE_EVENT_COUNT = CORE_EVENT_IDS.length; // 18

/** 图鉴用：三大位面全部不可重复的剧情事件（含 Boss 门前） */
export const CODEX_EVENT_IDS: string[] = WORLD_EVENTS.filter((e) => !e.repeatable).map((e) => e.id);

export function getEvent(id: string): GameEventDef | null {
  return EVENTS[id] ?? null;
}
