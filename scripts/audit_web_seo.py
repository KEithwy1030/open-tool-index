#!/usr/bin/env python3
"""Evidence-based SEO/AEO/GEO checks of the actual static export."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"web/out"
SITE="https://zer-0ne.github.io/open-tool-index/"
class Page(HTMLParser):
    def __init__(self,text):
        super().__init__();self.meta={};self.canonical=[];self.titles=[];self.title=False;self.h1=0;self.schema=[];self.ld=False;self.buffer="";self.anchors=[];self.lang=None
        self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="html":self.lang=a.get("lang")
        if tag=="title":self.title=True
        if tag=="h1":self.h1+=1
        if tag=="link" and a.get("rel")=="canonical":self.canonical.append(a.get("href"))
        if tag=="meta" and "name" in a:self.meta[a["name"]]=a.get("content","")
        if tag=="a" and "href" in a:self.anchors.append(a["href"])
        if tag=="script" and a.get("type")=="application/ld+json":self.ld=True;self.buffer=""
    def handle_data(self,data):
        if self.title:self.titles.append(data)
        if self.ld:self.buffer+=data
    def handle_endtag(self,tag):
        if tag=="title":self.title=False
        if tag=="script" and self.ld:self.schema.append(json.loads(self.buffer));self.ld=False
def main():
    urls=[n.text for n in ET.parse(OUT/"sitemap.xml").iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    assert len(urls)==len(set(urls)) and urls,"duplicate/empty sitemap"
    failures=[];titles=set();descriptions=set();schemas=0
    for url in urls:
        route=url.removeprefix(SITE)
        path=OUT/(route+"index.html" if not route or route.endswith("/") else route)
        page=Page(path.read_text())
        title="".join(page.titles).strip()
        desc=page.meta.get("description","").strip()
        expected=SITE+route
        if len(page.canonical)!=1 or page.canonical[0]!=expected:failures.append((route,"canonical",page.canonical))
        if not title or title in titles:failures.append((route,"missing/duplicate title",title))
        if not desc or desc in descriptions:failures.append((route,"missing/duplicate description"))
        if page.h1!=1:failures.append((route,"h1",page.h1))
        if page.lang!="en":failures.append((route,"language",page.lang))
        if "noindex" in page.meta.get("robots","").lower():failures.append((route,"unexpected noindex"))
        if not page.meta.get("viewport"):failures.append((route,"missing viewport"))
        for data in page.schema:
            if data.get("@context")!="https://schema.org" or data.get("@type") not in ("WebSite","BreadcrumbList"):failures.append((route,"unexpected structured data"))
            if data.get("@type")=="BreadcrumbList":
                items=data.get("itemListElement",[])
                if not items or [i.get("position") for i in items]!=list(range(1,len(items)+1)):failures.append((route,"bad breadcrumb order"))
                if any(not i.get("item","").startswith(SITE) for i in items):failures.append((route,"bad breadcrumb URL"))
            schemas+=1
        if route.startswith(("tool/","category/")) and route!="category/" and not page.schema:failures.append((route,"missing breadcrumb schema"))
        titles.add(title);descriptions.add(desc)
    assert not failures,failures[:30]
    entries=json.loads((OUT/"catalog.json").read_text())["entries"]
    meta=json.loads((OUT/"github-metadata.json").read_text())
    assert len(entries)>0 and all(e.get("source") and e.get("summary") and e.get("checked") for e in entries)
    assert all(r.get("status") in ("ok","stale","unavailable") for r in meta["records"].values())
    llms=(OUT/"llms.txt").read_text()
    for path in ("catalog.json","github-metadata.json","editorial-policy.html","security.html","license.html"):assert SITE+path in llms,path
    assert not any("javascript:" in e["url"].lower() for e in entries)
    print(f"SEO/AEO/GEO static audit passed: {len(urls)} canonical pages, {len(titles)} unique titles, {len(descriptions)} unique descriptions, {schemas} truthful JSON-LD blocks, structured catalog and llms.txt present.")
if __name__=="__main__":main()
