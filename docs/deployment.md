# 部署说明

## GitHub Pages

仓库已包含 `.github/workflows/deploy-pages.yml`。

1. 在 GitHub 创建仓库并推送 `main` 分支。
2. 打开仓库 `Settings → Pages`。
3. 将 `Build and deployment → Source` 设置为 **GitHub Actions**。
4. 推送到 `main` 或在 Actions 页面手动运行 `Deploy GitHub Pages`。
5. 发布地址通常为：

```text
https://<github-user>.github.io/<repository>/
```

工作流会：

- 使用 pnpm 11.25.0 安装依赖
- 以 `/<repository>/` 为 Vite base 构建
- 复制 `dist/index.html` 为 `dist/404.html`，支持 SPA 深链接
- 上传并发布 GitHub Pages artifact

## 本地验证生产包

```powershell
pnpm build
pnpm preview
```

## 当前状态

已发布上线：

```text
https://tianhaicangyue.github.io/Java-tree/
```

- 仓库：https://github.com/tianhaicangyue/Java-tree
- Pages Source：GitHub Actions（build_type=workflow）
- 首次部署：Actions run 46853167892，重跑后全部步骤 success
- 深链接（/path、/achievements、/settings）由 404.html 回退到 SPA，HTTP 404 属 GitHub Pages 正常行为，页面本身可正常渲染
- 后续推送 main 即自动重新部署；也可在 Actions 页面手动运行 Deploy GitHub Pages
