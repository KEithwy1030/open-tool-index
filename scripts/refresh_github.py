#!/usr/bin/env python3
"""Snapshot public GitHub stars/forks for catalog entries, not arbitrary URLs.

Local maintainer: --gh uses the already-authorized GitHub CLI.
CI: fixed api.github.com endpoint and optional GITHUB_TOKEN, never in output.
Failures preserve an explicitly stale previous snapshot or remain unavailable.
"""
import argparse
import concurrent.futures
import datetime
import json
import os
from pathlib import Path
import re
import subprocess
import urllib.error
import urllib.parse
import urllib.request

ROOT=Path(__file__).resolve().parents[1]
REPO_NAME=re.compile(r"^[A-Za-z0-9][A-Za-z0-9-]{0,38}/[A-Za-z0-9_.-]{1,100}$")
MAX_PAYLOAD=1024*1024
FIELDS=("full_name","private","archived","stargazers_count","forks_count","default_branch")

def repo_from(entry):
    # A tool website can cite its official GitHub repository as the source.
    for candidate in (entry.get("url"),entry.get("source")):
        try:
            u=urllib.parse.urlsplit(candidate)
            if u.scheme!="https" or u.netloc.lower()!="github.com" or u.query or u.fragment:continue
            repo=u.path.strip("/")
            if not REPO_NAME.fullmatch(repo) or any(x in {".",".."} for x in repo.split("/")):continue
            return repo
        except (ValueError,KeyError,TypeError,AttributeError):continue
    return None

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None

def fetch_repo(repo, use_gh=False):
    endpoint="repos/"+repo
    if use_gh:
        result=subprocess.run(["gh","api","--hostname","github.com",endpoint,"--jq",
          "{full_name,private,archived,stargazers_count,forks_count,default_branch}"],
          capture_output=True,text=True,timeout=20,check=True)
        return json.loads(result.stdout)
    headers={"Accept":"application/vnd.github+json","User-Agent":"Open-Tool-Index-metadata/1","X-GitHub-Api-Version":"2022-11-28"}
    token=os.environ.get("GITHUB_TOKEN")
    if token:headers["Authorization"]="Bearer "+token
    req=urllib.request.Request("https://api.github.com/"+endpoint,headers=headers)
    opener=urllib.request.build_opener(NoRedirect())
    with opener.open(req,timeout=10) as response:
        raw=response.read(MAX_PAYLOAD+1)
    if len(raw)>MAX_PAYLOAD:raise ValueError("oversized response")
    return json.loads(raw)

def record(repo, payload, stamp):
    if payload.get("private") is not False or payload.get("archived") is not False:
        raise ValueError("not a public non-archived repository")
    if payload.get("full_name","").casefold()!=repo.casefold():raise ValueError("repository identity changed")
    stars=payload.get("stargazers_count"); forks=payload.get("forks_count")
    branch=payload.get("default_branch")
    if type(stars) is not int or type(forks) is not int or stars<0 or forks<0:
        raise ValueError("bad counters")
    if not isinstance(branch,str) or not branch or len(branch)>255 or re.search(r"[\s\x00-\x1f<>]",branch):
        raise ValueError("bad default branch")
    return {"repo":repo,"stars":stars,"forks":forks,"default_branch":branch,"checked_at":stamp,"status":"ok"}

def fallback(repo,previous):
    if previous and isinstance(previous,dict) and previous.get("repo","").casefold()==repo.casefold() and previous.get("status") in ("ok","stale") and type(previous.get("stars")) is int and type(previous.get("forks")) is int:
        return {**previous,"status":"stale"}
    return {"repo":repo,"stars":None,"forks":None,"default_branch":None,"checked_at":None,"status":"unavailable"}

def refresh(entries, previous, fetch, stamp, workers=4):
    repos=[(e["id"],repo_from(e)) for e in entries]
    repos=[(id,repo) for id,repo in repos if repo is not None]
    def one(item):
        id,repo=item
        try:return id,record(repo,fetch(repo),stamp)
        except (OSError,ValueError,TypeError,KeyError,subprocess.SubprocessError,urllib.error.URLError):
            return id,fallback(repo,previous.get(id))
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1,min(workers,6))) as pool:
        records=dict(pool.map(one,repos))
    return {"schema_version":1,"generated_at":stamp,"records":dict(sorted(records.items()))}

def main():
    parser=argparse.ArgumentParser();parser.add_argument("--gh",action="store_true")
    parser.add_argument("--workers",type=int,default=4)
    parser.add_argument("--output",type=Path,default=ROOT/"web/data/github-metadata.json")
    args=parser.parse_args()
    entries=json.loads((ROOT/"catalog.json").read_text())["entries"]
    previous={}
    if args.output.exists():previous=json.loads(args.output.read_text()).get("records",{})
    stamp=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds").replace("+00:00","Z")
    snapshot=refresh(entries,previous,lambda repo:fetch_repo(repo,args.gh),stamp,args.workers)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    tmp=args.output.with_suffix(".tmp")
    tmp.write_text(json.dumps(snapshot,indent=2)+"\n")
    tmp.replace(args.output)
    totals={status:sum(r["status"]==status for r in snapshot["records"].values()) for status in ("ok","stale","unavailable")}
    print("GitHub metadata:",totals)
if __name__=="__main__":main()
