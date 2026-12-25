"""Ensure the header, favicon and README use the approved single vector mark."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote
import unittest

ROOT=Path(__file__).resolve().parents[1]

class BrandParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sources=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='link' and attrs.get('rel')=='icon':
            self.sources.append(attrs.get('href'))
        if tag=='img' and attrs.get('class')=='logo':
            self.sources.append(attrs.get('src'))

class TestBranding(unittest.TestCase):
    def test_consistent_vector_logo(self):
        parser=BrandParser()
        parser.feed((ROOT/'index.html').read_text())
        svg=(ROOT/'docs/pmc-logo.svg').read_text()
        self.assertEqual(len(parser.sources),2)
        for source in parser.sources:
            self.assertTrue(source.startswith('data:image/svg+xml,'))
            self.assertEqual(unquote(source.split(',',1)[1]),svg)
        self.assertIn('docs/pmc-logo.svg',(ROOT/'README.md').read_text())

if __name__=='__main__':unittest.main()
