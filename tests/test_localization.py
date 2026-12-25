"""Check that the bilingual UI has complete translation entries."""
import json
import pathlib
import re
import unittest
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[1]
JAPANESE = re.compile(r"[ぁ-んァ-ン一-龯]")

class UIParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.text = []
        self.aria = []
        self.selects = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "aria-label" in attrs:
            self.aria.append(attrs["aria-label"])
        if tag == "select" and "data-language" in attrs:
            self.selects += 1

    def handle_data(self, data):
        if JAPANESE.search(data):
            self.text.append(data.strip())

class TestLocalization(unittest.TestCase):
    def setUp(self):
        self.js = (ROOT / "app.js").read_text(encoding="utf-8")
        match = re.search(r"const EN = Object\.freeze\((\{.*?\})\);", self.js, re.S)
        self.assertIsNotNone(match)
        self.translations = json.loads(match.group(1))

    def test_dynamic_strings_have_english_entries(self):
        strings = re.findall(r"'([^'\\]*(?:\\.[^'\\]*)*)'", self.js)
        missing = sorted({s for s in strings if JAPANESE.search(s) and s not in self.translations})
        self.assertFalse(missing, missing)
        self.assertTrue(all(isinstance(v, str) and v for v in self.translations.values()))

    def test_static_ui_has_english_entries(self):
        parser = UIParser()
        parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        strings = parser.text + parser.aria
        missing = sorted({s for s in strings if JAPANESE.search(s) and s != "日本語" and s not in self.translations})
        self.assertFalse(missing, missing)
        self.assertEqual(parser.selects, 3)

if __name__ == "__main__":
    unittest.main()
