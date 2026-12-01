#!/usr/bin/env python3
"""
Grok Build 中文汉化补丁引擎 (Rust 字符串字面量词法安全替换器)

特性:
1. 词法级扫描 Rust 源码，严格跳过单行注释 (//)、嵌套多行注释 (/* ... */)、
   字符字面量 ('a')、生命周期 ('a)、字节串 (b"...") 与原始字符串 (r#"..."#)。
2. 仅对普通 UTF-8 字符串字面量 ("...") 进行精确匹配与安全转义替换，绝不破坏代码语法。
3. 支持多模块 JSON 词典自动合并、--dry-run 预览与命中率统计报告。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Dict, List, Tuple


def load_dictionaries(dict_dir: Path) -> Dict[str, str]:
    """加载指定目录下所有 JSON 词典并合并为一个键值映射表。"""
    merged: Dict[str, str] = {}
    json_files = sorted(dict_dir.glob("*.json"))
    if not json_files:
        raise FileNotFoundError(f"未在目录中找到任何词典文件: {dict_dir}")

    for path in json_files:
        data = json.loads(path.read_text(encoding="utf-8"))
        entries = data.get("entries", {})
        if not isinstance(entries, dict):
            raise ValueError(f"词典格式无效 (缺少 entries 对象): {path}")
        for key, value in entries.items():
            if not isinstance(key, str) or not isinstance(value, str):
                raise ValueError(f"词典键值必须为字符串: {path} -> {key!r}")
            merged[key] = value
    return merged


def escape_rust_string(value: str) -> str:
    """将 Python 字符串安全转义为 Rust 普通双引号字符串内部内容。"""
    out: List[str] = []
    for ch in value:
        if ch == "\\":
            out.append("\\\\")
        elif ch == '"':
            out.append('\\"')
        elif ch == "\n":
            out.append("\\n")
        elif ch == "\r":
            out.append("\\r")
        elif ch == "\t":
            out.append("\\t")
        elif ch == "\0":
            out.append("\\0")
        else:
            out.append(ch)
    return "".join(out)


def unescape_rust_string(raw_inner: str) -> str | None:
    """
    将 Rust 普通字符串字面量内部文本解码为逻辑字符串。
    如果包含无法安全还原的复杂转义（如行尾续行符或 \\x / \\u），返回 None 以跳过替换。
    """
    result: List[str] = []
    i = 0
    n = len(raw_inner)
    while i < n:
        ch = raw_inner[i]
        if ch != "\\":
            result.append(ch)
            i += 1
            continue
        if i + 1 >= n:
            return None
        nxt = raw_inner[i + 1]
        if nxt == "n":
            result.append("\n")
        elif nxt == "r":
            result.append("\r")
        elif nxt == "t":
            result.append("\t")
        elif nxt == "\\":
            result.append("\\")
        elif nxt == '"':
            result.append('"')
        elif nxt == "'":
            result.append("'")
        elif nxt == "0":
            result.append("\0")
        else:
            # 对 \xNN / \u{...} / 续行符保守跳过，保证零风险
            return None
        i += 2
    return "".join(result)


def _match_raw_string(src: str, idx: int) -> int | None:
    """如果 idx 处是 Rust raw string (r\"...\", r#\"...\"#, br#\"...\"#, cr#\"...\"#)，返回结束下标。"""
    n = len(src)
    pos = idx
    if src[pos] in ("b", "c") and pos + 1 < n and src[pos + 1] == "r":
        pos += 2
    elif src[pos] == "r":
        pos += 1
    else:
        return None

    hashes = 0
    while pos < n and src[pos] == "#":
        hashes += 1
        pos += 1

    if pos >= n or src[pos] != '"':
        return None

    pos += 1  # 跳过开头的 "
    closing = '"' + ("#" * hashes)
    end_idx = src.find(closing, pos)
    if end_idx == -1:
        return n
    return end_idx + len(closing)


def _match_quoted_literal(src: str, quote_idx: int) -> int:
    """从双引号 quote_idx 开始扫描至对应的未转义闭合双引号之后。"""
    n = len(src)
    i = quote_idx + 1
    while i < n:
        ch = src[i]
        if ch == "\\":
            i += 2
            continue
        if ch == '"':
            return i + 1
        i += 1
    return n


def patch_rust_source(
    source: str,
    dictionary: Dict[str, str],
) -> Tuple[str, Dict[str, int]]:
    """
    对单份 Rust 源码进行词法级安全替换。
    返回 (替换后源码, {命中原文: 命中次数})。
    """
    n = len(source)
    i = 0
    out: List[str] = []
    hits: Dict[str, int] = {}

    while i < n:
        ch = source[i]

        # 1. 单行注释 // ...
        if ch == "/" and i + 1 < n and source[i + 1] == "/":
            end = source.find("\n", i)
            if end == -1:
                out.append(source[i:])
                break
            out.append(source[i : end + 1])
            i = end + 1
            continue

        # 2. 嵌套多行注释 /* ... */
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
            out.append(source[i:j])
            i = j
            continue

        # 3. 原始字符串 r"..." / r#"..."# / br#"..."# / cr#"..."#
        if ch in ("r", "b", "c"):
            # 确保前缀不是标识符的一部分（如 foo_r"..." 不会存在，但 bar_b"..." 防御性检查）
            prev_is_ident = i > 0 and (source[i - 1].isalnum() or source[i - 1] == "_")
            if not prev_is_ident:
                raw_end = _match_raw_string(source, i)
                if raw_end is not None:
                    out.append(source[i:raw_end])
                    i = raw_end
                    continue
                # 字节串 b"..." 或 C 字符串 c"..."
                if ch in ("b", "c") and i + 1 < n and source[i + 1] == '"':
                    end = _match_quoted_literal(source, i + 1)
                    out.append(source[i:end])
                    i = end
                    continue

        # 4. 字符字面量 'a' / '\n' / '\'' (排除生命周期 'static / 'a)
        if ch == "'":
            if i + 2 < n and source[i + 1] == "\\":
                # 转义字符字面量，例如 '\n', '\'', '\u{...}'
                j = i + 2
                while j < n and source[j] != "'" and source[j] != "\n":
                    j += 1
                if j < n and source[j] == "'":
                    out.append(source[i : j + 1])
                    i = j + 1
                    continue
            elif i + 2 < n and source[i + 2] == "'" and source[i + 1] != "\n":
                out.append(source[i : i + 3])
                i = i + 3
                continue
            out.append(ch)
            i += 1
            continue

        # 5. 普通双引号字符串字面量 "..."
        if ch == '"':
            end = _match_quoted_literal(source, i)
            raw_inner = source[i + 1 : end - 1]
            decoded = unescape_rust_string(raw_inner)
            if decoded is not None and decoded in dictionary:
                translated = dictionary[decoded]
                out.append('"')
                out.append(escape_rust_string(translated))
                out.append('"')
                hits[decoded] = hits.get(decoded, 0) + 1
            else:
                out.append(source[i:end])
            i = end
            continue

        out.append(ch)
        i += 1

    return "".join(out), hits


def should_skip_file(rel_path: Path) -> bool:
    """跳过明显的测试与构建产物目录，避免破坏单元测试断言。"""
    parts = set(rel_path.parts)
    if parts & {"target", ".git", "node_modules", "tests", "benches", "examples"}:
        return True
    name = rel_path.name
    if name.endswith("_test.rs") or name == "tests.rs":
        return True
    return False


def patch_repository(
    upstream_dir: Path,
    dict_dir: Path,
    dry_run: bool = False,
    target_subdir: str = "crates",
) -> dict:
    """对上游 grok-build 仓库批量应用中文词典补丁。"""
    dictionary = load_dictionaries(dict_dir)
    scan_root = upstream_dir / target_subdir
    if not scan_root.exists():
        scan_root = upstream_dir

    total_files_scanned = 0
    modified_files: List[str] = []
    total_hits: Dict[str, int] = {}

    for rs_file in sorted(scan_root.rglob("*.rs")):
        rel_path = rs_file.relative_to(upstream_dir)
        if should_skip_file(rel_path):
            continue
        total_files_scanned += 1
        original = rs_file.read_text(encoding="utf-8", errors="ignore")
        patched, hits = patch_rust_source(original, dictionary)
        if hits:
            modified_files.append(str(rel_path))
            for k, count in hits.items():
                total_hits[k] = total_hits.get(k, 0) + count
            if not dry_run:
                rs_file.write_text(patched, encoding="utf-8")

    unmatched_keys = sorted(set(dictionary.keys()) - set(total_hits.keys()))
    return {
        "upstream_dir": str(upstream_dir),
        "dictionary_entries": len(dictionary),
        "files_scanned": total_files_scanned,
        "files_modified": len(modified_files),
        "total_replacements": sum(total_hits.values()),
        "matched_unique_keys": len(total_hits),
        "modified_files": modified_files,
        "unmatched_keys": unmatched_keys,
        "dry_run": dry_run,
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="将简体中文词典安全注入到 xai-org/grok-build Rust 源码中"
    )
    parser.add_argument(
        "--upstream",
        required=True,
        type=Path,
        help="上游 xai-org/grok-build 仓库本地路径",
    )
    parser.add_argument(
        "--dict-dir",
        default=Path(__file__).resolve().parent.parent / "i18n" / "zh-CN",
        type=Path,
        help="简体中文 JSON 词典目录（默认: i18n/zh-CN）",
    )
    parser.add_argument(
        "--subdir",
        default="crates",
        help="限制扫描的子目录（默认: crates，不存在时自动回退至仓库根目录）",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="仅统计命中情况，不写入修改",
    )
    parser.add_argument(
        "--report",
        type=Path,
        help="将详细统计报告输出为 JSON 文件",
    )
    args = parser.parse_args()

    if not args.upstream.exists():
        print(f"[错误] 上游源码目录不存在: {args.upstream}", file=sys.stderr)
        return 1

    summary = patch_repository(
        upstream_dir=args.upstream,
        dict_dir=args.dict_dir,
        dry_run=args.dry_run,
        target_subdir=args.subdir,
    )

    mode_label = "预览模式 (dry-run)" if args.dry_run else "已写入补丁"
    print(f"=== Grok Build 汉化补丁报告 ({mode_label}) ===")
    print(f"词典总词条数 : {summary['dictionary_entries']}")
    print(f"扫描源码文件 : {summary['files_scanned']}")
    print(f"修改源码文件 : {summary['files_modified']}")
    print(f"命中独立词条 : {summary['matched_unique_keys']}")
    print(f"总计替换次数 : {summary['total_replacements']}")

    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(
            json.dumps(summary, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"详细报告已保存至: {args.report}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
