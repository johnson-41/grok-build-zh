#!/usr/bin/env python3
"""
Grok Build 简体中文词典校验器

用于 CI 与本地提交流程，确保所有词典满足以下要求：
1. JSON 结构完整，包含 _meta 与 entries。
2. 跨词典文件不存在重复的英文 key。
3. Rust format! 占位符（{}, {0}, {name}, {:.1}, {:?} 等）在原文与译文中完全一致。
4. 保留斜杠命令（如 "/plan"）不被误翻译。
5. 译文非空，且无多余首尾控制符差异。
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Dict, List, Tuple

# 匹配 Rust format 占位符，排除转义的 {{ 与 }}
PLACEHOLDER_RE = re.compile(r"(?<!\{)\{[^{}]*\}(?!\})")
SLASH_CMD_ONLY_RE = re.compile(r"^/[a-z][a-z0-9_-]*$")


def extract_placeholders(text: str) -> List[str]:
    cleaned = text.replace("{{", "").replace("}}", "")
    return PLACEHOLDER_RE.findall(cleaned)


def validate_directory(dict_dir: Path) -> Tuple[List[str], int]:
    errors: List[str] = []
    seen_keys: Dict[str, str] = {}
    total_entries = 0

    json_files = sorted(dict_dir.glob("*.json"))
    if not json_files:
        return [f"未找到任何词典文件: {dict_dir}"], 0

    for path in json_files:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"{path.name}: JSON 解析失败 - {exc}")
            continue

        if "_meta" not in data or "entries" not in data:
            errors.append(f"{path.name}: 缺少必需字段 _meta 或 entries")
            continue

        entries = data["entries"]
        if not isinstance(entries, dict):
            errors.append(f"{path.name}: entries 必须是 JSON 对象")
            continue

        for key, val in entries.items():
            total_entries += 1
            if not isinstance(key, str) or not isinstance(val, str):
                errors.append(f"{path.name}: 键值必须均为字符串 ({key!r})")
                continue
            if not key.strip():
                errors.append(f"{path.name}: 存在空白原文 key")
                continue
            if not val.strip():
                errors.append(f"{path.name}: 词条 {key!r} 的译文为空")
                continue
            if key in seen_keys:
                errors.append(
                    f"{path.name}: 重复词条 {key!r}（已在 {seen_keys[key]} 中定义）"
                )
            else:
                seen_keys[key] = path.name

            # 禁止翻译纯斜杠命令名
            if SLASH_CMD_ONLY_RE.match(key) and val != key:
                errors.append(
                    f"{path.name}: 禁止翻译斜杠命令名 {key!r} -> {val!r}"
                )

            # 占位符一致性校验
            src_ph = extract_placeholders(key)
            dst_ph = extract_placeholders(val)
            if sorted(src_ph) != sorted(dst_ph):
                errors.append(
                    f"{path.name}: 占位符不匹配 {key!r} ({src_ph}) vs {val!r} ({dst_ph})"
                )

            # 换行符数量一致性检查
            if key.count("\n") != val.count("\n"):
                errors.append(
                    f"{path.name}: 换行符数量不一致 {key!r} vs {val!r}"
                )

    return errors, total_entries


def main() -> int:
    dict_dir = (
        Path(sys.argv[1])
        if len(sys.argv) > 1
        else Path(__file__).resolve().parent.parent / "i18n" / "zh-CN"
    )
    errors, total = validate_directory(dict_dir)
    if errors:
        print(f"[失败] 词典校验发现 {len(errors)} 处错误：", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"[通过] 词典校验成功，共检查 {total} 条简体中文词条，无冲突与占位符错误。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
