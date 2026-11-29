# AI 协作开发 · 使用说明

> 适用：Cursor / Claude Code / GitHub Copilot / Windsurf 等外部 AI 编程工具。
> 一句话原则：**小步、可验证、留上下文、每步提交。**

---

## 1. 先让 AI「记住」项目上下文

把 `docs/context.md` 设为工具的常驻记忆，二选一：

| 工具 | 做法 |
|------|------|
| Codex（OpenAI） | 已生成根目录 `AGENTS.md`，自动加载（见该文件） |
| Claude Code | 把 context.md 内容放进根目录 `CLAUDE.md`（自动加载） |
| Cursor | 放进 `.cursor/rules/*.mdc`（或旧版 `.cursorrules`），并加一句「始终遵守」 |
| GitHub Copilot | 放进 `.github/copilot-instructions.md` |
| Windsurf | 放进 `.windsurfrules` |

通用兜底：**每次开新对话，第一句就 @ 引用 `docs/context.md` 和 `docs/progress.md`**，并说「请先读这两个文件，再开始」。

三份策划文档（策划方案 / 低保真原型 / Phase1 任务清单）作为**规格来源**放在仓库根，用到哪段 @ 哪段，不必整篇塞。

---

## 2. 标准小循环（每任务一次）

```
1. 从 docs/progress.md 选「下一步」的一个任务
2. 用下面的模板给 AI 下指令
3. AI 生成/修改代码
4. 验证：pnpm build + pnpm test（可视化任务再看截图）
5. 失败 → 把报错原样贴回去让它修 → 回到 4
6. 成功 → git commit（信息带任务号，如 "T3.2 状态着色"）
7. 更新 docs/progress.md（当前状态 + 变更日志）
```

---

## 3. 任务指令模板（直接复制改）

```
【任务】T3.2 节点状态着色
【背景】见 docs/context.md；节点状态定义见 schema 的 NodeStatus
【目标】画布节点按 status 分四种样式：
        locked 灰 / available 发光 / in-progress 半亮 / mastered 点亮；
        选中态描边放大；悬停显示 tooltip（title + summary）。
【验收】pnpm build 通过；截图里四种状态颜色区分明显；点击进入选中态。
【约束】只改可视化层，不要动 src/data/core.ts 和 store 逻辑；不要新增依赖。
【完成后】更新 docs/progress.md，并回报验证命令与结果。
```

**要点**：
- 「目标」写清**输出什么**，不写怎么实现（让 AI 自己选实现，但要给它 D1~D7 约束）
- 「验收」必须可判定（build 过 / 测试绿 / 截图能看 / 数量对）
- 「约束」明确边界：不改哪些文件、不加哪些依赖
- 一次只做 1 个任务；做完 commit 再做下一个

---

## 4. 分阶段执行建议（按 AI 友好度排序）

**Sprint 1（E0+E1+E2：数据与逻辑）**——几乎纯确定性，让 AI 一口气做 + 自测：
- T0.1→T1.1→T1.2→T1.3→T2.1→T2.2→T2.3→T2.4→T2.5
- T1.2 录入 57 节点：把策划方案「4.2 节」表格原样给 AI，让它产出 `src/data/core.ts`；再用 T1.3 校验器比对，防漏/防重复/防环。

**Sprint 2（E3 可视化）**——风险点，进入「人看截图 + 迭代」模式：
- 先做 T3.0 spike，让 AI 出小样截图给你看，多前置连线乱了就按 context.md 的备选（自研 SVG 按层布局）调整。
- T3.1→T3.5 每步看截图反馈。

**Sprint 3（E4+E5）与 Sprint 4（E6+E7）**——常规页面 + 打磨：
- 打磨动效（T7.1）用具体规格约束（只做「发光 + 解锁/XP/徽章」三类），避免 AI 自由发挥超范围。

---

## 5. Do / Don't

**Do**
- 每步让 AI 运行 `pnpm build` / `pnpm test`，报错要贴回、不要自己瞎改
- 可视化、动效、布局类任务，要求 AI 给截图或你主动看图反馈
- 每次成功 commit，中文信息带任务号
- 及时更新 progress.md，让 AI 下一轮能秒恢复上下文
- 锁依赖：初始化后生成 lockfile 并提交，保持 node/pnpm 版本一致

**Don't**
- 不要一次丢多个任务（AI 会串、会漏验收）
- 不要让 AI 顺手「重构」或改没被要求动的文件
- 不要在 build/test 失败时继续往下做
- 不要整篇粘贴三份文档进上下文（用 @ 按需引用）

---

## 6. 全局验收清单（MVP Done）

- [ ] 新用户能从 0.1 一路解锁到 6.7
- [ ] 刷新后进度不丢
- [ ] 可选支线（side）不影响主干通关
- [ ] 里程碑（milestone）在前置全完成后才可学
- [ ] `pnpm build` 通过、`pnpm test` 全绿
- [ ] 静态部署可访问