"""Serve the built project under GitHub Pages' URL prefix, on loopback only."""
import argparse
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote,urlsplit

BASE="/open-tool-index/"
ROOT=Path(__file__).resolve().parents[1]/"web/out"
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        clean=unquote(urlsplit(path).path)
        if not clean.startswith(BASE):
            return str(ROOT/"__not_found__")
        rel=clean.removeprefix(BASE)
        target=(ROOT/rel).resolve()
        if ROOT.resolve() not in target.parents and target!=ROOT.resolve():
            return str(ROOT/"__not_found__")
        return str(target)
    def copyfile(self,source,outputfile):
        # A Next.js navigation can cancel an in-flight prefetch.
        try:super().copyfile(source,outputfile)
        except (BrokenPipeError,ConnectionResetError):pass
    def log_message(self,fmt,*args):pass
if __name__=="__main__":
    a=argparse.ArgumentParser();a.add_argument("--port",type=int,default=8765);args=a.parse_args()
    if not (ROOT/"index.html").is_file():raise SystemExit("Build web/out first.")
    ThreadingHTTPServer(("127.0.0.1",args.port),Handler).serve_forever()
