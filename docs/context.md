# 项目上下文（给 AI 的常驻记忆）

> 用法：把本文件作为 AI 工具的「规则/记忆文件」自动加载，或在每次对话开头 @ 引用它。

## 项目一句话

做一个面向零基础新手的、游戏风「技能树」式 Java 学习网页应用：节点=知识点，连线=前置依赖，靠解锁/点亮/积分带来进度感。

## 已定死的关键决策（不要擅自改）

1. **技术栈**：React + TypeScript + Vite + Zustand + Tailwind + localStorage（可视化采用自研 SVG，见第 3 条）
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

## 内容生产标准（Phase 2）

为 `src/data/core.ts` 的每个节点补全 `content`，逐条满足：

- `summary`：1~2 句，通俗、可用类比，不堆术语（已有，保留原义即可）
- `concepts`：3~6 条要点，每条一句话，讲「是什么 / 为什么 / 何时用」，不含大段代码
- `exampleCode`：**完整可编译的独立 Java 类**（`public class` + `main`，Java 17），15~40 行，关键行中文注释；只使用本节点及前置已学语法，不引入未学 API
- `practice`：2~3 道单选；`answer` 为 0 起下标且唯一正确；`explain` 一句话；选项有迷惑性
- `tasks`：1~3 个动手任务，每个写明「做什么 + 怎么算完成」，难度递进
- `resources`：1~3 条，优先官方（docs.oracle.com / dev.java）+ 著名教程（Baeldung / 廖雪峰 / 菜鸟教程）

**红线**：Java 版本统一 17 LTS；禁用过时/易错写法（Vector、Hashtable、raw type、`==` 比较字符串、空 catch、滥用 StringBuffer）；不得引用前置之外的节点知识。

**最低门槛**（每个待填节点都必须达到）：summary + concepts≥3 + exampleCode + practice≥2 + tasks≥1 + resources≥1。

里程碑节点（🏁）走「项目式」写法：summary=项目目标、concepts=关键步骤/难点、exampleCode=起始骨架、tasks=分步实现。

批次与顺序见 `docs/Phase2内容生产计划.md`。

## 当前状态

- Phase 1 已上线：https://tianhaicangyue.github.io/Java-tree/
- Phase 2（内容填充）已完成：57/57 节点均有完整内容；53 个 Java 示例通过 `javac --release 17` 编译门禁
- 工具类示例：6.1 为 pom.xml，6.5 为 Git 命令；6.2 / 6.3 需 JUnit / SLF4J 依赖，不纳入纯 javac 门禁
- 下一步：人工抽检后提交并部署线上
