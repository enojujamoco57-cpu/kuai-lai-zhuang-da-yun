// =============================================================================
// 混沌梗像素精灵：大手势特写 / 物品图标 / 混沌怪物 / 事件插画
// -----------------------------------------------------------------------------
// 画法约定与 pixelSprites.ts 一致：'.' 为透明，字符查 SPRITE_PALETTE。
// 手势特写 24×24；物品图标与事件插画 12×12；混沌怪物 16×16 默认朝右。
// 仅使用既有调色板字符，不扩展 SPRITE_PALETTE；全部为抽象卡通，无真人面孔。
// =============================================================================

import type { SpriteDef } from './pixelSprites';

export const CHAOS_SPRITES: Record<string, SpriteDef> = {
  // ---------- 大手势特写（24×24，仅手部，无脸） ----------

  // 以下犯上：两前臂胸前交叉，左手食中指并拢斜指上，右手食中指并拢斜指下
  gesture_yixiafanshang: {
    rows: [
      '........................',
      'khhhhk..........kssk....',
      '.khhhhk......ksskssk....',
      '..khhhhk....ksskssk.....',
      '..khhhhhk..ksskssk......',
      '...khhhhhkksskssk.......',
      '....khhhkksskssk........',
      '.....khhksssssssk.......',
      '......kkssssSsssSk......',
      '.......kssssssk.........',
      '......kssssssk..........',
      '.....ksssssskksk........',
      '....ksssssSkkssk........',
      '...ksssssskkssSk........',
      '..khhhhhhkkssssssk......',
      '.khhhhhhk.ksssSssk......',
      '.khBhhBhhkksskssk.......',
      'khBhhBhhk..ksskssk......',
      'khhhhhhk....ksskssk.....',
      'khhhhkk......ksskssk....',
      'kkkkk.........ksskssk...',
      '...............ksskssk..',
      '................kk.kk...',
      '........................',
    ],
  },

  // 6-7 魔性掂量手：上下两手一掌心向下一掌心向上，中间晃动节奏线
  gesture_67: {
    rows: [
      '........................',
      '......kkkkkkkkkkkk......',
      '....kssssssssssshhk.....',
      '....kssssssssssshhhk....',
      '....ksSsSsSssssshhhk....',
      '....kssksskssksskhhk....',
      '.....ksksksksksksk......',
      '......kk.kk.kk.kk.......',
      '........................',
      '...yy..............yy...',
      '..yy................yy..',
      '...yy..............yy...',
      '......kkkkkkkkkkkk......',
      '......ksksksksksksk.....',
      '.....ksskssksskssksk....',
      '....khhsssssssssssssk...',
      '...ksSsssssSsssssssk....',
      '...kssSssssssssSssk.....',
      '....kssssssssssssk......',
      '.....kkkkkkkkkkkkk......',
      '........................',
      '........................',
      '........................',
      '........................',
    ],
  },

  // 邪魅摸鼻梁：食指抵住鼻梁竖条，指尖旁一点星光
  gesture_nose: {
    rows: [
      '........................',
      '..........kkk...y.......',
      '..........ksk..yyy......',
      '..........ksk.....y.....',
      '..........ksk...........',
      '......ksskksk...........',
      '.....kssskksk...........',
      '....ksssskksk...........',
      '....ksssskkkk...........',
      '...kssssssk.............',
      '..kssssssssk............',
      '..ksssssssskkssk........',
      '.ksssssssssskksk........',
      '.ksssssssssssk..........',
      '.ksSssssssssk...........',
      '..kssssssssk............',
      '...kssssssk.............',
      '....kkkkkkk.............',
      '.....khhhhhk............',
      '.....khhhhhk............',
      '.....kkkkkkk............',
      '........................',
      '........................',
      '........................',
    ],
  },

  // ---------- 物品图标（12×12） ----------

  // 金色战神指套：两只金指套交叉，一上一下
  it_cx_yixiafanshang: {
    rows: [
      '............',
      '..k......k..',
      '.kyk....kyk.',
      '..kyk..kyk..',
      '...kykkyk...',
      '....kYyk....',
      '....kyYk....',
      '...kykkyk...',
      '..kyk..kyk..',
      '.kyk....kyk.',
      '..k......k..',
      '............',
    ],
  },

  // 紫色直播间弹幕机：小音箱机身 + 弹幕白条 + 喇叭格栅
  it_cx_kskbl_radio: {
    rows: [
      '.........k..',
      '.kkkkkkkkkk.',
      '.kppppppppk.',
      '.kwwpppwwpk.',
      '.kpwwpppwwk.',
      '.kppppppppk.',
      '.kpddddddpk.',
      '.kpdKdKdKpk.',
      '.kpdKdKdKpk.',
      '.kpddddddpk.',
      '.kkkkkkkkkk.',
      '............',
    ],
  },

  // 6-7 诅咒：两只掂量小手 + 数字 6 / 7
  it_cx_67_curse: {
    rows: [
      '............',
      '.kkkk..kkkk.',
      '.kyyk....kk.',
      '.kyYk...kk..',
      '.kkk...kk...',
      '.kkkk..kkkk.',
      '.kssk..kssk.',
      '.kssk..kssk.',
      '.ksSk..ksSk.',
      '..kk....kk..',
      '............',
      '............',
    ],
  },

  // 篮球：橙底黑缝线
  it_cx_basketball: {
    rows: [
      '............',
      '...kkkkkk...',
      '..koooKook..',
      '.kooooKoook.',
      'koooooKooook',
      'koooKKKKoook',
      'koooooKooook',
      '.kooooKoook.',
      '..koooKook..',
      '...kkkkkk...',
      '............',
      '............',
    ],
  },

  // 中分背带裤：蓝色牛仔背带裤 + 白口袋
  it_cx_overalls: {
    rows: [
      '............',
      '..kbk..kbk..',
      '..kbBBBBbk..',
      '..kbBBBBbk..',
      '.kbBBBBBBbk.',
      '.kbBwwwwBbk.',
      'kbBBBBBBBBbk',
      'kbBBBkkBBBbk',
      'kbBBBkkBBBbk',
      'kbBBBkkBBBbk',
      'kkkkkkkkkkkk',
      '............',
    ],
  },

  // 红茶罐：红罐白标 + 冒 ZZZ
  it_cx_tea: {
    rows: [
      '..y...y..y..',
      '...kkkkkk...',
      '..krrrrrrk..',
      '..krrrrrrk..',
      '..krwwwwrk..',
      '..krwwwwrk..',
      '..krrrrrrk..',
      '..krrrrrrk..',
      '..kRrrrrRk..',
      '..kkkkkkkk..',
      '............',
      '............',
    ],
  },

  // 闪电五连鞭：软鞭斜甩 + 黄色闪电
  it_cx_wulianbian: {
    rows: [
      '.........kk.',
      '........knnk',
      '.......knnk.',
      '......knnk..',
      '.....knnk...',
      '....knnk....',
      '...knnk.kyk.',
      '..knnk..kyyk',
      '.knnk...kyk.',
      'knnk....kyyk',
      'kkkk....kyk.',
      '............',
    ],
  },

  // 三道杠跑鞋：白鞋身黑三道杠 + 灰鲨鱼鳍
  it_cx_shark_shoes: {
    rows: [
      '.........k..',
      '........kgk.',
      '.......kggk.',
      '......kglgk.',
      '.kkkkkkkkkk.',
      '.kllllllllk.',
      '.kwdwdwdwwk.',
      '.kwwwwwwwwk.',
      'kooooooooook',
      'kkkkkkkkkkkk',
      '............',
      '............',
    ],
  },

  // 木棍：斜挥木棍 + 敲击星线
  it_cx_bat: {
    rows: [
      '.......y.y.y',
      '........kkk.',
      '.......knnk.',
      '......knnk..',
      '.....knnk...',
      '....knnk....',
      '...knnk.....',
      '..knnk......',
      '.knnk.......',
      'kNNk........',
      'kkkk........',
      '............',
    ],
  },

  // 五子棋：木棋盘 + 网格 + 黑白子
  it_cx_wuziqi: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.knnnnnnnnk.',
      '.knKnnnnwnk.',
      '.knnnnnnnnk.',
      '.knNnNnNnnk.',
      '.kNNNNNNNNk.',
      '.knNnNnNnnk.',
      '.knwnnKnnnk.',
      '.knnnnnnnnk.',
      '.kkkkkkkkkk.',
      '............',
    ],
  },

  // 保温杯：银杯红圈 + 冒热气
  it_cx_soup: {
    rows: [
      '...w...w....',
      '..w...w..w..',
      '...kkkkkk...',
      '...kdddddk..',
      '..kkkkkkkkk.',
      '..klllllllk.',
      '..klrrrrllk.',
      '..klllllllk.',
      '..klllllllk.',
      '..kkkkkkkkk.',
      '...kkkkkk...',
      '............',
    ],
  },

  // 电小叽键盘：深色键盘 + 四色键帽（含一个品红「典」键）
  it_cx_dianxiaoji: {
    rows: [
      '............',
      '............',
      '.kkkkkkkkkk.',
      '.krrkyykbbk.',
      '.kkkkkkkkkk.',
      '.kGGkcmkppk.',
      '.kkkkkkkkkk.',
      '.kllllllllk.',
      '.kkkkkkkkkk.',
      '............',
      '............',
      '............',
    ],
  },

  // 平安符：红符纸 + 黄符纹 + 顶部黄结
  it_cx_how_about: {
    rows: [
      '.....kk.....',
      '....kyyk....',
      '..kkkkkkkk..',
      '.krrrrrrrrk.',
      '.krryyyyrrk.',
      '.krrrykyrrk.',
      '.krryyyyrrk.',
      '.krrrrrrrrk.',
      '.krrrrrrrrk.',
      '..krrrrrrk..',
      '...kkkkkk...',
      '............',
    ],
  },

  // 看我眼色扩音器：黄喇叭 + 眼睛图案
  it_cx_look_eyes: {
    rows: [
      '............',
      '....kkkk....',
      '...kyyyyk...',
      '..kyyyyyyk..',
      '.kyywKyyyk..',
      '.kyyyyyyyyk.',
      '.kyyyyyyyyk.',
      '..kyyyyyyk..',
      '...kyyyyk...',
      '....kkkk....',
      '....knnk....',
      '....kkkk....',
    ],
  },

  // 放大镜：青色镜片白高光 + 木柄
  it_cx_glass: {
    rows: [
      '............',
      '....kkkk....',
      '...kcccck...',
      '..kcwqccck..',
      '..kccccccck.',
      '..kqccccck..',
      '...kcccck...',
      '....kkkkkk..',
      '.......knnk.',
      '.......knnk.',
      '.......kkkk.',
      '............',
    ],
  },

  // 曼巴护腕：紫金条纹腕带
  it_cx_mamba: {
    rows: [
      '............',
      '...kkkkkk...',
      '..kpppppPk..',
      '.kpPpppppPk.',
      '.kyyyyyyyyk.',
      '.kppppppppk.',
      '.kpPppppppk.',
      '..kpppppPk..',
      '..kkkkkkkk..',
      '............',
      '............',
      '............',
    ],
  },

  // 金色冠军腰带：金扣板 + 深色皮带
  it_cx_belt: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      'knnnkkkknnnk',
      'knnkyyyyknnk',
      'knnkyKKyknnk',
      'knnkyKKyknnk',
      'knnkyyyyknnk',
      'knnnkkkknnnk',
      '.kkkkkkkkkk.',
      '............',
      '............',
      '............',
    ],
  },

  // 磁带：深色带盒 + 双卷轴白孔 + 橙标签
  it_cx_tape: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.kffffffffk.',
      '.kfKKKKKKfk.',
      '.kfKwKKwKfk.',
      '.kfKKKKKKfk.',
      '.kfKKKKKKfk.',
      '.kffffffffk.',
      '.kfoooooofk.',
      '.kkkkkkkkkk.',
      '............',
      '............',
    ],
  },

  // 穿搭指南：洋红封面杂志 + 白色书脊与标题条
  it_cx_formula: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.kwwwwwwwwk.',
      '.kwrrrrrwwk.',
      '.kwmmmmmmwk.',
      '.kwwwwwwwwk.',
      '.kwmmmmmmwk.',
      '.kwmmmmmmwk.',
      '.kwwwwwwwwk.',
      '.kkkkkkkkkk.',
      '............',
      '............',
    ],
  },

  // 「闭嘴」护身木牌：木牌挂孔 + 两块白色字块
  it_cx_vape: {
    rows: [
      '...kkkkkk...',
      '..knnnnnnk..',
      '..knnkknnk..',
      '..knnnnnnk..',
      '..knwwkwwnk.',
      '..knwkwwknk.',
      '..knwwkwknk.',
      '..knwwkwwnk.',
      '..knnnnnnk..',
      '...kkkkkk...',
      '............',
      '............',
    ],
  },

  // ---------- 混沌怪物（16×16，默认朝右） ----------

  // 以下犯上挑战者：蓝衣小人，右手指上左手指下
  chaos_enemy_kk: {
    rows: [
      '............kssk',
      '.....kkkk...kssk',
      '....khhhhk..ksSk',
      '....hswswhkkssk.',
      '....khsssshk....',
      '..kk.kBBBBBBk...',
      '.ksskkBbBBbBk...',
      '.kSskkbBBBBbk...',
      '..kk.kbBBBBbk...',
      '.ksk.kBBBBBBk...',
      '.ksk.kbBBbBbk...',
      '.ksk.kBBkkBBk...',
      '.ksk.kBBkkBBk...',
      '..kk.kBBkkBBk...',
      '....kkk..kkk....',
      '................',
    ],
  },

  // 敲木棍怪人：绷带木偶样小人手扶立棍
  chaos_enemy_sahur: {
    rows: [
      '............kn..',
      '....kkkkkk.knk..',
      '...kwwwwwwkksk..',
      '...kwKwwKwk.....',
      '...kwgwgwgk.....',
      '..kkkkkkkkkk....',
      '..kwwgwwgwwk....',
      '..kwwgwwgwwk....',
      '..kwwgwwgwwk....',
      '..kwwgwwgwwk....',
      '...kwwgwwgwk....',
      '...kwwkkwwk.....',
      '...kwwkkwwk.....',
      '...kkk..kkk.....',
      '................',
      '................',
    ],
  },

  // 球鞋鲨鱼：直立灰鲨 + 三道杠跑鞋
  chaos_enemy_shark: {
    rows: [
      '............kk..',
      '...........kggk.',
      '....kkkkkkkgggk.',
      '...kggggggggggk.',
      '...kggwkggwkggk.',
      '...kgKwKwKwKggk.',
      '...kgllllllllgk.',
      '....kgllllllgk..',
      '....kgllllllgk..',
      '.....kggkkggk...',
      '.....kggk.kggk..',
      '.....kggk.kggk..',
      '....kwwk..kwwk..',
      '...kwdwdkkwdwdk.',
      '...kkkkkkkkkkkk.',
      '................',
    ],
  },

  // 鳄鱼轰炸机：绿鳄头机鼻 + 灰机身机翼
  chaos_enemy_croc: {
    rows: [
      '................',
      '.kk.............',
      '..kGk...........',
      '.kGGk...kkkkk...',
      '.kkkkkkkGGGGGGk.',
      'kggggggggGKGGGk.',
      'kgggggggkGGGGGGk',
      'kgggggggkwGwGGk.',
      '.kgggggkkGGGGGk.',
      '.........kGGGk..',
      '...kdk....kdk...',
      '..kkk.....kkk...',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  // 神秘练习生：中分发型 + 背带裤 + 抱篮球（抽象卡通无真人脸）
  chaos_enemy_trainee: {
    rows: [
      '....kk..kk......',
      '...knnnnnnk.....',
      '...knnnnnnk.....',
      '...ksKssKsk.....',
      '...kssssssk.....',
      '....kkkkkk..kkk.',
      '...kBBBBBBkkoook',
      '..kskBBBBBBkoKok',
      '..ksskBBBBkkoook',
      '...kBBBBBBk.kkk.',
      '....kBBBBk......',
      '....kBkkBk......',
      '....kBkkBk......',
      '...kkBkkBkk.....',
      '...kkk..kkk.....',
      '................',
    ],
  },

  // 红温审讯主播：红脸 + 耳机 + 手持麦克风
  chaos_enemy_streamer: {
    rows: [
      '....kkkkkk......',
      '...krrrrrrk.....',
      '..khrrrrrrhk....',
      '..khrwKrrwKk....',
      '..khrrkkrrhk....',
      '...kkkkkkkk.km..',
      '....kddddk......',
      '..kkkddddkkk....',
      '..kskkddkkksnk..',
      '...kkddddkk.....',
      '....kdddk.......',
      '....kdkkdk......',
      '....kdkkdk......',
      '....kkk.kkk.....',
      '................',
      '................',
    ],
  },

  // 闪电五连鞭大师：白须唐装小人 + 软鞭
  chaos_enemy_master: {
    rows: [
      '.....kkkkkk.....',
      '....kwwwwwwk....',
      '....kwKwwKwk....',
      '....kwsssswk....',
      '.....kwwwwk..nk.',
      '.....kwwwwk..nk.',
      '....kkwwwwkk.nk.',
      '.kkkrRyyRrkkknk.',
      '...krRRyyRRrk.nk',
      '...krRRyyRRrk...',
      '....krRRRRrk....',
      '....kRkkRk......',
      '....kRkkRk......',
      '....kkk.kkk.....',
      '................',
      '................',
    ],
  },

  // 鉴宝连迈大师：圆眼镜小人手持放大镜
  chaos_enemy_jianbao: {
    rows: [
      '.....kkkkk......',
      '....knnnnnk.....',
      '...kssssssk.....',
      '..ksKwwkkwwKsk..',
      '...kssssssk.....',
      '...ksskkssk.....',
      '....kkkkkk......',
      '...kdddddk.kk...',
      '..kskkddddkkccck',
      '..ksskdddkccwcck',
      '...kkddddkkccck.',
      '....kdddk.knk...',
      '....kdkkdk.kk...',
      '....kdkkdk......',
      '....kkk.kkk.....',
      '................',
    ],
  },

  // ---------- 事件插画（12×12） ----------

  // 以下犯上事件：交叉双指手势
  ev_chaos_yixiafanshang: {
    rows: [
      '............',
      '..k......k..',
      '..ksk..ksk..',
      '...kskksk...',
      '....kssk....',
      '....kssk....',
      '...kskksk...',
      '..ksk..ksk..',
      '..k......k..',
      '............',
      '............',
      '............',
    ],
  },

  // 开摄可勃乐事件：直播弹幕屏幕
  ev_chaos_kskbl: {
    rows: [
      'kkkkkkkkkkkk',
      'keeeeeeeeeek',
      'kewwwkeeewek',
      'keeewwweeeek',
      'kewweeeewwek',
      'keeeeeeeeeek',
      'keddddddddek',
      'kedkodkodkok',
      'kkkkkkkkkkkk',
      '...kk..kk...',
      '............',
      '............',
    ],
  },

  // 神秘纸箱事件：胶带纸箱 + 问号
  ev_chaos_114514_box: {
    rows: [
      '............',
      '..kkkkkkkk..',
      '.knnnnnnnnk.',
      '.knnnnnnnnk.',
      '.knnNNNNnnk.',
      '.knnNNNNnnk.',
      '.knnnnnnnnk.',
      '.knnkyyknnk.',
      '.knnnnkynnnk',
      '.knnnnkknnnk',
      '.kkkkkkkkkk.',
      '............',
    ],
  },

  // 6-7 小孩事件：戴帽小孩剪影（无真人面孔）
  ev_chaos_67_kid: {
    rows: [
      '....kkkk....',
      '.kkkkkkkkkk.',
      '...kKKKKk...',
      '...kKKKKk...',
      '....kKKk....',
      '..kKKKKKKk..',
      '.kKKKKKKKKk.',
      '.kKKKKKKKKk.',
      '..kKKKKKKk..',
      '..kKk..kKk..',
      '..kk....kk..',
      '............',
    ],
  },

  // 五子棋事件：棋盘对弈
  ev_chaos_wuziqi: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.knnnnnnnnk.',
      '.knKnnnnwnk.',
      '.knnnnnnnnk.',
      '.knNnNnNnnk.',
      '.kNNNNNNNNk.',
      '.knNnNnNnnk.',
      '.knnwnnKnnk.',
      '.knnnnnnnnk.',
      '.kkkkkkkkkk.',
      '............',
    ],
  },

  // 鉴宝事件：古董花瓶
  ev_chaos_jianbao: {
    rows: [
      '....kkkk....',
      '....kllk....',
      '...kllllk...',
      '..kllllllk..',
      '.kltlllltlk.',
      '.kltlllltlk.',
      '.kllllllllk.',
      '..kllllllk..',
      '...kllllk...',
      '....kkkk....',
      '..kkkkkkkk..',
      '............',
    ],
  },

  // 丝瓜事件：一碗丝瓜汤
  ev_chaos_sigua: {
    rows: [
      '............',
      '...k...k....',
      '..k...k.....',
      '.kkkkkkkkkk.',
      '.kGGlGGlGlk.',
      '.kwwwwwwwwk.',
      '.kwbbwwbbwk.',
      '..kwwwwwwk..',
      '...kkkkkk...',
      '....kkkk....',
      '............',
      '............',
    ],
  },

  // 秦始皇事件：兵马俑剪影 + 铜钱
  ev_chaos_qinshihuang: {
    rows: [
      '............',
      '..kkkk..kk..',
      '..kKKk..kyyk',
      '..kKKk..kyYk',
      '.kKKKKk.kyyk',
      '.kKKKKk..kk.',
      '..kKKKKk....',
      '..kKKKKk....',
      '..kKkkKk....',
      '..kk..kk....',
      '............',
      '............',
    ],
  },

  // 练习生健身房事件：篮球架
  ev_chaos_trainee_gym: {
    rows: [
      '..kk..kkkkkk',
      '..kk..kwwwwk',
      '..kk..kwrrwk',
      '..kk..kwwwwk',
      '..kk..kkkkkk',
      '..kkkoooook.',
      '..kkklklklk.',
      '..kk..klklk.',
      '..kk...klk..',
      '..kkk..kkk..',
      '............',
      '............',
    ],
  },

  // 斗兽场裂缝事件：地面红光裂缝
  ev_chaos_brainrot_rift: {
    rows: [
      '............',
      '............',
      '.....kk.....',
      '....krRk....',
      '...krRrRk...',
      '...kRkRRk...',
      '..kRRkRRRk..',
      '..kRRRRkRRk.',
      '.kRRrRRRkRRk',
      'kkkkkkkkkkkk',
      '............',
      '............',
    ],
  },

  // 迪士尼事件：跷跷板
  ev_chaos_disney: {
    rows: [
      '............',
      '.kk.........',
      '..knn.......',
      '....knn.....',
      '.....knn....',
      '......knn...',
      '.......kkkk.',
      '......kyyk..',
      '.......kyk..',
      '........kk..',
      '............',
      '............',
    ],
  },

  // 五连鞭武馆事件：武馆牌匾 + 黄流苏
  ev_chaos_wulianbian: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.knnnnnnnnk.',
      '.knRRkRRkRk.',
      '.knRkRRkRRk.',
      '.knRRkRRkRk.',
      '.knnnnnnnnk.',
      '.kNNNNNNNNk.',
      '.kkkkkkkkkk.',
      '..y......y..',
      '..y......y..',
      '............',
    ],
  },

  // 叮咚事件：大喇叭
  ev_chaos_dingdong: {
    rows: [
      '............',
      '....kkkk....',
      '.c.kyyyyk...',
      '.ckyyyyyyk..',
      'ckyyyyyyyyk.',
      'kyyyyyyyyyyk',
      'ckyyyyyyyyk.',
      '.ckyyyyyyk..',
      '..ckyyyyk...',
      '....kkkk....',
      '......kk....',
      '............',
    ],
  },

  // 车后事件：汽车尾灯
  ev_chaos_behind_car: {
    rows: [
      '............',
      '............',
      '...kkkkkk...',
      '..kddddddk..',
      '.kddddddddk.',
      'krrkddddkrrk',
      'kRRkddddkRRk',
      'kkkkkkkkkkkk',
      '.kk......kk.',
      '.kKk....kKk.',
      '..kk....kk..',
      '............',
    ],
  },

  // 鸡汤事件：一碗鸡汤 + 鸡腿
  ev_chaos_soup_pangolin: {
    rows: [
      '............',
      '..k..k......',
      '...k..k.knk.',
      '.kkkkkkknnk.',
      '.kyyyyyynnnk',
      '.kwwwwwwwwk.',
      '.kwrrwwrrwk.',
      '..kwwwwwwk..',
      '...kkkkkk...',
      '....kkkk....',
      '............',
      '............',
    ],
  },
};
