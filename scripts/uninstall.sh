#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# grok-build-zh 安全卸载脚本 (macOS / Linux)
# 仅移除 grok-zh 汉化包写入的文件与标记块，不触碰官方 grok、auth.json 与用户自定义配置
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" 2>/dev/null && pwd || true)"
GROK_HOME="${GROK_HOME:-$HOME/.grok}"
INSTALL_BIN_DIR="${INSTALL_BIN_DIR:-$HOME/.local/bin}"

echo "[grok-build-zh] 开始安全卸载..."

if [[ -n "$SCRIPT_DIR" && -f "$SCRIPT_DIR/../desktop-pack/patch_desktop.py" ]]; then
  python3 "$SCRIPT_DIR/../desktop-pack/patch_desktop.py" --uninstall 2>/dev/null || true
fi

if [[ -f "$INSTALL_BIN_DIR/grok-zh" ]]; then
  rm -f "$INSTALL_BIN_DIR/grok-zh"
  echo "[完成] 已移除二进制: $INSTALL_BIN_DIR/grok-zh"
fi

if [[ -f "$INSTALL_BIN_DIR/grok-zh-sync" ]]; then
  rm -f "$INSTALL_BIN_DIR/grok-zh-sync"
  echo "[完成] 已移除快捷同步命令: $INSTALL_BIN_DIR/grok-zh-sync"
fi

for skill in zh-review zh-explain zh-commit zh-plan; do
  if [[ -d "$GROK_HOME/skills/$skill" ]]; then
    rm -rf "$GROK_HOME/skills/$skill"
    echo "[完成] 已移除中文技能: $GROK_HOME/skills/$skill"
  fi
done

rm -f "$GROK_HOME/config.zh-CN.toml" "$GROK_HOME/CHEATSHEET.zh-CN.md"

if [[ -f "$GROK_HOME/AGENTS.md" ]]; then
  python3 - "$GROK_HOME/AGENTS.md" <<'PY'
import re, sys
from pathlib import Path

p = Path(sys.argv[1])
text = p.read_text(encoding="utf-8")
cleaned = re.sub(
    r"\n*<!-- grok-build-zh:start -->.*?<!-- grok-build-zh:end -->\n*",
    "\n",
    text,
    flags=re.S,
).strip()

if cleaned:
    p.write_text(cleaned + "\n", encoding="utf-8")
    print(f"[完成] 已从 {p} 移除中文规范区块，保留了您的其余规则。")
else:
    p.unlink()
    print(f"[完成] {p} 中无其余内容，已自动清理。")
PY
fi

echo "[完成] grok-build-zh 卸载完毕。您的官方 grok、登录凭证与 config.toml 均未受影响。"
