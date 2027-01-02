// =============================================================================
// 抽象表情包像素精灵矩阵 + 调色板 + SpriteManager
// -----------------------------------------------------------------------------
// 每个字符对应调色板一种颜色，'.' 为透明。启动时按需离屏渲染为 HTMLCanvasElement 缓存，
// 绘制时整数倍缩放并关闭 imageSmoothing，保证像素锐利。
// 后续美术升级：只需 registerSpriteSource(id, pngSheet) 替换映射，业务代码无需修改。
// =============================================================================

import { ICON_SPRITES } from './pixelSpritesIcons';
import { CREATURE_SPRITES } from './pixelSpritesCreatures';
import { CHAOS_SPRITES } from './pixelSpritesChaos';
import { V2_SPRITES } from './pixelSpritesV2';
import { V3_SPRITES } from './pixelSpritesV3';

export const SPRITE_PALETTE: Record<string, string> = {
  k: '#0d0d14', // 描边黑
  K: '#1f2233', // 近黑内影
  w: '#ffffff',
  d: '#3a3f55',
  g: '#8a90a8',
  l: '#d0d4e4',
  r: '#ff4d4f',
  R: '#a3202a',
  o: '#ff9f1c',
  O: '#c0630a',
  y: '#ffe14d',
  Y: '#c9a600',
  G: '#4ade80',
  D: '#1f7a3a',
  b: '#38bdf8',
  B: '#1e40af',
  c: '#22d3ee',
  C: '#0e7490',
  p: '#a78bfa',
  P: '#5b21b6',
  m: '#ff6ec7',
  s: '#ffd6a5',
  S: '#e0a870',
  n: '#8b5a2b',
  N: '#5c3a1a',
  t: '#14b8a6',
  f: '#2a2f45',
  F: '#3b4266',
  e: '#1a1d2e',
  E: '#262a40',
  h: '#2b6cb0',
  q: '#7dd3fc',
  x: '#ff6b6b',
};

export interface SpriteDef {
  rows: string[];
}

const hero: SpriteDef = {
  rows: [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '....kssssssk....',
    '...khsssssshk...',
    '...khsksskshk...',
    '...khsdssdshk...',
    '....ksskkssk....',
    '.....kkkkkk.....',
    '...kbBbbBbbBk...',
    '..kbBbbBbbBbbk..',
    '..kbBbbBbbBbbk..',
    '..kskbBbbBbksk..',
    '...kkbBbbBbkk...',
    '....kddkkddk....',
    '...kkk....kkk...',
  ],
};

const reqChange: SpriteDef = {
  rows: [
    '................',
    '.....kkkkkk.....',
    '...kkGGGGGGkk...',
    '..kGGGGGGGGGGk..',
    '.kGGkkGGGGkkGGk.',
    '.kGkwkGGGGkwkGk.',
    'kGGkkGGGGGGkkGGk',
    'kGGGGGkkkkGGGGGk',
    'kGGGGkGGGGkGGGGk',
    'kGGGGGkkkkGGGGGk',
    'kGGGGGGGGGGGGGGk',
    '.kGGGGkkkkGGGGk.',
    '.kGGkwwwwwwkGGk.',
    '..kkkwddddwkkk..',
    '....kwwwwwwk....',
    '.....kkkkkk.....',
  ],
};

const pptMonster: SpriteDef = {
  rows: [
    '.......kk.......',
    '......kyyk......',
    '.......kk.......',
    '..kkkkkkkkkkkk..',
    '.kllllllllllllk.',
    '.klkkllllllkklk.',
    '.klkrkllllkrklk.',
    '.kllllllllllllk.',
    '.klppplppplpplk.',
    '.klppplppplpplk.',
    '.kcccccccccccck.',
    '.kkkkkkkkkkkkkk.',
    '...kdk....kdk...',
    '...kdk....kdk...',
    '..kkkk....kkkk..',
    '................',
  ],
};

const alarmMonster: SpriteDef = {
  rows: [
    '..kk........kk..',
    '.kyyk......kyyk.',
    '..kkk......kkk..',
    '....kkkkkkkk....',
    '...kkkkkkkkkk...',
    '..krrrrrrrrrrk..',
    '.krrwwrrrrwwrrk.',
    '.krrkwrrrrkwrrk.',
    '.krrrrrkkrrrrrk.',
    '.krrrrkkkkrrrrk.',
    '.krrrrrrrrrrrrk.',
    '..krrrrrrrrrrk..',
    '...kkkkkkkkkk...',
    '..kdk..kk..kdk..',
    '.kkk........kkk.',
    '................',
  ],
};

const shitMountain: SpriteDef = {
  rows: [
    '.......kkk......',
    '......kNnnk.....',
    '.....kNnnnnk....',
    '.....kncnnnck...',
    '....knnnnnnnnk..',
    '...knnnkkkknnnk.',
    '...knnnnnnnnnnk.',
    '..knnnnnnnnnnnk.',
    '..knnnGGnnnnnnk.',
    '..knnnnnnnnnnnk.',
    '.knnnnnnnnnnnnk.',
    '.knnnnnnnnnnnnk.',
    '.knnnnnnnnnnnnk.',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
  ],
};

const juanKing: SpriteDef = {
  rows: [
    '..k...k...k.....',
    '.khk.khk.khk....',
    '..khhhhhhhhk....',
    '.khhhhhhhhhhk...',
    '.khsssssssshk...',
    '.khssrkssrksh...',
    '.khsskksskksh...',
    '.khsssssssssh...',
    '..kssskksssk....',
    '...kkkkkkkk.....',
    '.kkwwkwwkwwkk...',
    'kswkwwkwwkwwksk.',
    'ksk.kwwkwwk.ksk.',
    '.kk..kkkkkk..kk.',
    '.....kddkddk....',
    '....kkk..kkk....',
  ],
};

const hrPuppet: SpriteDef = {
  rows: [
    '..k....k....k...',
    '..k....k....k...',
    '..k....k....k...',
    '.kkkkkkkkkkkkk..',
    '.kwwwwwwwwwwwk..',
    '.kwwkkwwwkkwwk..',
    '.kwwwwwwwwwwwk..',
    '.kwwkkkkkkkwwk..',
    '.kwwwkkkkkwwwk..',
    '..kkkkkkkkkkk...',
    '.....kdddk......',
    '....kddwddk.....',
    '...kskddwddksk..',
    '....kdddddk.....',
    '.....kkkkk......',
    '................',
  ],
};

const bossP10: SpriteDef = {
  rows: [
    '....kkkkkkkk....',
    '...kyyyyyyyyk...',
    '...kyYyyyyYyk...',
    '....kkkkkkkk....',
    '...kddddddddk...',
    '..kssssssssssk..',
    '..kswkwsswkwsk..',
    '..kswkwsswkwsk..',
    '..kssssssssssk..',
    '...kssskksssk...',
    '....kkkkkkkk....',
    '..kkddkkkkddkk..',
    '.kdddddkrrkddddk',
    '.kdddddkrrkddddk',
    'kdddddkrrkdddddk',
    'kkkkkkkkkkkkkkkk',
  ],
};

// ---------- 地图图标（12×12） ----------

const tileFog: SpriteDef = {
  rows: [
    'kkkkkkkkkkkk',
    'kFfffFkFfffk',
    'kfffffkffffk',
    'kkkkkkkkkkkk',
    'kfffFkFffffk',
    'kfffffkffffk',
    'kkkkkkkkkkkk',
    'kFfffFkFfffk',
    'kfffffkffffk',
    'kkkkkkkkkkkk',
    'kffFffffFffk',
    'kkkkkkkkkkkk',
  ],
};

const tileFloor: SpriteDef = {
  rows: [
    'kkkkkkkkkkkk',
    'kEEEEEEEEEEk',
    'kEeeeeeeeeEk',
    'kEeeeeeeeeEk',
    'kEeeeeeeeeEk',
    'kEeeeeeeeeEk',
    'kEeeeeeeeeEk',
    'kEeeeeeeeeEk',
    'kEeeeeeeeeEk',
    'kEeeeeeeeeEk',
    'kEeeeeeeeeEk',
    'kkkkkkkkkkkk',
  ],
};

const iconChest: SpriteDef = {
  rows: [
    '............',
    '............',
    '..kkkkkkkk..',
    '.knnnnnnnnk.',
    '.knnnnnnnnk.',
    '.kkkkkkkkkk.',
    '.knnnknnnnk.',
    '.knnkynnknk.',
    '.knnkkkknnk.',
    '.knnnnnnnnk.',
    '..kkkkkkkk..',
    '............',
  ],
};

const iconQuestion: SpriteDef = {
  rows: [
    '............',
    '...kkkkk....',
    '..kyyyyyk...',
    '..kyykyyyk..',
    '......kyyk..',
    '.....kyyk...',
    '.....kkkk...',
    '............',
    '....kyyk....',
    '....kyyk....',
    '....kkkk....',
    '............',
  ],
};

const iconTea: SpriteDef = {
  rows: [
    '............',
    '..k....k....',
    '...k..k..k..',
    '.k..k..k....',
    'kkkkkkkkkk..',
    'kccccccccck.',
    'kcmmmmmmmckk',
    'kccccccccck.',
    '.kcccccccck.',
    '..kkkkkkkk..',
    '............',
    '............',
  ],
};

const iconTrap: SpriteDef = {
  rows: [
    '............',
    '.....kk.....',
    '....krrk....',
    '....krrk....',
    '...kkrrkk...',
    '...kryyrk...',
    '..krryyrrk..',
    '..krrkkrrk..',
    '.krrrrkkrrk.',
    '.krrrrrrrrk.',
    '.kkkkkkkkkk.',
    '............',
  ],
};

const iconElevator: SpriteDef = {
  rows: [
    'kkkkkkkkkkkk',
    'kggggyyggggk',
    'kggggyyggggk',
    'kggyyyyyyggk',
    'kgggyyyygggk',
    'kkkkkkkkkkkk',
    'kllllkkllllk',
    'kllllkkllllk',
    'kllllkkllllk',
    'kllllkkllllk',
    'kllllkkllllk',
    'kkkkkkkkkkkk',
  ],
};

const iconMonster: SpriteDef = {
  rows: [
    '............',
    '..k......k..',
    '.kpk....kpk.',
    '.kppkkkkppk.',
    '..kppppppk..',
    '.kppppppppk.',
    'kpwwkppkwwpk',
    'kpwkkppkkwpk',
    'kppppppppppk',
    'kpkkppppkkpk',
    '.kkkkkkkkkk.',
    '............',
  ],
};

const iconElite: SpriteDef = {
  rows: [
    '............',
    '.k..k..k..k.',
    '.kyyyyyyyyk.',
    '.kkkkkkkkkk.',
    '.kwwwwwwwwk.',
    'kwwwwwwwwwwk',
    'kwkkwwwkkwwk',
    'kwkkwwwkkwwk',
    'kwwwwkkwwwwk',
    '.kwwwwwwwwk.',
    '.kwkwkwkwkk.',
    '.kkkkkkkkkk.',
  ],
};

const iconBossDoor: SpriteDef = {
  rows: [
    'kkkkkkkkkkkk',
    'krrrrrrrrrrk',
    'krykyykyykyk',
    'krrrrrrrrrrk',
    'kkkkkkkkkkkk',
    'kddddkkddddk',
    'kddddkkddddk',
    'kdlldkkdlldk',
    'kddddkkddddk',
    'kddddkkddddk',
    'kddddkkddddk',
    'kkkkkkkkkkkk',
  ],
};

const iconStart: SpriteDef = {
  rows: [
    '..kkkkkkkk..',
    '.kGGGGGGGGk.',
    'kGGkkGGkkGGk',
    'kGGkkGGkkGGk',
    'kGGGGkkGGGGk',
    'kGGGGkkGGGGk',
    'kGGkkGGkkGGk',
    'kGGkkGGkkGGk',
    '.kGGGGGGGGk.',
    '..kkkkkkkk..',
    '............',
    '............',
  ],
};

// ---------- 抽象表情气泡（12×12） ----------

const emoSweat: SpriteDef = {
  rows: [
    '...kkkkkk.c.',
    '..kyyyyyykcc',
    '.kyyyyyyyyk.',
    'kyyyyyyyyyyk',
    'kyykyyyykyyk',
    'kyykyyyykyyk',
    'kyyyyyyyyyyk',
    'kyyykkkkyyyk',
    'kyyyyyyyyyyk',
    '.kyyyyyyyyk.',
    '..kyyyyyyk..',
    '...kkkkkk...',
  ],
};

const emoRage: SpriteDef = {
  rows: [
    '.g..g..g....',
    '..g..g..g...',
    '...kkkkkk...',
    '..krrrrrrk..',
    '.krrrrrrrrk.',
    'krkrrrrrrkrk',
    'krrwrrrrwrrk',
    'krrrrrrrrrrk',
    'krrrkkkkrrrk',
    'krrrkkkkrrrk',
    '.krrrrrrrrk.',
    '..kkkkkkkk..',
  ],
};

const emoQuestion: SpriteDef = {
  rows: [
    '....kkk.....',
    '...kyyyk....',
    '....kyyk....',
    '...kkkkkk...',
    '..kllllllk..',
    '.kllkllkllk.',
    'klllkllklllk',
    'kllllllllllk',
    'kllllkkllllk',
    '.kllllllllk.',
    '..kllllllk..',
    '...kkkkkk...',
  ],
};

const emoDead: SpriteDef = {
  rows: [
    '...kkkkkk...',
    '..kyyyyyyk..',
    '.kyyyyyyyyk.',
    'kykyyyyyykyk',
    'kyykyyyykyyk',
    'kykyyyyyykyk',
    'kyyyyyyyyyyk',
    'kyyyykkyyyyk',
    'kyyyyyyyyyyk',
    '.kyyyyyyyyk.',
    '..kyyyyyyk..',
    '...kkkkkk...',
  ],
};

const emoCool: SpriteDef = {
  rows: [
    '...kkkkkk...',
    '..kyyyyyyk..',
    '.kyyyyyyyyk.',
    'kkkkkkkkkkkk',
    'kcckkkkkkcck',
    'kcckkkkkkcck',
    'kyyyyyyyyyyk',
    'kyyykkkkyyyk',
    'kyyykyyykyyk',
    '.kyyyyyyyyk.',
    '..kyyyyyyk..',
    '...kkkkkk...',
  ],
};

// ---------- 事件插画（12×12） ----------

const evVending: SpriteDef = {
  rows: [
    'kkkkkkkkkkkk',
    'kddddddddddk',
    'kdrrrbbbbddk',
    'kdrrrbbbbddk',
    'kdyyyyyyycdk',
    'kdyyyyyyycdk',
    'kddddddddddk',
    'kdkkkkddkkdk',
    'kdkdddddddkk',
    'kdkddddddddk',
    'kdkddddddddk',
    'kkkkkkkkkkkk',
  ],
};

const evTakeout: SpriteDef = {
  rows: [
    '............',
    '......kr....',
    '.....kr.....',
    '..kkkkkkkk..',
    '.kmmmmmmmmk.',
    '.kmmwwmmmmk.',
    '.kmmwwmmmmk.',
    '.kmmmmmmmmk.',
    '.kmmmmmmmmk.',
    '..kkkkkkkk..',
    '............',
    '............',
  ],
};

const evIntern: SpriteDef = {
  rows: [
    '............',
    '....kkkk....',
    '...kssssk...',
    '..khssssk...',
    '..khsksksk..',
    '...kssssk...',
    '....kkkk....',
    '..kbbbbbbk..',
    '.kskbbbbksk.',
    '..kkkkkkkk..',
    '....kddk....',
    '...kk.kk....',
  ],
};

const evMeeting: SpriteDef = {
  rows: [
    '............',
    '............',
    'kkkkkkkkkkkk',
    'knnnnnnnnnnk',
    'knnnnnnnnnnk',
    'kkkkkkkkkkkk',
    '..knk..knk..',
    '..knk..knk..',
    '..knk..knk..',
    '.kkkk..kkkk.',
    '............',
    '............',
  ],
};

const evCoffee: SpriteDef = {
  rows: [
    'kkkkkkkkkkkk',
    'kggggggggggk',
    'kgkkkkkkkkgk',
    'kgkrrrrrrkgk',
    'kgkrrkkrrkgk',
    'kgkkkkkkkkgk',
    'kgknnnnnnkgk',
    'kgkkkkkkkkgk',
    'kgkggggggkgk',
    'kgkkkkkkkkgk',
    'kgknnnnnnkgk',
    'kkkkkkkkkkkk',
  ],
};

const evShrine: SpriteDef = {
  rows: [
    '.....kk.....',
    '....kyyk....',
    '...kkkkkk...',
    '..kccccccck.',
    '..kc.c.c.ck.',
    '.kkkkkkkkkk.',
    '.knnnnnnnnk.',
    '.knNNNNNNnk.',
    '.knnnnnnnnk.',
    'kkkkkkkkkkkk',
    'knnnnnnnnnnk',
    'kkkkkkkkkkkk',
  ],
};

const evRooftop: SpriteDef = {
  rows: [
    'kkkkkkkkkkkk',
    'kC..C..C..Ck',
    'k.C..C..C..k',
    'k..C..yy..Ck',
    'k.C..yyyy..k',
    'k..C..yy..Ck',
    'k.C..C..C..k',
    'k..C..C..C.k',
    'kkkkkkkkkkkk',
    'kddddddddddk',
    'kddddddddddk',
    'kkkkkkkkkkkk',
  ],
};

// ---------- 物品图标（12×12） ----------

const itKeyboard: SpriteDef = {
  rows: [
    '............',
    '............',
    'kkkkkkkkkkkk',
    'klklklklklck',
    'kkkkkkkkkkkk',
    'klklbklkbcck',
    'kkkkkkkkkkkk',
    'klklklklklck',
    'kkkkkkkkkkkk',
    'kllllllllllk',
    'kkkkkkkkkkkk',
    '............',
  ],
};

const itFishRod: SpriteDef = {
  rows: [
    '..........kn',
    '.........knk',
    '........knk.',
    '.......knk..',
    '......knk...',
    '.....knk....',
    '....knk.....',
    '...knk......',
    '..knk....l..',
    '.knk.....l..',
    'knk....kcck.',
    'kk.....kkkk.',
  ],
};

const itPptSword: SpriteDef = {
  rows: [
    '.....kk.....',
    '....kppk....',
    '....kppk....',
    '....kppk....',
    '....kppk....',
    '....kppk....',
    '..kkkkkkkk..',
    '....knnk....',
    '....knnk....',
    '...knnnnk...',
    '....kyyk....',
    '............',
  ],
};

const itKfcBlade: SpriteDef = {
  rows: [
    '.....kk.....',
    '....kwrk....',
    '....kwrk....',
    '....kwrk....',
    '....kwrk....',
    '....kwrk....',
    '..kkkkkkkk..',
    '....knnk....',
    '....knnk....',
    '...kyyyyk...',
    '....kkkk....',
    '............',
  ],
};

const itHoodie: SpriteDef = {
  rows: [
    '............',
    '...kk..kk...',
    '..kbbkkbbk..',
    '.kbbbbbbbbk.',
    '.kbBbbBbbBk.',
    'kskbBbbBbksk',
    'kskbBbbBbksk',
    '.kkbBbbBbkk.',
    '..kbBbbBbk..',
    '..kbBbbBbk..',
    '..kkkkkkkk..',
    '............',
  ],
};

const itNoiseCancel: SpriteDef = {
  rows: [
    '............',
    '...kkkkkk...',
    '..khhhhhhk..',
    '.khh....hhk.',
    '.khk....khk.',
    'khdk....kdhk',
    'khdk....kdhk',
    'kkkk....kkkk',
    '............',
    '............',
    '............',
    '............',
  ],
};

const itThickFace: SpriteDef = {
  rows: [
    '............',
    '..kkkkkkkk..',
    '.kssssssssk.',
    '.kskksskksk.',
    '.kssssssssk.',
    '.ksskkkkssk.',
    '.kssssssssk.',
    '..kkkkkkkk..',
    '..kkkkkkkk..',
    '..kbkkkkbbk.',
    '..kkkkkkkk..',
    '............',
  ],
};

const itRunShoes: SpriteDef = {
  rows: [
    '...kkkk.....',
    '..kllllk....',
    '....kkkk....',
    '...krrrrk...',
    '...krrrrkk..',
    '..krrrrrrrk.',
    '.krrrrrrrrrk',
    '.kwwwwwwwwwk',
    '.kkkkkkkkkkk',
    'c...c...c...',
    '.c...c...c..',
    '............',
  ],
};

const itIcedAmericano: SpriteDef = {
  rows: [
    '............',
    '......kr....',
    '.....kr.....',
    '..kkkkkkkk..',
    '.kqqqqqqqqk.',
    '.kqqcqqcqqk.',
    '.kNnnnnnnnk.',
    '.kNnnnnnnnk.',
    '.kNnnnnnnnk.',
    '..kkkkkkkk..',
    '............',
    '............',
  ],
};

const itBadge: SpriteDef = {
  rows: [
    '..k......k..',
    '...k....k...',
    '....kkkk....',
    '.kkkkkkkkkk.',
    '.kwwwwwwwwk.',
    '.kwkkkwwwyk.',
    '.kwkkkwwwkk.',
    '.kwkkkwwyyk.',
    '.kwwwwwwwwk.',
    '.kkkkkkkkkk.',
    '............',
    '............',
  ],
};

const itRedFace: SpriteDef = {
  rows: [
    '............',
    '.g..g..g..g.',
    'kkkkkkkkkkkk',
    'krrrrrrrrrrk',
    'krkrrrrrrkrk',
    'krrkrrrrkrrk',
    'krrrrrrrrrrk',
    'krrrkkkkrrrk',
    'kgdgdgdgdggk',
    'kgdgdgdgdggk',
    'kkkkkkkkkkkk',
    '............',
  ],
};

const itGptRing: SpriteDef = {
  rows: [
    '............',
    '....kkkk....',
    '...kcckck...',
    '...kckcck...',
    '....kkkk....',
    '...kyyyyk...',
    '..kyykkyyk..',
    '..kyykkyyk..',
    '..kyykkyyk..',
    '...kyyyyk...',
    '....kkkk....',
    '............',
  ],
};

const itV50: SpriteDef = {
  rows: [
    '............',
    'kkkkkkkkkkkk',
    'krrrrrrrrrrk',
    'kryykyykyyrk',
    'kryykyykyyrk',
    'kwwwwwwwwwwk',
    'krrrrrrrrrrk',
    'krykyyykykrk',
    'krykyykyykrk',
    'krrrrrrrrrrk',
    'kkkkkkkkkkkk',
    '............',
  ],
};

const itToiletPass: SpriteDef = {
  rows: [
    '............',
    'kkkkkkkkkkkk',
    'kyyyyyyyyyyk',
    'kykwwwwwwkyk',
    'kykwkwwkwkyk',
    'kykwkkkkwkyk',
    'kykwwwwwwkyk',
    'kyykwwwwkyyk',
    'kyyykkkkkyyk',
    'kyyyyyyyyyyk',
    'kkkkkkkkkkkk',
    '............',
  ],
};

const itPddKnife: SpriteDef = {
  rows: [
    '............',
    '......kkkk..',
    '.....kllllk.',
    '....kllllk..',
    '...kllllk...',
    '..kkkkkk....',
    '.knnk.......',
    'knnk........',
    'knnk........',
    '.kkk........',
    '............',
    '............',
  ],
};

const itLuotuo: SpriteDef = {
  rows: [
    '............',
    '...kkkkkk...',
    '..knnnnnnk..',
    '.knnkkkknnk.',
    '.knk....knk.',
    '.knk....knk.',
    '.knnkkkknnk.',
    '..knnnnnnk..',
    '...kkkkkk...',
    '......knnk..',
    '.......knk..',
    '........kk..',
  ],
};

const itMuyu: SpriteDef = {
  rows: [
    '............',
    '....kkkk....',
    '..kknnnnkk..',
    '.knnnnnnnnk.',
    'knnnccccnnnk',
    'knnckyykcnnk',
    'knnnccccnnnk',
    'knnnnnnnnnnk',
    'knnnkkkknnnk',
    '.knnnnnnnnk.',
    '..kknnnnkk..',
    '....kkkk....',
  ],
};

const itNoodle: SpriteDef = {
  rows: [
    '..l...l..l..',
    '.l..l..l..l.',
    '..kkkkkkkk..',
    '.kyyyyyyyyk.',
    'kNyyyyyyyyNk',
    'kNNNNNNNNNNk',
    'kwwwwwwwwwwk',
    'kwrrrrrrrrwk',
    'kwwwwwwwwwwk',
    '.kkkkkkkkkk.',
    '............',
    '............',
  ],
};

// ---------- 天赋图标（12×12，复用/专属） ----------

const talLiver: SpriteDef = {
  rows: [
    '............',
    '..kkkk......',
    '.kRRrrkk....',
    'kRRrrrrrkk..',
    'kRrrrrrrrrk.',
    'kRrrrrrrrrk.',
    'kkRrrrrrrrk.',
    '.kkRrrrrrkk.',
    '..kkrrrrrk..',
    '...kkkkkk...',
    '............',
    '............',
  ],
};

const talShield: SpriteDef = {
  rows: [
    '............',
    '.kkkkkkkkkk.',
    'kbbbbbbbbbbk',
    'kbwwbbbbbbbk',
    'kbwwbbbbbbbk',
    'kbbbbbbbbbbk',
    '.kbbbbbbbbk.',
    '..kbbbbbbk..',
    '...kbbbbk...',
    '....kkkk....',
    '............',
    '............',
  ],
};

const talCoin: SpriteDef = {
  rows: [
    '............',
    '....kkkk....',
    '..kkyyyykk..',
    '.kyyYYYYyyk.',
    'kyyYkkkkYyyk',
    'kyYkkyykkYyk',
    'kyYkkyykkYyk',
    'kyyYkkkkYyyk',
    '.kyyYYYYyyk.',
    '..kkyyyykk..',
    '....kkkk....',
    '............',
  ],
};

const talSword: SpriteDef = {
  rows: [
    '........kk..',
    '.......kwwk.',
    '......kwwk..',
    '.....kwwk...',
    '....kwwk....',
    'kkkkkwk.....',
    'krrkkkk.....',
    '.kkkk.......',
    '..krrk......',
    '...kk.......',
    '............',
    '............',
  ],
};

const talStar: SpriteDef = {
  rows: [
    '.....kk.....',
    '....kyyk....',
    '....kyyk....',
    '.kkkkyykkkk.',
    'kyyyyyyyyyyk',
    '.kyyyyyyyyk.',
    '..kyyyyyyk..',
    '...kyyyyk...',
    '..kyykkyyk..',
    '.kyk....kyk.',
    '............',
    '............',
  ],
};

/** 全部精灵注册表 */
export const SPRITES: Record<string, SpriteDef> = {
  hero,
  req_change: reqChange,
  ppt_monster: pptMonster,
  alarm_monster: alarmMonster,
  shit_mountain: shitMountain,
  juan_king: juanKing,
  hr_puppet: hrPuppet,
  boss_p10: bossP10,
  tile_fog: tileFog,
  tile_floor: tileFloor,
  icon_chest: iconChest,
  icon_question: iconQuestion,
  icon_tea: iconTea,
  icon_trap: iconTrap,
  icon_elevator: iconElevator,
  icon_monster: iconMonster,
  icon_elite: iconElite,
  icon_boss_door: iconBossDoor,
  icon_start: iconStart,
  emo_sweat: emoSweat,
  emo_rage: emoRage,
  emo_question: emoQuestion,
  emo_dead: emoDead,
  emo_cool: emoCool,
  ev_vending: evVending,
  ev_takeout: evTakeout,
  ev_intern: evIntern,
  ev_meeting: evMeeting,
  ev_coffee: evCoffee,
  ev_shrine: evShrine,
  ev_rooftop: evRooftop,
  it_keyboard: itKeyboard,
  it_fish_rod: itFishRod,
  it_ppt_sword: itPptSword,
  it_kfc_blade: itKfcBlade,
  it_hoodie: itHoodie,
  it_noise_cancel: itNoiseCancel,
  it_thick_face: itThickFace,
  it_run_shoes: itRunShoes,
  it_iced_americano: itIcedAmericano,
  it_badge: itBadge,
  it_red_face: itRedFace,
  it_gpt_ring: itGptRing,
  it_v50: itV50,
  it_toilet_pass: itToiletPass,
  it_pdd_knife: itPddKnife,
  it_luotuo: itLuotuo,
  it_muyu: itMuyu,
  it_noodle: itNoodle,
  tal_liver: talLiver,
  tal_shield: talShield,
  tal_coin: talCoin,
  tal_sword: talSword,
  tal_star: talStar,
};

// 二期精灵（独立文件，按需扩充）：物品图标 / 新世界地砖 / 新世界怪物 / 跟班 / 大运重卡
// v1.3 混沌抽象扩展包：24×24 像素大手势 / 混沌装备图标 / 乱入精英怪 / 抽象奇遇插画
// v2.0 三大新位面与混沌加料精灵；v3.0 四大新位面、出身、消耗品、新天赋、成就、大拇指手势
Object.assign(SPRITES, ICON_SPRITES, CREATURE_SPRITES, CHAOS_SPRITES, V2_SPRITES, V3_SPRITES);

export const FALLBACK_SPRITE_ID = 'emo_question';

// =============================================================================
// SpriteManager：离屏缓存 + 锐利绘制
// =============================================================================

export interface DrawSpriteOptions {
  flipX?: boolean;
  alpha?: number;
  /** 覆盖色（受击白闪等）：返回该颜色的纯色剪影 */
  tint?: string;
}

let customCanvasFactory: (() => HTMLCanvasElement) | null = null;

/** 允许小游戏等无 DOM 运行时注入离屏画布工厂（如 tt.createCanvas） */
export function setCanvasFactory(factory: () => HTMLCanvasElement): void {
  customCanvasFactory = factory;
}

function createOffscreenCanvas(): HTMLCanvasElement {
  if (customCanvasFactory) return customCanvasFactory();
  const g = globalThis as unknown as { tt?: { createCanvas?: () => HTMLCanvasElement } };
  if (g.tt?.createCanvas) return g.tt.createCanvas();
  return document.createElement('canvas');
}

const cache = new Map<string, HTMLCanvasElement>();

function normalizeRows(rows: string[]): string[] {
  const w = Math.max(...rows.map((r) => r.length));
  return rows.map((r) => r.padEnd(w, '.'));
}

/** 取得（或首次渲染并缓存）某精灵的 1:1 离屏画布 */
export function getSpriteCanvas(id: string): HTMLCanvasElement {
  const hit = cache.get(id);
  if (hit) return hit;
  const def = SPRITES[id] ?? SPRITES[FALLBACK_SPRITE_ID];
  const rows = normalizeRows(def.rows);
  const w = rows[0].length;
  const h = rows.length;
  const canvas = createOffscreenCanvas();
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        ctx.fillStyle = SPRITE_PALETTE[ch] ?? '#ff00ff';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  cache.set(id, canvas);
  return canvas;
}

/** 取得纯色剪影版本（用于受击白闪），同样缓存 */
export function getTintedCanvas(id: string, tint: string): HTMLCanvasElement {
  const key = `${id}|${tint}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const src = getSpriteCanvas(id);
  const canvas = createOffscreenCanvas();
  canvas.width = src.width;
  canvas.height = src.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(src, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  cache.set(key, canvas);
  return canvas;
}

export function getSpriteSize(id: string): { w: number; h: number } {
  const def = SPRITES[id] ?? SPRITES[FALLBACK_SPRITE_ID];
  const rows = normalizeRows(def.rows);
  return { w: rows[0].length, h: rows.length };
}

/** 以左上角 (x, y) 为锚点，整数倍缩放绘制 */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  scale: number,
  opts: DrawSpriteOptions = {},
): void {
  const src = opts.tint ? getTintedCanvas(id, opts.tint) : getSpriteCanvas(id);
  const w = src.width * scale;
  const h = src.height * scale;
  const prevSmoothing = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = opts.alpha ?? 1;
  if (opts.flipX) {
    ctx.save();
    ctx.translate(Math.round(x) + w, Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(src, 0, 0, w, h);
    ctx.restore();
  } else {
    ctx.drawImage(src, Math.round(x), Math.round(y), w, h);
  }
  ctx.imageSmoothingEnabled = prevSmoothing;
  ctx.globalAlpha = 1;
}

/** 以中心点 (cx, cy) 为锚点绘制 */
export function drawSpriteCentered(
  ctx: CanvasRenderingContext2D,
  id: string,
  cx: number,
  cy: number,
  scale: number,
  opts: DrawSpriteOptions = {},
): void {
  const size = getSpriteSize(id);
  drawSprite(ctx, id, cx - (size.w * scale) / 2, cy - (size.h * scale) / 2, scale, opts);
}

/** 外部 Sprite Sheet 接入点：把 spriteId 映射到外部 PNG 切片，无需修改业务代码 */
export function registerSpriteSource(id: string, source: HTMLCanvasElement): void {
  cache.set(id, source);
}
