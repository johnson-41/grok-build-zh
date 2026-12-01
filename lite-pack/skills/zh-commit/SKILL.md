---
name: zh-commit
description: "分析当前 Git 变更，生成符合 Conventional Commits 规范的简体中文提交信息"
---

# 中文规范 Commit 生成技能 (`/zh-commit`)

当用户调用本技能时：

1. 运行 `git status`、`git diff --cached`（若暂存区为空则查看 `git diff`）分析所有改动。
2. 按照 Conventional Commits 格式输出 1 条首选提交信息和 2 条备选方案：
   - 格式：`<type>(<scope>): <简明中文摘要>`
   - 常用 type：`feat`、`fix`、`docs`、`refactor`、`perf`、`test`、`chore`、`ci`
   - 标题控制在 50 字符以内，必要时附带简短的中文正文（列出核心变更点）。
3. 仅在用户明确说“直接提交”时才执行 `git commit`，默认只生成提交信息供确认。
