import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ReadmeMarkdown } from "../components/ReadmeViewer";
import type { ReadmeDocument } from "../lib/readme";

const document: ReadmeDocument = {
  repo: "test-owner/public.repo",
  branch: "main",
  path: "README.md",
  sourceUrl: "https://github.com/test-owner/public.repo/blob/main/README.md",
  markdown: [
    "# A public README",
    '',
    '[Guide](./docs/guide.md) [Danger](javascript:alert%281%29) [Offsite](https://evil.example/page)',
    '',
    '![Tracking pixel](https://evil.example/pixel.png)',
    '',
    '<img src="https://evil.example/html-pixel.png" onerror="alert(1)">',
    '<script>window.bad = true</script>',
    '',
    '| Name | Value |',
    '| ---- | ----- |',
    '| A | B |',
    '',
    '- [x] done',
    '',
    '```sh',
    'echo "display only"',
    '```',
  ].join("\n"),
};

test("actual Markdown renderer keeps formatting but never renders remote images or dangerous links", () => {
  const html = renderToStaticMarkup(<ReadmeMarkdown document={document} />);
  assert.match(html, /<h3>A public README<\/h3>/);
  assert.doesNotMatch(html, /<h[12](?:\s|>)/);
  assert.match(html, /href="https:\/\/github\.com\/test-owner\/public\.repo\/blob\/main\/docs\/guide\.md"/);
  assert.match(html, /<table>/);
  assert.match(html, /Image omitted: Tracking pixel/);
  assert.match(html, /<input[^>]*disabled=""/);
  assert.match(html, /echo/);
  assert.doesNotMatch(html, /<img|<script|<iframe|javascript:|onerror=|href="https:\/\/evil\.example|src="https:\/\/evil\.example/i);
});
