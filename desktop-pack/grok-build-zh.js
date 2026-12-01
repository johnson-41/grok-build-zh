/**
 * Grok Build 桌面客户端简体中文汉化运行时 (grok-build-zh)
 *
 * 原理:
 * - 在浏览器 DOM 渲染层对英文界面文本、placeholder、title、aria-label 进行实时映射替换。
 * - 绝不修改原始 JS 业务逻辑、变量或内部状态，兼容桌面端小版本迭代。
 * - 自动跳过代码编辑器 (.monaco-editor)、终端 (.xterm)、代码块 (code/pre) 与可编辑输入区，
 *   避免误译用户代码、仓库名或聊天正文。
 */

(() => {
  if (window.__GROK_BUILD_ZH_LOADED__) return;
  window.__GROK_BUILD_ZH_LOADED__ = true;

  // 1. 精确文本映射词典（按界面区域分组）
  const EXACT_MAP = new Map([
    // --- 左侧导航栏与侧边栏 ---
    ["New Chat", "新建对话"],
    ["New Agent", "新建代理"],
    ["Automations", "自动化"],
    ["Customize", "自定义"],
    ["Pinned", "已置顶"],
    ["Projects", "项目"],
    ["New Project", "新建项目"],
    ["+ New Project", "+ 新建项目"],
    ["Create Project", "创建项目"],
    ["Repositories", "代码仓库"],
    ["No Repo", "无仓库"],
    ["No agents yet", "暂无代理"],
    ["No active agents", "暂无运行中的代理"],
    ["No chats yet", "暂无对话"],
    ["No recent chats", "暂无最近对话"],
    ["Getting Started", "快速上手"],
    ["Connect Slack", "连接 Slack"],
    ["Connect GitHub", "连接 GitHub"],
    ["Connect Linear", "连接 Linear"],
    ["Show Chat History", "显示对话历史"],
    ["Hide Chat History", "隐藏对话历史"],
    ["Chat History", "对话历史"],
    ["All Agents", "全部代理"],
    ["Active", "进行中"],
    ["Completed", "已完成"],
    ["Archived", "已归档"],
    ["Open Folder", "打开文件夹"],
    ["Clone Repository", "克隆仓库"],
    ["Add Repository", "添加仓库"],
    ["Open Repository", "打开仓库"],

    // --- 顶部栏、右侧栏与主操作区 ---
    ["Open in IDE", "在 IDE 中打开"],
    ["Cloud", "云端"],
    ["Local", "本地"],
    ["Worktree", "工作树"],
    ["Background", "后台"],
    ["Desktop", "桌面"],
    ["Browser", "浏览器"],
    ["Canvas", "画布"],
    ["Side Chat", "侧边对话"],
    ["Send follow-up", "继续追问..."],
    ["Plan, Build, / for skills, @ for context", "规划、构建，输入 / 调用技能，@ 添加上下文"],
    ["Plan, search, build anything", "规划、搜索、构建任何想法"],
    ["Plan changes", "规划修改方案"],
    ["Debug issues", "排查并调试问题"],
    ["Ask questions", "提出问题"],
    ["Reject, suggest, follow up?", "拒绝、提出建议或继续追问？"],
    ["Continue locally", "在本地继续"],
    ["Ask follow-ups in the worktree", "在 Worktree 中继续追问"],
    ["Work on explicitly added files (no tools)", "仅处理手动添加的文件（不调用工具）"],
    ["Enter additional context about the issue", "输入关于该问题的补充上下文"],
    ["Add a follow-up", "继续追问或补充需求..."],
    ["Ask, learn, brainstorm", "提问、学习或头脑风暴..."],
    ["Set up Environment", "配置运行环境"],
    ["Plan New Idea", "规划新想法"],
    ["Give Agents a Computer", "为代理配置运行环境"],
    ["Create an agent to start", "创建一个代理即可开始"],
    ["Work with agents in Slack", "在 Slack 中与代理协作"],
    ["After long sessions, use", "长时间会话后，可使用"],
    ["to turn your work into small, reviewable PRs", "将你的工作拆分为小而易审的 PR"],
    ["to inspect page elements, view console logs, and analyze network traffic", "检查页面元素、查看控制台日志并分析网络流量"],
    ["to triage PR comments, fix CI failures, and clear conflicts", "自动处理 PR 评论、修复 CI 失败并解决冲突"],
    ["Debug Mode reproduces and solves your most difficult bugs - hit shift+tab twice to get started", "调试模式可复现并攻克最棘手的 Bug——连按两次 Shift+Tab 即可开启"],
    ["Just now", "刚刚"],

    // --- 主输入区下拉菜单（仓库 / 分支 / 环境 / + 快捷菜单 / iOS 弹窗） ---
    ["Search repos, cloud environments...", "搜索代码仓库、云端环境..."],
    ["Search skills, context, chats...", "搜索技能、上下文、历史对话..."],
    ["Search branches...", "搜索分支..."],
    ["Search models...", "搜索模型..."],
    ["Search commands...", "搜索命令..."],
    ["Search files...", "搜索文件..."],
    ["Recents", "最近使用"],
    ["Start from scratch", "从零开始"],
    ["Workspaces", "工作区"],
    ["This Mac", "本机 (This Mac)"],
    ["Remote", "远程"],
    ["Remote Machine", "远程主机"],
    ["Use Existing...", "使用已有目录..."],
    ["Run on", "运行位置"],
    ["Not cloned", "尚未克隆"],
    ["Generate an implementation plan", "生成详细实施方案"],
    ["Debug", "调试 (Debug)"],
    ["Pinpoint the root cause of an issue", "精准定位问题根因"],
    ["Multitask", "多任务并行"],
    ["Orchestrate multiple subagents in parallel", "并行调度多个子代理协同工作"],
    ["Answer questions without making edits", "仅解答疑问，不修改代码"],
    ["Attach", "添加附件"],
    ["Grok Build is now on iOS", "Grok Build 现已登陆 iOS"],
    ["Build from anywhere. Kick off agents, review demos and diffs, and merge PRs from your phone.", "随时随地开启开发。在手机上启动代理、查看演示与差异，并合并 PR。"],
    ["Build from anywhere. Kick off agents, review diffs, and merge PRs from your phone.", "随时随地开启开发。在手机上启动代理、查看差异，并合并 PR。"],
    ["Download now", "立即下载"],
    ["Set Up Origin", "配置 Origin"],
    ["New Automation", "新建自动化"],
    ["Create Automation", "创建自动化"],
    ["No automations yet", "暂无自动化任务"],
    ["New Rule", "新建规则"],
    ["New Skill", "新建技能"],
    ["New Subagent", "新建子代理"],
    ["New Hook", "新建钩子"],
    ["Add MCP Server", "添加 MCP Server"],

    // --- 左下角菜单与账户弹窗 ---
    ["Download iOS app", "下载 iOS 应用"],
    ["Get Grok Bot", "获取 Grok Bot"],
    ["Shortcuts", "快捷键"],
    ["Report Issue", "反馈问题"],
    ["Contact Us", "联系我们"],
    ["Account menu", "账号菜单"],

    // --- 设置与自定义面板 ---
    ["Search Settings", "搜索设置"],
    ["Settings", "设置"],
    ["VS Code Settings", "VS Code 设置"],
    ["General", "常规"],
    ["Account", "账号"],
    ["Manage your account and billing", "管理你的账号与账单"],
    ["Open", "打开"],
    ["Appearance", "外观"],
    ["Theme", "主题"],
    ["Plan & Usage", "订阅与用量"],
    ["Remote Control", "远程控制"],
    ["Cloud Agents", "云端代理"],
    ["Browser & Network", "浏览器与网络"],
    ["Code Intelligence", "代码智能"],
    ["Voice", "语音"],
    ["Network", "网络"],
    ["Models", "模型"],
    ["Model", "模型"],
    ["Rules", "规则"],
    ["Rules, Skills, Subagents", "规则、技能与子代理"],
    ["Skills", "技能"],
    ["Plugins", "插件"],
    ["Hooks", "钩子"],
    ["Agents", "代理"],
    ["Subagents", "子代理"],
    ["Commands", "命令"],
    ["Tools", "工具"],
    ["Tools & MCPs", "工具与 MCP"],
    ["MCP", "MCP"],
    ["MCPs", "MCPs"],
    ["MCP Servers", "MCP Servers"],
    ["Billing", "账单与订阅"],
    ["Usage", "用量统计"],
    ["Keyboard Shortcuts", "快捷键"],
    ["Privacy", "隐私"],
    ["Privacy Mode", "隐私模式"],
    ["Security", "安全"],
    ["Notifications", "通知"],
    ["Extensions", "扩展"],
    ["Indexing", "代码索引"],
    ["Indexing & Docs", "索引与文档"],
    ["Beta", "测试功能"],
    ["Features", "功能特性"],
    ["Environment", "运行环境"],
    ["Environments", "运行环境"],
    ["Integrations", "第三方集成"],
    ["Team", "团队"],
    ["Organization", "组织"],
    ["Workspace", "工作区"],
    ["Display language", "显示语言"],
    ["Language", "语言"],
    ["Default", "默认"],
    ["Status Bar", "状态栏"],

    // --- 设置 -> 常规 (General) 详细项 ---
    ["Startup", "启动"],
    ["Tips", "提示"],
    ["Show rotating tips on the empty screen", "在空白主屏显示轮播使用提示"],
    ["Window Restoration", "窗口恢复"],
    ["Controls which windows Grok Build restores on startup", "控制 Grok Build 启动时恢复哪些窗口"],
    ["Continue Interrupted Agents", "继续被中断的代理"],
    ["Automatically resume working on agents and their subagents after a reload or restart", "重新加载或重启后自动继续运行代理及其子代理"],
    ["System Notifications", "系统通知"],
    ["Show system notifications when Agent completes or needs attention", "当代理完成任务或需要关注时显示系统通知"],
    ["Warning Notifications", "警告通知"],
    ["Show notifications for less urgent issues", "显示非紧急问题的提示通知"],
    ["Menu Bar Icon", "菜单栏图标"],
    ["Show Grok Build in menu bar", "在顶部菜单栏显示 Grok Build 图标"],
    ["Completion Sound", "完成提示音"],
    ["Play a sound when agents finish or need attention", "当代理完成任务或需要关注时播放提示音"],
    ["Choose Custom Sound...", "选择自定义提示音..."],
    ["Default Sound", "默认提示音"],
    ["Reset to default sound", "恢复默认提示音"],
    ["Preview", "试听"],
    ["Extension Security", "扩展安全"],
    ["Verify Extension Signatures", "验证扩展签名"],
    ["Verify extension signatures when installing and loading extensions. May require an editor restart to take effect.", "安装和加载扩展时验证扩展签名（可能需要重启编辑器后生效）。"],
    ["Review Control Location", "审查控件位置"],
    ["Auto-Hide Editor When Empty", "无打开文件时自动隐藏编辑器"],
    ["Open Chat as Editor Tabs", "以编辑器标签页形式打开对话"],

    // --- 设置 -> 外观 (Appearance) ---
    ["Choose between light, dark, or high contrast themes", "在浅色、深色或高对比度主题之间选择"],
    ["System", "跟随系统"],
    ["Agent Conversations", "代理对话"],
    ["Tool Call Density", "工具调用显示密度"],
    ["Adjust how much detail is shown for tool calls", "调整工具调用所显示的详细程度"],
    ["Compact", "紧凑"],
    ["Detailed", "详细"],
    ["Chat Width", "对话区域宽度"],
    ["Set the maximum width of Agent conversations", "设置代理对话区域的最大宽度"],
    ["Narrow", "较窄"],
    ["Wide", "较宽"],
    ["Code Block Word Wrap", "代码块自动换行"],
    ["Wrap long lines in Agent conversation code blocks", "在代理对话的代码块中自动折行显示长代码"],
    ["Themed Diff Backgrounds", "主题化 Diff 背景色"],
    ["Use themed background colors for inline code diffs", "为行内代码差异使用跟随主题的背景色"],
    ["Colors", "色彩"],
    ["Hue", "色相"],
    ["Choose a tint color", "选择界面色调"],
    ["Intensity", "色调强度"],
    ["Control how strongly the tint is applied", "控制色调着色的强弱程度"],
    ["Reduce Transparency", "降低透明度"],
    ["Replace translucent surfaces with opaque backgrounds", "将半透明界面替换为不透明背景"],
    ["Typography", "字体与排版"],
    ["Zoom", "界面缩放"],
    ["Scale of the whole Grok Build window, the same as Zoom In and Zoom Out", "整体缩放 Grok Build 窗口，效果等同于放大/缩小"],
    ["Code Font Size", "代码字号"],
    ["Font size for code editors and diffs", "代码编辑器与差异对比视图的字体大小"],
    ["UI Font Family", "界面字体"],
    ["Override the Grok Build user interface typeface", "自定义 Grok Build 用户界面字体"],
    ["System font", "系统默认字体"],
    ["Code Font Family", "代码字体"],
    ["Override the font for code editors and diffs", "自定义代码编辑器与差异对比视图的字体"],
    ["System monospace", "系统等宽字体"],
    ["Font Smoothing", "字体平滑"],
    ["Use native macOS font anti-aliasing", "使用 macOS 原生字体抗锯齿渲染"],
    ["High Contrast", "高对比度"],
    ["Follow System High Contrast", "跟随系统高对比度"],
    ["Switch to a high contrast theme when your OS is in a high contrast mode", "当操作系统处于高对比度模式时自动切换为高对比度主题"],
    ["Motion", "动效"],
    ["Reduce Motion", "减弱动态效果"],
    ["Minimize interface animations. System follows your OS preference.", "减少界面动画效果；“跟随系统”将沿用操作系统偏好设置。"],
    ["Fun", "趣味功能"],
    ["Give the Agent a Confetti Cannon", "启用代理五彩纸屑礼花"],
    ["Allow the agent to celebrate with a shower of confetti", "允许代理在完成任务时撒花庆祝"],
    ["Hide Email Address", "隐藏邮箱地址"],
    ["Partially mask your email address in the Grok Build user interface", "在 Grok Build 界面中部分遮盖你的邮箱地址"],

    // --- 设置 -> 订阅与用量 (Plan & Usage) ---
    ["CURRENT PLAN", "当前套餐"],
    ["Current Plan", "当前套餐"],
    ["Current plan", "当前套餐"],
    ["UPGRADE AVAILABLE", "可升级套餐"],
    ["Upgrade Available", "可升级套餐"],
    ["Upgrade available", "可升级套餐"],
    ["Get Super", "升级至 Super"],
    ["Get more usage with Super", "升级 Super 获取更高使用额度"],
    ["Adjust Plan", "调整套餐"],
    ["Weekly usage limit", "每周用量上限"],
    ["used", "已使用"],
    ["Additional usage credits", "额外用量 Credits"],
    ["Buy credits", "购买 Credits"],
    ["Set auto top-up", "设置自动充值"],
    ["remaining", "剩余"],
    ["Monthly additional usage", "本月额外用量"],
    ["Monthly additional usage limit", "每月额外用量上限"],
    ["Not set", "未设置"],
    ["Credits expire after two years", "Credits 有效期为两年"],

    // --- 设置 -> 代理 (Agents) ---
    ["Conversation", "对话"],
    ["Submit with ⌘ + Enter", "使用 ⌘ + Enter 发送"],
    ["⌘Enter submits chat, Enter inserts a newline, and primary actions move to ⌥⌘Enter", "⌘Enter 发送消息，Enter 换行，主要操作快捷键移至 ⌥⌘Enter"],
    ["Default Environment", "默认运行环境"],
    ["Where new agents start by default", "新建代理默认启动的运行环境"],
    ["Last Used", "上次使用"],
    ["Default Model", "默认模型"],
    ["What model new agents use by default", "新建代理默认使用的模型"],
    ["Grok Build Default", "Grok Build 默认"],
    ["New Messages", "新消息处理方式"],
    ["Choose the default behavior of messages sent while Agent is working", "选择代理正在工作时发送新消息的默认行为"],
    ["Queue", "排队等待"],
    ["Manually Sent Messages from Queue", "从队列手动发送的消息"],
    ["Choose the default behavior of messages sent from the queue", "选择从队列中手动发送消息时的默认行为"],
    ["Interrupt", "立即中断当前任务"],
    ["Usage Summary", "用量摘要"],
    ["When to show the usage summary at the bottom of the chat pane", "控制何时在对话面板底部显示用量摘要"],
    ["Auto-Approve Mode Transitions", "自动批准模式切换"],
    ["Allow agent to switch to modes like Plan or Debug without asking. When off, Grok Build asks first, but skips if unanswered within 15 seconds.", "允许代理无需询问即可切换至 Plan 或 Debug 等模式。关闭时将先询问，15 秒内未回复则跳过。"],
    ["Third-Party Imports", "第三方配置导入"],
    ["Include Third-Party Plugins, Skills, and Other Configs", "加载第三方插件、技能与其他配置"],
    ["Automatically import agent configs from other tools", "自动导入来自其他工具的代理配置"],
    ["Import Claude Code Conversations", "导入 Claude Code 对话"],
    ["Sync chats and continue them in Grok Build", "同步历史对话并在 Grok Build 中继续"],
    ["Context and Tools", "上下文与工具"],
    ["Web Search Tool", "联网搜索工具"],
    ["Allow Agent to search the web for relevant information", "允许代理搜索网页以获取相关信息"],
    ["Auto-Accept Web Search", "自动批准联网搜索"],
    ["Skip approval dialog; Agent may run web searches automatically", "跳过确认弹窗，代理可自动执行网页搜索"],
    ["Web Fetch Tool", "网页抓取工具"],
    ["Allow Agent to fetch content from URLs", "允许代理从 URL 读取网页内容"],
    ["Wait for MCP Authentication", "等待 MCP 认证"],
    ["Wait indefinitely to authenticate when prompted. When off, skip authentication prompts after 30 seconds.", "弹出认证提示时无限期等待；关闭时超过 30 秒自动跳过认证提示。"],
    ["Sync Skills for Cloud Agents", "同步技能至云端代理"],
    ["Grok Build syncs your local skills so they can be used with Cloud Agents. Turn this off to disable syncing.", "Grok Build 会同步你的本地技能供云端代理使用，关闭此项可停止同步。"],
    ["Execution and Approvals", "执行与审批"],
    ["Run Mode", "运行模式"],
    ["Choose how Agents run tools like command execution, MCP, and file writes.", "选择代理执行命令、调用 MCP 及写入文件等工具的方式。"],
    ["Many commands will run automatically inside the sandbox, and a classifier will run for the actions that cannot run in the sandbox. Allowlists are still respected.", "大多数命令将在沙箱内自动运行，无法在沙箱内执行的操作将由分类器评估。白名单规则依然生效。"],
    ["Auto-Review (with Sandbox)", "自动审查（启用沙箱）"],
    ["Read Access", "文件读取权限"],
    ["Control whether agents can read files outside the workspace without approval", "控制代理是否无需批准即可读取工作区之外的文件"],
    ["File-Deletion Protection", "文件删除保护"],
    ["Prevent Agent from deleting files automatically", "禁止代理自动删除文件"],
    ["External-File Protection", "外部文件保护"],
    ["Prevent Agent from creating or modifying files outside of the workspace automatically", "禁止代理自动在工作区之外创建或修改文件"],
    ["Allowlist Options", "白名单选项"],
    ["You can configure Shell, MCP, Fetch, and Read allowlists for Auto mode. However, Auto works well without these.", "你可以为自动模式配置 Shell、MCP、Fetch 与 Read 白名单（通常无需配置即可良好运行）。"],
    ["Computer Use", "计算机操控 (Computer Use)"],
    ["Always-allowed apps: Grok Build can use these in any chat without asking. Remove one to be asked again.", "始终允许的应用：Grok Build 可在任意对话中直接使用而无需询问；移除后将重新询问。"],
    ["No always-allowed apps yet. Choose Always Allow when Grok Build asks to use an app.", "暂无始终允许的应用。当 Grok Build 请求使用某个应用时选择“始终允许”即可添加。"],
    ["Terminal and Editing", "终端与编辑"],
    ["Legacy Terminal Tool", "旧版终端工具"],
    ["Use the legacy terminal tool in agent mode, for use on systems with unsupported shell configurations", "在代理模式下使用旧版终端工具（适用于不兼容当前 Shell 配置的系统）"],

    // --- 设置 -> 远程控制 (Remote Control) ---
    ["Control local agents on this computer from the Grok Build iOS app.", "通过 Grok Build iOS 应用远程控制本机运行的代理。"],
    ["This computer", "本机"],
    ["Control local agents from your phone", "从手机控制本机代理"],
    ["Start, check, and reply to agents running on this computer. Needs Grok Build open and the computer awake.", "启动、查看并回复本机运行的代理（需要保持 Grok Build 开启且电脑未休眠）。"],
    ["Computer name", "电脑名称"],
    ["How this computer appears in the iOS app.", "本机在 iOS 应用中显示的名称。"],
    ["Prevent sleep", "防止休眠"],
    ["Keep your computer awake and connected while plugged in.", "接通电源时保持电脑唤醒并维持连接。"],
    ["Paired devices", "已配对设备"],
    ["No devices paired yet", "暂未配对任何设备"],
    ["Scan a QR code with your iPhone camera to pair.", "使用 iPhone 相机扫描二维码即可完成配对。"],
    ["Pair a device", "配对设备"],
    ["Other computers", "其他电脑"],
    ["Automatically register computers", "自动注册电脑"],
    ["Turn on Remote Control when you sign in on another computer.", "在其他电脑登录账号时自动开启远程控制。"],
    ["Disable on all of my computers", "在我的所有电脑上禁用"],
    ["You can register again later.", "之后可随时重新注册。"],
    ["Unregister all", "全部注销"],
    ["Self-Hosted Workers", "自托管工作节点 (Self-Hosted Workers)"],
    ["Enable local self-hosted workers", "启用本地自托管工作节点"],
    ["Allow cloud agents to run in your local environment.", "允许云端代理在你的本地环境中运行。"],

    // --- 设置 -> 模型 (Models) 与 API Keys（保留 API Key/Base URL/AWS/Azure 术语） ---
    ["Choose which models appear in the model picker", "选择在模型选择器中显示的模型"],
    ["Task Models", "任务模型"],
    ["Explore Subagent Model", "探索子代理模型"],
    ["Choose a model or use the cost- and availability-aware default", "手动选择模型，或使用兼顾成本与可用性的默认配置"],
    ["Coordinator effort", "协调器思考深度"],
    ["A new Project's coordinator starts at this effort. You can change it in the chat's model picker.", "新建项目的协调器默认采用此思考深度，可在对话的模型选择器中随时修改。"],
    ["Low", "低"],
    ["Medium", "中"],
    ["High", "高"],
    ["Secret saved", "密钥已保存"],
    ["Use OpenAI API Key", "启用 OpenAI API Key"],
    ["Override OpenAI Base URL", "覆盖 OpenAI Base URL"],
    ["Change the base URL for OpenAI API requests.", "修改 OpenAI API 请求的 Base URL。"],
    ["Enter API key", "输入 API Key"],
    ["Use Azure OpenAI", "启用 Azure OpenAI"],
    ["Configure Azure OpenAI to use OpenAI models through your Azure account.", "配置 Azure OpenAI 以通过你的 Azure 账号使用 OpenAI 模型。"],
    ["Deployment Name", "部署名称 (Deployment Name)"],
    ["Use AWS Bedrock", "启用 AWS Bedrock"],
    ["Configure AWS Bedrock to use Anthropic Claude models through your AWS account.", "配置 AWS Bedrock 以通过你的 AWS 账号使用 Anthropic Claude 模型。"],
    ["Grok Build Enterprise teams can configure IAM roles to access Bedrock without any Access Keys.", "Grok Build 企业团队可配置 IAM 角色免 Access Keys 访问 Bedrock。"],
    ["Test Model", "测试模型"],
    ["You can put in", "你可以填入"],
    ["your OpenAI key", "你的 OpenAI Key"],
    ["to use OpenAI models at cost.", "按原价使用 OpenAI 模型。"],
    ["your Anthropic key", "你的 Anthropic Key"],
    ['to use Claude at cost. When enabled, this key will be used for all models beginning with "claude-".', '按原价使用 Claude。启用后，所有以 "claude-" 开头的模型都将使用此 Key。'],
    ["your Google AI Studio key", "你的 Google AI Studio Key"],
    ["to use Google models at-cost.", "按原价使用 Google 模型。"],

    // --- 设置 -> 语音 (Voice) ---
    ["Voice chat", "语音对话"],
    ["Talk with your agents out loud. Turn this off to hide voice chat everywhere you use Grok Build.", "直接与代理语音交流。关闭后将在 Grok Build 全局隐藏语音对话入口。"],
    ["Agent Voice", "代理音色"],
    ["Default voice for voice chats. Changing the voice plays a short sample.", "语音对话的默认音色，切换时会播放一小段试听音频。"],
    ["Speed", "语速"],
    ["How quickly the voice speaks in voice chats.", "设置语音对话的播报速度。"],
    ["Language used in voice chats.", "语音对话所使用的语言。"],
    ["Chinese (Simplified)", "简体中文"],
    ["Microphone", "麦克风"],
    ["Microphone used in voice chats.", "语音对话所使用的麦克风设备。"],
    ["System Default", "系统默认"],
    ["Submit Keywords", "语音提交关键词"],
    ["Words that send your prompt while you dictate. Voice chats ignore them.", "语音听写时说出这些词即可发送提示词（实时语音对话中会忽略）。"],
    ["Status Chimes", "状态提示音"],
    ["Task Sent", "任务已发送"],
    ["Plays when a task is sent.", "发送任务时播放提示音。"],
    ["Result Arrives", "结果已返回"],
    ["Plays when a result arrives after silence.", "静默等待后收到结果时播放提示音。"],
    ["Needs Decision", "需要确认决策"],
    ["Plays when the agent needs a decision.", "代理需要你做出决定时播放提示音。"],
    ["Plays when an error occurs.", "发生错误时播放提示音。"],

    // --- 设置 -> 源代码管理 (Source Control) ---
    ["Review Provider", "代码审查平台"],
    ["Choose Origin (cursor.com/codebase), GitHub, or Graphite for pull request links on web and desktop", "选择网页端与桌面端 Pull Request 链接所使用的审查平台（Origin、GitHub 或 Graphite）"],
    ["PR Link Destination", "PR 链接打开方式"],
    ["Open pull request links inside Grok Build or in the default browser", "选择在 Grok Build 内部还是默认浏览器中打开 Pull Request 链接"],
    ["Inside Grok Build", "在 Grok Build 内打开"],
    ["Manage Origin Settings", "管理 Origin 设置"],
    ["Attribution", "署名标记"],
    ["Commit Attribution", "Commit 署名"],
    ["Mark Agent commits as co-authored by Cursor", "将代理生成的 Commit 标记为由 Cursor 共同署名"],
    ["PR Attribution", "PR 署名"],
    ["Mark pull requests as made with Cursor", "将 Pull Request 标记为使用 Cursor 创建"],
    ["Branch Prefix", "分支前缀"],
    ["Prefix for new branches created by Agent (e.g., cursor/, username/)", "代理创建新分支时使用的前缀（例如 cursor/、username/）"],
    ["Worktree Cleanup", "Worktree 自动清理"],
    ["Grok Build periodically removes old worktrees to free disk space. Tune how aggressively cleanup runs.", "Grok Build 会定期清理旧的 Worktree 以释放磁盘空间，可在此调整清理策略。"],
    ["Max Worktrees", "最大 Worktree 数量"],
    ["Maximum number of Grok Build-managed worktrees to retain across all workspaces. Older worktrees are removed first.", "所有工作区中由 Grok Build 管理并保留的 Worktree 数量上限，超出时优先清理较旧的 Worktree。"],
    ["Max Total Size (GB)", "最大总占用空间 (GB)"],
    ["Maximum total size in GB across all Grok Build-managed worktrees. Set to 0 to disable the size limit.", "所有由 Grok Build 管理的 Worktree 总空间上限（GB），设为 0 表示不限制。"],
    ["Grok Build-Managed Worktrees", "Grok Build 管理的 Worktree"],

    // --- 下拉菜单选项（运行模式 / 队列行为 / 运行环境 / 窗口恢复） ---
    ["Allowlist", "仅白名单"],
    ["Allowlist (with Sandbox)", "仅白名单（启用沙箱）"],
    ["Run Everything (Unsandboxed)", "全部直接运行（无沙箱）"],
    ["Steer", "实时引导"],
    ["Steer the agent without stopping it", "在不中断代理的情况下实时引导方向"],
    ["Stop the agent and send the message", "停止当前代理并发送该消息"],
    ["New Worktree", "新建 Worktree"],
    ["Remote Machines", "远程主机"],
    ["Agent Window", "代理窗口"],
    ["Last Used Windows", "上次使用的窗口"],

    // --- 隐私模式 (Privacy Mode) ---
    ["You can also manage Privacy Mode in the", "你也可以在此管理隐私模式："],
    ["Unify dashboard", "Unify 控制台"],
    ["Your code data will not be trained on or used to improve the product. Code may be stored to provide features such as Background Agent.", "你的代码数据不会被用于模型训练或改进产品，但可能会被临时存储以支持后台代理等功能。"],

    // --- 设置 -> 测试功能 (Beta) ---
    ["Update Access", "更新通道"],
    ["By default, get notifications for stable updates. In Early Access, pre-release builds may be unstable for production work.", "默认接收稳定版更新通知；抢先体验通道中的预发布版本在生产环境中可能不够稳定。"],
    ["Nightly", "每日构建版 (Nightly)"],
    ["Automatic Updates", "自动更新"],
    ["Automatically update Grok Build while you're away", "在你离开时自动更新 Grok Build"],
    ["Agents Window Type", "代理窗口类型"],
    ["Try the beta Agents Window before it reaches everyone. Switching restarts Grok Build, or waits for Update while an agent or terminal is running.", "抢先体验测试版代理窗口。切换后将重启 Grok Build；若当前有代理或终端正在运行，将等待更新完成后生效。"],

    // --- 设置 -> 代码智能 (Code Intelligence，保留 Tab/Grep/Glob/LSP/.cursorignore 等专业术语) ---
    ["Context-aware, multi-line suggestions around your cursor based on recent edits", "基于最近编辑记录，在光标附近提供上下文感知的多行代码补全建议"],
    ["Partial Accepts", "部分接受补全"],
    ["Accept the next word of a suggestion via ⌘→", "使用 ⌘→ 逐词接受补全建议"],
    ["Suggestions While Commenting", "注释时触发补全"],
    ["Allow Tab to trigger while in a comment region", "允许在代码注释区域内触发 Tab 补全"],
    ["Whitespace-Only Suggestions", "仅空白字符补全建议"],
    ["Suggest edits like new lines and indentation that modify whitespace only", "提供仅修改换行、缩进等空白字符的补全建议"],
    ["Imports", "自动导入 (Imports)"],
    ["Automatically import necessary modules for TypeScript", "为 TypeScript 自动导入所需模块"],
    ["Ignored Files", "忽略文件"],
    ["Glob patterns for files where Grok Build Tab will not suggest", "匹配这些 Glob 规则的文件将不触发 Grok Build Tab 补全"],
    ["Codebase", "代码库索引"],
    ["Index Repositories for Instant Grep", "为代码仓库建立索引以加速 Grep 搜索"],
    ["Automatically index repositories to speed up Grep searches. All data is stored locally.", "自动为代码仓库建立索引以显著加快 Grep 搜索速度，所有索引数据仅存储在本地。"],
    ["Ignore Files", "忽略规则文件"],
    ["Hierarchical .cursorignore", "层级式 .cursorignore"],
    ["Apply .cursorignore files to all subdirectories. Changing this setting requires restarting Grok Build.", "将 .cursorignore 规则递归应用到所有子目录（修改此设置需重启 Grok Build）。"],
    ["Ignore Symlinks in .cursorignore Search", ".cursorignore 搜索时忽略符号链接"],
    ["Use with caution. Skip symlinks during .cursorignore file discovery. Enable only when all .cursorignore files are reachable without symlinks. Changing this setting requires restarting Grok Build.", "请谨慎开启：查找 .cursorignore 文件时跳过符号链接，仅在无需符号链接即可访问所有 .cursorignore 时启用（修改需重启 Grok Build）。"],
    ["Enable LSPs", "启用 LSP"],
    ["Enable language server by default to provide code intelligence in workspaces", "默认启用语言服务器，为工作区提供代码智能分析"],
    ["Enable LSPs for Worktrees", "为 Worktree 启用 LSP"],
    ["Enable language server by default to provide code intelligence in agent worktree workspaces", "默认在代理的 Worktree 工作区中启用语言服务器"],
    ["Maximum Local LSP Workspaces", "本地最大 LSP 工作区数"],
    ["Maximum local workspaces that can run language servers at the same time", "可同时运行语言服务器的本地工作区数量上限"],
    ["Maximum Remote LSP Workspaces", "远程最大 LSP 工作区数"],
    ["Maximum remote workspaces that can run language servers at the same time", "可同时运行语言服务器的远程工作区数量上限"],

    // --- 设置 -> 浏览器与网络 (Browser & Network) ---
    ["Browser Automation", "浏览器自动化"],
    ["Connected to Browser Tab", "已连接到浏览器标签页"],
    ["Browser Tab", "浏览器标签页"],
    ["Browser Protection", "浏览器保护"],
    ["Prevent Agent from automatically running Browser tools", "禁止代理自动运行浏览器工具"],
    ["Open Local Links in Grok Build Browser", "在 Grok Build 浏览器中打开本地链接"],
    ["Automatically open localhost links in the Browser Tab", "自动在浏览器标签页中打开 localhost 链接"],
    ["Open Web Links in Grok Build Browser", "在 Grok Build 浏览器中打开网页链接"],
    ["Automatically open http and https links in the Browser Tab", "自动在浏览器标签页中打开 http 和 https 链接"],
    ["HTTP Compatibility Mode", "HTTP 兼容模式"],
    ["HTTP/2 is recommended for low-latency streaming. In some corporate proxy and VPN environments, the compatibility mode may need to be lowered.", "推荐使用 HTTP/2 以获得低延迟流式传输；在部分企业代理或 VPN 环境下可能需要降低兼容模式。"],
    ["Required Domains", "必需访问的域名"],
    ["These domains must be accessible for Grok Build to function. Add them to your firewall or proxy allowlist.", "Grok Build 正常运行需要访问这些域名，请将它们添加到防火墙或代理白名单中。"],
    ["Copy Domains", "复制域名"],
    ["Show", "查看"],
    ["Show less", "收起"],
    ["Network Diagnostics", "网络诊断"],
    ["Check network connectivity to all Grok Build services", "检测与所有 Grok Build 服务的网络连通性"],
    ["Run Diagnostic", "运行诊断"],
    ["No Grok Build-managed worktrees on this machine.", "本机暂无由 Grok Build 管理的 Worktree。"],

    // --- 模式与状态 ---
    ["Plan", "计划"],
    ["Build", "构建"],
    ["Ask", "询问"],
    ["Agent", "代理"],
    ["Auto", "自动"],
    ["Normal", "常规"],
    ["Always approve", "始终批准"],
    ["Always Approve", "始终批准"],
    ["Plan Mode", "计划模式"],
    ["Auto Mode", "自动模式"],
    ["Thinking...", "思考中..."],
    ["Thinking…", "思考中…"],
    ["Generating...", "生成中..."],
    ["Generating…", "生成中…"],
    ["Running...", "运行中..."],
    ["Running…", "运行中…"],
    ["Loading...", "加载中..."],
    ["Loading…", "加载中…"],
    ["Connecting...", "连接中..."],
    ["Working...", "执行中..."],
    ["Idle", "空闲"],
    ["Waiting", "等待中"],
    ["Failed", "失败"],
    ["Error", "错误"],
    ["Success", "成功"],
    ["Pending", "等待中"],
    ["Queued", "排队中"],
    ["Cancelled", "已取消"],
    ["Interrupted", "已中断"],
    ["Stopped", "已停止"],

    // --- 通用按钮、菜单与弹窗 ---
    ["Save", "保存"],
    ["Cancel", "取消"],
    ["Confirm", "确认"],
    ["Close", "关闭"],
    ["Done", "完成"],
    ["Apply", "应用"],
    ["Accept", "接受"],
    ["Accept All", "全部接受"],
    ["Reject", "拒绝"],
    ["Reject All", "全部拒绝"],
    ["Approve", "批准"],
    ["Approve Once", "仅本次批准"],
    ["Deny", "拒绝"],
    ["Allow", "允许"],
    ["Allow Once", "允许一次"],
    ["Allow Always", "始终允许"],
    ["Retry", "重试"],
    ["Stop", "停止"],
    ["Pause", "暂停"],
    ["Resume", "恢复"],
    ["Send", "发送"],
    ["Submit", "提交"],
    ["Edit", "编辑"],
    ["Create", "创建"],
    ["Add", "添加"],
    ["Remove", "移除"],
    ["Delete", "删除"],
    ["Rename", "重命名"],
    ["Duplicate", "复制副本"],
    ["Pin", "置顶"],
    ["Unpin", "取消置顶"],
    ["Archive", "归档"],
    ["Unarchive", "取消归档"],
    ["Share", "分享"],
    ["Copy", "复制"],
    ["Copied", "已复制"],
    ["Copied!", "已复制！"],
    ["Reset", "重置"],
    ["Refresh", "刷新"],
    ["Reload", "重新加载"],
    ["Search", "搜索"],
    ["Filter", "筛选"],
    ["Sort", "排序"],
    ["Clear", "清空"],
    ["Back", "返回"],
    ["Next", "下一步"],
    ["Previous", "上一步"],
    ["Continue", "继续"],
    ["Skip", "跳过"],
    ["Finish", "完成"],
    ["Enable", "启用"],
    ["Disable", "禁用"],
    ["Enabled", "已启用"],
    ["Disabled", "已禁用"],
    ["Install", "安装"],
    ["Uninstall", "卸载"],
    ["Installed", "已安装"],
    ["Update", "更新"],
    ["Upgrade", "升级"],
    ["Manage", "管理"],
    ["Configure", "配置"],
    ["Sign In", "登录"],
    ["Sign Out", "退出登录"],
    ["Log In", "登录"],
    ["Log Out", "退出登录"],
    ["Learn more", "了解更多"],
    ["Learn More", "了解更多"],
    ["Documentation", "文档"],
    ["Docs", "文档"],
    ["Help", "帮助"],
    ["Feedback", "反馈"],
    ["Changelog", "更新日志"],
    ["Check for Updates", "检查更新"],

    // --- 代码审查、变更与终端标签 ---
    ["Review", "审查"],
    ["Diff", "差异"],
    ["Changes", "更改"],
    ["Files", "文件"],
    ["Terminal", "终端"],
    ["Output", "输出"],
    ["Problems", "问题"],
    ["Debug Console", "调试控制台"],
    ["Source Control", "源代码管理"],
    ["Explorer", "资源管理器"],
    ["Create Pull Request", "创建 Pull Request"],
    ["Open Pull Request", "打开 Pull Request"],
    ["View Diff", "查看差异"],
    ["Discard Changes", "放弃更改"],
    ["Stage Changes", "暂存更改"],
    ["Commit", "提交"],
    ["Push", "推送"],
    ["Pull", "拉取"],
    ["Sync", "同步"],
    ["Branch", "分支"],
    ["Branches", "分支"],
  ]);

  // 2. 动态模板正则映射
  const PATTERN_RULES = [
    [/^Set up Environment for (.+)$/, "为 $1 配置运行环境"],
    [/^Back to (.+)$/, "返回 $1"],
    [/^Search (.+)\.\.\.$/, "搜索 $1..."],
    [/^Filter (.+)\.\.\.$/, "筛选 $1..."],
    [/^(\d+)\s+files?\s+changed$/, "已修改 $1 个文件"],
    [/^(\d+)\s+changes?$/, "$1 处更改"],
    [/^(\d+)\s+selected$/, "已选择 $1 项"],
    [/^New\s+(.+)\s+chat$/i, "新建 $1 对话"],
    [/^Worked for\s+(.+)$/, "已运行 $1"],
    [/^(\d+)s\s+ago$/, "$1 秒前"],
    [/^(\d+)m\s+ago$/, "$1 分钟前"],
    [/^(\d+)h\s+ago$/, "$1 小时前"],
    [/^(\d+)d\s+ago$/, "$1 天前"],
    [/^On\s+([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)$/, "当前仓库：$1"],
    [/^Controls which windows .+ restores on startup$/, "控制 Grok Build 启动时恢复哪些窗口"],
    [/^Weekly usage resets on (.+?)\s*\((\d+)\s+days?\s+left\)$/, "每周用量将于 $1 重置（剩余 $2 天）"],
    [/^Included in (.+)$/, "$1 套餐包含额度"],
    [/^Included usage with your subscription\.\s*Resets (.+?)\.\s*Used before your credits\.$/, "订阅套餐包含的用量，将于 $1 重置，优先于 Credits 消耗。"],
    [/^Show (\d+) more$/, "显示其余 $1 项"],
    [/^After long sessions, use\s*$/, "长时间会话后，可使用 "],
    [/^\s*to turn your work into small, reviewable PRs$/, " 将你的工作拆分为小而易审的 PR"],
  ];

  // 不应翻译的容器选择器（保护代码编辑器、终端、代码块、用户输入）
  const SKIP_SELECTOR = [
    ".monaco-editor",
    ".xterm",
    ".xterm-screen",
    "code",
    "pre",
    "script",
    "style",
    "textarea",
    "[data-grok-zh-skip]",
  ].join(",");

  // 允许在 contenteditable 内部翻译的已知输入框占位符集合（避免误伤用户输入正文）
  const EDITABLE_PLACEHOLDER_SET = new Set([
    "Plan, Build, / for skills, @ for context",
    "Plan, search, build anything",
    "Plan changes",
    "Debug issues",
    "Ask questions",
    "Send follow-up",
    "Add a follow-up",
    "Ask, learn, brainstorm",
    "Reject, suggest, follow up?",
    "Continue locally",
    "Ask follow-ups in the worktree",
    "Work on explicitly added files (no tools)",
    "Enter additional context about the issue",
  ]);

  const TRANSLATABLE_ATTRS = ["placeholder", "data-placeholder", "title", "aria-label"];

  function translateString(raw) {
    if (!raw || typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 300) return null;

    // 规范化多空格/换行，提升长句命中率
    const normalized = trimmed.replace(/\s+/g, " ");

    // 不含任何连续 2 个以上英文字母则跳过（允许含本地化中文日期的中英混合句命中正则）
    if (!/[A-Za-z]{2,}/.test(normalized)) return null;

    if (EXACT_MAP.has(normalized)) {
      const zh = EXACT_MAP.get(normalized);
      return raw.replace(trimmed, zh);
    }

    for (const [regex, replacement] of PATTERN_RULES) {
      if (regex.test(normalized)) {
        const zh = normalized.replace(regex, replacement);
        return raw.replace(trimmed, zh);
      }
    }
    return null;
  }

  function isSkippedElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    return Boolean(el.closest(SKIP_SELECTOR));
  }

  function isInsideEditable(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    return Boolean(el.closest("[contenteditable='true']"));
  }

  function translatePureTextElement(el) {
    // 处理框架插值将一句话拆分为多个相邻纯文本节点的情况（如 "Controls which windows " + "Grok Build" + " restores on startup"）
    // 关键：仅修改各 TextNode 的 nodeValue，绝不重写 el.textContent，防止销毁子节点打断 TreeWalker 或破坏框架引用！
    if (!el || el.nodeType !== Node.ELEMENT_NODE || isSkippedElement(el)) return false;
    if (isInsideEditable(el)) return false;
    if (el.childElementCount !== 0 || el.childNodes.length < 2) return false;
    const textNodes = [];
    for (const child of el.childNodes) {
      if (child.nodeType !== Node.TEXT_NODE) return false;
      textNodes.push(child);
    }
    const combined = textNodes.map((n) => n.nodeValue || "").join("");
    const translated = translateString(combined);
    if (translated !== null && translated !== combined) {
      textNodes[0].nodeValue = translated;
      for (let i = 1; i < textNodes.length; i++) {
        if (textNodes[i].nodeValue !== "") {
          textNodes[i].nodeValue = "";
        }
      }
      return true;
    }
    return false;
  }

  function translateTextNode(node) {
    const parent = node.parentElement;
    if (!parent || isSkippedElement(parent)) return;

    const raw = node.nodeValue || "";
    const normalized = raw.replace(/\s+/g, " ").trim();

    // 在可编辑区域内仅翻译已知占位符，绝不触碰用户输入内容
    if (isInsideEditable(parent)) {
      if (EDITABLE_PLACEHOLDER_SET.has(normalized)) {
        const zh = EXACT_MAP.get(normalized);
        if (zh && raw !== zh) {
          node.nodeValue = raw.replace(raw.trim(), zh);
        }
      }
      return;
    }

    // 底部提示栏中 "Use" + "@browser" / "/babysit" 的安全前缀匹配
    if (normalized === "Use" && parent.childElementCount > 0) {
      node.nodeValue = raw.replace("Use", "使用");
      return;
    }

    if (translatePureTextElement(parent)) return;

    const translated = translateString(raw);
    if (translated !== null && translated !== raw) {
      node.nodeValue = translated;
    }
  }

  function translateElementAttrs(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
    // 允许对 input/textarea/contenteditable 翻译 placeholder 与 aria-label，但跳过编辑器与终端内部
    if (el.closest(".monaco-editor, .xterm, code, pre")) return;

    for (const attr of TRANSLATABLE_ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      const val = el.getAttribute(attr);
      const translated = translateString(val);
      if (translated !== null && translated !== val) {
        el.setAttribute(attr, translated);
      }
    }
  }

  function walkAndTranslate(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      translateTextNode(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) {
      return;
    }

    if (root.nodeType === Node.ELEMENT_NODE) {
      translateElementAttrs(root);
      if (isSkippedElement(root)) return;
    }

    // 先快照收集全部节点再统一处理，彻底杜绝遍历过程中 DOM 变更导致游标中断
    const elements = [];
    const textNodes = [];
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      null
    );

    let current = walker.nextNode();
    while (current) {
      if (current.nodeType === Node.TEXT_NODE) {
        textNodes.push(current);
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        elements.push(current);
      }
      current = walker.nextNode();
    }

    for (const el of elements) {
      translateElementAttrs(el);
      translatePureTextElement(el);
    }
    for (const tn of textNodes) {
      translateTextNode(tn);
    }
  }

  // 批处理防抖队列，避免高频 DOM 变更卡顿
  const pendingNodes = new Set();
  let rafScheduled = false;

  function flushPending() {
    rafScheduled = false;
    const batch = Array.from(pendingNodes);
    pendingNodes.clear();
    for (const node of batch) {
      if (node.isConnected) {
        walkAndTranslate(node);
      }
    }
  }

  function scheduleNode(node) {
    if (!node) return;
    pendingNodes.add(node);
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(flushPending);
    }
  }

  function startObserver() {
    if (!document.body) {
      window.addEventListener("DOMContentLoaded", startObserver, { once: true });
      return;
    }

    walkAndTranslate(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "characterData") {
          scheduleNode(m.target);
        } else if (m.type === "attributes") {
          translateElementAttrs(m.target);
        } else if (m.type === "childList") {
          for (const added of m.addedNodes) {
            scheduleNode(added);
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATABLE_ATTRS,
    });

    // 首屏异步渲染兜底扫描
    setTimeout(() => walkAndTranslate(document.body), 800);
    setTimeout(() => walkAndTranslate(document.body), 2500);
  }

  startObserver();
})();
