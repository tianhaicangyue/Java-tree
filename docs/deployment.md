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

项目尚未配置 Git remote，因此只能完成部署配置，无法从本机直接创建公网发布。
