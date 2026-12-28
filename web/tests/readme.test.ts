import assert from "node:assert/strict";
import test from "node:test";
import {
  fetchPublicReadme,
  MAX_JSON_BYTES,
  MAX_MARKDOWN_BYTES,
  parseReadmePayload,
  ReadmeError,
  readmeApiUrl,
  safeReadmeHref,
  validRepo,
} from "../lib/readme";

const repo = "test-owner/public.repo";
const payload = (markdown: string) => ({
  type: "file",
  encoding: "base64",
  size: Buffer.byteLength(markdown, "utf8"),
  content: Buffer.from(markdown).toString("base64").replace(/(.{60})/g, "$1\n"),
  path: ".github/README.md",
  html_url: "https://github.com/test-owner/public.repo/blob/release/v1/.github/README.md",
  download_url: "https://different.example/must-not-fetch",
});
const expectCode = (code: string) => (error: unknown) => error instanceof ReadmeError && error.code === code;

test("only a precise GitHub owner/repo can construct an API URL", () => {
  assert.equal(readmeApiUrl(repo), "https://api.github.com/repos/test-owner/public.repo/readme");
  for (const bad of ["https://github.com/a/b", "a/b/c", "a/b?ref=x", "a/%2f", "../repo", "a/..", "a//b", "a/repo#x", "a/b\\c", "a b/c", "a/b\n", "a--b/c"]) {
    assert.equal(validRepo(bad), false, bad);
    assert.throws(() => readmeApiUrl(bad), expectCode("invalid-repo"));
  }
});

test("decodes UTF-8 base64 with line breaks; never accepts arbitrary download target", () => {
  const md = "# Hello\nनमस्ते 🌿";
  const doc = parseReadmePayload(payload(md), repo, "release/v1");
  assert.equal(doc.markdown, md);
  assert.equal(doc.branch, "release/v1");
  assert.equal(doc.sourceUrl, "https://github.com/test-owner/public.repo/blob/release/v1/.github/README.md");
});

test("branch or domain mismatches disable file links rather than trusting API-provided targets", () => {
  const p = payload("# test");
  const stale = parseReadmePayload(p, repo, "main");
  assert.equal(stale.branch, null);
  assert.equal(stale.sourceUrl, "https://github.com/test-owner/public.repo");
  assert.equal(safeReadmeHref("./docs.md", stale), undefined);
  const external = parseReadmePayload({ ...p, html_url: "https://ev.il/blobs/README.md" }, repo);
  assert.equal(external.branch, null);
  const inferred = parseReadmePayload(p, repo);
  assert.equal(inferred.branch, "release/v1");
});

test("safe relative and absolute links point to verified same-project branch files", () => {
  const doc = parseReadmePayload(payload("# x"), repo, "release/v1");
  const base = "https://github.com/test-owner/public.repo/blob/release/v1/";
  assert.equal(safeReadmeHref("./guide.md", doc), base + ".github/guide.md");
  assert.equal(safeReadmeHref("../docs/getting-started.md#setup", doc), base + "docs/getting-started.md#setup");
  assert.equal(safeReadmeHref("guides/hello%20world.md", doc), base + ".github/guides/hello%20world.md");
  assert.equal(safeReadmeHref("#about", doc), base + ".github/README.md#about");
  assert.equal(safeReadmeHref(base + "a.md", doc), base + "a.md");
  for (const bad of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:text/html,evil", "//evil.example/a", "/private", "../../secret", "%2e%2e/%2e%2e/secret", "x%2fy", "x%5cy", "x%25y", "https://evil.example/file", "https://github.com.evil.example/file", "http://github.com/test-owner/public.repo", "https://github.com/test-owner/other/blob/main/private.md", "https://github.com/test-owner/public.repo/blob/main/a.md", "https://github.com/test-owner/public.repo/releases/latest/download/file", "https://github.com/test-owner/public.repo/blob/release/v1/a.md?tracking=1", "x?redirect=https://evil.example", "x\\..\\x"]) {
    assert.equal(safeReadmeHref(bad, doc), undefined, bad);
  }
});

test("invalid content and oversized documents fail closed", () => {
  const p = payload("x");
  for (const changed of [{ ...p, encoding: "none" }, { ...p, content: "%%%=" }, { ...p, size: 0 }, { ...p, path: "../README.md" }, { ...p, content: "//8=" , size: 2 }]) {
    assert.throws(() => parseReadmePayload(changed, repo), expectCode("invalid-response"));
  }
  assert.throws(() => parseReadmePayload({ ...p, size: MAX_MARKDOWN_BYTES + 1 }, repo), expectCode("too-large"));
  const atLimit = parseReadmePayload(payload("a".repeat(MAX_MARKDOWN_BYTES)), repo);
  assert.equal(atLimit.markdown.length, MAX_MARKDOWN_BYTES);
});

test("single unauthenticated GET targets public GitHub API without redirect/referrer/credentials", async () => {
  const signal = new AbortController().signal;
  let calls = 0;
  const mocked = (async (url, init) => {
    calls++;
    assert.equal(url, readmeApiUrl(repo));
    assert.equal(init?.method, "GET");
    assert.equal(init?.credentials, "omit");
    assert.equal(init?.redirect, "error");
    assert.equal(init?.referrerPolicy, "no-referrer");
    assert.equal(init?.signal, signal);
    assert.equal(new Headers(init?.headers).has("Authorization"), false);
    return Response.json(payload("# test"));
  }) as typeof fetch;
  const doc = await fetchPublicReadme(repo, "release/v1", signal, mocked);
  assert.equal(doc.markdown, "# test");
  assert.equal(calls, 1);
});

test("rate limits, missing README, unsupported response and stream size are explicit failures", async () => {
  const signal = new AbortController().signal;
  for (const [status, code] of [[403, "rate-limit"], [429, "rate-limit"], [404, "not-found"], [500, "network"]] as const) {
    await assert.rejects(() => fetchPublicReadme(repo, undefined, signal, async () => new Response(null, { status })), expectCode(code));
  }
  await assert.rejects(() => fetchPublicReadme(repo, undefined, signal, async () => new Response("html", { headers: { "content-type": "text/html" } })), expectCode("invalid-response"));
  let cancelled = false;
  const stream = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(MAX_JSON_BYTES + 1)); },
    cancel() { cancelled = true; },
  });
  await assert.rejects(() => fetchPublicReadme(repo, undefined, signal, async () => new Response(stream, { headers: { "content-type": "application/json" } })), expectCode("too-large"));
  assert.equal(cancelled, true);
});
