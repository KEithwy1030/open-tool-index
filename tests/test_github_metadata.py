import pathlib,sys,unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
from refresh_github import repo_from, record, refresh, fetch_repo, RepositoryUnavailable, validated_snapshot_record
from prepare_web import sanitize_snapshot
class TestMetadata(unittest.TestCase):
    def test_strict_repo_only(self):
        self.assertEqual(repo_from({"url":"https://github.com/Zer-0ne/apiforge"}),"Zer-0ne/apiforge")
        for url in ("https://github.com/a/b/issues","https://github.com/a/b?ref=x","https://github.com.evil/a/b","http://github.com/a/b","https://github.com/a/..","https://user@github.com/a/b","https://example.org/","https://github.com//a/b","https://github.com/a/b//","https://github.com/a--b/c","https://github.com/a-/c"):
            self.assertIsNone(repo_from({"url":url}))
    def test_verified_counts(self):
        payload={"full_name":"a/b","private":False,"archived":False,"stargazers_count":42,"forks_count":7,"default_branch":"main"}
        self.assertEqual(record("a/b",payload,"2026-12-28T00:00:00Z")["stars"],42)
        for override in ({"private":True},{"archived":True},{"full_name":"x/y"},{"stargazers_count":True},{"forks_count":-1},{"stargazers_count":2**53},{"default_branch":"../evil"},{"default_branch":"main?x"},{"default_branch":"main/"}):
            with self.assertRaises(ValueError):record("a/b",{**payload,**override},"stamp")
    def test_failed_requests_preserve_stale_and_never_invent_counts(self):
        def fail(repo): raise OSError("offline")
        prior={"a":{"repo":"a/b","stars":5,"forks":2,"default_branch":"main","checked_at":"2026-12-27T00:00:00Z","status":"ok"}}
        result=refresh([{"id":"a","url":"https://github.com/a/b"},{"id":"other","url":"https://github.com/c/d"},{"id":"web-only","url":"https://example.org/"}],prior,fail,"now")
        self.assertEqual(result["records"]["a"]["status"],"stale")
        self.assertEqual(result["records"]["a"]["checked_at"],"2026-12-27T00:00:00Z")
        self.assertIsNone(result["records"]["other"]["stars"])
        self.assertNotIn("web-only",result["records"])
    def test_confirmed_unavailable_discarded_cached_counts(self):
        prior={"a":{"repo":"a/b","stars":5,"forks":2,"default_branch":"main","checked_at":"2026-12-27T00:00:00Z","status":"ok","private_field":"discard"}}
        entries=[{"id":"a","url":"https://github.com/a/b"}]
        payload={"full_name":"a/b","private":False,"archived":False,"stargazers_count":1,"forks_count":0,"default_branch":"main"}
        for override in ({"private":True},{"archived":True},{"full_name":"other/repo"}):
            result=refresh(entries,prior,lambda _: {**payload,**override},"2026-12-28T00:00:00Z")
            self.assertEqual(result["records"]["a"]["status"],"unavailable")
            self.assertIsNone(result["records"]["a"]["stars"])
        def unavailable(repo):raise RepositoryUnavailable("not found")
        self.assertEqual(refresh(entries,prior,unavailable,"2026-12-28T00:00:00Z")["records"]["a"]["status"],"unavailable")
        def fail(repo):raise OSError("timeout")
        stale=refresh(entries,prior,fail,"2026-12-28T00:00:00Z")["records"]["a"]
        self.assertEqual(stale["status"],"stale")
        self.assertNotIn("private_field",stale)
    def test_public_metadata_allowlist_and_malformed_fallback(self):
        valid={"repo":"a/b","stars":1,"forks":0,"default_branch":"main","checked_at":"2026-12-27T00:00:00Z","status":"ok","secret":"sentinel"}
        snapshot={"schema_version":1,"generated_at":"2026-12-28T00:00:00Z","arbitrary":"sentinel","records":{"a":valid,"irrelevant":valid}}
        entries=[{"id":"a","url":"https://github.com/a/b"},{"id":"other","url":"https://example.org/"}]
        result=sanitize_snapshot(entries,snapshot)
        self.assertEqual(set(result["records"]),{"a"})
        self.assertNotIn("arbitrary",result)
        self.assertNotIn("secret",result["records"]["a"])
        for override in ({"repo":42},{"repo":"other/repo"},{"stars":-1},{"forks":2**53},{"default_branch":"../evil"},{"checked_at":"n/a"},{"status":"mystery"}):
            self.assertEqual(validated_snapshot_record("a/b",{**valid,**override},stale=True)["status"],"unavailable")
        for invalid in ("https://example.org/x","a/..","a/c?redirect=x"):
            with self.assertRaises(ValueError):fetch_repo(invalid)
    def test_unexpected_payload_is_safe(self):
        for invalid in ([],None,{"private":False,"archived":False,"full_name":3}):
            with self.assertRaises(ValueError):record("a/b",invalid,"2026-12-28T00:00:00Z")
if __name__=="__main__":unittest.main()
