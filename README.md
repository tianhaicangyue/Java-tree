# Java 学习技能树

面向零基础新手的游戏风「技能树」式 Java 学习网页应用。节点代表知识点，连线代表前置依赖。

**在线体验：** https://tianhaicangyue.github.io/Java-tree/

## 技术栈

React + TypeScript + Vite + React Router + Zustand + Tailwind CSS + 自研 SVG 技能树（按业务 level 分层）；代码高亮使用 Shiki，单元测试使用 Vitest。

## 本地命令

```bash
pnpm install
pnpm dev
pnpm build
pnpm test
pnpm lint
```

## 当前进度

Phase 1（MVP）已完成并上线（E0 ~ E7，T0.1 ~ T7.3）。详细进度见 `docs/progress.md`，部署说明见 `docs/deployment.md`。

## 目录

```text
src/
├─ components/   组件
├─ data/         技能树数据
├─ store/        Zustand 状态
├─ logic/        解锁、推荐等纯函数
├─ pages/        页面
└─ styles/       样式
```

## 开发调试

`pnpm dev` 启动后，可在浏览器控制台直接操作进度 store：

```js
window.__JAVA_SKILL_TREE_STORE__.getState().startNode('0.1-认识Java')
window.__JAVA_SKILL_TREE_STORE__.getState().masterNode('0.1-认识Java')
window.__JAVA_SKILL_TREE_STORE__.getState().reset()
```
## 进度存储

学习进度会自动保存到 localStorage，键名为 `java-skill-tree.progress`。当前进度版本为 `1`，支持从版本 `0` 迁移；损坏 JSON、未知版本或存储不可用时会安全回退到初始进度。进度可导出为 JSON，并在导入时完成版本与结构校验；设置页操作入口将在 T6.3 接入。
## 部署

GitHub Pages 自动部署配置见 `.github/workflows/deploy-pages.yml`，操作步骤见 `docs/deployment.md`。
