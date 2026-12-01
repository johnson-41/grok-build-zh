#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# 开发者本地构建脚本：拉取上游 -> 校验词典 -> 注入补丁 -> 生成报告 -> 可选编译
# ==============================================================================

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
UPSTREAM_DIR="${UPSTREAM_DIR:-$ROOT_DIR/.upstream/grok-build}"
UPSTREAM_REPO="${UPSTREAM_REPO:-https://github.com/xai-org/grok-build.git}"
UPSTREAM_REF="${UPSTREAM_REF:-main}"
SKIP_BUILD="${SKIP_BUILD:-0}"

echo "[1/4] 校验简体中文词典..."
python3 "$ROOT_DIR/tools/validate_dict.py" "$ROOT_DIR/i18n/zh-CN"

echo "[2/4] 同步上游仓库 ($UPSTREAM_REPO @ $UPSTREAM_REF)..."
if [[ ! -d "$UPSTREAM_DIR/.git" ]]; then
  mkdir -p "$(dirname "$UPSTREAM_DIR")"
  git clone --depth 1 --branch "$UPSTREAM_REF" "$UPSTREAM_REPO" "$UPSTREAM_DIR"
else
  git -C "$UPSTREAM_DIR" reset --hard HEAD
  git -C "$UPSTREAM_DIR" clean -fd
  git -C "$UPSTREAM_DIR" fetch --depth 1 origin "$UPSTREAM_REF"
  git -C "$UPSTREAM_DIR" checkout -B "$UPSTREAM_REF" FETCH_HEAD
fi

echo "[3/4] 注入简体中文汉化补丁并输出报告..."
mkdir -p "$ROOT_DIR/build"
python3 "$ROOT_DIR/tools/patch_upstream.py" \
  --upstream "$UPSTREAM_DIR" \
  --dict-dir "$ROOT_DIR/i18n/zh-CN" \
  --report "$ROOT_DIR/build/patch-report.json"

if [[ "$SKIP_BUILD" == "1" ]]; then
  echo "[4/4] 已设置 SKIP_BUILD=1，跳过 Cargo 编译。报告见: $ROOT_DIR/build/patch-report.json"
  exit 0
fi

echo "[4/4] 执行 Cargo Release 编译 (xai-grok-pager-bin)..."
(
  cd "$UPSTREAM_DIR"
  cargo build --release -p xai-grok-pager-bin
)
echo "[完成] 编译产物位于: $UPSTREAM_DIR/target/release/"
