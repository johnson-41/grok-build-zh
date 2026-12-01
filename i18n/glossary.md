# Grok Build 简体中文术语表与翻译规范

本规范用于保证全仓库（TUI 界面、CLI 帮助、文档与技能包）翻译风格统一、准确，且不破坏命令与工具语义。

## 1. 保留英文（严禁翻译）

以下专有名词、命令与标识符必须保持英文原样：

- **产品与品牌**：`Grok`、`Grok Build`、`xAI`、`SuperGrok`、`X Premium+`
- **模型名称**：`grok-build`、`grok-4.7`、`grok-build-0.1` 等所有模型 ID
- **斜杠命令名**：`/plan`、`/auto`、`/always-approve`、`/settings`、`/skills`、`/plugins`、`/marketplace`、`/mcps`、`/hooks`、`/compact`、`/context`、`/sessions`、`/resume`、`/fork`、`/usage`、`/model`、`/login`、`/logout`、`/quit`、`/view-plan`
- **内置工具短名**：`Bash`、`Read`、`Write`、`Edit`、`MultiEdit`、`Glob`、`Grep`、`WebSearch`、`WebFetch`、`Agent`
- **配置文件与协议**：`config.toml`、`AGENTS.md`、`CLAUDE.md`、`SKILL.md`、`MCP`、`ACP`、`JSON-RPC`、`OAuth`、`API Key`
- **快捷键标注**：`Shift+Tab`、`Ctrl+C`、`Ctrl+O`、`Esc`、`Enter`

## 2. 标准译法对照表

| 英文原词 | 标准中文译法 | 说明 |
| --- | --- | --- |
| Workspace | 工作区 | 项目根目录或当前操作目录 |
| Worktree | 工作树 | Git worktree 隔离分支目录 |
| Session | 会话 | 一次交互式或无头对话记录 |
| Agent Dashboard | 代理仪表盘 | 多会话并行管理面板 |
| Permission Mode | 权限模式 | 工具执行审批策略 |
| Ask mode | 询问模式 | 默认模式，执行前逐项确认 |
| Auto mode | 自动模式 | 内置分类器自动放行安全操作 |
| Always approve | 始终批准 | 自动批准所有非拒绝规则的工具调用 |
| Plan mode | 计划模式 | 只读调研并生成方案，批准后再修改 |
| Compact | 压缩上下文 | 压缩历史对话释放上下文窗口 |
| Context window | 上下文窗口 | 模型单次可处理的 Token 空间 |
| Skill | 技能 | 可复用的指令包（SKILL.md） |
| Plugin | 插件 | 含技能/钩子/MCP 的扩展包 |
| Hook | 钩子 | 生命周期触发脚本 |
| Subagent | 子代理 | 派生的独立任务执行代理 |
| Headless mode | 无头模式 | 非交互式单次运行（`-p`） |
| Tool call | 工具调用 | 代理调用读写/终端等能力 |
| Approve / Deny | 批准 / 拒绝 | 权限确认弹窗核心动作 |

## 3. 格式与占位符铁律

1. **占位符必须完全一致**：Rust `format!` 占位符（如 `{}`、`{0}`、`{name}`、`{:.1}`、`{:?}`）数量、名称与顺序不得随意增删。
2. **中英文混排空格**：中文与英文/数字之间原则上保留 1 个半角空格（状态栏等极窄空间除外）。
3. **控制显示宽度**：TUI 按钮、标签页与状态栏文本应尽量简短，避免窄终端折行或截断（中文字符占 2 列宽）。
