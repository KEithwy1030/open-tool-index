#!/usr/bin/env python3
"""Copy generated catalog and public policy pages into the Next.js static build."""
import json
from pathlib import Path
import re
import shutil
import xml.etree.ElementTree as ET
from refresh_github import repo_from, valid_date, validated_snapshot_record

ROOT=Path(__file__).resolve().parents[1]
SITE="https://zer-0ne.github.io/open-tool-index/"
PAGES=("about","legal","terms","privacy","security","license","editorial-policy","accessibility","contribute","contact")

def slug(s):return re.sub(r"[^a-z0-9]+","-",s.lower()).strip("-")

def sanitize_snapshot(entries,snapshot):
    if not isinstance(snapshot,dict) or snapshot.get("schema_version")!=1:
        raise ValueError("Unsupported metadata schema")
    records=snapshot.get("records",{})
    if not isinstance(records,dict):raise ValueError("Invalid metadata records")
    public_records={}
    for entry in entries:
        repo=repo_from(entry)
        if repo and entry["id"] in records:
            public_records[entry["id"]]=validated_snapshot_record(repo,records[entry["id"]])
    stamp=snapshot.get("generated_at")
    return {"schema_version":1,"generated_at":stamp if valid_date(stamp) else None,
            "records":dict(sorted(public_records.items()))}

def main():
    web=ROOT/"web";data=web/"data";public=web/"public"
    data.mkdir(parents=True,exist_ok=True);public.mkdir(parents=True,exist_ok=True)
    catalog=json.loads((ROOT/"catalog.json").read_text())
    shutil.copyfile(ROOT/"catalog.json",data/"catalog.json")
    # Never copy the previous HTML home or category pages into Next routes.
    for name in [*(p+".html" for p in PAGES),"editorial.css","policy.css","submission.js","catalog.json"]:
        shutil.copyfile(ROOT/"docs"/name,public/name)
    (public/".nojekyll").touch()
    categories=sorted({e["category"] for e in catalog["entries"]})
    # Release actual static export routes; no duplicate HTML category URLs.
    routes=["","category/","search/"]+[f"category/{slug(c)}/" for c in categories]+[f"tool/{e['id']}/" for e in catalog["entries"]]+[p+".html" for p in PAGES]
    root=ET.Element("urlset",xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for route in routes:ET.SubElement(ET.SubElement(root,"url"),"loc").text=SITE+route
    ET.ElementTree(root).write(public/"sitemap.xml",encoding="UTF-8",xml_declaration=True)
    llms=["# Open Tool Index","> Community-maintained software directory for people and AI agents.","","## Data",f"- [Catalog JSON]({SITE}catalog.json): All listings and source metadata.",f"- [Directory]({SITE}): Curated category previews and full search.",f"- [GitHub statistics snapshot]({SITE}github-metadata.json): Source public stars/forks; dates and failure status included.","","## Categories"]
    llms.extend(f"- [{c}]({SITE}category/{slug(c)}/)" for c in categories)
    llms+=["","## Trust",f"- [Editorial policy]({SITE}editorial-policy.html)",f"- [Security]({SITE}security.html)",f"- [License]({SITE}license.html)",""]
    (public/"llms.txt").write_text("\n".join(llms))
    metadata=data/"github-metadata.json"
    if not metadata.exists():
        # No fabricated placeholder values: no star rankings until a snapshot.
        metadata.write_text('{"schema_version":1,"generated_at":null,"records":{}}\n')
    snapshot=json.loads(metadata.read_text())
    snapshot=sanitize_snapshot(catalog["entries"],snapshot)
    # The same allowlisted values serve browser assets and component props.
    payload=json.dumps(snapshot,indent=2)+"\n"
    if metadata.read_text()!=payload:metadata.write_text(payload)
    (public/"github-metadata.json").write_text(payload)
    print(f"Prepared {len(catalog['entries'])} tools, {len(categories)} categories and {len(PAGES)} policy pages.")
if __name__=="__main__":main()
