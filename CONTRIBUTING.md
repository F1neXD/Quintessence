# Contributing to Quintessence

感谢你愿意参与 Quintessence。

## 开始之前

在提交代码前，请先确认：

- 变更与项目目标相关
- 不提交真实 API Key、证书或本地私有配置
- 不提交 `node_modules`、`dist`、`release` 等构建产物

## 本地开发

安装依赖：

```bash
npm install
```

启动 Web 开发：

```bash
npm run dev
```

启动桌面开发：

```bash
npm run desktop:dev
```

构建检查：

```bash
npm run build
npm run lint
```

## 提交建议

欢迎以下类型的贡献：

- Bug 修复
- 文档改进
- UI/UX 优化
- 构建与发布流程改进
- 新的研究工作流能力

提交 PR 时建议包含：

- 变更目的
- 主要改动
- 手动验证方式
- 如涉及界面，附上截图

## 分支与提交

推荐使用简洁明确的提交信息，例如：

- `fix: handle empty research results`
- `docs: improve open source setup guide`
- `feat: add GitHub issue templates`

## 讨论与反馈

如果你不确定一个改动是否适合直接提交，建议先通过 Issue 或 Discussion 说明想法，再开始实现。
