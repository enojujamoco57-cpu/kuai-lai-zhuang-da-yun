// =============================================================================
// 混沌抽象扩展包 · 文案包：去文明化飘字 / 抽象弹幕雨词库 / 28 条新抽象死因（纯 TS 数据）
// -----------------------------------------------------------------------------
// 合规：不涉及任何政治内容；真人相关梗去真名，只保留手势 / 动作 / 缩写 / 符号。
// =============================================================================

import { CHAOS_V3_DANMAKU, CHAOS_V3_DEATHS, CHAOS_V3_FLOAT } from './chaosV3';

export interface ChaosEpitaph {
  title: string;
  detail: string;
}

/** 去文明化飘字（抽象浓度 = chaos 时替换常规的「红温暴击 / MISS 摸鱼成功」等） */
export const CHAOS_FLOAT: Record<'crit' | 'ult' | 'dodge', string[]> = {
  crit: [
    '以下犯上!!',
    'kskbl!!',
    '铁山靠！',
    '大意了没有闪！',
    '典！孝！急！',
    '好！很有精神！',
    '哼哼哼啊啊啊！',
    '包的！',
    '功德 -1!',
    '反转了!',
    ...CHAOS_V3_FLOAT.crit,
  ],
  ult: [
    'SIX-SEVEN!!',
    'Look in my eyes!',
    '回！答！我！',
    '懂你意思！',
    '包的！',
    '曼波！',
    '好！很有精神！',
    '404 Not Found!',
    '草台班子开席!',
    ...CHAOS_V3_FLOAT.ult,
  ],
  dodge: [
    '如何呢，又能怎',
    '那咋了',
    '你干嘛~哎哟',
    '蒜鸟蒜鸟',
    '哈基米闪避',
    '雪豹闭嘴',
    '俺不中嘞',
    '已读不回!',
    ...CHAOS_V3_FLOAT.dodge,
  ],
};

/** 战斗顶部横向飘过的抽象弹幕雨词库 */
export const CHAOS_DANMAKU: string[] = [
  'kskbl',
  'zdjd',
  'wkzkbl',
  '懂你意思',
  '急了急了',
  '典！孝！急！',
  '绷不住了',
  '包的',
  '包赢的',
  '那咋了',
  '如何呢又能怎',
  '67!!',
  '曼波~',
  '哈基米！',
  '高雅人士俺不中嘞',
  '蒜鸟蒜鸟',
  '好！很有精神！',
  '神金',
  '精神状态领先版本',
  '我力竭了',
  '随橙想',
  '牛来！',
  '纯爱战神倒地',
  '功德 -1',
  '禁止反转',
  '404 Not Found',
  '草台班子',
  '全选 C！',
  '接着奏乐接着舞',
  '退钱！！',
  ...CHAOS_V3_DANMAKU,
];

/** 弹幕雨配色（霓虹系） */
export const CHAOS_DANMAKU_COLORS: string[] = ['#ffe14d', '#ff6ec7', '#22d3ee', '#4ade80', '#a78bfa', '#ff9f1c', '#ff4d4f', '#f472b6'];

export function pickChaosFloat(kind: keyof typeof CHAOS_FLOAT): string {
  const list = CHAOS_FLOAT[kind];
  return list[Math.floor(Math.random() * list.length)];
}

export function pickDanmaku(word?: string): string {
  return word ?? CHAOS_DANMAKU[Math.floor(Math.random() * CHAOS_DANMAKU.length)];
}

/**
 * 28 条新抽象死因，按致死来源 ID 索引（敌人 / 事件）；合入 engine/metaSystem 的 DEATH_TABLE。
 */
export const CHAOS_DEATHS: Record<string, ChaosEpitaph> = {
  chaos_enemy_kk: { title: '你这血量基础，死法就不基础', detail: '它一手指天一手指地，你被以下犯上，当场翻面。' },
  chaos_enemy_sahur: { title: '水灵灵地寄了', detail: '通、通、通。三下。你甚至没来得及喊 Sahur。' },
  chaos_enemy_master: { title: '大意了，没有闪', detail: '第五鞭落下时你才反应过来：年轻人确实不讲武德。' },
  evt_chaos_114514_box: { title: '喝了不该喝的 114514 红茶', detail: '纸箱上写着「请输入数字」。你输了，也输了。' },
  evt_chaos_67_kid: { title: '被 67 魔咒硬控到死', detail: '你跟着喊到第三遍 Six-Seven，灵魂就留在了那个节奏里。' },
  chaos_enemy_trainee: { title: '没顶住那一记铁山靠', detail: '背带裤一甩，中分一甩，两年来半的力量全靠在你身上。' },
  evt_chaos_sigua: { title: '肝火太旺，没喝丝瓜汤', detail: '你说你肝火不旺。事实证明确实旺，而且旺得要命。' },
  evt_chaos_behind_car: { title: '后面真的有车（二进宫撞大运）', detail: '你选择相信「那咋了」。车选择了不信。' },
  chaos_enemy_streamer: { title: '典孝急五连击破防身亡', detail: '「回！答！我！」你没能回答，弹幕替你刷了一屏「破防了」。' },
  evt_chaos_qinshihuang: { title: '信了对方是秦始皇', detail: '你把钱打给了自称始皇帝的人，换回一张「兵马俑解冻进度 1%」的截图。' },
  chaos_enemy_croc: { title: '我力竭了，毁灭吧', detail: '鳄鱼轰炸机从头顶掠过，你抬头看了它最后一眼。' },
  chaos_enemy_jianbao: { title: '精神状态领先版本一百年（已升天）', detail: '他拿着放大镜看了你三秒：「不太开门啊老弟，现代工艺品。」' },
  chaos_enemy_mambo: { title: '脑内单曲循环「曼波~」到宕机', detail: '旋律实在太洗脑了，你的 CPU 跟着节奏烧成了哈基米形状。' },
  chaos_enemy_gorilla: { title: '在凌晨四点的三分线倒地', detail: '两升冰红茶泼了一身，这次是真的防不住了。' },
  chaos_enemy_bluecat: { title: '被大喇叭震碎了天灵盖', detail: '「退钱！！」的声浪穿透了护盾，也穿透了你脆弱的耳膜。' },
  chaos_enemy_palu: { title: '工头造反・过劳而死', detail: '三颗帕鲁球迎面砸来，临终前还听见工头喊：「以后禁止大小周！」' },
  evt_chaos_zoo_trip: { title: '触犯了动物园游览守则第零条', detail: '所有兔子同时转头看着你笑的时候，其实就已经晚了。' },
  evt_chaos_404_door: { title: '502 Bad Gateway', detail: '一脚踹进了未部署的后台机房，整个人被渲染成了 404 乱码。' },
  evt_chaos_mamba_court: { title: '被自己投偏的篮球反弹带走', detail: '篮球撞在篮筐上以三倍速回来，完美命中你的高挺鼻梁。' },
  evt_chaos_pan_kitchen: { title: '被第四重反转辣出了灵魂', detail: '屏幕写着「毒锅→补锅→毒锅」，最后一个是朝天椒锅。' },
  // ----- v3.0 混沌加料（+8 条，共 28 条） -----
  ...CHAOS_V3_DEATHS,
};

/** 28 条新死因的来源 ID（图鉴 / 测试用） */
export const CHAOS_DEATH_IDS: string[] = Object.keys(CHAOS_DEATHS);
