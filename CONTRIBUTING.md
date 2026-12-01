# 贡献指南 (Contributing)

欢迎为 `grok-build-zh` 补充词条、修正译文、优化脚本或贡献新的中文技能！

## 一、贡献翻译词条的流程

1. 先阅读 [i18n/glossary.md](i18n/glossary.md)，确保术语译法与保留词规范统一。
2. 根据文案所属模块，编辑对应的 JSON 词典文件：
   - `i18n/zh-CN/ui-common.json`：通用按钮、欢迎页、状态栏、代理仪表盘
   - `i18n/zh-CN/ui-permissions.json`：权限确认弹窗、模式横幅、Plan 模式
   - `i18n/zh-CN/ui-commands.json`：设置面板、Skills/Plugins/MCP/Hooks 面板、斜杠命令说明
   - `i18n/zh-CN/cli-help.json`：CLI 命令行参数帮助、认证与报错信息
3. 提交前务必在本地运行校验与测试：
   ```bash
   python3 tools/validate_dict.py i18n/zh-CN
   python3 -m unittest discover -s tools/tests -v
   ```
4. 确认全部通过后提交 Pull Request。

## 二、贡献中文技能 (`lite-pack/skills/`)

- 每个技能放在 `lite-pack/skills/zh-<skill-name>/SKILL.md` 下。
- 文件头部必须包含合法的 YAML frontmatter（`name` 与 `description`），并同步更新 `scripts/install.sh`、`scripts/uninstall.sh` 与 `lite-pack/CHEATSHEET.zh-CN.md`。

## 三、翻译红线

- 严禁修改或遗漏 Rust `format!` 占位符（如 `{}`、`{0}`、`{name}`、`{:.1}`）。
- 严禁翻译斜杠命令名本身（如 `/plan`、`/settings`）。
- 尽量控制状态栏与按钮译文长度，避免中文双宽字符导致终端折行截断。
