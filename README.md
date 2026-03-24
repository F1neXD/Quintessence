# Quintessence

Quintessence 是一个桌面化的 AI 信息蒸馏工具，致力于对繁杂信息进行高效蒸馏，提取关键内容与易被忽略的细节，过滤噪音与情绪干扰，帮助用户回归事实本身，更理性、清晰地认知事物，建立属于自己的判断体系。

本应用本质上是一套面向研究工作流的 Harness：它负责组织问题、调度搜索、整合上下文并承接输出质量，但最终结果的上限，很大程度上取决于你接入的大模型能力。

项目基于 `React + TypeScript + Vite + Electron` 构建，并保留 `Capacitor Android` 工程结构，便于未来快速扩展至移动端。

这是一位社会学学生自学开发的第一个项目，做这款工具的初衷，是想解决自己信息过载、难以理性判断的痛点，也希望能帮到有同样需求的人。但作为纯自学的“野路子”，项目代码、架构难免存在诸多不足，欢迎各位开发者、使用者批评指正，也期待大家提出宝贵的改进建议。

Windows 预发布版本下载：
[Releases](https://github.com/F1neXD/Quintessence/releases/latest)

## 项目定位

这个应用主要面向需要快速形成研究判断的人群，例如：

- 策略研究
- 行业分析
- 投资观察
- 议题追踪
- 舆情分析

它的核心流程是：

1. 输入研究问题、使用场景和时间窗口。
2. 用大模型把问题改写为更具体的搜索计划。
3. 通过联网搜索抓取候选证据。
4. 基于检索结果生成结构化的 `1-3-2-1` 研究报告。
5. 把结果沉淀到应用内笔记中继续整理。

本项目中的「1-3-2-1 报告结构」为个人在长期信息分析实践中总结的思考框架，并非行业通用标准或官方方案，仅代表一种个人化的信息梳理习惯。
结构包含：
1 个核心事实
3 个判断要素
2 个关键变量
1 个关键冲突点
报告同时会附上模型识别出的证据链与逻辑漏洞，旨在仅依靠开源信息补充视野盲区。欢迎使用者批判性看待、按需调整，也欢迎提出改进与讨论。

## 技术栈

- React 19
- TypeScript
- Vite
- Electron
- Capacitor

## 本地开发

要求：

- Node.js 20+
- npm 10+

安装依赖：

```bash
npm install
```

启动 Web 开发环境：

```bash
npm run dev
```

启动桌面开发环境：

```bash
npm run desktop:dev
```

构建前端：

```bash
npm run build
```

构建 Windows 安装包：

```bash
npm run dist:win
```

## 配置说明

项目运行依赖外部搜索和大模型接口，默认不会内置任何真实密钥。

你需要在应用设置页自行填写：

- 秘塔搜索 API Key
- LLM API URL
- LLM API Key
- LLM 模型名

当前版本需要用户自行配置搜索和大模型 API。

搜索侧目前仅验证了秘塔搜索，因此仓库中的现有实现只默认支持秘塔。这个限制主要来自当前验证范围，而不是架构本身。理论上，应用还可以接入更多搜索引擎，并进一步做多源交叉验证。

默认 LLM 接口地址当前是 OpenAI 兼容的 `chat/completions` 风格地址：

`https://api.openai.com/v1/chat/completions`

你也可以替换成其他兼容服务商。

大模型方面，建议优先使用当前效果更强、更新更快的模型。已验证可用的模型包括 `kimi-k2.5` 和 `GPT-5.4`。


## 开源说明

这个仓库适合公开源码，但不建议把以下目录提交到 GitHub：

- `node_modules/`
- `dist/`
- `release/`

发布到 GitHub 前，可参考 [OPEN_SOURCE_GUIDE.md](./OPEN_SOURCE_GUIDE.md)。

## 当前状态

这是一个正在持续迭代中的项目。公开仓库前，建议优先检查：

- README 是否与实际功能一致
- 是否补充许可证
- 是否修复界面中的中文乱码
- 是否补充贡献与安全说明

## 协作文件

仓库已经补齐基础开源协作文件：

- `LICENSE`
- `CONTRIBUTING.md`
- `SECURITY.md`
- `.github/ISSUE_TEMPLATE/`
- `.github/pull_request_template.md`
- `.github/workflows/ci.yml`

## License

本项目采用 [MIT](./LICENSE) 许可证。
