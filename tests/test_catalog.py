import datetime
import json
import pathlib
import sys
import tempfile
import unittest
from html.parser import HTMLParser
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build
from site_view import render_site

class CatalogHTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=[]; self.links=[]; self.tools=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if "id" in a:self.ids.append(a["id"])
        if tag=="a":self.links.append(a.get("href"))
        if tag=="article":self.tools.append(a.get("id"))

class TestCatalog(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.entries=build.load_entries()

    def test_views_and_source_data(self):
        outputs=build.generate(self.entries)
        payload=json.loads(outputs["catalog.json"])
        self.assertEqual(payload["count"],len(self.entries))
        self.assertEqual(payload["entries"],self.entries)
        self.assertEqual(outputs["catalog.json"],outputs["docs/catalog.json"])
        readme=outputs["README.md"]
        for e in self.entries:
            self.assertIn(f"[{e['name']}]({e['url']})",readme)
        for path,data in outputs.items():
            self.assertEqual((ROOT/path).read_text(),data,path)

    def test_every_listing_visible_without_javascript(self):
        parser=CatalogHTML()
        parser.feed(render_site(self.entries,build.BASE)["docs/index.html"])
        self.assertEqual(set(parser.tools),{f"tool-{e['id']}" for e in self.entries})
        self.assertEqual(len(parser.tools),len(self.entries))
        self.assertEqual(len(parser.ids),len(set(parser.ids)))
        for e in self.entries:
            self.assertIn(e["url"],parser.links)
            self.assertIn(e["source"],parser.links)
        for link in parser.links:
            if link and link.startswith("#"):
                self.assertIn(link[1:],parser.ids)

    def test_disallowed_urls(self):
        for value in ["http://example.com","https://127.0.0.1","https://10.0.0.1","https://foo.internal","https://example.com@evil.com","https://example.com/#fragment","https://example.com/#","https://@example.com/","https://example.com/hello world","javascript:alert(1)","https://127.1","https://0x7f.1","https://0177.0.0.1","https://10.0.1","https://localhost.localdomain.","https://anything.internal.","https://%31%32%37.1","https://foo。localhost","https://example.com/\x7f","https://example.com/\u202e","https://example.com/?utm_source=bad","https://example.com/?%66bclid=bad"]:
            with self.subTest(value=value),self.assertRaises((AssertionError,ValueError)):
                build.safe_url(value)
        self.assertEqual(build.safe_url("https://example.com/"),build.safe_url("https://example.com"))
        self.assertEqual(build.safe_url("https://xn--bcher-kva.example.org/path?lang=en")[1],"xn--bcher-kva.example.org")

    def test_duplicate_and_invalid_record(self):
        sample=dict(self.entries[0])
        with tempfile.TemporaryDirectory() as temp:
            base=pathlib.Path(temp);(base/"entries").mkdir()
            original=base/"entries"/f"{sample['id']}.json"
            original.write_text(json.dumps(sample))
            duplicate=base/"entries"/"duplicate.json"
            duplicate.write_text(json.dumps({**sample,"id":"duplicate"}))
            with patch.object(build,"ROOT",base):
                with self.assertRaisesRegex(ValueError,"duplicate URL"):
                    build.load_entries()
                duplicate.unlink()
                for change in [{"category":"unknown"},{"summary":"<script>alert(1)</script>"},{"checked":"2099-01-01"},{"interfaces":["unknown"]},{"summary":"Bidirectional \u202e deception"}]:
                    original.write_text(json.dumps({**sample,**change}))
                    with self.subTest(change=change),self.assertRaises(ValueError):
                        build.load_entries()
                original.write_text(json.dumps(sample))
                linked=base/"entries"/"linked.json"
                linked.symlink_to(original)
                with self.assertRaisesRegex(ValueError,"small regular file"):
                    build.load_entries()
                linked.unlink()
                original.write_bytes(b" "*(32*1024+1))
                with self.assertRaisesRegex(ValueError,"small regular file"):
                    build.load_entries()

if __name__=="__main__":unittest.main()
