#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# grok-build-zh 一键安装脚本 (macOS / Linux)
#
# 支持四种模式:
#   --mode desktop (默认) 汉化 Grok Build 桌面端客户端 (macOS/Linux App) + 轻量中文规则与技能包
#   --mode lite    免编译，仅安装中文 AGENTS.md 规则、中文技能包与配置模板
#   --mode full    安装预编译中文 CLI/TUI 二进制 (grok-zh) + 轻量中文包
#   --mode build   本地拉取 xai-org/grok-build 源码 -> 汉化补丁 -> Cargo 编译安装
#
# 环境变量:
#   GROK_ZH_REPO     GitHub 仓库 (默认: Johnson-41/grok-build-zh)
#   GROK_ZH_VERSION  指定 Release 版本标签 (默认: latest)
#   GROK_HOME        Grok 配置目录 (默认: $HOME/.grok)
#   INSTALL_BIN_DIR  grok-zh 二进制安装目录 (默认: $HOME/.local/bin)
# ==============================================================================

REPO="${GROK_ZH_REPO:-Johnson-41/grok-build-zh}"
VERSION="${GROK_ZH_VERSION:-latest}"
GROK_HOME="${GROK_HOME:-$HOME/.grok}"
INSTALL_BIN_DIR="${INSTALL_BIN_DIR:-$HOME/.local/bin}"
MODE="desktop"
APP_DIR=""
UPSTREAM_REPO="https://github.com/xai-org/grok-build.git"
UPSTREAM_REF="${UPSTREAM_REF:-main}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" 2>/dev/null && pwd || true)"
LOCAL_ROOT=""
if [[ -n "$SCRIPT_DIR" && -d "$SCRIPT_DIR/../lite-pack" ]]; then
  LOCAL_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
fi

usage() {
  cat <<'EOF'
用法: install.sh [选项]

选项:
  --mode <desktop|lite|full|build>  安装模式 (默认: desktop)
                            desktop = 汉化 Grok Build 桌面端客户端 + 轻量中文包
                            lite    = 免编译，仅安装轻量中文规则/技能/配置模板
                            full    = 下载预编译中文 CLI/TUI 二进制 (grok-zh) + 轻量中文包
                            build   = 本地克隆上游源码、打汉化补丁并编译 grok-zh
  --app-dir <path>          手动指定 Grok Build.app 路径（desktop 模式可选）
  --repo <owner/repo>       指定 GitHub 仓库（覆盖 GROK_ZH_REPO）
  --version <tag|latest>    指定下载的 Release 版本（默认: latest）
  --bin-dir <dir>           指定 grok-zh 安装路径（默认: ~/.local/bin）
  -h, --help                显示此帮助信息
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode)
      MODE="${2:-}"
      shift 2
      ;;
    --app-dir)
      APP_DIR="${2:-}"
      shift 2
      ;;
    --repo)
      REPO="${2:-}"
      shift 2
      ;;
    --version)
      VERSION="${2:-}"
      shift 2
      ;;
    --bin-dir)
      INSTALL_BIN_DIR="${2:-}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[错误] 未知参数: $1" >&2
      usage
      exit 1
      ;;
  esac
done

log_info() { printf "\033[36m[grok-build-zh]\033[0m %s\n" "$1"; }
log_ok()   { printf "\033[32m[完成]\033[0m %s\n" "$1"; }
log_warn() { printf "\033[33m[提示]\033[0m %s\n" "$1"; }
log_err()  { printf "\033[31m[错误]\033[0m %s\n" "$1" >&2; }

detect_target() {
  local os arch
  os="$(uname -s)"
  arch="$(uname -m)"
  case "$os" in
    Darwin)
      case "$arch" in
        arm64|aarch64) echo "aarch64-apple-darwin" ;;
        x86_64)        echo "x86_64-apple-darwin" ;;
        *) log_err "不支持的 macOS 架构: $arch"; return 1 ;;
      esac
      ;;
    Linux)
      case "$arch" in
        x86_64|amd64)  echo "x86_64-unknown-linux-gnu" ;;
        aarch64|arm64) echo "aarch64-unknown-linux-gnu" ;;
        *) log_err "不支持的 Linux 架构: $arch"; return 1 ;;
      esac
      ;;
    *)
      log_err "不支持的操作系统: ${os}（Windows 请使用 scripts/install.ps1）"
      return 1
      ;;
  esac
}

ensure_source_tree() {
  if [[ -n "$LOCAL_ROOT" ]]; then
    echo "$LOCAL_ROOT"
    return 0
  fi
  local tmp_dir
  tmp_dir="$(mktemp -d)"
  log_info "正在拉取汉化包仓库 https://github.com/${REPO}.git ..."
  git clone --depth 1 "https://github.com/${REPO}.git" "$tmp_dir/repo" >/dev/null
  echo "$tmp_dir/repo"
}

merge_agents_md() {
  local src_file="$1"
  local dst_file="$GROK_HOME/AGENTS.md"
  mkdir -p "$GROK_HOME"

  if [[ ! -f "$dst_file" ]]; then
    cp "$src_file" "$dst_file"
    log_ok "已创建中文全局规范: $dst_file"
    return 0
  fi

  # 幂等替换 <!-- grok-build-zh:start --> ... <!-- grok-build-zh:end --> 区块，保留用户自定义内容
  python3 - "$src_file" "$dst_file" <<'PY'
import re, sys
from pathlib import Path

src = Path(sys.argv[1]).read_text(encoding="utf-8").strip()
dst_path = Path(sys.argv[2])
dst = dst_path.read_text(encoding="utf-8")

pattern = re.compile(r"<!-- grok-build-zh:start -->.*?<!-- grok-build-zh:end -->", re.S)
if pattern.search(dst):
    updated = pattern.sub(src, dst)
else:
    sep = "\n\n" if dst.strip() else ""
    updated = dst.rstrip() + sep + src + "\n"

dst_path.write_text(updated, encoding="utf-8")
PY
  log_ok "已安全更新中文全局规范区块: ${dst_file}（您的原有规则已完整保留）"
}

install_lite_pack() {
  local root_dir="$1"
  local lite_dir="$root_dir/lite-pack"

  log_info "正在安装轻量中文配置与技能包至 $GROK_HOME ..."
  mkdir -p "$GROK_HOME/skills"

  merge_agents_md "$lite_dir/AGENTS.zh-CN.md"

  for skill_dir in "$lite_dir"/skills/*; do
    [[ -d "$skill_dir" ]] || continue
    local skill_name
    skill_name="$(basename "$skill_dir")"
    rm -rf "$GROK_HOME/skills/$skill_name"
    cp -R "$skill_dir" "$GROK_HOME/skills/$skill_name"
  done
  log_ok "已安装中文技能包: /zh-review, /zh-explain, /zh-commit, /zh-plan"

  cp "$lite_dir/config.zh-CN.toml" "$GROK_HOME/config.zh-CN.toml"
  cp "$lite_dir/CHEATSHEET.zh-CN.md" "$GROK_HOME/CHEATSHEET.zh-CN.md"
  log_ok "已写入中文配置参考模板与速查手册至 $GROK_HOME"
}

install_prebuilt_binary() {
  local target url tmp_dir archive
  target="$(detect_target)"
  if [[ "$REPO" == *"YOUR_GITHUB_USERNAME"* ]]; then
    log_warn "尚未配置实际 GitHub 仓库地址 (GROK_ZH_REPO)，跳过预编译二进制下载。"
    log_warn "请使用 --repo <你的GitHub用户名/grok-build-zh>，或改用 --mode build 本地编译 / --mode lite 轻量安装。"
    return 1
  fi

  if [[ "$VERSION" == "latest" ]]; then
    url="https://github.com/${REPO}/releases/latest/download/grok-zh-${target}.tar.gz"
  else
    url="https://github.com/${REPO}/releases/download/${VERSION}/grok-zh-${target}.tar.gz"
  fi

  tmp_dir="$(mktemp -d)"
  archive="$tmp_dir/grok-zh.tar.gz"
  log_info "正在下载预编译中文版二进制: $url"

  if ! curl -fsSL "$url" -o "$archive"; then
    rm -rf "$tmp_dir"
    log_warn "下载预编译包失败（可能尚未发布该平台 Release）。"
    log_warn "可尝试本地源码编译: bash scripts/install.sh --mode build"
    return 1
  fi

  tar -xzf "$archive" -C "$tmp_dir"
  mkdir -p "$INSTALL_BIN_DIR"
  local bin_path
  bin_path="$(find "$tmp_dir" -type f -name 'grok-zh' | head -n 1)"
  if [[ -z "$bin_path" ]]; then
    rm -rf "$tmp_dir"
    log_err "压缩包中未找到 grok-zh 可执行文件。"
    return 1
  fi

  install -m 755 "$bin_path" "$INSTALL_BIN_DIR/grok-zh"
  rm -rf "$tmp_dir"
  log_ok "已安装中文 TUI 命令: ${INSTALL_BIN_DIR}/grok-zh（与官方 grok 共存）"
}

build_from_source() {
  local root_dir="$1"
  if ! command -v cargo >/dev/null 2>&1; then
    log_err "本地编译需要 Rust 工具链 (cargo)，请先安装: https://rustup.rs"
    exit 1
  fi
  if ! command -v python3 >/dev/null 2>&1; then
    log_err "本地编译需要 python3 来执行安全汉化补丁脚本。"
    exit 1
  fi

  local work_dir
  work_dir="$(mktemp -d)"
  log_info "正在克隆上游仓库 $UPSTREAM_REPO ($UPSTREAM_REF) ..."
  git clone --depth 1 --branch "$UPSTREAM_REF" "$UPSTREAM_REPO" "$work_dir/upstream"

  log_info "正在校验简体中文词典..."
  python3 "$root_dir/tools/validate_dict.py" "$root_dir/i18n/zh-CN"

  log_info "正在向 Rust 源码注入简体中文汉化补丁..."
  python3 "$root_dir/tools/patch_upstream.py" \
    --upstream "$work_dir/upstream" \
    --dict-dir "$root_dir/i18n/zh-CN"

  log_info "正在编译 xai-grok-pager-bin (Release 模式，首次编译可能需要数分钟)..."
  (
    cd "$work_dir/upstream"
    cargo build --release -p xai-grok-pager-bin
  )

  local built_bin=""
  for candidate in \
    "$work_dir/upstream/target/release/grok" \
    "$work_dir/upstream/target/release/xai-grok-pager-bin"; do
    if [[ -f "$candidate" ]]; then
      built_bin="$candidate"
      break
    fi
  done

  if [[ -z "$built_bin" ]]; then
    log_err "编译完成但未在 target/release 找到目标二进制，请检查上游 binary 名称。"
    exit 1
  fi

  mkdir -p "$INSTALL_BIN_DIR"
  install -m 755 "$built_bin" "$INSTALL_BIN_DIR/grok-zh"
  rm -rf "$work_dir"
  log_ok "本地源码汉化编译完成，已安装至: $INSTALL_BIN_DIR/grok-zh"
}

check_path_hint() {
  case ":$PATH:" in
    *":$INSTALL_BIN_DIR:"*) ;;
    *)
      log_warn "$INSTALL_BIN_DIR 尚未加入 PATH，请将以下内容添加到 ~/.zshrc 或 ~/.bashrc："
      echo "  export PATH=\"$INSTALL_BIN_DIR:\$PATH\""
      ;;
  esac
}

install_desktop_pack() {
  local root_dir="$1"
  log_info "正在为 Grok Build 桌面客户端注入简体中文汉化..."
  if [[ -n "$APP_DIR" ]]; then
    python3 "$root_dir/desktop-pack/patch_desktop.py" \
      --app-dir "$APP_DIR" \
      --runtime-js "$root_dir/desktop-pack/grok-build-zh.js"
  else
    python3 "$root_dir/desktop-pack/patch_desktop.py" \
      --runtime-js "$root_dir/desktop-pack/grok-build-zh.js"
  fi

  # 安装快捷同步命令 grok-zh-sync：官网客户端自动更新后，一行命令即可重新拉取最新汉化
  mkdir -p "$INSTALL_BIN_DIR"
  cat > "$INSTALL_BIN_DIR/grok-zh-sync" <<EOF
#!/usr/bin/env bash
set -euo pipefail
curl -fsSL "https://raw.githubusercontent.com/${REPO}/main/scripts/install.sh" | bash -s -- --repo "${REPO}" --mode desktop "\$@"
EOF
  chmod +x "$INSTALL_BIN_DIR/grok-zh-sync"
  log_ok "已安装快捷同步命令: ${INSTALL_BIN_DIR}/grok-zh-sync（官网更新后运行此命令即可 3 秒恢复汉化）"
}

main() {
  local root_dir
  root_dir="$(ensure_source_tree)"

  case "$MODE" in
    desktop)
      install_desktop_pack "$root_dir"
      install_lite_pack "$root_dir"
      ;;
    lite)
      install_lite_pack "$root_dir"
      ;;
    full)
      install_lite_pack "$root_dir"
      if install_prebuilt_binary; then
        check_path_hint
      fi
      ;;
    build)
      install_lite_pack "$root_dir"
      build_from_source "$root_dir"
      check_path_hint
      ;;
    *)
      log_err "无效的 --mode 参数: ${MODE}（仅支持 desktop | lite | full | build）"
      exit 1
      ;;
  esac

  echo ""
  log_ok "安装流程结束！中文速查手册已保存在: $GROK_HOME/CHEATSHEET.zh-CN.md"
}

main
