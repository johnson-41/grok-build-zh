#!/usr/bin/env python3
"""
Grok Build 桌面端客户端简体中文汉化安装 / 卸载器 (macOS / Windows / Linux)

工作原理:
1. 自动探测 Grok Build 桌面端安装目录 (支持 --app-dir 手动指定)。
2. 备份 workbench.html 与 product.json（仅首次备份，绝不覆盖原始备份）。
3. 将 desktop-pack/grok-build-zh.js 复制至 workbench 目录，并在 workbench.html 中注入外链脚本标签。
4. 自动重新计算 product.json 中的 SHA256 checksum，避免弹出“安装似乎已损坏”警告。
5. 支持 --uninstall 一键无损还原。
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import platform
import re
import shutil
import sys
from pathlib import Path
from typing import List

START_MARKER = "<!-- grok-build-zh:start -->"
END_MARKER = "<!-- grok-build-zh:end -->"
SCRIPT_TAG = f'{START_MARKER}<script src="./grok-build-zh.js" type="module"></script>{END_MARKER}'
HTML_CHECKSUM_KEY = "vs/code/electron-sandbox/workbench/workbench.html"


def candidate_app_dirs() -> List[Path]:
    """返回不同操作系统下 Grok Build 桌面端的默认 resources/app 候选路径。"""
    system = platform.system()
    paths: List[Path] = []
    if system == "Darwin":
        paths.extend(
            [
                Path("/Applications/Grok Build.app/Contents/Resources/app"),
                Path.home() / "Applications/Grok Build.app/Contents/Resources/app",
            ]
        )
    elif system == "Windows":
        local_app_data = Path(os.environ.get("LOCALAPPDATA", ""))
        program_files = Path(os.environ.get("ProgramFiles", r"C:\Program Files"))
        paths.extend(
            [
                local_app_data / "Programs/Grok Build/resources/app",
                local_app_data / "Grok Build/resources/app",
                program_files / "Grok Build/resources/app",
            ]
        )
    else:
        paths.extend(
            [
                Path("/opt/Grok Build/resources/app"),
                Path("/usr/share/grok-build/resources/app"),
                Path.home() / ".local/share/Grok Build/resources/app",
            ]
        )
    return paths


def resolve_app_dir(explicit: Path | None) -> Path:
    """解析并校验 Grok Build 桌面端的 resources/app 目录。"""
    if explicit is not None:
        # 兼容用户直接传入 /Applications/Grok Build.app
        if (explicit / "Contents/Resources/app").is_dir():
            return explicit / "Contents/Resources/app"
        if (explicit / "resources/app").is_dir():
            return explicit / "resources/app"
        if (explicit / "out/vs/code/electron-sandbox/workbench/workbench.html").is_file():
            return explicit
        raise FileNotFoundError(f"指定目录不是有效的 Grok Build 桌面端路径: {explicit}")

    for path in candidate_app_dirs():
        if (path / "out/vs/code/electron-sandbox/workbench/workbench.html").is_file():
            return path

    raise FileNotFoundError(
        "未自动检测到 Grok Build 桌面客户端。请使用 --app-dir 手动指定安装路径（例如 /Applications/Grok Build.app）。"
    )


def compute_vscode_checksum(file_path: Path) -> str:
    """计算与 VS Code / Cursor product.json 完全一致的 Base64(SHA256) 校验值。"""
    digest = hashlib.sha256(file_path.read_bytes()).digest()
    return base64.b64encode(digest).decode("ascii").rstrip("=")


def update_product_checksum(product_json: Path, html_path: Path) -> bool:
    """更新 product.json 中 workbench.html 的 checksum，防止完整性告警。"""
    if not product_json.is_file():
        return False
    data = json.loads(product_json.read_text(encoding="utf-8"))
    checksums = data.get("checksums")
    if not isinstance(checksums, dict) or HTML_CHECKSUM_KEY not in checksums:
        return False

    checksums[HTML_CHECKSUM_KEY] = compute_vscode_checksum(html_path)
    product_json.write_text(json.dumps(data, indent="\t", ensure_ascii=False) + "\n", encoding="utf-8")
    return True


def install_desktop_patch(app_dir: Path, runtime_js: Path) -> None:
    workbench_dir = app_dir / "out/vs/code/electron-sandbox/workbench"
    html_path = workbench_dir / "workbench.html"
    product_json = app_dir / "product.json"
    target_js = workbench_dir / "grok-build-zh.js"

    html_bak = workbench_dir / "workbench.html.grok-zh.bak"
    prod_bak = app_dir / "product.json.grok-zh.bak"

    # 1. 智能备份：如果当前 workbench.html 不含注入标记（首次安装或官网刚刚自动更新覆盖了新版），
    #    必须刷新备份为当前最新官方原版文件，防止卸载时误将旧版文件还原回去。
    html_text = html_path.read_text(encoding="utf-8")
    already_patched = START_MARKER in html_text
    if (not html_bak.exists()) or (not already_patched):
        shutil.copy2(html_path, html_bak)
    if product_json.exists() and ((not prod_bak.exists()) or (not already_patched)):
        shutil.copy2(product_json, prod_bak)

    # 2. 复制最新汉化运行时 JS
    shutil.copy2(runtime_js, target_js)

    # 3. 幂等注入 script 标签到 workbench.html
    block_re = re.compile(re.escape(START_MARKER) + r".*?" + re.escape(END_MARKER), re.S)
    if block_re.search(html_text):
        new_html = block_re.sub(SCRIPT_TAG, html_text)
    elif "</html>" in html_text:
        new_html = html_text.replace("</html>", f"\t{SCRIPT_TAG}\n</html>", 1)
    else:
        new_html = html_text.rstrip() + f"\n{SCRIPT_TAG}\n"

    html_path.write_text(new_html, encoding="utf-8")

    # 4. 更新 product.json checksum
    updated_checksum = update_product_checksum(product_json, html_path)

    print(f"[完成] 已注入桌面端汉化脚本: {target_js}")
    print(f"[完成] 已更新入口文件: {html_path}")
    if updated_checksum:
        print(f"[完成] 已同步刷新校验和: {product_json}（避免损坏提示）")
    print("[提示] 请完全退出并重新打开 Grok Build 桌面客户端（Cmd+Q 后重启），中文界面即可生效。")


def uninstall_desktop_patch(app_dir: Path) -> None:
    workbench_dir = app_dir / "out/vs/code/electron-sandbox/workbench"
    html_path = workbench_dir / "workbench.html"
    product_json = app_dir / "product.json"
    target_js = workbench_dir / "grok-build-zh.js"

    html_bak = workbench_dir / "workbench.html.grok-zh.bak"
    prod_bak = app_dir / "product.json.grok-zh.bak"

    if target_js.exists():
        target_js.unlink()
        print(f"[完成] 已删除汉化脚本: {target_js}")

    if html_bak.exists():
        shutil.move(str(html_bak), str(html_path))
        print(f"[完成] 已从备份无损还原: {html_path}")
    elif html_path.exists():
        html_text = html_path.read_text(encoding="utf-8")
        cleaned = re.sub(
            r"\s*" + re.escape(START_MARKER) + r".*?" + re.escape(END_MARKER) + r"\s*",
            "\n",
            html_text,
            flags=re.S,
        )
        html_path.write_text(cleaned, encoding="utf-8")
        print(f"[完成] 已移除汉化脚本注入标记: {html_path}")

    if prod_bak.exists():
        shutil.move(str(prod_bak), str(product_json))
        print(f"[完成] 已从备份无损还原: {product_json}")
    else:
        update_product_checksum(product_json, html_path)

    print("[完成] Grok Build 桌面端汉化已卸载还原，重启应用即可恢复英文原版。")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="为 Grok Build 桌面客户端安装或卸载简体中文汉化补丁"
    )
    parser.add_argument(
        "--app-dir",
        type=Path,
        default=None,
        help="手动指定 Grok Build.app 或其 resources/app 路径（留空自动检测）",
    )
    parser.add_argument(
        "--runtime-js",
        type=Path,
        default=Path(__file__).resolve().parent / "grok-build-zh.js",
        help="汉化运行时脚本路径（默认: desktop-pack/grok-build-zh.js）",
    )
    parser.add_argument(
        "--uninstall",
        action="store_true",
        help="卸载桌面端汉化并还原原始备份",
    )
    args = parser.parse_args()

    try:
        app_dir = resolve_app_dir(args.app_dir)
    except FileNotFoundError as exc:
        print(f"[错误] {exc}", file=sys.stderr)
        return 1

    try:
        if args.uninstall:
            uninstall_desktop_patch(app_dir)
        else:
            if not args.runtime_js.is_file():
                print(f"[错误] 未找到汉化运行时脚本: {args.runtime_js}", file=sys.stderr)
                return 1
            install_desktop_patch(app_dir, args.runtime_js)
    except PermissionError as exc:
        print(f"[权限受限] 无法写入应用目录: {exc}", file=sys.stderr)
        if platform.system() == "Darwin":
            print(
                "[解决方式] macOS 的「App 管理」保护限制了当前进程修改 /Applications 下的应用。\n"
                "  1. 请在系统自带「终端 (Terminal)」中执行本命令；\n"
                "  2. 若仍提示权限不足，请前往「系统设置 -> 隐私与安全性 -> App 管理」，勾选允许你的终端应用，或尝试在命令前加 sudo。",
                file=sys.stderr,
            )
        else:
            print("[解决方式] 请使用管理员权限（Linux 加 sudo / Windows 以管理员运行 PowerShell）重试。", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
