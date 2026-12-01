# Grok Build 中文速查手册

## 常用命令行参数

| 命令 / 参数 | 中文说明 |
| --- | --- |
| `grok` / `grok-zh` | 启动交互式全屏 TUI（中文版为 `grok-zh`，与官方版共存） |
| `grok-zh -p "你的需求"` | 无头模式执行单次任务并直接输出结果 |
| `grok-zh -m <模型名>` | 指定本次会话使用的模型 |
| `grok-zh -c` | 继续当前目录最近一次会话 |
| `grok-zh -r <会话ID>` | 恢复指定的历史会话 |
| `grok-zh --always-approve` | 自动批准所有工具执行（自动化场景使用） |
| `grok-zh --no-alt-screen` | 禁用全屏模式，在当前终端内联输出 |
| `grok-zh --no-auto-update` | 跳过启动时的自动更新检查 |
| `grok-zh login` / `logout` | 登录 / 退出 xAI 账号（SuperGrok / X Premium+ OAuth） |
| `grok-zh inspect` | 查看当前目录加载的配置、规则、技能、插件与 MCP |

## TUI 常用斜杠命令

| 斜杠命令 | 功能说明 |
| --- | --- |
| `/plan [需求]` | 进入计划模式（只读调研并出方案，批准后再修改代码） |
| `/view-plan` | 重新打开当前会话的方案预览界面 |
| `/auto` | 切换为自动权限审批模式 |
| `/always-approve` | 切换为始终批准模式 |
| `/model <名称>` | 查看或切换当前模型 |
| `/settings` | 打开设置面板 |
| `/skills` | 管理已加载的技能（Skills） |
| `/plugins` | 管理已安装的插件（Plugins） |
| `/marketplace` | 浏览插件市场 |
| `/mcps` | 查看 MCP 服务器连接状态 |
| `/hooks` | 管理生命周期钩子（Hooks） |
| `/compact [提示]` | 手动压缩对话历史，释放上下文空间 |
| `/context` | 查看当前上下文窗口占用 |
| `/sessions` | 打开代理仪表盘（查看/切换/固定/停止并行会话） |
| `/resume` | 恢复历史会话 |
| `/fork` | 从当前对话分叉出新会话 |
| `/usage` | 查看 Token 与订阅额度用量 |
| `/quit` | 退出 Grok Build |

## TUI 快捷键

| 快捷键 | 作用 |
| --- | --- |
| `Shift + Tab` | 循环切换模式（常规 -> 计划 -> 自动 -> 始终批准） |
| `Ctrl + O` | 快速切换始终批准模式 |
| `Esc` | 取消当前弹窗或中断生成 |
| `Ctrl + C`（连按两次） | 退出程序 |
| Plan 预览界面：`a` / `s` / `q` | `a` 批准并执行 / `s` 提修改意见 / `q` 退出计划 |

## 本汉化包附带的中文技能命令

安装轻量配置包后，可在 TUI 中直接使用以下中文技能命令：

- `/zh-review`：按严重程度分级执行中文代码审查（Bug、安全、性能、可维护性）
- `/zh-explain`：用通俗简体中文分层讲解陌生项目或复杂代码
- `/zh-commit`：分析当前 `git diff` 并生成规范的中文 Conventional Commits 提交信息
- `/zh-plan`：输出结构化中文技术方案与风险评估
