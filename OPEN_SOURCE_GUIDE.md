# Quintessence 开源发布指南

这份文档面向把项目发布到 GitHub 并公开开源的最小可执行流程。

## 1. 发布前先确认的事情

在公开仓库前，建议先确认这 4 件事：

1. 你是否愿意公开当前源码中的产品逻辑、界面文案和研究流程。
2. 你是否确认没有把真实 API Key、账号、证书、签名文件提交进仓库。
3. 你是否接受别人 fork、修改、再发布这个项目。
4. 你是否准备好一个许可证。

如果你希望别人尽量自由使用，通常选 `MIT`。
如果你希望别人修改后继续开源，通常选 `GPL-3.0`。
如果你希望更明确保护专利授权，可考虑 `Apache-2.0`。

## 2. 当前项目建议公开的目录

建议以 `quintessence-app/` 作为 GitHub 仓库根目录。

适合提交：

- `src/`
- `electron/`
- `public/`
- `android/`
- `package.json`
- `package-lock.json`
- `tsconfig*.json`
- `vite.config.ts`
- `capacitor.config.ts`
- `eslint.config.js`
- `README.md`

不建议提交：

- `node_modules/`
- `dist/`
- `release/`
- 本地签名文件
- 本地 IDE 私有配置

## 3. 推荐的 GitHub 发布步骤

在 `quintessence-app` 目录执行：

```powershell
git init
git add .
git commit -m "Initial open source release"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<你的仓库名>.git
git push -u origin main
```

然后在 GitHub 仓库页面补充：

1. 仓库描述。
2. Topics，比如 `react`、`vite`、`electron`、`capacitor`、`research-tool`。
3. License。
4. Release 说明。

## 4. 推荐的 GitHub 仓库设置

建议开启：

1. `Issues`
2. `Discussions`
3. `Wiki` 可选
4. `Releases`

建议后续补充：

1. `LICENSE`
2. `CONTRIBUTING.md`
3. `SECURITY.md`
4. `.github/ISSUE_TEMPLATE/`
5. `.github/workflows/` 自动构建

## 5. 这个项目公开前的风险点

我已经看到这些值得你在公开前确认：

1. 当前 README 之前是模板内容，已经不适合直接展示。
2. 项目目录中存在打包产物和依赖目录，不适合提交到仓库。
3. 源码里有一部分中文文本出现乱码，建议在正式开源前修复，否则会影响别人理解项目。
4. 项目依赖第三方搜索和 LLM 接口，README 里需要明确说明“用户需自行配置 API Key”。

## 6. 我现在能继续帮你做的事

我可以直接继续帮你完成这些：

1. 新写 `LICENSE` 文件。
2. 增加 `CONTRIBUTING.md`、`SECURITY.md`。
3. 初始化 Git 仓库并完成首个 commit。
4. 帮你生成 `.github` 的 Issue 模板和 CI。
5. 帮你整理第一版 GitHub Release 文案。
6. 帮你检查并修复源码里的中文乱码问题。

如果你愿意，我下一步最推荐的是：

1. 先确定许可证。
2. 我直接把仓库开源必备文件补齐。
3. 然后帮你初始化 Git 并准备推送。
