# 更新日志 (Changelog)

所有重要变更均记录在本文件中。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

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
