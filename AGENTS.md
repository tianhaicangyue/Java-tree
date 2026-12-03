# AGENTS.md · 项目指令（Codex 自动加载）

你正在协助开发「Java 学习技能树」——面向零基础新手的、游戏风「技能树」式 Java 学习网页应用。
核心概念：**节点 = 知识点，连线 = 前置依赖**，靠解锁/点亮/积分带来进度感。

## 开始任何任务前（必读）

1. 读 `docs/context.md`（完整上下文 + 数据 schema）
2. 读 `docs/progress.md`（当前进度 + 下一步任务）
3. 需要规格时读仓库根三份文档：
   - `Java学习技能树-策划方案.md` —— 需求/产品/技术（**4.2 节是 57 节点唯一清单**）
   - `Java学习技能树-低保真原型.md` —— 页面线框图与交互
   - `Java学习技能树-Phase1开发任务清单.md` —— 33 个任务与验收标准

## 不可违背的决策

1. **技术栈固定**：React + TypeScript + Vite + Zustand + Tailwind + localStorage（纯前端、无后端、无需登录；可视化自研 SVG，见第 2 条）
2. **可视化采用自研 SVG 按层布局，不用 TreeGraph**（T3.0 spike 证实 G6 dagre 在 57 节点多前置 DAG 下连线可读性不足；按业务 level 固定分层）
3. **解锁逻辑做成纯函数**，放 `src/logic/` 并配单测；状态与 UI 分离
4. **57 节点数据放 `src/data/core.ts`**，与代码解耦；MVP 阶段 content 允许占位
5. **进度结构带 `version` 字段**，预留迁移
6. **视觉游戏风**：暗色背景 + 霓虹发光 + 仅三类动效（解锁光效 / XP 上浮 / 徽章弹出）
7. **练习只做选择题 + 文字任务，不做在线运行**

## 当前阶段：Phase 2（内容生产）

- Phase 1 代码任务已全部完成并上线，**以内容填充为主，不再新写功能性代码**
- 当前任务：为 `src/data/core.ts` 的 54 个节点补全 `content`（concepts / exampleCode / practice / tasks / resources）
- 每个节点内容必须符合 `docs/context.md`「内容生产标准」，按 `docs/Phase2内容生产计划.md` 的批次（2A~2F）与顺序执行
- 每个节点的知识点范围见 `docs/Phase2-内容清单.md`（讲什么），风格格式见 `docs/Phase2-黄金模板-1.2类型转换.md`（怎么写）
- 新增 / 修改内容后仍需 `pnpm build` + `pnpm test` 通过；不得改动 `types.ts` 类型结构、UI 与逻辑

## 工作流（严格遵守）

- 一次只做 `docs/progress.md` 里的**一个任务**，不碰任务范围外的文件
- 每次改动后必须运行 `pnpm build` 和 `pnpm test`，并报告结果
- 每个任务成功后建议 `git commit`（信息带任务号，如 `T3.2 状态着色`）
- 每完成一个任务就更新 `docs/progress.md`（「当前状态」+「变更日志」加一行）
- 可视化/动效类任务：主动用文字描述产出效果，方便用户核对

## 常用命令

```bash
pnpm install
pnpm dev        # 本地开发
pnpm build      # 构建（每步验收必须通过）
pnpm test       # 单测（vitest）
```

## 文档索引

| 文件 | 用途 |
|------|------|
| `docs/context.md` | 完整上下文 + schema（最常读） |
| `docs/progress.md` | 进度台账，下一步看这里 |
| `docs/AI协作使用说明.md` | 任务指令模板 |
| 根目录三份策划文档 | 需求 / 原型 / 任务规格 |