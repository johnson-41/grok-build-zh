# Grok Build 简体中文汉化包 (`grok-build-zh`)

面向 **Grok Build 桌面客户端**（macOS / Windows / Linux `Grok Build.app`）与 **Grok Build 终端 CLI/TUI**（[xai-org/grok-build](https://github.com/xai-org/grok-build)）的全形态简体中文汉化方案。

---

## 核心特性与模式对比

| 对比维度 | 模式一：桌面端客户端汉化 (`--mode desktop`，**默认**) | 模式二：终端 TUI 完整版 (`--mode full` / `build`) | 模式三：轻量规则与技能包 (`--mode lite`) |
| --- | --- | --- | --- |
| **适用对象** | **Grok Build 桌面客户端 App**（侧边栏、主界面、弹窗、设置页） | 终端 `grok-zh` 命令（与官方 `grok` 共存） | 桌面端与 CLI 通用 |
| **汉化原理** | 零侵入 DOM 运行时汉化 + 自动同步 `product.json` 校验和 | 词法级 Rust 源码词典补丁 + 自动编译 | `~/.grok/AGENTS.md` 中文规范 + 4 个中文技能 |
| **是否需要编译** | **免编译**，3 秒安装，重启客户端即生效 | `full` 下载预编译包；`build` 本地编译 | **免编译** |
| **还原能力** | 保留原始 `.bak` 备份，支持一键无损还原 | 一键删除 `grok-zh` | 仅移除标记区块，保留个人规则 |

---

## 快速开始（一键安装）

### macOS / Linux

```bash
# 1. 桌面端客户端一键汉化（默认推荐：汉化 Grok Build.app 界面 + 轻量中文规则与技能包）
curl -fsSL https://raw.githubusercontent.com/Johnson-41/grok-build-zh/main/scripts/install.sh | bash

# 2. 免编译轻量模式（仅安装中文 AGENTS.md 规则、技能包与速查卡）
curl -fsSL https://raw.githubusercontent.com/Johnson-41/grok-build-zh/main/scripts/install.sh | bash -s -- --mode lite

# 3. 终端 CLI/TUI 完整汉化版（独立命令 grok-zh）
curl -fsSL https://raw.githubusercontent.com/Johnson-41/grok-build-zh/main/scripts/install.sh | bash -s -- --mode full
```

> 桌面端安装完成后，请**完全退出并重新打开 Grok Build（macOS 按 `Cmd + Q` 后重启）**，中文界面即可生效！

### 官网自动更新后如何保持同步？

本汉化包不会干扰 Grok Build 官网的正常自动更新：
- 若官网客户端自动升级到新版后界面暂时恢复为英文，只需在终端执行：
  ```bash
  grok-zh-sync
  ```
  即可 3 秒从 GitHub 拉取最新汉化词典、刷新备份并重新生效（绝不会将旧版原文件覆盖回去）。
- 本仓库已启用 **GitHub Actions 每日上游同步巡检**（`.github/workflows/upstream-sync.yml`），每天自动跟踪 `xai-org/grok-build` 最新变动并产出新增词条报告，在不破坏现有稳定版本的前提下持续跟进官网更新。

### Windows (PowerShell)

```powershell
# 默认执行桌面端客户端一键汉化 + 轻量中文包
irm https://raw.githubusercontent.com/Johnson-41/grok-build-zh/main/scripts/install.ps1 | iex

# 若需指定模式（克隆仓库后执行）
.\scripts\install.ps1 -Mode desktop
```

### 从本地克隆仓库安装

```bash
git clone https://github.com/Johnson-41/grok-build-zh.git
cd grok-build-zh

# 汉化桌面客户端 (Grok Build.app)
bash scripts/install.sh --mode desktop

# 如客户端安装在非默认路径，可手动指定：
bash scripts/install.sh --mode desktop --app-dir "/Applications/Grok Build.app"
```

---

## 安全卸载

卸载脚本只会清理 `grok-zh` 二进制、本汉化包写入的中文技能以及 `~/.grok/AGENTS.md` 中的标记区块（`<!-- grok-build-zh:start -->`），**绝对不会影响你的官方 `grok`、登录凭证 `~/.grok/auth.json` 与个人 `config.toml`**。

```bash
# macOS / Linux
bash scripts/uninstall.sh

# Windows PowerShell
.\scripts\uninstall.ps1
```

---

## 附带的中文技能命令

安装后在 `grok` 或 `grok-zh` 的 TUI 中直接输入以下斜杠命令即可使用：

- `/zh-review`：按阻塞级 / 建议改进 / 可选优化分级执行简体中文代码审查
- `/zh-explain`：用通俗简体中文分层讲解陌生项目架构与关键代码
- `/zh-commit`：分析当前 `git diff` 并生成规范的中文 Conventional Commits 提交信息
- `/zh-plan`：动手改代码前先输出结构化中文实施方案与风险评估

完整快捷键与斜杠命令说明请参阅：[CHEATSHEET.zh-CN.md](lite-pack/CHEATSHEET.zh-CN.md)。

---

## 仓库目录结构

```text
grok-build-zh/
├── i18n/
│   ├── zh-CN/                # 按模块拆分的简体中文 UI / CLI 词典
│   └── glossary.md           # 统一术语表与保留词规范
├── tools/
│   ├── patch_upstream.py     # 词法级 Rust 字符串字面量安全补丁引擎
│   ├── extract_strings.py    # 上游新增 UI 文案自动提取工具
│   ├── validate_dict.py      # 词典完整性、冲突与占位符校验器
│   └── tests/                # 单元测试
├── lite-pack/                # 免编译轻量中文规则、配置模板、速查卡与中文技能
├── scripts/                  # macOS / Linux / Windows 安装、卸载与本地构建脚本
├── docs/                     # 架构说明与上游同步维护指南
└── .github/workflows/        # CI 校验 & 三端预编译自动 Release 工作流
```

---

## 维护者发布指南

本项目已配置 GitHub Actions 自动构建三端预编译二进制并发布至 Releases：

1. **推送代码至 GitHub**：
   ```bash
   git push -u origin main
   ```
2. **触发自动构建与发布**：
   - 方式 A：直接打 Tag 推送 `git tag v0.1.0 && git push origin v0.1.0`
   - 方式 B：在 GitHub 仓库页面打开 **Actions -> 构建并发布 Grok Build 汉化发行版 -> Run workflow**，填入 `release_tag`（如 `v0.1.0`）即可自动拉取 `xai-org/grok-build` 编译 macOS (Apple Silicon & Intel) / Linux / Windows 四套发行包并自动发布到 Releases！

---

## 翻译原则与参与贡献

- **保留技术原词**：工具短名（`Bash`、`Read`、`Edit` 等）、模型名、斜杠命令（`/plan`、`/compact` 等）与快捷键名保持英文，避免误导或破坏命令。
- 欢迎通过 Issue 反馈漏翻/错翻，或直接编辑 `i18n/zh-CN/*.json` 提交 PR！详情请见 [CONTRIBUTING.md](CONTRIBUTING.md) 和 [上游同步指南](docs/UPSTREAM_SYNC.md)。

---

## 免责声明

本项目是由开源社区维护的**非官方简体中文汉化包**，与 xAI / SpaceXAI 无任何官方隶属关系。“Grok” 与 “Grok Build” 为其各自权利人的注册商标。使用本工具时仍须遵守 xAI 官方服务条款与账号使用规范。本项目基于 MIT 协议开源。
