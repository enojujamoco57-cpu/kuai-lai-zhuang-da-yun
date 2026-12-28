# 给 ZCode 的实施任务说明书（《梗宇宙漫游指南》MVP v1.0）

> **致执行 Agent（ZCode）**：请严格按照同目录下的 `DESIGN_AND_SPEC.md` 实施本项目。以下为拆解好的分阶段执行计划、技术规范与验收标准。请按 Milestone 顺序推进，每完成一个 Milestone 必须通过 `npm run build` 类型与构建校验后再进入下一步。

---

## 工作目录与初始化要求

- **项目根目录**：`E:\gemini\meme-verse-roguelike`
- **技术栈**：Vite + React 18 + TypeScript + Tailwind CSS + Zustand
- **初始化命令**：
  在 `E:\gemini\meme-verse-roguelike` 下初始化 Vite React-TS 项目（注意不要覆盖已有的 `DESIGN_AND_SPEC.md` 和 `ZCODE_HANDOFF.md`），安装依赖：`zustand`、`tailwindcss`、`lucide-react`（仅用于辅助小图标，主舞台必须用自定义像素 Canvas）。

---

## 分阶段执行清单（Milestones）

### Milestone 1：工程骨架、竖屏分屏框架与核心数据类型
1. 搭建 `src/engine/types.ts`、`src/platform/storage.ts`（封装 `StorageAdapter`）、`src/store/useGameStore.ts`。
2. 实现 9:16 竖屏居中的 `App.tsx` 外壳（桌面端居中显示 `max-w-[430px] h-[100dvh]`，带深色边框；移动端全屏）。
3. 实现像素风视觉基调（暗色赛博/街机底色 + 像素边框风格，高对比度高亮词条颜色）。
4. **验收**：`npm run dev` 打开后可见清晰的上下分屏结构与主界面导航（开始打工 / 天赋树 / 热梗图鉴）。

### Milestone 2：抽象像素精灵系统 + 5×5 迷雾翻格地图
1. 编写 `src/render/pixelSprites.ts`：用 12×12 / 16×16 字符矩阵绘制全套抽象表情包像素精灵（主角、6 怪物、1 Boss、宝箱、问号、茶水间、陷阱、电梯、迷雾砖块、表情气泡），支持离屏 Canvas 缓存与 crisp 像素绘制。
2. 编写 `src/engine/mapGenerator.ts`：生成 3 层 5×5 迷雾地图，保证连通性，每层合理分布普通怪、精英怪、奇遇事件、宝箱、茶水间黑市、陷阱与电梯（第 3 层为 Boss 门）。
3. 编写 `src/render/MapCanvas.tsx`：实现点击相邻格子翻开迷雾、角色像素小人移动动画、点击已翻开事件格触发交互。
4. **验收**：可在上半屏流畅翻格探索、切换楼层，下半屏同步滚动输出中文沙雕探索日志。

### Milestone 3：半自动回合制战斗 + 热梗大招 + 装备/羁绊系统
1. 编写 `src/data/items.ts`（严格录入 `DESIGN_AND_SPEC.md` 中全部 18 件装备与梗遗物）与 `src/data/enemies.ts`（6 种怪物 + P10 总监 Boss）。
2. 编写 `src/engine/synergyCalc.ts`：实时计算 3 装备槽 + 无限梗遗物的属性总和，以及 `moyu`、`hongwen`、`chouxiang` 三大羁绊的 2件/3件 激活状态。
3. 编写 `src/engine/combatEngine.ts` 与 `src/render/BattleCanvas.tsx`：
   - ATB 行动条自动推进，支持 `1x / 2x` 倍速；
   - 玩家大招能量满 100 时下半屏高亮「释放热梗大招」按钮，点击立即插入释放并触发震屏 + 夸张像素飘字；
   - 精英怪与 Boss 血量 ≤ 50% 时触发 1 次战中嘴炮抉择；
   - 战斗胜利弹出战利品三选一（装备/遗物/回血）。
4. 编写 `src/components/BottomDrawer.tsx`：可随时查看/替换装备、查看梗遗物与羁绊生效详情。
5. **验收**：完整打通遇怪 → 像素战斗 → 放大招 → 掉装备 → 凑齐羁绊生效的全链路。

### Milestone 4：标签驱动剧情引擎 + 18 个热梗事件与 3 条连锁线
1. 编写 `src/engine/eventEngine.ts`：支持按楼层、`requiresFlags`、`excludesFlags`、`requiresRelics` 动态筛选事件池，支持属性/概率检定、遗物解锁专属选项、写入连锁 `flags`。
2. 编写 `src/data/events.ts`：完整实现 `DESIGN_AND_SPEC.md` 中列出的全部 **18 个热梗事件**（包含 3 条完整连锁剧情线与茶水间黑市购物交互），文案风趣、有梗、符合互联网语境且健康合规。
3. 编写 `src/components/ChoicePanel.tsx`：清晰标注检定概率、所需金币或 `★ 遗物解锁` 高亮标签。
4. **验收**：3 层探索中可频繁触发不同事件、体验遗物解锁专属选项与跨层连锁剧情反转。

### Milestone 5：局外养成、热梗图鉴与抽象战报结算
1. 编写 `src/data/talents.ts` 与 `src/engine/metaSystem.ts`：实现 5 项永久局外天赋升级、梗能量结算、装备/事件/死因图鉴持久化存储。
2. 编写 `src/components/RunSummaryCard.tsx`：通关或阵亡时生成极具分享感的「抽象战报卡片」（含像素表情、抽象死因标题、本局羁绊与装备一览、获得梗能量、一键再来一局）。
3. 编写 `src/components/MetaUpgradeModal.tsx`：局外天赋加点与图鉴查看界面。
4. **验收**：
   - 运行 `npm run build` 零 TypeScript 错误、零构建警告；
   - 在浏览器完整跑通 1 局（含翻格、事件、黑市、战斗、大招、装备替换、Boss 战、结算与局外加点再开新局）；
   - 确认 `src/engine/` 目录下无任何 React/DOM 依赖。

---

## 执行原则
- 严格遵循 `DESIGN_AND_SPEC.md` 的架构与数值设计，不要随意删减 18 件装备或 18 个事件的数量。
- 遇到细节未尽之处（如具体像素矩阵图案、怪物台词、吐槽文本），请发挥创意补全，保持「抽象像素 + 互联网热梗 + 爽快节奏」的统一调性。
- 完成后输出一份简明的实现报告，包含启动命令、已实现功能自检清单及已知优化点。
