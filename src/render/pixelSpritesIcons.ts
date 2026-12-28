// 像素图标：修仙界 / 异世界 / 大厂新增物品图标 + 新世界地砖
// 画法风格与 pixelSprites.ts 保持一致：12×12、居中、粗黑描边 'k'、高饱和点缀。
import type { SpriteDef } from './pixelSprites';

export const ICON_SPRITES: Record<string, SpriteDef> = {
  // ---------- 大厂新增 4 件 ----------

  // 年会特等奖彩票：红色奖区 + 黄色票身 + 撕裂虚线 + 数字行
  it_lottery: {
    rows: [
      '............',
      '..w......w..',
      '.kkkkkkkkkk.',
      '.krrryyyyyk.',
      '.kryrkrrrrk.',
      '.kyYyyyyyyk.',
      '.kryrkrrrrk.',
      '.krrryyyyyk.',
      '.krrrymmmmk.',
      '.kkkkkkkkkk.',
      '............',
      '............',
    ],
  },

  // AI 自动点击器：机械臂 + 双指按压鼠标（蓝色滚轮）
  it_ai_mouse: {
    rows: [
      '........kk..',
      '.......kggk.',
      '......kggk..',
      '.....kggk...',
      '..kkkkggkkk.',
      '..kggkkkggk.',
      '..kggkkkggk.',
      '...kk..kk...',
      '..kwwkkwwk..',
      '..kwwbbwwk..',
      '..kwwwwwwk..',
      '...kkkkkk...',
    ],
  },

  // 转发这条锦鲤：红鳞锦鲤 + 白肚 + 橙色鱼尾
  it_carp: {
    rows: [
      '............',
      '....kkkk....',
      '..kkrrrrkk..',
      '.krrrrrrkkk.',
      'krkrrrrrrrok',
      'krrrrrrrrrok',
      'krrwrrrrrook',
      '.krrwwrrokk.',
      '..kkwrrrkk..',
      '...kkrrkk...',
      '....kkkk....',
      '............',
    ],
  },

  // 外挂脚本.py：终端窗口，红黄绿窗点 + 绿色代码行 + 光标
  it_script: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.kfryGffffk.',
      '.keeeeeeeek.',
      '.keGGeeeeek.',
      '.keeGGGeeek.',
      '.keGGGGGeek.',
      '.keeGGGeeek.',
      '.keGGeeeewk.',
      '.keeeeeeeek.',
      '.kkkkkkkkkk.',
      '............',
    ],
  },

  // ---------- 修仙界 18 件 ----------

  // 桃木防身拖鞋：红布鞋带 + 桃木鞋底 + 双木齿
  it_xx_slipper: {
    rows: [
      '............',
      '....kkkk....',
      '...krrrrk...',
      '..krrkkrrk..',
      '.kkkkkkkkkk.',
      '.knnnnnnnnk.',
      '.kNNnnnnNNk.',
      '..knnk..knnk',
      '..knnk..knnk',
      '..kkkk..kkkk',
      '............',
      '............',
    ],
  },

  // 拼多多九块九飞剑：红色剑身 + 木柄 + 「9.9」价签
  it_xx_pdd_sword: {
    rows: [
      '............',
      '...kk.......',
      '..krrk......',
      '..krrk......',
      '..kRrk......',
      '.kkkkkkkk...',
      '...knnkkkkk.',
      '...knnkyyyk.',
      '..kyyykykyk.',
      '..kkkkkyyyk.',
      '.......kkkk.',
      '............',
    ],
  },

  // 三十年河东重尺：铁尺 + 两侧刻度
  it_xx_ruler: {
    rows: [
      '............',
      '....kkkk....',
      '....kllk....',
      '..kkkllkkk..',
      '....kggk....',
      '....kllk....',
      '..kkkllkkk..',
      '....kggk....',
      '....kllk....',
      '..kkkllkkk..',
      '....kggk....',
      '....kkkk....',
    ],
  },

  // 加特林冒蓝火法宝：四管正面 + 蓝色火焰射线
  it_xx_gatling: {
    rows: [
      '...b.bb.b...',
      '..kkkkkkkk..',
      '.kddddddddk.',
      '.kdeeddeedk.',
      '.kdeeddeedk.',
      '.kdddccdddk.',
      '.kdddccdddk.',
      '.kdeeddeedk.',
      '.kdeeddeedk.',
      '.kddddddddk.',
      '..kkkkkkkk..',
      '...b.bb.b...',
    ],
  },

  // 杂役破布道袍：灰袍 + 补丁 + 腰绳
  it_xx_robe: {
    rows: [
      '............',
      '..kkkkkkkk..',
      '.kgggkkgggk.',
      '.kgggkkgggk.',
      'kggggkkggggk',
      'kdgggkkgggdk',
      '..kggggddk..',
      '..kgddgggk..',
      '..kyyyyyyk..',
      '..kgddgggk..',
      '..kggggggk..',
      '..kkkkkkkk..',
    ],
  },

  // 辟谷抗饿护胃兜：红肚兜 + 黄色福纹 + 系带
  it_xx_belly: {
    rows: [
      '............',
      '....kkkk....',
      '...k....k...',
      '..kkkkkkkk..',
      '.krrrrrrrrk.',
      '.krryyyyrrk.',
      '.krryyyyrrk.',
      '.krrrRRrrrk.',
      '..krrRRrrk..',
      '..krrrrrrk..',
      '...kkkkkk...',
      '............',
    ],
  },

  // 老祖祖传厚道心：发光青玉心 + 白色高光
  it_xx_heart: {
    rows: [
      '..w......w..',
      '.....qq.....',
      '..kkk..kkk..',
      '.ktttkktttk.',
      'ktwttttttttk',
      'ktGttttttttk',
      'kttttttttttk',
      '.kttttttttk.',
      '..kttttttk..',
      '...kttttk...',
      '....kttk....',
      '.....kk.....',
    ],
  },

  // 赛博渡劫避雷针法衣：紫色法衣 + 避雷针 + 落雷 + 电路线
  it_xx_lightning_robe: {
    rows: [
      '....kyk.y...',
      '....klk..y..',
      '....kgk.y...',
      '....klky....',
      '.kkkkkkkkkk.',
      '.kppppppppk.',
      '.kpcpkkpcpk.',
      '.kpppkppppk.',
      'kppppkkppppk',
      'kdppppppppdk',
      '..kppppppk..',
      '..kkkkkkkk..',
    ],
  },

  // 过期筑基丹：灰绿丹药 + 裂纹 + 霉斑 + 异味线
  it_xx_dan: {
    rows: [
      '..g..g..g...',
      '.g...g...g..',
      '....kkkk....',
      '..kkwtttkk..',
      '.ktttDDtttk.',
      '.kttktttttk.',
      '.ktDttttttk.',
      '..kttttttk..',
      '...kkkkkk...',
      '............',
      '............',
      '............',
    ],
  },

  // 电子木鱼念珠：木珠环 + 小屏幕（绿色「功德」行）
  it_xx_beads: {
    rows: [
      '............',
      '....kkkk....',
      '..kknnnnkk..',
      '.knNnnnnNnk.',
      '.knnkkkknnk.',
      '.knnkqqknnk.',
      '.knnkGGknnk.',
      '.knnkkkknnk.',
      '.knNnnnnNnk.',
      '..kknnnnkk..',
      '....kkkk....',
      '............',
    ],
  },

  // 退婚契约残页：撕角文书 + 墨线 + 红印
  it_xx_contract: {
    rows: [
      '............',
      '..kkkkkk....',
      '..kwwwwwk...',
      '..kwwwwwwk..',
      '..kwkkkkwk..',
      '..kwwwwwwk..',
      '..kwkkkkwk..',
      '..kwwwwwwk..',
      '..krrwwwwk..',
      '..krrwwwwk..',
      '..kkkkkkkk..',
      '............',
    ],
  },

  // 随身老爷爷戒指：金戒托 + 玉石内老爷爷脸（白胡须）
  it_xx_ring: {
    rows: [
      '.....ww.....',
      '..kkkkkkkk..',
      '.kqkqqqqkqk.',
      '.kqwwwwwwqk.',
      '..kkkkkkkk..',
      '...kyyyyk...',
      '...ky..yk...',
      '...ky..yk...',
      '...ky..yk...',
      '...kyyyyk...',
      '.....ww.....',
      '............',
    ],
  },

  // 拼单渡劫互助券：黄色券 + 深红折扣号 + 虚线 + 票额行
  it_xx_pdd: {
    rows: [
      '............',
      '............',
      '.kkkkkkkkkk.',
      '.kRyRkyyyyk.',
      '.kyRykmmmmk.',
      '.kRyRkyyyyk.',
      '.kyyykyyyyk.',
      '.kyyykRRRRk.',
      '.kyyykyyyyk.',
      '.kkkkkkkkkk.',
      '............',
      '............',
    ],
  },

  // 纳兰退婚书：木轴卷轴 + 文字 + 红色印泥
  it_xx_tuihun: {
    rows: [
      '............',
      'yknnnnnnnnky',
      'yknnnnnnnnky',
      '..kwwwwwwk..',
      '..kwkkkkwk..',
      '..kwwwwwwk..',
      '..kwwkkwwk..',
      '..kwrrwwwk..',
      '..kwwrrwwk..',
      'yknnnnnnnnky',
      'yknnnnnnnnky',
      '............',
    ],
  },

  // 高中物理必修三：蓝色课本 + 白色公式栏 + 原子图案
  it_xx_physics: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.khBBBBBBBk.',
      '.khBwwwwwwk.',
      '.khBwkwkwwk.',
      '.khBwkkwkwk.',
      '.khBwwwwwwk.',
      '.khBBBBBBBk.',
      '.khBBooBBBk.',
      '.khBBooBBBk.',
      '.kkkkkkkkkk.',
      '............',
    ],
  },

  // 三无炼丹炉：青铜三足丹炉 + 炉火 + 烟气
  it_xx_furnace: {
    rows: [
      '..g...g...g.',
      '...g...g....',
      '.....kk.....',
      '..kkyyyykk..',
      '.knnnnnnnnk.',
      '.knnrrrrnnk.',
      '.knnrrrrnnk.',
      '.kNnnnnnnNk.',
      '..kkkkkkkk..',
      '..knk...knk.',
      '..knk...knk.',
      '..kkk...kkk.',
    ],
  },

  // 宗门传音玉简：青玉简 + 符文 + 声波弧
  it_xx_666: {
    rows: [
      '..c..cc..c..',
      '...kkkkkk...',
      '...ktcctk...',
      '...ktcctk...',
      '.c.ktyytk.c.',
      '.c.ktyytk.c.',
      '...ktcctk...',
      '...ktcctk...',
      '...ktcctk...',
      '...kkkkkk...',
      '..c..cc..c..',
      '............',
    ],
  },

  // 凡人修仙摸鱼诀：古籍线装书 + 题签 + 金鱼点缀
  it_xx_godeye: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.kNnnnnnnnk.',
      '.kNnwwwwwnk.',
      '.kNnwkwkwnk.',
      '.kNnwwwwwnk.',
      '.kNnnnnnnnk.',
      '.kNknnnoook.',
      '.kNnnnnookk.',
      '.kNknnnnnnk.',
      '.kkkkkkkkkk.',
      '............',
    ],
  },

  // ---------- 异世界 18 件 ----------

  // 新手村木剑：木色剑身 + 圆挡格 + 木柄圆头
  it_ik_wood_sword: {
    rows: [
      '............',
      '....kk......',
      '...knnk.....',
      '...knnk.....',
      '...kNnk.....',
      '.kkkkkkkk...',
      '...knnk.....',
      '...knnk.....',
      '..knnnnk....',
      '..kkkkkk....',
      '............',
      '............',
    ],
  },

  // 平底锅：铁锅 + 木柄 + 油面高光
  it_ik_pan: {
    rows: [
      '............',
      '............',
      'kkkkkkkk....',
      'keeeeeek....',
      'kddddddkkkk.',
      'kddwdddknnnk',
      'kddddddknnnk',
      'kddddddkkkk.',
      'keeeeeek....',
      'kkkkkkkk....',
      '............',
      '............',
    ],
  },

  // 中二病漆黑炎龙之刃：黑剑 + 紫炎缠绕
  it_ik_dark_flame: {
    rows: [
      '...p....p...',
      '....keek....',
      '...pkeekm...',
      '...pkeekp...',
      '..pkKeekp...',
      '...pkeekp...',
      '..pkKeekp...',
      '...pkeek....',
      '.kkkkkkkkk..',
      '....kPk.....',
      '...kmmk.....',
      '............',
    ],
  },

  // 圣剑 Excalibur（拼夕夕高仿版）：金剑 + 剑刃缺口 + 柄上价签
  it_ik_excalibur: {
    rows: [
      '............',
      '....kk......',
      '...kyyk.....',
      '...kyyk.....',
      '...kyk......',
      '...kyyk.....',
      '.kkkkkkkk...',
      '...kYykkkkkk',
      '...kYykykykk',
      '..kyyyykykyk',
      '...kkkk.kkkk',
      '............',
    ],
  },

  // 廉价布甲：破布背心 + 补丁 + 破烂下摆线头
  it_ik_cloth: {
    rows: [
      '............',
      '...kkkkkk...',
      '..kssssssk..',
      '.kssskksssk.',
      'ksssskkssssk',
      '.kssssssssk.',
      '.kssnnssssk.',
      '.kssnnssssk.',
      '..kssssssk..',
      '..ksksskssk.',
      '...k...k....',
      '............',
    ],
  },

  // 史莱姆果冻护胸：蓝色果冻胸甲 + 透明高光 + 背带
  it_ik_jelly: {
    rows: [
      '..kk....kk..',
      '..kbk..kbk..',
      '..kkkkkkkk..',
      '.kbqqqqqqbk.',
      'kbqqwwqqqqbk',
      'kbqqwwqqqqbk',
      'kbqqqqqqqbbk',
      '.kbqqqqqBbk.',
      '..kbqqqBbk..',
      '...kkkkkk...',
      '............',
      '............',
    ],
  },

  // 废柴女神的祝福围巾：粉色围巾 + 金色光环 + 流苏
  it_ik_scarf: {
    rows: [
      '..kkkkkk....',
      '..kyyyyk.w..',
      '..kkkkkk....',
      '............',
      'kkkkkkkkkkkk',
      'kmmmmmmmmmmk',
      'kmmmmmmmmmmk',
      'kkkkkkkkkkkk',
      '....kmmmk...',
      '....kmmmk...',
      '....kmkmk...',
      '....kkkkk...',
    ],
  },

  // 满级勇者的休闲卫衣：绿色卫衣 + 「LV99」白色胸标
  it_ik_hoodie: {
    rows: [
      '............',
      '...kk..kk...',
      '..kGGkkGGk..',
      '.kGGGGGGGGk.',
      '.kGDDGGDDGk.',
      'kskGDDGGDksk',
      '.kGwwwwwwGk.',
      '.kGwkwkkwGk.',
      '.kGDDGGDDGk.',
      '..kGDGGDGk..',
      '..kkkkkkkk..',
      '............',
    ],
  },

  // 新手村罐子碎片：陶片 + 裂纹 + 釉面高光
  it_ik_shard: {
    rows: [
      '............',
      '............',
      '...kkkkkk...',
      '..kwsssssk..',
      '.kssskssssk.',
      '.ksskssssSk.',
      '.ksssksssSk.',
      '..ksssskSk..',
      '...kssssk...',
      '....kkkk....',
      '............',
      '............',
    ],
  },

  // 冒险者公会青铜牌：青铜牌匾 + 蓝色纹章盾
  it_ik_bronze: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.kSOOOOOOSk.',
      '.kSOOOOOOSk.',
      '.kSOOhhOOSk.',
      '.kSOhhhhOSk.',
      '.kSOhhhhOSk.',
      '.kSOOhhOOSk.',
      '.kSOOOOOOSk.',
      '.kkkkkkkkkk.',
      '............',
      '............',
    ],
  },

  // 红魔族眼罩：黑眼罩 + 绯红魔纹 + 系带
  it_ik_eyepatch: {
    rows: [
      '.kk.........',
      '..kk........',
      '...kk.......',
      '.kkkkkkkkk..',
      '.kKKKKKKKk..',
      '.kKKrKKKKk..',
      '.kKrrrKKKk..',
      '.kKKrKKKKk..',
      '.kKKKKKKKk..',
      '..kkkkkkk...',
      '.........kk.',
      '..........k.',
    ],
  },

  // 异界转生通行证：车票样式 + 撕票虚线 + 红色检票章 + 条码
  it_ik_pass: {
    rows: [
      '............',
      '............',
      '.kkkkkkkkkk.',
      '.kwwwwkrrrk.',
      '.kcccccrcrk.',
      '.kwwwwkcrrk.',
      '.kcccccccck.',
      '.kckckcckck.',
      '.kkkkkkkkkk.',
      '............',
      '............',
      '............',
    ],
  },

  // 大运重卡驾驶证：驾照卡片 + 头像框里的小卡车
  it_ik_truck_license: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.khhhhhhhhk.',
      '.klsssssslk.',
      '.klssddyysk.',
      '.klsskskssk.',
      '.kwwkwwkwwk.',
      '.kwwwwkwwwk.',
      '.kkkkkkkkkk.',
      '............',
      '............',
      '............',
    ],
  },

  // 勇者砸罐许可证：陶罐 + 红色许可大印章
  it_ik_jar: {
    rows: [
      '............',
      '..kkkkkkk...',
      '..knnnnnnk..',
      '.knnnnnnnnk.',
      '.knnknnknnk.',
      '.knnnnnnnnk.',
      '..knnnnnnk..',
      '..knnnnrrrrr',
      '..knnnrKKKr.',
      '..knnnrKKKr.',
      '...kkkkrrrr.',
      '........rrr.',
    ],
  },

  // 24小时便利店加盟合同：条纹招牌 + 白纸合同 + 红章
  it_ik_konbini: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.koGwoGwoGk.',
      '.koGwoGwoGk.',
      '..kkkkkkkk..',
      '..kwwwwwwk..',
      '..kwkkkkwk..',
      '..kwwwwwwk..',
      '..kwrrwwwk..',
      '..kwrrwwwk..',
      '..kkkkkkkk..',
      '............',
    ],
  },

  // 宠物史莱姆瓶：玻璃瓶 + 软木塞 + 瓶内小史莱姆
  it_ik_slime_bottle: {
    rows: [
      '....kkkk....',
      '....knnk....',
      '....kqqk....',
      '..kkqqqqkk..',
      '.kqqqqqqqqk.',
      '.kqqGGGGqqk.',
      '.kqGkGGkGqk.',
      '.kqGGGGGGqk.',
      '.kqqGGGGqqk.',
      '..kqqqqqqk..',
      '..kkkkkkkk..',
      '............',
    ],
  },

  // 女神给错的外挂说明书：粉色手册 + 潦草文字 + 大叉号
  it_ik_cheat: {
    rows: [
      '............',
      '.kkkkkkkkkk.',
      '.kppwwwwwwk.',
      '.kppwkwwwkk.',
      '.kppwkkwkwk.',
      '.kppwwwwwwk.',
      '.kppppppppk.',
      '.kpkppppkpk.',
      '.kppkppkppk.',
      '.kpppkkpppk.',
      '.kkkkkkkkkk.',
      '............',
    ],
  },

  // 处刑曲随身听：磁带随身听 + 按键 + 音符
  it_ik_bgm: {
    rows: [
      '............',
      '..........kk',
      '..........k.',
      '.........yk.',
      '.kkkkkkkkk..',
      '.kdKwwwwKdk.',
      '.kdKwkwkKdk.',
      '.kdKwwwwKdk.',
      '.kddyyddddk.',
      '.kkkkkkkkk..',
      '............',
      '............',
    ],
  },

  // ---------- 新世界地砖 4 块 ----------

  // 修仙界迷雾砖：青绿色调
  tile_fog_xiuxian: {
    rows: [
      'kkkkkkkkkkkk',
      'kCtttCkCtttk',
      'ktttttkttttk',
      'kkkkkkkkkkkk',
      'ktttCkCttttk',
      'ktttttkttttk',
      'kkkkkkkkkkkk',
      'kCtttCkCtttk',
      'ktttttkttttk',
      'kkkkkkkkkkkk',
      'kttCttGtCttk',
      'kkkkkkkkkkkk',
    ],
  },

  // 修仙界青石板地面：青灰石板 + 高光斑
  tile_floor_xiuxian: {
    rows: [
      'kkkkkkkkkkkk',
      'kCCCCCCCCCCk',
      'kCtCCCCCCtCk',
      'kCCCCCCCCCCk',
      'kCCCCtCCCCCk',
      'kCCCCCCcCCCk',
      'kCtCCCCCCCCk',
      'kCCCCtCCCCCk',
      'kCtCCCCCCtCk',
      'kCCCCCCCCCCk',
      'kCtCCCCCCtCk',
      'kkkkkkkkkkkk',
    ],
  },

  // 异世界迷雾砖：紫蓝色调
  tile_fog_isekai: {
    rows: [
      'kkkkkkkkkkkk',
      'kPpppPkPpppk',
      'kpppppkppppk',
      'kkkkkkkkkkkk',
      'kpppPkPppppk',
      'kpppppkppppk',
      'kkkkkkkkkkkk',
      'kPpppPkPpppk',
      'kpppppkppppk',
      'kkkkkkkkkkkk',
      'kppPppbppPpk',
      'kkkkkkkkkkkk',
    ],
  },

  // 异世界草地面：草地 + 深绿草斑 + 黄色小花
  tile_floor_isekai: {
    rows: [
      'kkkkkkkkkkkk',
      'kGGGGGGGGGGk',
      'kGGDGGGGDGGk',
      'kGGGGyGGGGGk',
      'kDGGGGGGDGGk',
      'kGGGGGGGGyGk',
      'kGGDGGGGGGGk',
      'kGGGGGDGGGGk',
      'kGyGGGGGGGGk',
      'kGGGGGGDGGGk',
      'kGGDGGGGGGGk',
      'kkkkkkkkkkkk',
    ],
  },
};
