#!/usr/bin/env python3
"""Check the actual static Next export, including Pages subpath and ranked home."""
import json
from pathlib import Path
import re
from html.parser import HTMLParser
from urllib.parse import unquote,urlsplit
from xml.etree import ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"web/out"
BASE="/open-tool-index"
PREFIX="https://zer-0ne.github.io"+BASE+"/"
class Inspect(HTMLParser):
    def __init__(self,html):
        super().__init__();self.links=[];self.ids=set();self.articles=0
        self.feed(html)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="article":self.articles+=1
        if tag in ("link","a") and "href" in a:self.links.append(a["href"])
        if tag=="script" and "src" in a:self.links.append(a["src"])
        if "id" in a:self.ids.add(a["id"])
def resolve(page,href):
    u=urlsplit(href)
    if u.scheme or u.netloc:return None
    path=unquote(u.path)
    if not path:return page
    if path.startswith(BASE+"/"):target=OUT/path[len(BASE)+1:]
    elif path==BASE:target=OUT
    elif path.startswith("/"):raise AssertionError(f"unprefixed internal route {href}")
    else:target=page.parent/path
    if target.is_dir():target=target/"index.html"
    return target
def main():
    catalog=json.loads((ROOT/"catalog.json").read_text())
    entries=catalog["entries"]
    categories={e["category"] for e in entries}
    slug=lambda s:re.sub(r"[^a-z0-9]+","-",s.lower()).strip("-")
    required=[OUT/"index.html",OUT/"category/index.html",OUT/"search/index.html"]
    required += [OUT/"tool"/e["id"]/"index.html" for e in entries]
    required += [OUT/"category"/slug(c)/"index.html" for c in categories]
    required += [OUT/(p+".html") for p in ("about","legal","terms","privacy","security","license","editorial-policy","accessibility","contribute","contact")]
    missing=[str(p.relative_to(OUT)) for p in required if not p.is_file()]
    assert not missing,missing
    home=Inspect((OUT/"index.html").read_text())
    assert home.articles<=3*len(categories),(home.articles,len(categories))
    assert home.articles==sum(min(3,sum(e["category"]==c for e in entries)) for c in categories)
    metadata=json.loads((OUT/"github-metadata.json").read_text())
    for group in categories:
        tools=[e for e in entries if e["category"]==group]
        def key(e):
            m=metadata["records"].get(e["id"],{})
            known=m.get("status") in ("ok","stale") and type(m.get("stars")) is int
            return (-m["stars"] if known else 1, -m["forks"] if known and type(m.get("forks")) is int else 1,e["name"].casefold(),e["id"])
        top=sorted(tools,key=key)[:3]
        for e in top:assert BASE+f"/tool/{e['id']}/" in home.links,("missing expected ranked tool",e["id"])
    failures=[]
    for page in required:
        node=Inspect(page.read_text())
        for href in node.links:
            try:
                target=resolve(page,href)
                if target is not None and not target.is_file():failures.append((str(page.relative_to(OUT)),href))
            except AssertionError as ex:failures.append((str(page.relative_to(OUT)),str(ex)))
    assert not failures,failures[:20]
    xml=ET.parse(OUT/"sitemap.xml")
    urls={x.text for x in xml.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    for page in required:
        rel=page.relative_to(OUT).as_posix()
        route=rel.removesuffix("index.html") if rel.endswith("index.html") else rel
        assert PREFIX+route in urls,("sitemap missing",route)
    assert (OUT/".nojekyll").exists()
    assert json.loads((OUT/"catalog.json").read_text())["entries"]==entries
    print(f"Static export passed: {len(required)} required HTML routes; {home.articles} ranked/featured cards; {len(entries)} tool details; all local asset/link targets exist.")
if __name__=="__main__":main()
