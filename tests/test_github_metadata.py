import pathlib,sys,unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
from refresh_github import repo_from, record, refresh
class TestMetadata(unittest.TestCase):
    def test_strict_repo_only(self):
        self.assertEqual(repo_from({"url":"https://github.com/Zer-0ne/apiforge"}),"Zer-0ne/apiforge")
        for url in ("https://github.com/a/b/issues","https://github.com/a/b?ref=x","https://github.com.evil/a/b","http://github.com/a/b","https://github.com/a/..","https://user@github.com/a/b","https://example.org/"):
            self.assertIsNone(repo_from({"url":url}))
    def test_verified_counts(self):
        payload={"full_name":"a/b","private":False,"archived":False,"stargazers_count":42,"forks_count":7,"default_branch":"main"}
        self.assertEqual(record("a/b",payload,"2026-12-28T00:00:00Z")["stars"],42)
        for override in ({"private":True},{"archived":True},{"full_name":"x/y"},{"stargazers_count":True},{"forks_count":-1}):
            with self.assertRaises(ValueError):record("a/b",{**payload,**override},"stamp")
    def test_failed_requests_preserve_stale_and_never_invent_counts(self):
        def fail(repo): raise OSError("offline")
        prior={"a":{"repo":"a/b","stars":5,"forks":2,"default_branch":"main","checked_at":"earlier","status":"ok"}}
        result=refresh([{"id":"a","url":"https://github.com/a/b"},{"id":"other","url":"https://github.com/c/d"},{"id":"web-only","url":"https://example.org/"}],prior,fail,"now")
        self.assertEqual(result["records"]["a"]["status"],"stale")
        self.assertEqual(result["records"]["a"]["checked_at"],"earlier")
        self.assertIsNone(result["records"]["other"]["stars"])
        self.assertNotIn("web-only",result["records"])
if __name__=="__main__":unittest.main()
