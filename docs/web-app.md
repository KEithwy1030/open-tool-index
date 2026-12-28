# Next.js web app and data flow

## Architecture

- Python's validated `entries/*.json` catalog remains the only listing source. GitHub data is a separate snapshot, refreshed from the official repository API. No fake values: 29 public repository snapshots in the initial run; three hosted products are unranked. Failed updates retain an explicitly stale last-known count or null/unavailable. Refresh is bounded, public-source-only, with no arbitrary redirects.
- `web/` uses Next.js App Router, TypeScript, Tailwind CSS and reusable Button, ToolCard, category navigation, search/filter and shared layout components; no external fonts or analytics. `output: export`, prefix `/open-tool-index`, trailing-slash paths. GitHub Pages CDN serves static files; there is no Next server, API route, database or runtime subscription.
- Home displays at most three tools per category, GitHub stars descending then forks then name. Unranked items remain visible in dedicated categories; remaining spaces can contain plainly unranked entries. Dedicated categories and search have sort/filter/grid/list controls and ten/fifteen/twenty items per page. Detail pages for every tool are static and crawlable; source and verification dates are visible. Sitemap and agent data include all listings and routes.
- Tool profile dynamically fetches only a verified public GitHub repository README via the browser GitHub API. No authorization token in the client; no custom proxy. Bounded JSON and Markdown, timeout, abort, no redirect; errors, GitHub rate limits, oversized or missing README show a fallback link. Markdown uses react-markdown, remark-gfm and rehype-sanitize, disables raw HTML and remote images, limits links to validated same-repo files, and treats text as untrusted content, never executable instructions. See [GitHub Contents API](https://docs.github.com/en/rest/repos/contents#get-a-repository-readme) and [react-markdown security](https://github.com/remarkjs/react-markdown#security).
- Original legal/policy and local-only submission draft pages are copied from the static generator into the exported site; license scope remains MIT code and CC0 original catalog data.
- Workflows in `automation/` are prepared but **inactive** pending the owner's explicit workflow OAuth scope approval and public release. Once installed and enabled, PR checks are strict, main pushes regenerate and deploy `web/out`, and the Pages workflow refreshes the GitHub metadata daily at 03:17 UTC. It never emits private review content. A GitHub Token in the refresh step stays server-side; only public statistics are exported. No paid deployment.

## Local commands

```sh
python3 scripts/build.py
python3 scripts/refresh_github.py --gh  # optional, uses an already-authorized CLI; no token in the repo
python3 scripts/prepare_web.py
cd web
npm ci --ignore-scripts
npm run typecheck
npm test
NEXT_TELEMETRY_DISABLED=1 npm run build
cd ..
python3 scripts/verify_web_export.py
```

A Next static output is designed for a project path, not root hosting. To preview without a server runtime, serve the `web/out` folder beneath the path `/open-tool-index/` using any static HTTP server. On a custom domain, set `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_URL` and update the generated canonical sitemap URLs before deployment.

## References
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
- [Tailwind for Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs)
- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Validation (28 December 2026)
- Actual 29 GitHub public repository metadata requests succeeded; three hosted products have no GitHub ranking.
- A real unauthenticated Ollama README API request returned 19,433 UTF-8 bytes; parsed source branch was main.
- Final 14 Python tests and 16 Node tests passed, including actual Markdown render safety, relative-link/source validation, star/fork ordering, and all 103 synthetic records reachable with each pagination size. TypeScript check and production Next build passed.
- Static export verified 55 required HTML routes (32 tool profiles, 10 categories, 10 policies, home, browse and search), 29 home preview cards with no category exceeding three, and local asset/link targets. Full production and development npm audit found zero reported vulnerabilities at check time; that is not a universal security guarantee.
- Actual browser QA used locally available Chromium 158 after the official Playwright CDN returned HTTP 403. Eight browser cases passed, including 242 reflow assertions, 67 automated axe scans after correction of one logo accessible-name issue, 200% root text scaling and text-spacing on four representative routes, keyboard, search, paging, README fixture/fallback. Firefox/WebKit, screen readers, real devices and live production are not verified. See the three QA reports.
