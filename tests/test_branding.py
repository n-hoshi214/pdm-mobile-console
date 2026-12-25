"""Check the transparent logo geometry and consistent favicon/README asset."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote
import re
import unittest
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]

class BrandParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.icon=None
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='link' and attrs.get('rel')=='icon':
            self.icon=attrs.get('href')

class TestBranding(unittest.TestCase):
    def test_consistent_vector_logo(self):
        html=(ROOT/'index.html').read_text()
        parser=BrandParser();parser.feed(html)
        svg=(ROOT/'docs/pmc-logo.svg').read_text()
        self.assertTrue(parser.icon.startswith('data:image/svg+xml,'))
        self.assertEqual(unquote(parser.icon.split(',',1)[1]),svg)
        self.assertIn('docs/pmc-logo.svg',(ROOT/'README.md').read_text())
        inline=re.search(r'<svg class="logo".*?</svg>',html,re.S).group()
        brand=ET.fromstring(svg);header=ET.fromstring(inline)
        ns={'s':'http://www.w3.org/2000/svg'}
        for node in (brand,header):
            self.assertIsNone(node.find('s:rect',ns))
            self.assertEqual(len(node.findall('s:g/s:path',ns)),2)
        self.assertEqual([p.attrib for p in brand.findall('s:g/s:path',ns)],
                         [p.attrib for p in header.findall('s:g/s:path',ns)])
        self.assertIn('prefers-color-scheme:dark',svg)
        self.assertIn('html[data-theme=light] .logo .pmc-neutral',(ROOT/'style.css').read_text())

if __name__=='__main__':unittest.main()
