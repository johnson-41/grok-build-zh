# Grok Build 简体中文汉化包 (`grok-build-zh`)

面向 [xai-org/grok-build](https://github.com/xai-org/grok-build)（xAI 官方终端 AI 编码代理）的**双模式简体中文汉化方案**，支持 macOS、Linux 与 Windows，安装后与官方 `grok` 命令独立共存、互不覆盖。

---

## 核心特性与双模式对比

本仓库同时提供两种汉化模式，按需选择，也可以叠加使用：

| 对比维度 | 模式一：完整中文 TUI 版 (`--mode full` / `build`) | 模式二：轻量配置与技能包 (`--mode lite`) |
| --- | --- | --- |
| **汉化范围** | **TUI 原生界面 + CLI 提示** + 对话/技能全中文 | 对话回复、Plan 方案、4 个高频中文技能、中文配置模板与速查卡 |
| **安装命令** | 独立二进制 `grok-zh`（与官方 `grok` 共存） | 直接增强官方 `grok`（写入 `~/.grok/`） |
| **是否需要编译** | `full` 直接下载 GitHub Releases 预编译包；`build` 本地编译 | **完全免编译**，3 秒安装即用 |
| **上游版本兼容性** | 随 GitHub Actions 自动同步上游重编 | **永不失效**，完全不依赖二进制版本 |
| **适用人群** | 希望终端菜单、权限弹窗、状态栏全中文的用户 | 希望零侵入快速获得中文交互与中文工作流的用户 |

---

## 快速开始（一键安装）

> 上传到你自己的 GitHub 后，将下方命令中的 `<YOUR_GITHUB_USERNAME>` 替换为你的 GitHub 用户名即可直接分发给所有人使用。

### macOS / Linux

```bash
# 1. 完整安装（推荐）：预编译中文 TUI (grok-zh) + 轻量中文配置与技能包
curl -fsSL https://raw.githubusercontent.com/<YOUR_GITHUB_USERNAME>/grok-build-zh/main/scripts/install.sh | bash -s -- --repo <YOUR_GITHUB_USERNAME>/grok-build-zh --mode full

# 2. 免编译轻量模式（零依赖，仅安装中文 AGENTS.md 规则、技能包与速查卡）
curl -fsSL https://raw.githubusercontent.com/<YOUR_GITHUB_USERNAME>/grok-build-zh/main/scripts/install.sh | bash -s -- --repo <YOUR_GITHUB_USERNAME>/grok-build-zh --mode lite

# 3. 本地源码编译模式（需已安装 Rust / Cargo，实时拉取上游最新源码汉化编译）
curl -fsSL https://raw.githubusercontent.com/<YOUR_GITHUB_USERNAME>/grok-build-zh/main/scripts/install.sh | bash -s -- --repo <YOUR_GITHUB_USERNAME>/grok-build-zh --mode build
```

### Windows (PowerShell)

```powershell
# 完整安装
irm https://raw.githubusercontent.com/<YOUR_GITHUB_USERNAME>/grok-build-zh/main/scripts/install.ps1 | iex

# 若需指定模式与仓库（先下载或克隆仓库后执行）
.\scripts\install.ps1 -Repo "<YOUR_GITHUB_USERNAME>/grok-build-zh" -Mode lite
```

### 从本地克隆仓库安装

```bash
git clone https://github.com/<YOUR_GITHUB_USERNAME>/grok-build-zh.git
cd grok-build-zh

# 轻量模式（无需编译）
bash scripts/install.sh --mode lite

# 本地源码汉化编译完整版
bash scripts/install.sh --mode build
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

## 维护者上传到 GitHub 并发布指南

如果你想将本项目上传到自己的 GitHub 并为社区自动提供三端预编译下载：

1. **全局替换占位仓库名**：将 `README.md`、`scripts/install.sh`、`scripts/install.ps1` 中的 `YOUR_GITHUB_USERNAME` 替换为你的 GitHub 用户名。
2. **推送至 GitHub**：
   ```bash
   git remote add origin https://github.com/<你的用户名>/grok-build-zh.git
   git branch -M main
   git push -u origin main
   ```
3. **触发自动构建与发布**：
   - 方式 A：直接打 Tag 推送 `git tag v0.1.0 && git push origin v0.1.0`
   - 方式 B：在 GitHub 仓库页面打开 **Actions -> 构建并发布 Grok Build 汉化发行版 -> Run workflow**，填入 `release_tag`（如 `v0.1.0`）即可自动拉取 `xai-org/grok-build` 编译 macOS (Apple Silicon & Intel) / Linux / Windows 四套发行包并自动发布到 Releases！

---

## 翻译原则与参与贡献

- **保留技术原词**：工具短名（`Bash`、`Read`、`Edit` 等）、模型名、斜杠命令（`/plan`、`/compact` 等）与快捷键名保持英文，避免误导或破坏命令。
- 欢迎通过 Issue 反馈漏翻/错翻，或直接编辑 `i18n/zh-CN/*.json` 提交 PR！详情请见 [CONTRIBUTING.md](CONTRIBUTING.md) 和 [上游同步指南](docs/UPSTREAM_SYNC.md)。

---

## 免责声明

本项目是由开源社区维护的**非官方简体中文汉化包**，与 xAI / SpaceXAI 无任何官方隶属关系。“Grok” 与 “Grok Build” 为其各自权利人的注册商标。使用本工具时仍须遵守 xAI 官方服务条款与账号使用规范。本项目基于 MIT 协议开源。
