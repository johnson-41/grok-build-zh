# 更新日志 (Changelog)

所有重要变更均记录在本文件中。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.1.0] - 2026-12-01

### 新增
- **双模式汉化架构**：同时提供「TUI 源码级汉化补丁 + 三端自动构建 (`grok-zh`)」与「免编译轻量中文配置/技能包 (`lite-pack`)」。
- **简体中文词典 (`i18n/zh-CN/`)**：覆盖通用界面、权限审批与 Plan 模式、设置与扩展面板、CLI 帮助与错误提示四大模块，并附带统一术语表 (`i18n/glossary.md`)。
- **词法级 Rust 安全补丁引擎 (`tools/patch_upstream.py`)**：精准跳过注释、raw string、字节串与测试文件，仅安全替换普通 UTF-8 字符串字面量。
- **词典校验与上游文案提取工具**：内置 `validate_dict.py`（检查重复 key、占位符一致性、禁止翻译斜杠命令）与 `extract_strings.py`。
- **轻量中文配置与技能包 (`lite-pack/`)**：含 `~/.grok/AGENTS.md` 中文规范区块、带全中文注释的 `config.zh-CN.toml` 模板、中文速查手册以及 `/zh-review`、`/zh-explain`、`/zh-commit`、`/zh-plan` 四个中文技能。
- **跨平台安装/卸载脚本与 CI/CD**：提供 macOS/Linux/Windows 一键安装卸载脚本，以及 GitHub Actions 自动校验与多平台 Release 构建工作流。
