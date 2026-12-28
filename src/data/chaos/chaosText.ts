// =============================================================================
// 混沌抽象扩展包 · 文案包：去文明化飘字 / 抽象弹幕雨词库 / 12 条新抽象死因（纯 TS 数据）
// -----------------------------------------------------------------------------
// 合规：不涉及任何政治内容；真人相关梗去真名，只保留手势 / 动作 / 缩写 / 符号。
// =============================================================================

export interface ChaosEpitaph {
  title: string;
  detail: string;
}

/** 去文明化飘字（抽象浓度 = chaos 时替换常规的「红温暴击 / MISS 摸鱼成功」等） */
export const CHAOS_FLOAT: Record<'crit' | 'ult' | 'dodge', string[]> = {
  crit: ['以下犯上!!', 'kskbl!!', '铁山靠！', '大意了没有闪！', '典！孝！急！', '好！很有精神！', '哼哼哼啊啊啊！', '包的！'],
  ult: ['SIX-SEVEN!!', 'Look in my eyes!', '回！答！我！', '懂你意思！', '包的！', '曼波！', '好！很有精神！'],
  dodge: ['如何呢，又能怎', '那咋了', '你干嘛~哎哟', '蒜鸟蒜鸟', '哈基米闪避', '雪豹闭嘴', '俺不中嘞'],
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
 * 12 条新抽象死因，按致死来源 ID 索引（敌人 / 事件）；合入 engine/metaSystem 的 DEATH_TABLE。
 * 8 只乱入精英怪各占一条（鲨鱼走通用自动死因），另 4 条来自可致死的抽象奇遇。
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
};

/** 12 条新死因的来源 ID（图鉴 / 测试用） */
export const CHAOS_DEATH_IDS: string[] = Object.keys(CHAOS_DEATHS);
