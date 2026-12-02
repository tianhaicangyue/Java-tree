# 项目上下文（给 AI 的常驻记忆）

> 用法：把本文件作为 AI 工具的「规则/记忆文件」自动加载，或在每次对话开头 @ 引用它。

## 项目一句话

做一个面向零基础新手的、游戏风「技能树」式 Java 学习网页应用：节点=知识点，连线=前置依赖，靠解锁/点亮/积分带来进度感。

## 已定死的关键决策（不要擅自改）

1. **技术栈**：React + TypeScript + Vite + Zustand + Tailwind + AntV G6 + localStorage
2. **纯前端、无后端、无需登录**，进度存 localStorage，支持导出/导入 JSON
3. **可视化采用自研 SVG 按层布局，不是 TreeGraph**（T3.0 spike 证实 G6 dagre 在 57 节点多前置 DAG 下连线可读性不足；按业务 level 固定分层）
4. **解锁逻辑做成纯函数**，放 `src/logic/`，配单测；状态与 UI 分离
5. **内容与代码解耦**：57 节点数据放 `src/data/core.ts`，MVP 阶段 content 允许留空占位
6. **视觉：游戏风**（暗色背景 + 霓虹发光 + 三类动效：解锁光效 / XP 上浮 / 徽章弹出）
7. **练习无在线运行**，只做选择题 + 文字任务

## 需求要点

- 目标用户：编程零基础
- 节点状态：`locked 锁定(灰)` / `available 可学(发光)` / `in-progress 学习中(半亮)` / `mastered 已掌握(点亮)`
- 节点类型：`core 主干` / `side 可选支线` / `milestone 实战里程碑`
- 首页有「⚡下一步该学什么」推荐卡片；有新手引导（6 步）；有成就徽章 + 打卡

## 目录结构（规划）

```
src/
├─ components/   # 画布、节点详情抽屉、推荐卡片等
├─ pages/        # 总览 / 路径 / 成就 / 设置
├─ data/         # types.ts 数据模型、core.ts（57 节点骨架数据）
├─ store/        # zustand（进度状态）
├─ logic/        # 纯函数：解锁 / 推荐 / XP等级 / 校验
└─ styles/
docs/
├─ context.md    # 本文件
└─ progress.md   # 进度记录（每次任务后更新）
```

## 常用命令

```bash
pnpm install
pnpm dev        # 本地开发
pnpm build      # 构建（每步验收必须通过）
pnpm test       # 单测（vitest）
```

## 数据 schema

```ts
type NodeKind = 'core' | 'side' | 'milestone';
type NodeStatus = 'locked' | 'available' | 'in-progress' | 'mastered';

interface SkillNode {
  id: string;                 // 如 '1.5-循环'
  branch: string;             // 'core'
  level: number;              // 0..6
  kind: NodeKind;
  key?: boolean;              // 策划方案中的 🔑 关键节点
  title: string;
  prerequisites: string[];    // 前置节点 id（DAG 的唯一事实来源）
  tags: string[];
  estimatedMinutes: number;
  xp: number;
  badge?: string;
  content: {
    summary: string;
    concepts?: string[];
    exampleCode?: string;
    practice?: { type: 'choice'; question: string; options: string[]; answer: number; explain?: string }[];
    tasks?: string[];
    resources?: { title: string; url: string }[];
  };
}

interface ProgressState {
  version: number;
  nodes: Record<string, { status: NodeStatus; progress?: number; updatedAt: string }>;
  xp: number;
  level: number;
  badges: string[];
  checkin: string[];          // 打卡日期 YYYY-MM-DD
}
```

## 核心纯函数约定

```ts
// 节点可学 ⇔ 自身未 mastered 且所有前置均 mastered
isUnlocked(node, progress): boolean
// 候选可学节点（不含学习中/已掌握）
nextAvailable(nodes, progress): SkillNode[]
// 下一步推荐：层级升序 → 里程碑 / 关键 / 普通主干 / 支线
nextRecommended(nodes, progress): SkillNode[]
// XP → 等级曲线
levelFor(xp): number
```

## 节点清单来源

**57 节点完整规格**（id/标题/level/kind/前置/时长/难度）在文档
`策划案/Java学习技能树-策划方案.md` 的 **4.2 节**，做数据录入（T1.2）时以它为准，逐条对齐。（`策划案/` 已在 `.gitignore` 中，仅本地保留，不随仓库提交。）

## 当前状态

Phase 1（MVP）已完成并上线：E0 ~ E7 全部任务完成，26 个测试文件 / 114 个测试通过；公网地址 https://tianhaicangyue.github.io/Java-tree/ 。下一步进入 Phase 2（内容填充与体验打磨）。
