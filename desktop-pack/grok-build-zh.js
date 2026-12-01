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
    ["Add a follow-up", "继续追问或补充需求..."],
    ["Ask, learn, brainstorm", "提问、学习或头脑风暴..."],
    ["Set up Environment", "配置运行环境"],
    ["Plan New Idea", "规划新想法"],
    ["Give Agents a Computer", "为代理配置运行环境"],
    ["Create an agent to start", "创建一个代理即可开始"],
    ["Work with agents in Slack", "在 Slack 中与代理协作"],
    ["After long sessions, use", "长时间会话后，可使用"],
    ["to turn your work into small, reviewable PRs", "将你的工作拆分为小而易审的 PR"],
    ["Just now", "刚刚"],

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
    ["MCPs", "MCP 服务器"],
    ["MCP Servers", "MCP 服务器"],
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
    "[contenteditable='true']",
  ].join(",");

  const TRANSLATABLE_ATTRS = ["placeholder", "title", "aria-label"];

  function translateString(raw) {
    if (!raw || typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 260) return null;

    // 已经包含中文则跳过
    if (/[\u4e00-\u9fff]/.test(trimmed)) return null;

    if (EXACT_MAP.has(trimmed)) {
      const zh = EXACT_MAP.get(trimmed);
      return raw.replace(trimmed, zh);
    }

    for (const [regex, replacement] of PATTERN_RULES) {
      if (regex.test(trimmed)) {
        const zh = trimmed.replace(regex, replacement);
        return raw.replace(trimmed, zh);
      }
    }
    return null;
  }

  function isSkippedElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    return Boolean(el.closest(SKIP_SELECTOR));
  }

  function translateTextNode(node) {
    const parent = node.parentElement;
    if (!parent || isSkippedElement(parent)) return;

    const translated = translateString(node.nodeValue);
    if (translated !== null && translated !== node.nodeValue) {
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

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      null
    );

    let current = walker.nextNode();
    while (current) {
      if (current.nodeType === Node.TEXT_NODE) {
        translateTextNode(current);
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        translateElementAttrs(current);
      }
      current = walker.nextNode();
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
