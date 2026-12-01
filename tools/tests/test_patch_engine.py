#!/usr/bin/env python3
"""补丁引擎与词典校验器的自动化单元测试。"""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(TOOLS_DIR))

from patch_upstream import patch_repository, patch_rust_source  # noqa: E402
from validate_dict import validate_directory  # noqa: E402


class TestPatchEngine(unittest.TestCase):
    def setUp(self) -> None:
        self.dictionary = {
            "Welcome to Grok Build": "欢迎使用 Grok Build",
            "Always approve": "始终批准",
            "Settings": "设置",
            "Quit": "退出",
        }

    def test_replaces_normal_string_literals_only(self) -> None:
        src = '''
// "Welcome to Grok Build" inside line comment must stay untouched
/* "Settings" /* nested "Quit" */ block comment must stay untouched */
const RAW: &str = r#"Always approve"#;
const BYTES: &[u8] = b"Settings";
const CHAR_LIT: char = '"';
fn render<'a>(title: &'a str) -> (&'static str, &'static str) {
    let a = "Welcome to Grok Build";
    let b = "Always approve";
    (a, b)
}
'''
        patched, hits = patch_rust_source(src, self.dictionary)
        self.assertIn('// "Welcome to Grok Build"', patched)
        self.assertIn('/* "Settings" /* nested "Quit" */', patched)
        self.assertIn('r#"Always approve"#', patched)
        self.assertIn('b"Settings"', patched)
        self.assertIn("const CHAR_LIT: char = '\"';", patched)
        self.assertIn('let a = "欢迎使用 Grok Build";', patched)
        self.assertIn('let b = "始终批准";', patched)
        self.assertEqual(hits, {"Welcome to Grok Build": 1, "Always approve": 1})

    def test_skips_test_files_in_repo_patch(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            ui_file = root / "crates" / "xai-grok-pager" / "src" / "ui.rs"
            test_file = root / "crates" / "xai-grok-pager" / "tests" / "ui_test.rs"
            ui_file.parent.mkdir(parents=True)
            test_file.parent.mkdir(parents=True)

            ui_file.write_text('pub const TITLE: &str = "Settings";\n', encoding="utf-8")
            test_file.write_text('assert_eq!(title, "Settings");\n', encoding="utf-8")

            dict_dir = root / "dict"
            dict_dir.mkdir()
            (dict_dir / "ui.json").write_text(
                json.dumps({"_meta": {}, "entries": {"Settings": "设置"}}, ensure_ascii=False),
                encoding="utf-8",
            )

            report = patch_repository(root, dict_dir, dry_run=False)
            self.assertEqual(report["files_modified"], 1)
            self.assertEqual(report["total_replacements"], 1)
            self.assertIn('"设置"', ui_file.read_text(encoding="utf-8"))
            self.assertIn('"Settings"', test_file.read_text(encoding="utf-8"))

    def test_real_dictionary_validates_cleanly(self) -> None:
        real_dict_dir = TOOLS_DIR.parent / "i18n" / "zh-CN"
        errors, total = validate_directory(real_dict_dir)
        self.assertEqual(errors, [])
        self.assertGreater(total, 50)


if __name__ == "__main__":
    unittest.main()
