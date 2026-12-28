import datetime
import json
import pathlib
import sys
import unittest
from html.parser import HTMLParser
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
import build
from pages_view import SITE,LINKS,slug

class Inspect(HTMLParser):
    def __init__(self,text):
        super().__init__();self.ids=set();self.links=[];self.scripts=[];self.duplicates=[]
        self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:
            if a['id'] in self.ids:self.duplicates.append(a['id'])
            self.ids.add(a['id'])
        if tag in ('a','link') and 'href' in a:
            self.links.append(a['href'])
        if tag=='script' and 'src' in a:self.scripts.append(a['src'])

class TestSite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.entries=build.load_entries()
        cls.outputs=build.generate(cls.entries)

    def test_all_policy_category_routes_and_sitemap(self):
        actual={p for p in self.outputs if p.startswith("docs/") and p.endswith(".html")}
        expected={"docs/index.html"}|{"docs/"+name for name,_ in LINKS}|{"docs/category/"+slug(e['category'])+".html" for e in self.entries}
        self.assertEqual(actual,expected)
        xml=ET.fromstring(self.outputs["docs/sitemap.xml"])
        loc={x.text for x in xml.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
        self.assertEqual(loc,{SITE if f=="docs/index.html" else SITE+f.removeprefix("docs/") for f in expected})

    def test_relative_links_assets_and_fragment_targets(self):
        pages={name:Inspect(data) for name,data in self.outputs.items() if name.endswith(".html")}
        for name,page in pages.items():
            self.assertFalse(page.duplicates,name)
            for href in page.links+page.scripts:
                u=urlsplit(href)
                if u.scheme or u.netloc:continue
                target=(ROOT/name).parent/u.path if u.path else ROOT/name
                relative=target.resolve().relative_to(ROOT).as_posix()
                if relative not in self.outputs and relative+"/index.html" in self.outputs:relative+="/index.html"
                self.assertTrue(relative in self.outputs,f"{name}: {href} -> {relative} missing")
                if u.fragment:self.assertIn(u.fragment,pages[relative].ids,(name,href))
            for asset in page.scripts:
                self.assertFalse(urlsplit(asset).scheme,name)

    def test_new_entry_propagates_to_all_views_without_manual_html(self):
        e={**self.entries[0],"id":"synthetic-only-test","name":"Synthetic only test","url":"https://example.org/synthetic-test","source":"https://example.org/synthetic-test","summary":"Synthetic fixture for auto-build, never deployed.","category":"Education & Learning"}
        generated=build.generate(self.entries+[e])
        data=json.loads(generated["catalog.json"])
        self.assertEqual(data["count"],len(self.entries)+1)
        self.assertIn("Synthetic only test",generated["README.md"])
        self.assertIn("tool-synthetic-only-test",generated["docs/index.html"])
        self.assertIn("Synthetic only test",generated["docs/category/education-learning.html"])
        self.assertIn("category/education-learning.html",generated["docs/sitemap.xml"])
        self.assertIn("category/education-learning.html",generated["docs/llms.txt"])
        self.assertNotIn("Synthetic only test",self.outputs["README.md"])

    def test_static_submission_is_local(self):
        page=self.outputs["docs/contribute.html"]
        js=self.outputs["docs/submission.js"]
        self.assertIn("submit-form",page)
        self.assertIn("draft-panel",page)
        self.assertIn("Continue to GitHub",page)
        self.assertNotIn("fetch(",js)
        self.assertNotIn("localStorage",js)
        self.assertNotIn("XMLHttpRequest",js)

if __name__=="__main__":unittest.main()
