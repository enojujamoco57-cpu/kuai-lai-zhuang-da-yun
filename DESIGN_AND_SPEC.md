# 《快来撞大运》— 游戏设计文档与技术实施方案（MVP v1.0）

> **文档定位**：本文件为可直接交付工程实施（ZCode）的完整策划与技术蓝图。涵盖核心玩法、竖屏分屏交互、迷雾地图、半自动战斗、装备/遗物/羁绊、标签驱动剧情引擎、抽象像素视觉规范及抖音小游戏平滑迁移架构。

---

## 1. 项目概览

| 维度 | 确定方案 |
| :--- | :--- |
| **目标平台** | 抖音小游戏（竖屏 9:16 比例，MVP 先以 Web H5 原型形态开发，架构解耦以便后续无缝迁移至抖音小游戏/Cocos） |
| **核心循环** | 局内 Roguelike 冒险（单局 5–10 分钟）+ 局外永久养成与图鉴收集 |
| **世界观** | **无限流 / 梗宇宙穿梭**（多主题位面架构，MVP 第一章：**「赛博打工人・大厂深渊」**） |
| **画面布局** | 竖屏上下分屏：上半屏（~45%）Canvas 像素地图/战斗/事件插画；下半屏（~55%）文字交互日志、选项按钮与装备抽屉 |
| **美术风格** | **抽象表情包 / 涂鸦感的像素风（Meme Pixel Art）**（粗轮廓像素、搞笑神态、高饱和点缀） |
| **商业化** | MVP 阶段**不接入任何广告或内购**，纯免费玩法原型与内容打磨 |
| **技术栈** | Vite + React 18 + TypeScript + Tailwind CSS（下半屏 UI）+ HTML5 Canvas 2D（上半屏像素渲染）+ Zustand（状态同步） |

---

## 2. 屏幕布局与交互设计（9:16 竖屏）

桌面端浏览器预览时，居中锁定手机竖屏视口（建议最大宽度 `430px`，高度 `100dvh`，外围深色背景）。

```text
+-----------------------------------+
| [第1层: 茶水间迷雾]  HP 85/100 💰42 |  <- 顶部极简状态栏 (约 6%)
+-----------------------------------+
|                                   |
|     上半屏 Canvas 像素舞台 (~42%)  |
|   [模式A] 5x5 迷雾翻格地图         |
|   [模式B] 半自动回合制像素战斗     |
|   [模式C] 抽象像素事件/Boss特写    |
|                                   |
+-----------------------------------+
| ⚡大招: [发疯文学 80%]  [2x加速]   |  <- 战斗/探索快捷条 (约 7%)
+-----------------------------------+
| > 你翻开了工位隔板，发现一只野生    |
|   「需求变更怪」正在偷偷改 PRD！    |  <- 下半屏：滚动文字日志区
| > [羁绊触发] 赛博摸鱼(2): 闪避+15% |     (约 22%, 支持关键字高亮)
+-----------------------------------+
| [ 1. 假装去上厕所 (敏捷检定 65%) ] |
| [ 2. 甩出《V我50券》收买它 ★遗物 ] |  <- 动态交互选项区 (约 16%)
| [ 3. 直接红温开干！(进入战斗)    ] |
+-----------------------------------+
| [🎒装备/3] [🗿梗遗物/4] [🔗羁绊]   |  <- 底部抽屉切换栏 (约 7%)
+-----------------------------------+
```

---

## 3. 核心玩法系统设计

### 3.1 局内流程（MVP 第一章：赛博打工人・大厂深渊）
- **结构**：共 **3 层**（第 1 层：开放式工位区 → 第 2 层：无穷会议室 → 第 3 层：天台与总监办公室），每层为 **5×5 迷雾方格地图**。
- **单层推进**：
  1. 玩家出生在随机边缘格（初始已翻开），相邻上下左右 4 格进入「可探索（半透高亮）」状态。
  2. 点击任意「可探索」或「已翻开未处理」的格子触发对应内容：
     - `EMPTY`（空地）：安全通过，可能触发 1 句随机沙雕吐槽日志。
     - `MONSTER`（普通怪）/ `ELITE`（精英怪）：上半屏切入战斗视图，击败后掉落「窝囊费（金币）」与装备/遗物三选一。
     - `EVENT`（奇遇问号）：触发标签驱动的热梗剧情事件，下半屏出现 2–4 个分支选项。
     - `CHEST`（宝箱/快递盒）：直接获得装备、遗物或消耗品（小概率是“拼多多砍一刀陷阱盒”）。
     - `SHOP`（黑市茶水间）：用窝囊费购买装备、遗物或回血（“续命冰美式”）。
     - `TRAP`（职场陷阱）：如“临时拉会”“线上 P0 告警”，扣血或触发紧急检定。
     - `STAIRS`（电梯/安全通道）：前两层通往下一层；第 3 层为**位面 Boss 战（「画饼大魔王・P10 总监」）**。
- **局内资源**：
  - `HP`（血量 / 精力值）：归零则本局结束，生成「抽象死因战报」。
  - `ATK`（攻击 / 输出）、`DEF`（防御 / 脸皮厚度）、`SPD`（速度 / 摸鱼敏捷）、`CRIT`（暴击 / 红温率）。
  - `ENERGY`（大招能量 0–100）：战斗中随行动与受击充能，满 100 可手动点击释放**「热梗大招」**。
  - `GOLD`（窝囊费）：用于茶水间黑市消费及部分事件贿赂。

### 3.2 半自动回合制战斗系统
- **行动条（ATB）**：每个单位拥有 `gauge`（0–100），每 tick 按 `SPD` 增长，先满 100 者自动执行普攻或被动特效。
- **战斗微操（单手爽感核心）**：
  1. **热梗大招释放**：玩家能量满 100 后，按钮剧烈闪烁，点击立即插队释放当前装备/流派对应的像素特效大招（如「疯狂星期四・V我50」「已读乱回」「掀桌红温」）。
  2. **战中突发抉择（Mid-Battle Event）**：精英怪与 Boss 血量降至 50% 时暂停行动条，下半屏弹出 1 次限时/即时嘴炮选项（例如 Boss 发动“年底给你画大饼”，玩家选“信你个鬼”加暴击，或出示特定遗物直接破防）。
  3. **倍速控制**：支持 `1x` / `2x` 切换，保证单场普通战斗在 6–12 秒内爽快结束。
- **伤害公式（简明防膨胀）**：
  ```ts
  const rawDamage = Math.max(1, attacker.atk * skillMultiplier - defender.def * 0.6);
  const isCrit = Math.random() < attacker.crit;
  const finalDamage = Math.round(rawDamage * (isCrit ? attacker.critDmg : 1) * (0.95 + Math.random() * 0.1));
  ```

### 3.3 装备、梗遗物与羁绊系统

#### 槽位规则
- **核心装备（3 槽位）**：`weapon`（武器）、`armor`（防具）、`accessory`（饰品）。新获得同槽位装备时可选择「替换」或「分解换窝囊费」。
- **梗遗物（Relics）**：无数量上限，获得即生效，提供被动机制修改**并作为剧情事件的解锁钥匙（Tag）**。
- **品质稀有度**：`common`（白）、`rare`（蓝）、`epic`（紫）、`legendary`（金）。

#### 三大核心羁绊（Synergy）
每件装备与遗物带有 1 个羁绊标签，凑齐 2 件 / 3 件激活：
1. **`moyu`【赛博摸鱼流】**：
   - (2件) 闪避率 +18%，每次闪避回复 5% 最大生命；
   - (3件) 每第 3 次行动触发「带薪拉屎」：免疫下一次伤害并反击 150% 攻击力。
2. **`hongwen`【红温爆击流】**：
   - (2件) 暴击率 +20%，暴击伤害 +35%；
   - (3件) 血量每降低 10%，攻击力 +8%；释放大招必暴击。
3. **`chouxiang`【抽象嘴炮流】**：
   - (2件) 能量获取速度 +35%，普攻有 30% 概率附加「精神污染（每回合掉血）」；
   - (3件) 释放热梗大招时额外造成 1 回合「宕机（眩晕）」并触发双倍文字弹幕伤害。

#### MVP 装备与梗遗物清单（共 18 件）

| ID | 名称 | 类型 | 品质 | 羁绊 | 效果 / 梗描述 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `eq_keyboard` | 机械键盘（青轴） | 武器 | 白 | `hongwen` | ATK+8，敲击声震慑工位，暴击率+5% |
| `eq_fish_rod` | 摸鱼折叠钓竿 | 武器 | 蓝 | `moyu` | ATK+10, SPD+4，普攻有 20% 概率偷取 3 窝囊费 |
| `eq_ppt_sword` | 赋能闭环 PPT 之剑 | 武器 | 紫 | `chouxiang` | ATK+15，大招充能+15，附带“颗粒度对齐”精神污染 |
| `eq_kfc_blade` | 疯狂星期四圣剑 | 武器 | 金 | `hongwen` | ATK+22, CRIT+15%，大招变为「V我50天降炸鸡」（280%伤害） |
| `eq_hoodie` | 格子衫防弹衣 | 防具 | 白 | `moyu` | DEF+6, HP+20，程序员基础护甲 |
| `eq_noise_cancel` | 降噪耳机 Pro | 防具 | 蓝 | `moyu` | DEF+9, SPD+3，免疫首次负面状态，“听不见就是没需求” |
| `eq_thick_face` | 已读不回厚脸皮 | 防具 | 紫 | `chouxiang` | DEF+14, HP+35，受击时额外获得 +12 大招能量 |
| `eq_run_shoes` | 提桶跑路神行靴 | 防具 | 金 | `moyu` | DEF+12, SPD+10，闪避+15%，濒死时 1 次锁血 1 HP 并回血 30% |
| `eq_iced_americano` | 续命大杯冰美式 | 饰品 | 白 | `hongwen` | SPD+5, ATK+4，每场战斗前 2 回合攻速提升 |
| `eq_badge` | 外包临时工牌 | 饰品 | 蓝 | `chouxiang` | HP+15, DEF+5，茶水间黑市购物打 8 折 |
| `eq_red_face` | 红温蒸汽散热器 | 饰品 | 紫 | `hongwen` | CRIT+18%, ATK+8，暴击时为自己回复 4 HP |
| `eq_gpt_ring` | 赛博替身戒指 | 饰品 | 金 | `chouxiang` | ATK+12, SPD+6，每回合自动追加 1 次 40% 攻击力的“AI代打” |
| `rel_v50` | V我50 优惠券 | 遗物 | 蓝 | `chouxiang` | 剧情钥匙：可在多个事件中贿赂 NPC；每层开始获得 15 窝囊费 |
| `rel_toilet_pass` | 带薪拉屎 VIP 卡 | 遗物 | 蓝 | `moyu` | 剧情钥匙：解锁厕所隐藏事件；每次翻开空地回复 3 HP |
| `rel_pdd_knife` | 拼多多砍一刀券 | 遗物 | 紫 | `chouxiang` | 剧情钥匙：可将 Boss 血量强行砍掉 12%（但总差 0.01% 砍不死） |
| `rel_luotuo` | 祥子同款拉车绳 | 遗物 | 白 | `hongwen` | HP上限+25，攻击+4，“体面的打工人” |
| `rel_muyu` | 电子木鱼 | 遗物 | 紫 | `moyu` | 每次进入战斗自动敲击 3 下，获得 15 护盾与 +10 功德（能量） |
| `rel_noodle` | 凌晨三点泡面碗 | 遗物 | 金 | `hongwen` | 战后额外回复 15% HP；触发隐藏剧情“天台夜谈” |

### 3.4 标签驱动剧情引擎与 MVP 事件清单

#### 引擎规则
- 每个事件是一条 JSON 对象，支持：
  - `conditions`: `{ floor?: number[], requiresFlags?: string[], excludesFlags?: string[], requiresRelics?: string[] }`
  - `choices`: 每个选项可配置 `requiresRelic`（有该遗物才高亮可用）、`check`（基于 `ATK/DEF/SPD/CRIT` 或纯概率的检定，成功/失败不同分支）、`effects`（增减 HP/金币/装备/遗物、设置 `flag` 触发后续连锁事件、或直接进入战斗）。
- **连锁剧情线（MVP 含 3 条）**：
  1. **【带薪拉屎暗网线】**：第 1 层厕所偶遇神秘前辈（设 `flag: toilet_alliance`）→ 第 2 层获得秘密暗号与遗物 → 第 3 层 Boss 战前可直接破坏总监电源削弱 Boss。
  2. **【疯狂星期四教派线】**：第 1 层遇到乞讨 50 元的神秘人（给钱设 `flag: kfc_believer`）→ 第 2 层触发教派回礼 → 第 3 层概率直接赠予金色武器「疯狂星期四圣剑」。
  3. **【离职审批修罗场线】**：第 1 层捡到前任留下的《离职交接文档》（设 `flag: resign_doc`）→ 第 2 层 HR 阻拦检定 → 第 3 层解锁隐藏真结局「反向收购大厂」。

#### MVP 18 个热梗奇遇事件目录（ZCode 按此清单编写完整 JSON 文案）
1. `evt_kfc_1`：周四的神秘私信（连锁线 2 起点）
2. `evt_kfc_2`：肯德基教派的报恩（需 `kfc_believer`）
3. `evt_toilet_1`：3 号隔间的神秘敲门声（连锁线 1 起点，有 `rel_toilet_pass` 可直接进 VIP 房）
4. `evt_toilet_2`：茶水间地下情报网（需 `toilet_alliance`）
5. `evt_resign_1`：工位抽屉里的《前任交接遗书》（连锁线 3 起点）
6. `evt_resign_2`：HRBP 的温柔挽留（需 `resign_doc`）
7. `evt_pdd_box`：闪烁着 99.99% 进度的神秘快递盒（有 `rel_pdd_knife` 可反杀拿大奖）
8. `evt_dingtalk`：午夜连环 Ding 夺命连环催（敏捷检定躲避 vs 红温硬刚）
9. `evt_coffee_god`：坏掉的自动咖啡机（投币赌极品冰美式或喝出黑暗料理）
10. `evt_ppt_master`：满口“抓手、闭环、颗粒度”的传教士（嘴炮对线）
11. `evt_intern_help`：迷路的实习生向你求助（消耗 HP 帮忙换好人卡/遗物 vs 甩锅）
12. `evt_muyu_monk`：工位里敲电子木鱼的赛博大师（加功德/换遗物）
13. `evt_meeting_loop`：永远开不完的“对齐会”（选择摸鱼刷手机 / 掀桌战斗）
14. `evt_takeout_thief`：外卖柜里的神秘无名奶茶（喝下触发随机 Buff 或拉肚子）
15. `evt_bug_shrine`：祖传屎山代码祭坛（献祭装备升级品质 vs 强行重构触发大 Bug 怪）
16. `evt_vending_ai`：觉醒自我意识的零食贩卖机（用 `rel_v50` 白嫖或智力问答）
17. `evt_rooftop_noodle`：天台凌晨三点的泡面摊（有 `rel_noodle` 解锁满血+全属性增益）
18. `evt_boss_pre`：总监办公室门前的最后抉择（检测 3 条连锁线 `flags`，提供削弱 Boss 或特殊剧情分支）

### 3.5 局外养成与图鉴（Meta-Progression）
- **局外货币**：每局结束按探索层数、击杀数、收集梗数发放「梗能量（Meme Points）」。
- **局外天赋树（5 项永久升级）**：
  1. 钢铁肝（初始最大 HP +10 / 级，最高 5 级）
  2. 厚脸皮（初始 DEF +2 / 级，最高 5 级）
  3. 摸鱼老手（初始窝囊费 +15 / 级，最高 5 级）
  4. 阴阳怪气（初始 ATK +2 / 级，最高 5 级）
  5. 天选玩梗人（开局随机赠送 1 件蓝/白梗遗物，1 级解锁）
- **抽象战报卡片**：阵亡或通关时生成带像素表情、抽象死因标题（如“死于第 2 层无意义对齐会”“被画饼撑死”）、本局羁绊与装备截图风的总结卡片。

---

## 4. 抽象像素风 Canvas 视觉实现方案

为了在 MVP 阶段**零外部美术依赖、零版权风险、加载极快**，同时完美呈现“抽象表情包 + 像素风”的独特质感：
1. **程序化像素精灵矩阵（Pixel Matrix Renderer）**：
   - 在 `src/render/pixelSprites.ts` 中定义 `12×12` 或 `16×16` 的字符像素矩阵（每个字符对应调色板颜色），启动时离屏渲染为 `OffscreenCanvas` / `HTMLCanvasElement` 缓存，战斗与地图中以整数倍缩放绘制（`ctx.imageSmoothingEnabled = false`）。
   - 核心精灵集：主角（戴耳机打工人）、6 种普通/精英怪（需求变更怪、PPT 怪、催命闹钟怪、屎山代码怪、卷王、HR 傀儡）、Boss（画饼 P10 总监）、地图图标（迷雾、宝箱、问号、茶水间、电梯、陷阱）、抽象表情气泡（流汗黄豆、红温冒烟、问号脸）。
2. **微动效增强喜感**：
   - 战斗待机呼吸上下 1px 抖动、受击白闪 + 屏幕微震、攻击冲刺残影、暴击/大招弹出像素风夸张飘字（`红温暴击 -68!`、`已读乱回!`、`MISS 摸鱼成功`）。
3. **资源替换扩展性**：
   - `SpriteManager` 统一通过 `spriteId` 获取渲染源，后续美术升级时只需把 `spriteId` 映射到外部 PNG Sprite Sheet，无需修改任何业务代码。

---

## 5. 技术架构与抖音小游戏迁移预留

### 5.1 目录结构（统一置于 `E:\gemini\meme-verse-roguelike`）

```text
E:\gemini\meme-verse-roguelike\
├── DESIGN_AND_SPEC.md          # 本设计文档
├── ZCODE_HANDOFF.md            # ZCode 分阶段实施指令
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
└── src/
    ├── main.tsx
    ├── App.tsx                 # 9:16 竖屏外壳与主路由（标题/局内/天赋/图鉴/结算）
    ├── platform/               # 平台适配层（预留抖音小游戏 tt.* 桥接）
    │   └── storage.ts          # StorageAdapter: Web localStorage / 未来 tt.getStorageSync
    ├── engine/                 # 【纯 TS 核心引擎层，严禁引入 React/DOM】
    │   ├── types.ts            # 全局数据结构（Player, Enemy, Tile, Item, Event, MetaState）
    │   ├── mapGenerator.ts     # 5x5 迷雾地图生成与翻格解锁逻辑
    │   ├── combatEngine.ts     # ATB 半自动回合制战斗状态机、伤害公式、大招、羁绊计算
    │   ├── eventEngine.ts      # 标签驱动事件抽取、条件匹配、属性检定与连锁 flags
    │   ├── synergyCalc.ts      # 装备属性汇总与 3 套羁绊激活计算
    │   └── metaSystem.ts       # 局外天赋加成、图鉴记录、抽象死因生成
    ├── data/                   # 【纯数据配置层 JSON/TS】
    │   ├── items.ts            # 18 件装备与梗遗物配置
    │   ├── enemies.ts          # 6 种怪物 + 1 位面 Boss 配置
    │   ├── events.ts           # 18 个热梗事件与 3 条连锁剧情配置
    │   └── talents.ts          # 5 项局外天赋与图鉴元数据
    ├── render/                 # 上半屏 HTML5 Canvas 像素渲染层
    │   ├── pixelSprites.ts     # 抽象表情包像素精灵矩阵与调色板
    │   ├── MapCanvas.tsx       # 5x5 迷雾翻格交互画布
    │   └── BattleCanvas.tsx    # 半自动像素战斗舞台与飘字/震屏特效
    ├── store/
    │   └── useGameStore.ts     # Zustand 桥接 engine 与 React UI
    └── components/             # 下半屏 React 交互组件
        ├── TopStatusBar.tsx    # 血量、金币、层数
        ├── NarrativeLog.tsx    # 滚动文字日志流
        ├── ChoicePanel.tsx     # 剧情选项 / 战斗大招 / 战利品三选一
        ├── BottomDrawer.tsx    # 装备、梗遗物、羁绊详情抽屉
        ├── MetaUpgradeModal.tsx# 局外天赋与图鉴界面
        └── RunSummaryCard.tsx  # 抽象战报/死因结算卡片
```

### 5.2 核心 TypeScript 接口契约（`src/engine/types.ts` 规范）

```ts
export type SynergyTag = 'moyu' | 'hongwen' | 'chouxiang';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type EquipSlot = 'weapon' | 'armor' | 'accessory';

export interface StatBonus {
  hp?: number;
  atk?: number;
  def?: number;
  spd?: number;
  crit?: number;      // 0 ~ 1
  critDmg?: number;   // 如 0.35 表示 +35%
  dodge?: number;     // 0 ~ 1
}

export interface ItemDef {
  id: string;
  name: string;
  kind: 'equipment' | 'relic';
  slot?: EquipSlot;
  rarity: Rarity;
  synergy: SynergyTag;
  spriteId: string;
  desc: string;
  memeQuote: string;
  stats: StatBonus;
  specialEffectId?: string;
}

export type TileType = 'start' | 'empty' | 'monster' | 'elite' | 'event' | 'chest' | 'shop' | 'trap' | 'stairs';
export type TileState = 'hidden' | 'reachable' | 'revealed' | 'cleared';

export interface MapTile {
  x: number;
  y: number;
  type: TileType;
  state: TileState;
  payloadId?: string; // 指定的怪物ID或事件ID
}

export interface EventChoice {
  id: string;
  text: string;
  requiresRelic?: string;
  requiresGold?: number;
  check?: { stat: 'atk' | 'def' | 'spd' | 'luck'; difficulty: number };
  onSuccess: EventOutcome;
  onFail?: EventOutcome;
}

export interface EventOutcome {
  log: string;
  hpDelta?: number;
  goldDelta?: number;
  grantItemId?: string;
  grantRandomItem?: boolean;
  setFlag?: string;
  startBattleEnemyId?: string;
  bossDebuff?: string;
}

export interface GameEventDef {
  id: string;
  title: string;
  spriteId: string;
  description: string;
  floors: number[];
  requiresFlags?: string[];
  excludesFlags?: string[];
  requiresRelics?: string[];
  choices: EventChoice[];
}
```

---

## 6. 质量与体验红线（验收标准）

1. **一局闭环完整可玩**：从标题页 → 选开局 → 3 层 5×5 迷雾探索 → 战斗/大招/战中嘴炮 → 装备/遗物/羁绊构筑 → 击败 Boss 或抽象阵亡 → 结算战报 → 局外升级再开一局，全程零死锁、零报错。
2. **手机竖屏单手体验**：所有按钮高度 ≥ 44px，文字清晰不溢出，日志自动滚动到底部。
3. **像素锐利清晰**：Canvas 使用 `devicePixelRatio` 适配与 `imageSmoothingEnabled = false`，杜绝模糊抗锯齿。
4. **纯 TS 引擎解耦**：`src/engine/` 下不出现 `window`、`document`、`React` 引用，方便后续直接打包抖音小游戏。
