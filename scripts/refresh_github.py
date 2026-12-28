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
REPO_NAME=re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?/[A-Za-z0-9_.-]{1,100}$")
MAX_PAYLOAD=1024*1024
MAX_SAFE_COUNT=(1<<53)-1

class RepositoryUnavailable(ValueError):
    """Confirmed missing, non-public, archived or changed repository identity."""

def valid_repo(value):
    return (isinstance(value,str) and REPO_NAME.fullmatch(value) is not None
            and "--" not in value.split("/")[0] and value.split("/")[1] not in {".",".."})

def valid_branch(branch):
    return (isinstance(branch,str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._/-]{0,199}",branch)
            and ".." not in branch and not branch.endswith(".")
            and all(part and not part.startswith(".") and not part.endswith(".lock") for part in branch.split("/")))

def valid_count(value):
    return type(value) is int and 0<=value<=MAX_SAFE_COUNT

def valid_date(value):
    if not isinstance(value,str):return False
    try:return datetime.datetime.fromisoformat(value.replace("Z","+00:00")).tzinfo is not None
    except ValueError:return False


def repo_from(entry):
    # A tool website can cite its official GitHub repository as the source.
    for candidate in (entry.get("url"),entry.get("source")):
        try:
            u=urllib.parse.urlsplit(candidate)
            if u.scheme!="https" or u.netloc.lower()!="github.com" or u.query or u.fragment:continue
            if not u.path.startswith("/") or u.path.startswith("//") or u.path.endswith("//"):continue
            repo=u.path[1:].removesuffix("/")
            if not valid_repo(repo):continue
            return repo
        except (ValueError,KeyError,TypeError,AttributeError):continue
    return None

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None

def fetch_repo(repo, use_gh=False):
    if not valid_repo(repo):raise ValueError("invalid repository name")
    endpoint="repos/"+repo
    if use_gh:
        try:result=subprocess.run(["gh","api","--hostname","github.com",endpoint,"--jq",
          "{full_name,private,archived,stargazers_count,forks_count,default_branch}"],
          capture_output=True,text=True,timeout=20,check=True)
        except subprocess.CalledProcessError as error:
            if re.search(r"\(HTTP (?:404|410)\)",error.stderr or ""):
                raise RepositoryUnavailable("repository not found") from error
            raise
        return json.loads(result.stdout)
    headers={"Accept":"application/vnd.github+json","User-Agent":"Open-Tool-Index-metadata/1","X-GitHub-Api-Version":"2022-11-28"}
    token=os.environ.get("GITHUB_TOKEN")
    if token:headers["Authorization"]="Bearer "+token
    req=urllib.request.Request("https://api.github.com/"+endpoint,headers=headers)
    opener=urllib.request.build_opener(NoRedirect())
    try:
        with opener.open(req,timeout=10) as response:
            raw=response.read(MAX_PAYLOAD+1)
    except urllib.error.HTTPError as error:
        if error.code in (404,410):raise RepositoryUnavailable("repository not found") from error
        raise
    if len(raw)>MAX_PAYLOAD:raise ValueError("oversized response")
    return json.loads(raw)

def record(repo, payload, stamp):
    if not valid_repo(repo) or not isinstance(payload,dict):raise ValueError("unexpected repository response")
    if payload.get("private") is True or payload.get("archived") is True:
        raise RepositoryUnavailable("not a public non-archived repository")
    if payload.get("private") is not False or payload.get("archived") is not False:
        raise ValueError("missing visibility or archive status")
    name=payload.get("full_name")
    if not isinstance(name,str):raise ValueError("missing repository identity")
    if name.casefold()!=repo.casefold():raise RepositoryUnavailable("repository identity changed")
    stars=payload.get("stargazers_count"); forks=payload.get("forks_count")
    branch=payload.get("default_branch")
    if not valid_count(stars) or not valid_count(forks):raise ValueError("bad counters")
    if not valid_branch(branch):raise ValueError("unsupported default branch")
    return {"repo":repo,"stars":stars,"forks":forks,"default_branch":branch,"checked_at":stamp,"status":"ok"}

def unavailable(repo):
    return {"repo":repo,"stars":None,"forks":None,"default_branch":None,"checked_at":None,"status":"unavailable"}

def validated_snapshot_record(repo, previous, *, stale=False):
    """Allowlist public fields; never publish arbitrary keys or malformed prior counts."""
    if not valid_repo(repo) or not isinstance(previous,dict):return unavailable(repo)
    previous_repo=previous.get("repo")
    if not isinstance(previous_repo,str) or previous_repo.casefold()!=repo.casefold():
        return unavailable(repo)
    if previous.get("status") not in ("ok","stale") or not valid_count(previous.get("stars")) or not valid_count(previous.get("forks")) or not valid_branch(previous.get("default_branch")) or not valid_date(previous.get("checked_at")):
        return unavailable(repo)
    return {"repo":repo,"stars":previous["stars"],"forks":previous["forks"],
            "default_branch":previous["default_branch"],"checked_at":previous["checked_at"],
            "status":"stale" if stale else previous["status"]}

def fallback(repo,previous):
    return validated_snapshot_record(repo,previous,stale=True)

def refresh(entries, previous, fetch, stamp, workers=4):
    repos=[(e["id"],repo_from(e)) for e in entries]
    repos=[(id,repo) for id,repo in repos if repo is not None]
    def one(item):
        id,repo=item
        try:return id,record(repo,fetch(repo),stamp)
        except RepositoryUnavailable:return id,unavailable(repo)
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
