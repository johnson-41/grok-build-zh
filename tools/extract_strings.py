#!/usr/bin/env python3
"""
上游文案提取器 (用于跟进 xai-org/grok-build 新版本 UI 文案)

扫描上游 Rust 源码中尚未纳入 i18n/zh-CN 词典的候选英文 UI 字符串，
自动过滤路径、URL、纯标识符与日志格式，输出待翻译候选清单。
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Dict, List

from patch_upstream import (
    _match_quoted_literal,
    _match_raw_string,
    load_dictionaries,
    should_skip_file,
    unescape_rust_string,
)

URL_OR_PATH_RE = re.compile(r"^(https?://|/|~|\./|[a-zA-Z0-9_.-]+/[a-zA-Z0-9_./-]+)$")
IDENT_ONLY_RE = re.compile(r"^[a-z0-9_.:-]+$")
HAS_ALPHA_RE = re.compile(r"[A-Za-z]{2,}")


def looks_like_ui_text(text: str) -> bool:
    """启发式判断字符串是否像用户可见的英文 UI 文案。"""
    s = text.strip()
    if len(s) < 3 or len(s) > 120:
        return False
    if "\n" in s:
        return False
    if not HAS_ALPHA_RE.search(s):
        return False
    if URL_OR_PATH_RE.match(s):
        return False
    if IDENT_ONLY_RE.match(s):
        return False
    # 至少包含一个空格或以大写字母开头
    return (" " in s) or s[0].isupper()


def extract_strings_from_rust(source: str) -> List[str]:
    """提取 Rust 文件中的所有普通双引号字符串字面量。"""
    n = len(source)
    i = 0
    found: List[str] = []

    while i < n:
        ch = source[i]
        if ch == "/" and i + 1 < n and source[i + 1] == "/":
            end = source.find("\n", i)
            i = n if end == -1 else end + 1
            continue
        if ch == "/" and i + 1 < n and source[i + 1] == "*":
            depth = 1
            j = i + 2
            while j < n and depth > 0:
                if source[j] == "/" and j + 1 < n and source[j + 1] == "*":
                    depth += 1
                    j += 2
                elif source[j] == "*" and j + 1 < n and source[j + 1] == "/":
                    depth -= 1
                    j += 2
                else:
                    j += 1
            i = j
            continue
        if ch in ("r", "b", "c"):
            prev_is_ident = i > 0 and (source[i - 1].isalnum() or source[i - 1] == "_")
            if not prev_is_ident:
                raw_end = _match_raw_string(source, i)
                if raw_end is not None:
                    i = raw_end
                    continue
                if ch in ("b", "c") and i + 1 < n and source[i + 1] == '"':
                    i = _match_quoted_literal(source, i + 1)
                    continue
        if ch == '"':
            end = _match_quoted_literal(source, i)
            decoded = unescape_rust_string(source[i + 1 : end - 1])
            if decoded is not None and looks_like_ui_text(decoded):
                found.append(decoded)
            i = end
            continue
        i += 1
    return found


def main() -> int:
    parser = argparse.ArgumentParser(
        description="从上游 grok-build 源码提取尚未翻译的候选 UI 字符串"
    )
    parser.add_argument("--upstream", required=True, type=Path, help="上游仓库路径")
    parser.add_argument(
        "--dict-dir",
        default=Path(__file__).resolve().parent.parent / "i18n" / "zh-CN",
        type=Path,
        help="现有词典目录",
    )
    parser.add_argument(
        "--out",
        required=True,
        type=Path,
        help="导出的待翻译 JSON 文件路径",
    )
    args = parser.parse_args()

    existing = load_dictionaries(args.dict_dir)
    scan_root = args.upstream / "crates"
    if not scan_root.exists():
        scan_root = args.upstream

    candidates: Dict[str, List[str]] = {}
    for rs_file in sorted(scan_root.rglob("*.rs")):
        rel = rs_file.relative_to(args.upstream)
        if should_skip_file(rel):
            continue
        src = rs_file.read_text(encoding="utf-8", errors="ignore")
        for text in extract_strings_from_rust(src):
            if text in existing:
                continue
            candidates.setdefault(text, [])
            rel_str = str(rel)
            if rel_str not in candidates[text]:
                candidates[text].append(rel_str)

    payload = {
        "_meta": {
            "description": "自动扫描得到的待翻译候选 UI 文案（人工审核后合入 i18n/zh-CN/*.json）",
            "candidate_count": len(candidates),
        },
        "candidates": {k: {"zh": "", "files": v[:5]} for k, v in sorted(candidates.items())},
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"已提取 {len(candidates)} 条候选文案，保存至: {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
