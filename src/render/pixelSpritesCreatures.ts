// =============================================================================
// 像素生物精灵：大运重卡 / 修仙界 & 异世界怪物与 Boss / 跟班 / 事件插画
// -----------------------------------------------------------------------------
// 画法约定与 pixelSprites.ts 一致：'.' 为透明，字符查 SPRITE_PALETTE。
// 16×16 生物默认朝右（渲染时由程序按朝向水平翻转）；truck 车头朝左。
// 车箱侧面保留约 12×6 纯 'r' 红底区域（程序会在上面写字）。
// =============================================================================

import type { SpriteDef } from './pixelSprites';

const truck: SpriteDef = {
  rows: [
    '................g.l.g...................',
    '...............l.g.l.g..................',
    '..............g..kkk....................',
    '........kkkkkkkkkkdk....................',
    '........kqqqqqqqkkdk....................',
    '........kqqqqqqqkkdkkkkkkkkkkkkkkkkkkk..',
    'cywyc...kqqqqqqqk...krrrrrrrrrrrrrrrrkl.',
    'cwywc...ksskssksk...krrrrrrrrrrrrrrrrk.l',
    '.cyc....kbBbbBbbk...krrrrrrrrrrrrrrrrkl.',
    '.kkkkkkkkbbBbbBbk...krrrrrrrrrrrrrrrrk.l',
    'kddddk..kbBbbBbbk...krrrrrrrrrrrrrrrrk..',
    'kddddkkddddddddddddddddddddddddddddddk..',
    'kddddkkddddddddddddddddddddddddddddddk..',
    'kkkkkk.kkkk.kkkkkkkkkk.kkkk.kkk.kkkk....',
    '......kKggKk..........kKggKk...kKggKk...',
    '.......kkkk............kkkk.....kkkk....',
  ],
};

// ---------- 修仙界怪物（16×16，默认朝右） ----------

const xxXijun: SpriteDef = {
  rows: [
    '....kkkkkk......',
    '..kkyyyyyykk....',
    '.kyyykyyyyyyk...',
    '.kyykyykkyyyk...',
    '.kyyyykkyyyyk...',
    '..kyyyyyyyyk....',
    '....kkkkkk......',
    '.......kkkk.....',
    '......kKKKKk....',
    '.....kKssssKk...',
    '.....kskssksk...',
    '.....ksdssdsk...',
    '.....ksskkssk...',
    '..kskkppppkksk..',
    '.kskppppppppksk.',
    '..kPPPPPPPPPPk..',
  ],
};

const xxDanlu: SpriteDef = {
  rows: [
    '..G...kGk....o..',
    '.GG..kGGk...y...',
    '..G.kGGGGk..o...',
    '....kGGGGk......',
    '.k...kkkkk...k..',
    '.kkkooooooookkk.',
    '..kooooooooook..',
    '.koooooooooooook',
    '.kooooRoyoooook.',
    '.kooooorooooook.',
    '.kooooKoooooook.',
    '..kooooooooook..',
    '...kkkkkkkkkk...',
    '..kOk..kOk..kOk.',
    '..kOk..kOk..kOk.',
    '..kOk..kOk..kOk.',
  ],
};

const xxJiejie: SpriteDef = {
  rows: [
    '.p....p.....p...',
    '..p..kkkk..p....',
    '...kkPPPPkk.....',
    '..kPPKKKKPPk....',
    '..kPKmKKmKPk....',
    '..kPPkkkkkPPk...',
    '..kPPwkwkwkPPk..',
    '..kPPkkkkkPPk...',
    '..kPPPPPPPPPk...',
    '.kPPPPPPPPPPPk..',
    '.kPkPPPPPPPPkPk.',
    '.ksk.kPPPPk.ksk.',
    '..k..kPPPPk..k..',
    '....kPPPPPPk....',
    '....kPkPPkPk....',
    '...kkkkkkkkkk...',
  ],
};

const xxTianlei: SpriteDef = {
  rows: [
    '....kkkkkkkk....',
    '..kkEEEEEEEEkk..',
    '.kEEEkrkEEkrkEk.',
    '.kEEEkkkEEkkkEk.',
    '.kEEEEEEEEEEEEk.',
    '..kEkKkKkKkKEk..',
    '..kEEEEEEEEEEk..',
    '...kkEEkkEEkk...',
    '..kEEk....kEEk..',
    '..kEkyyyyyykEk..',
    '...kkyyyyyykk...',
    '....kywwwwyk....',
    '....kywkkwyk....',
    '....kyywwyyk....',
    '.....kyyyyk.....',
    '......kk........',
  ],
};

const xxZhangmen: SpriteDef = {
  rows: [
    '.....kkkk.......',
    '....kwwwwk......',
    '..kkwwwwwwkk....',
    '.kwwwwwwwwwwk...',
    '.kwsssssssswk...',
    '.kwsKYssKYswk...',
    '.kwsssssssswk...',
    '..kwwwwwwwwk....',
    '..kwwwwwwwwk....',
    '...kwwwwwwk.....',
    '..kBBkwwwwk.kkk.',
    '..kBBkwggwkkyyyk',
    '..kBBkwggwskyyyk',
    '...kwwwwk..kyyyk',
    '..kBBkBBBBk.kkk.',
    '..kkkkkkkkk.....',
  ],
};

const xxFeijian: SpriteDef = {
  rows: [
    '.l...l..........',
    '..l.l........kk.',
    '...l........kwwk',
    '...........kwwlk',
    '..........kwllk.',
    '.........kwKwlk.',
    '........kwwwwlk.',
    '....kkkkkyykk...',
    '....knnk.lk.....',
    '...kNnk..l......',
    '...knnk.ll......',
    '....kyk..l......',
    '..ll............',
    '.l..l...........',
    'l....l..........',
    '................',
  ],
};

const xxBossLeijie: SpriteDef = {
  rows: [
    '.kkkkkkkkkkkk...',
    'kEEEEEEEEEEEEk..',
    'kEEkEEEEEEEkEk..',
    'kkkkkkkkkkkkkk..',
    '..kyk.....kyk...',
    '..kyk.....kyk...',
    '....kkkkkk......',
    '...kSSSSSSk.....',
    '...ksKssKsk.....',
    '...kssssssk.....',
    '...kwgwwgwk.....',
    '..kywwwwwwyk....',
    '.kyPPPPPPPPykGk.',
    '.kyyyyyyyyyykGk.',
    '.kyPPPPPPPPykwk.',
    '.kkkkkkkkkkkkkk.',
  ],
};

// ---------- 异世界怪物（16×16，默认朝右） ----------

const ikSlime: SpriteDef = {
  rows: [
    '................',
    '................',
    '......kkkk......',
    '....kkbbbbkk....',
    '...kbbbbbbbbk...',
    '..kbqbbbbbbbbk..',
    '.kbwwwbbbwwwbbk.',
    '.kbwkwbbbwwkwbk.',
    '.kbwwwbbbwwwbbk.',
    '.kbbbbbkkbbbbbk.',
    '.kbbbbbKKKbbbbk.',
    '.kbBBbkRRkBBbbk.',
    '..kbBBbkmkBBbk..',
    '...kBBBBBBBBk...',
    '....kkkkkkkk....',
    '................',
  ],
};

const ikGoblin: SpriteDef = {
  rows: [
    '................',
    '.k...........k..',
    '.kGk.kkkkkk.kGk.',
    '.kGGkGGGGGGkGGk.',
    '.kGkkkkkkkkkGk..',
    '..kGkcwkwckGk...',
    '..kGkwkwkwkGk...',
    '...kGGGGGGGk....',
    '....kDDDDDk.....',
    '..kkDDwwwDDkk...',
    '.kGkDwwwwwkGk...',
    '.kGkDwwkwwkGk...',
    '..kkDwwwwwk.....',
    '....kDDkDDk.....',
    '....kDkkDk......',
    '....kk..kk......',
  ],
};

const ikMimic: SpriteDef = {
  rows: [
    '..kkkkkkkkkkkk..',
    '.knnnnnnnnnnnnk.',
    '.knnnnwwwknnnnk.',
    '.knnnnwkwknnnnk.',
    '.knnnnnnnnnnnnk.',
    '.kkkkkkkkkkkkkk.',
    '.kwKwKwKwKwKwKk.',
    '.kKKKKKKKKKKKKk.',
    '.kKKKKKKKKKKKKk.',
    '.kKKKmmmmmmKKKk.',
    '.kKKKmmmmmmKKKk.',
    '.kwKwKwKwKwKwKk.',
    '.knnnnyyknnnnnk.',
    '..kkkkkkkkkkkk..',
    '...kNk....kNk...',
    '...kkk....kkk...',
  ],
};

const ikChuuni: SpriteDef = {
  rows: [
    '....kkkkkk......',
    '...kKKKKKKk.....',
    '..kKKKKKKKKk....',
    '..kKKssKKKKk....',
    '..kKksrKKKKk....',
    '..kKksssKKKk....',
    '...kkkskKKk.....',
    '..kkkkkkkkkk....',
    '.kRkKKKKKKkRk...',
    '.kRkKKKKKKkkRRk.',
    '.kRkKKKKKKkskKk.',
    '.kRkkKKKKKk.kKk.',
    '.kRRkkKKKkk.kKk.',
    '..kRRkkKKk..kPk.',
    '...kRRkkkk...k..',
    '....kkkk........',
  ],
};

const ikCreditor: SpriteDef = {
  rows: [
    '.....kkkkk......',
    '....ksssssk.....',
    '....kkkkkkk.....',
    '....kdkkkdk.....',
    '....ksssssk.kkk.',
    '....ksskkssk.kwk',
    '....ksssssk.krk.',
    '...kkKKKKKkk.kwk',
    'kkkkKwwrwwKk.krk',
    'kNNkKwwrwwKk.kkk',
    'kNNNKswrswK.....',
    'kNNNkKwwwKk.....',
    'kwwwwkkkkk......',
    '.kkkkkkkk.......',
    '..kdk..kdk......',
    '..kkk..kkk......',
  ],
};

const ikDragon: SpriteDef = {
  rows: [
    '...kk....kk.....',
    '...kwkkkkwk.....',
    '..krrrrrrrrk....',
    '.krrwkrrrwkrrk..',
    '.krrwkrrrwkrrkk.',
    '.krrqkrrrqkrrkk.',
    '..krrrrrKKrrkk..',
    '...kkrrrkkkk....',
    '.kRkkkkkkkkkkk..',
    '.kRRkwwwwwwwwk..',
    '.kRRkwrwwrwwwk..',
    '.kRRkwrrwwrrwk..',
    '.kRRkkkkkkkkkk..',
    '..kk.krrk..kkk..',
    '.....krrk..kRRk.',
    '.....kkkk...kkk.',
  ],
};

const ikBossMaou: SpriteDef = {
  rows: [
    '..kwk......kwk..',
    '..kwk......kwk..',
    '..kkkkkkkkkkkk..',
    '.kdssssssssssdk.',
    '.kdsKssKssssdk..',
    '.kdssssssssssdk.',
    '..kwwwwwwwwk....',
    '..kwwwwwwwwk....',
    '...kkkkkkkk.....',
    '.KkeeeeeeeeekK..',
    '.KkeekrrrrkeekK.',
    '.KkskqqqqqksekK.',
    '.KkeekyryyrkeKk.',
    '..kkeekkkkkeek..',
    '..PkeeeeeeeekP..',
    '...kkkkkkkkk....',
  ],
};

// ---------- 跟班（16×16，默认朝右，体型略小、底部对齐） ----------

const cpDog: SpriteDef = {
  rows: [
    '.kk.......kk....',
    'kOok.....kOok...',
    'kOokyyyyykOok...',
    '.koywwwkwwwyok..',
    '.koywkwkwkwok...',
    '.koywwwkwwwyok..',
    '.koyyyyskyyok...',
    '..kyyyskyyk.....',
    '..kcwcywcwck....',
    '..koyyyyyyok....',
    '.koyyyyyyyyok...',
    'kokyyyyyyyyok...',
    'kokkyyyyyyyok...',
    '..kokyyyyyykok..',
    '..kkk.kyyk.kkk..',
    '.....kkk.kkk....',
  ],
};

const cpIntern: SpriteDef = {
  rows: [
    '........kkkk....',
    '.kkkkkkkkkk.....',
    'kKdKKKKksssssk..',
    'kKKKKKKksskskssk',
    'kKKKKKKkssqskss.',
    'kKKKKKKksskksss.',
    'kkkkkkkk.kssssk.',
    '.......kwwwwk...',
    '......kwwywwk...',
    '......kwwywwk...',
    '......kwwwwwk...',
    '......kswwwsk...',
    '.......kwwwk....',
    '.......kdkdk....',
    '.......kdkdk....',
    '.......kkkkk....',
  ],
};

const cpZenAi: SpriteDef = {
  rows: [
    '..kwkkwwkkwk....',
    '..kwkwkkwkwk....',
    '..kwwkkwwkkk....',
    '......cc........',
    '......kyyk......',
    '.....kyyyyk.....',
    '....kyKKKKyk....',
    '....kyKcKcKyk...',
    '....kyKKccKyk...',
    '.....kyyyyk.....',
    '...kkyyyyyykk...',
    '..kyykyyyykyyk..',
    '..kyykyyyykyyk..',
    '..kyyYYyyYYyyk..',
    '.kpkpppppppkpk..',
    '..kkpppppppkk...',
  ],
};

const cpSwordSpirit: SpriteDef = {
  rows: [
    '..kkkkkkkkkk....',
    '.kwwwwwwwwwwk...',
    '.kwyywyywyywwk..',
    '.kwy.wy.wywwwk..',
    '.kwyywyywyywwk..',
    '..kkkkkkkkkkk...',
    '.....kk.y.......',
    '......kyk.......',
    '.....kywwk......',
    '....ykddddk.....',
    '....ykwwwwky....',
    '..kkkyyyyykkk...',
    '.....knnk.......',
    '.....kNNk.......',
    '......kyk.......',
    '................',
  ],
};

const cpPill: SpriteDef = {
  rows: [
    '.....kkkk.......',
    '....kssssk..g...',
    '...kwssssk......',
    '...kssksksk.....',
    '...kssssOkg.....',
    '....kkkkk..g....',
    '..kkknnnnnkk....',
    '.knnnnnnnnnnk...',
    '.knnKkkkkKnnk...',
    'knnkroyyorknnk..',
    'knnkroyyorknnk..',
    '.knnKkkkkKnnk...',
    '.kNnnnnnnnnNk...',
    '..kkkkkkkkkk....',
    '...ksk...ksk....',
    '...kkk...kkk....',
  ],
};

const cpMegumin: SpriteDef = {
  rows: [
    '.......kk.....r.',
    '.......kKk..kyk.',
    '......kKKk..oyo.',
    '.....kKKKKk..n..',
    '..kkKKKKKKkkkn..',
    '......kssk...n..',
    '......krkrk..n..',
    '......ksxk...n..',
    '.......kkk...n..',
    '......kKKk...n..',
    '.....kKKKKk..n..',
    '....kKKKKKkskkn.',
    '....kKKKKKk..n..',
    '...kKKKKKKk..n..',
    '...krrrrrrk..n..',
    '....kkkkkk...n..',
  ],
};

const cpAqua: SpriteDef = {
  rows: [
    '....kyyyyk......',
    '....kyyyyk......',
    '................',
    '....kkbbbk......',
    '...kbbbbbbk.....',
    '..kbssssssbk....',
    '..kbskskskbk.q..',
    '..kbsskkssbk....',
    '..kbbkqqqkbbknk.',
    '.kbbkqqqqqkbkGk.',
    '.kbbkqcqqqkskGk.',
    '.kbbkqqqqqksGGk.',
    '.kbkqqqqqqkkGGk.',
    '..kkqqqqqqqkk...',
    '...kwwwwwwwwk...',
    '....kkkkkkkk....',
  ],
};

// ---------- 事件插画（12×12） ----------

const evWheel: SpriteDef = {
  rows: [
    '.....kk.....',
    '...kkkkkk...',
    '..krrryyyk..',
    '.krrrryyyyk.',
    '.krrrroyyyk.',
    'krrrrrooyyyk',
    'kbbbbbooGGGk',
    '.bbbbboGGGk.',
    '.kbbbGGGGk..',
    '..kbbbGGk...',
    '...kkkkkk...',
    '............',
  ],
};

const evBlindbox: SpriteDef = {
  rows: [
    '............',
    '...kkkkkk...',
    '..kllllllk..',
    '..kllllllk..',
    '.kkkkkkkkkk.',
    '.kwwrrrrwwk.',
    '.kwwryyrwwk.',
    '.kwwryyrwwk.',
    '.kwwrrrrwwk.',
    '.kwwwwwwwwk.',
    '.kkkkkkkkkk.',
    '............',
  ],
};

const evLots: SpriteDef = {
  rows: [
    '.S...S....S.',
    '.S...S....S.',
    '.s...s....s.',
    '..s..s...s..',
    '..kkkkkkkk..',
    '..kNnnnnnNk.',
    '..knncnnnk..',
    '..knnnnnnk..',
    '..knncnnnk..',
    '..kNnnnnNk..',
    '...kkkkkk...',
    '............',
  ],
};

const evAuction: SpriteDef = {
  rows: [
    '............',
    '....kkkkkkk.',
    'yy.kNnnnnNk.',
    'yy.kNnnnnNk.',
    '....kkkkkkk.',
    '.......knk..',
    '......knk...',
    '.....knk....',
    '....knk.....',
    '.kkkkknkk...',
    '.knnNNnnnnk.',
    '.kkkkkkkkkk.',
  ],
};

const evChests: SpriteDef = {
  rows: [
    '............',
    '............',
    'kkkkkkkkkkkk',
    'knnkkyykkNNk',
    'kkkkkkkkkkkk',
    'knnkknnkknnk',
    'kwwkkookkllk',
    'knnkknnkknnk',
    'kwkkkookkkkk',
    'knnkknnkknnk',
    'kkkkkkkkkkkk',
    'kkk.kkk.kkk.',
  ],
};

const evDice: SpriteDef = {
  rows: [
    '............',
    '............',
    '.kkkkkk.....',
    '.kwwwwk.....',
    '.krwwrk.....',
    '.kwwwwkkkkkk',
    '.krwwrkwwwwk',
    '.kkkkkkwrrwk',
    '......kwrrwk',
    '......kwwwwk',
    '......kkkkkk',
    '............',
  ],
};

const evGrave: SpriteDef = {
  rows: [
    '............',
    '....kkkk....',
    '..kkggggkk..',
    '..kgllllgk..',
    '..kgwwwwgk..',
    '..kgwbkwgk..',
    '..kgwkwkgk..',
    '..kgwwwwgk..',
    '..kgKKKKgk..',
    '..kggggggk..',
    '.kkkkkkkkkk.',
    '.kddddddddk.',
  ],
};

const evCarp: SpriteDef = {
  rows: [
    '.........q..',
    '..q.....q...',
    '..........q.',
    '.kk...kRRk..',
    '.krrkkrrrrk.',
    'krrkkrroowk.',
    'krrkkrroookk',
    '.krrkryyyyyk',
    '..krrkyyyyk.',
    '...kkkkkkk..',
    '..q....q....',
    '............',
  ],
};

/** 生物精灵注册表（键名与程序侧 ID 严格一致） */
export const CREATURE_SPRITES: Record<string, SpriteDef> = {
  truck,
  xx_xijun: xxXijun,
  xx_danlu: xxDanlu,
  xx_jiejie: xxJiejie,
  xx_tianlei: xxTianlei,
  xx_zhangmen: xxZhangmen,
  xx_feijian: xxFeijian,
  xx_boss_leijie: xxBossLeijie,
  ik_slime: ikSlime,
  ik_goblin: ikGoblin,
  ik_mimic: ikMimic,
  ik_chuuni: ikChuuni,
  ik_creditor: ikCreditor,
  ik_dragon: ikDragon,
  ik_boss_maou: ikBossMaou,
  cp_dog: cpDog,
  cp_intern: cpIntern,
  cp_zen_ai: cpZenAi,
  cp_sword_spirit: cpSwordSpirit,
  cp_pill: cpPill,
  cp_megumin: cpMegumin,
  cp_aqua: cpAqua,
  ev_wheel: evWheel,
  ev_blindbox: evBlindbox,
  ev_lots: evLots,
  ev_auction: evAuction,
  ev_chests: evChests,
  ev_dice: evDice,
  ev_grave: evGrave,
  ev_carp: evCarp,
};
