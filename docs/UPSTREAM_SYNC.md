# 上游版本同步与词条更新手册

当 `xai-org/grok-build` 发布新版本时，可按以下 4 步快速跟进并更新汉化词典：

## 步骤 1：拉取上游并运行补丁预览

```bash
SKIP_BUILD=1 bash scripts/build-local.sh
```

执行完成后查看 `build/patch-report.json`，重点关注：
- `matched_unique_keys`：当前命中的词条数
- `unmatched_keys`：上游已改写或移除的旧词条（可清理或保留兼容）

## 步骤 2：扫描上游新增的英文 UI 文案

```bash
python3 tools/extract_strings.py \
  --upstream .upstream/grok-build \
  --dict-dir i18n/zh-CN \
  --out build/new-candidates.json
```

打开 `build/new-candidates.json`，挑选用户可见的菜单、弹窗、状态栏与帮助提示，按模块合入 `i18n/zh-CN/*.json`。

## 步骤 3：本地校验与编译验证

```bash
python3 tools/validate_dict.py i18n/zh-CN
python3 -m unittest discover -s tools/tests -v
bash scripts/build-local.sh
```

## 步骤 4：打 Tag 自动发布三端 Release

```bash
git add i18n/ CHANGELOG.md
git commit -m "chore(i18n): 同步上游最新界面词条"
git tag v0.2.0
git push origin main --tags
```

GitHub Actions 将自动为 macOS (arm64/x86_64)、Linux (x86_64) 与 Windows (x86_64) 编译并发布新的汉化版本。
