# 更新日志 (Changelog)

所有重要变更均记录在本文件中。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.3.0] - 2026-12-01

### 新增与增强
- **全量覆盖桌面端设置页与菜单**：补齐外观、订阅与用量、代理、远程控制、模型与 API Keys、语音、源代码管理、浏览器与网络、代码智能、测试功能与下拉菜单共 350+ 条简体中文词条，严格保留 `MCP`、`API Keys`、`Base URL`、`LSP` 等专业术语。
- **彻底修复回退问题并接入 CI 回归测试**：重构 `walkAndTranslate` 先快照收集节点、原地修改 `nodeValue` 不销毁 DOM 节点；新增 `tools/tests/test_desktop_zh.mjs` 防回退回归测试并接入 CI。
- **官网更新安全兼容机制**：
  - `desktop-pack/patch_desktop.py` 智能检测官网更新覆盖后的新版 `workbench.html` 与 `product.json`，自动刷新 `.grok-zh.bak` 备份，防止卸载时误还原旧版文件。
  - 安装脚本自动提供 `grok-zh-sync` 快捷命令，官网更新后一行命令 3 秒恢复最新汉化。
  - 新增 `.github/workflows/upstream-sync.yml` 每日定时巡检 `xai-org/grok-build` 上游变动并生成同步报告。
  - 增强 `.github/workflows/release.yml`：同步发布 `grok-build-zh-desktop-pack.tar.gz` 资产，并与上游 Rust 编译解耦。

## [0.2.0] - 2026-12-01

### 新增
- **Grok Build 桌面端客户端一键汉化 (`desktop-pack/`)**：支持 macOS / Windows / Linux 桌面客户端（`Grok Build.app`），采用零侵入 DOM 运行时翻译引擎，覆盖侧边栏、主操作区、设置页、弹窗、按钮、输入框占位符与底部提示共 200+ 条高频文案，并自动跳过代码编辑器与内置终端。
- **自动校验和同步 (`desktop-pack/patch_desktop.py`)**：注入后自动重新计算 `product.json` 的 SHA256 checksum，避免弹出“安装损坏”告警，同时保留 `.grok-zh.bak` 原始备份支持一键无损卸载还原。
- 将 `--mode desktop` 设为 `scripts/install.sh` 与 `scripts/install.ps1` 的默认安装模式。

## [0.1.0] - 2026-12-01

### 新增
- **双模式汉化架构**：同时提供「TUI 源码级汉化补丁 + 三端自动构建 (`grok-zh`)」与「免编译轻量中文配置/技能包 (`lite-pack`)」。
- **简体中文词典 (`i18n/zh-CN/`)**：覆盖通用界面、权限审批与 Plan 模式、设置与扩展面板、CLI 帮助与错误提示四大模块，并附带统一术语表 (`i18n/glossary.md`)。
- **词法级 Rust 安全补丁引擎 (`tools/patch_upstream.py`)**：精准跳过注释、raw string、字节串与测试文件，仅安全替换普通 UTF-8 字符串字面量。
- **词典校验与上游文案提取工具**：内置 `validate_dict.py`（检查重复 key、占位符一致性、禁止翻译斜杠命令）与 `extract_strings.py`。
- **轻量中文配置与技能包 (`lite-pack/`)**：含 `~/.grok/AGENTS.md` 中文规范区块、带全中文注释的 `config.zh-CN.toml` 模板、中文速查手册以及 `/zh-review`、`/zh-explain`、`/zh-commit`、`/zh-plan` 四个中文技能。
- **跨平台安装/卸载脚本与 CI/CD**：提供 macOS/Linux/Windows 一键安装卸载脚本，以及 GitHub Actions 自动校验与多平台 Release 构建工作流。
