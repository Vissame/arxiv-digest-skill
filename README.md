# arxiv-digest-skill

一个面向中文读者的 `Claude Code` skill + 本地 TypeScript agent，用来抓取 arXiv 最新论文、筛选多智能体 / LLM agents 相关主题，并生成可读性较强的 Markdown / HTML digest。

## 这是什么

这个项目把两层能力放在同一个仓库里：

- 一个可本地运行的 arXiv digest 生成器
- 一个可直接集成到 Claude Code 的 `/arxiv-digest` command

默认关注的主题包括：

- multi-agent
- LLM agents
- agent collaboration
- agent communication
- role assignment
- agentic workflow

生成结果以中文摘要为主，适合做：

- 个人论文日报
- 团队技术情报输入
- Agent 方向研究跟踪
- Claude Code skill 示例项目

## 效果预览

示例输出已放在：

- `examples/sample-output.md`
- `examples/sample-output.html`

输出内容包括：

- 论文标题与 arXiv 链接
- 分类与发布时间
- 相关性分数
- 一句话总结
- 研究问题
- 方法要点
- 相关性说明
- 推荐结论
- Tags

## 项目结构

```text
.
├─ .claude/commands/arxiv-digest.md
├─ examples/
├─ src/
│  ├─ clients/
│  ├─ prompts/
│  ├─ services/
│  ├─ utils/
│  ├─ config.ts
│  ├─ index.ts
│  └─ types.ts
├─ .env.example
├─ package.json
└─ tsconfig.json
```

## 工作流程

程序主流程位于 `src/index.ts`：

1. 读取 `.env` 和默认配置
2. 从 arXiv 拉取最新论文
3. 用规则做第一轮筛选和打分
4. 可选地调用 OpenAI 做精筛与摘要
5. 生成 Markdown / HTML digest
6. 把结果写入 `output/`
7. 用 `data/state.json` 记录已发送论文，避免重复

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制示例配置：

```bash
cp .env.example .env
```

然后按需填写：

- `OPENAI_API_KEY`：可选；不填也能运行，但会退回到规则摘要
- `OPENAI_MODEL`：默认 `gpt-4.1-mini`
- `ARXIV_QUERY`：可选；不填则使用内置 multi-agent 查询
- `MAX_PAPERS_PER_DAY`
- `ARXIV_FETCH_LIMIT`
- `TIMEZONE`
- `STATE_FILE`
- `OUTPUT_DIR`

### 3. 构建

```bash
npm run build
```

### 4. 运行

```bash
npm run daily
```

运行后会在 `output/` 下生成：

- `YYYY-MM-DD.md`
- `YYYY-MM-DD.html`

## Claude Code skill 用法

本仓库内置了 command 定义文件：

- `.claude/commands/arxiv-digest.md`

它的约定行为是：

1. 在仓库根目录运行 `npm run build && npm run daily`
2. 找到 `output/` 下最新的 `.md`
3. 只返回最新 Markdown 文件路径

如果你想在 Claude Code 中使用它，可以把该文件集成到你的 Claude Code commands 目录中，或直接参考其中的执行约定。

## 配置项说明

默认配置定义在 `src/config.ts`。

### OpenAI

- `OPENAI_API_KEY=`
- `OPENAI_MODEL=gpt-4.1-mini`

### arXiv

- `ARXIV_QUERY=`
- `MAX_PAPERS_PER_DAY=15`
- `ARXIV_FETCH_LIMIT=60`

### 行为与路径

- `TIMEZONE=Asia/Shanghai`
- `STATE_FILE=data/state.json`
- `OUTPUT_DIR=output`

## 输出格式

Markdown 和 HTML 输出由 `src/services/digestBuilder.ts` 生成。

每篇论文默认包含：

- 标题
- arXiv ID
- 分类
- 发布时间
- 相关性分数
- 原文链接
- 一句话总结
- 研究问题
- 方法要点
- 相关性说明
- 推荐结论
- 筛选理由
- topic tags

## 适用场景

- 跟踪 multi-agent / LLM agents 新论文
- 快速生成中文研究摘要
- 给团队整理日报或周报素材
- 作为 Claude Code 自定义 command / skill 项目模板

## 限制与注意事项

- 程序只基于 arXiv 标题、摘要、分类做筛选与总结，不会自动阅读全文。
- 若未配置 `OPENAI_API_KEY`，会使用回退摘要逻辑。
- 论文相关性依赖关键词规则与 LLM 判断，仍建议人工复核。
- `data/state.json` 用于去重，默认不会提交到仓库。

## CI 规划

仓库提供最小 CI：

- 安装依赖
- TypeScript build
- 基础 smoke check

首版不在 CI 中调用真实外部 API。

## Roadmap

- 支持更多研究主题模板
- 支持更细粒度的筛选策略
- 支持定时生成 digest
- 支持更完整的 Claude Code skill 分发说明
- 支持更多输出渠道

## License

MIT
