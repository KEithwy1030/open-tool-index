# SEO / AEO / GEO release checklist

Audit scope: Next.js static export of the private Open Tool Index repository, not a live website. Date: 28 December 2026. No ranking, indexation, citation or rich-result guarantee. Mark live gates only after explicit public approval and real deployment.

## Primary guidance

- [Google Search: AI features optimization](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) — prioritize useful, original, crawlable content and sound technical SEO; Google does not use llms.txt or require special AI markup. The agent index is a convenience for other clients, not an SEO trick.
- [Google crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [XML sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [search appearance](https://developers.google.com/search/docs/appearance).
- [Google BreadcrumbList guidance](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb), [SoftwareApplication guidance](https://developers.google.com/search/docs/appearance/structured-data/software-app): use only truthful, visible data. Stars are repository popularity, not review ratings. Do not invent prices, ratings, reviews, platforms, or rich-result eligibility.
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports), [llms.txt proposal](https://llmstxt.org/), [official GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

## SEO technical checklist

| Rule | State | Evidence / action |
|---|---|---|
| Crawlable HTML, no JS-required listing core | PASS | 55 required pages exported as static HTML; titles, tool facts, category previews and official links in source. |
| Unique concise descriptive titles | PASS | 55 unique nonempty titles, checked against sitemap. |
| Unique useful descriptions | PASS | 55 unique nonempty descriptions, from actual category counts and tool summaries. |
| One page-level H1 and English language | PASS | Static audit verified exactly one H1 and lang=en across all 55 pages; third-party README headings demoted beneath tool page title. |
| Canonical / duplicate path control | PASS locally | Each listed route has one absolute canonical matching site path. Project basePath and trailing slash verified, no alternate duplicate category HTML in Next export. |
| Sitemap contains real build output | PASS locally | 55 exact canonical routes in XML. All tool profile, category and policy routes exist. |
| Internal links and asset paths | PASS locally | All static local link/asset targets resolve in export. If category grows beyond 10 records, an accessible collapsed alphabetical link index links every profile independently of JS pagination. |
| External citation links | PASS locally | Official source and product URL with descriptive labels; no affiliate/trackers; snapshots verified from GitHub. Link validity, archive/rename changes are periodically reviewed. |
| Mobile usability and responsive display | PASS (sampled Chromium) | 242 reflow assertions, 67 axe scans, keyboard/search and text-spacing tests passed. See [UI/UX](qa-ui-ux.md). Accessibility evidence does not prove search ranking. |
| Open Graph & share metadata | PASS/PARTIAL | Next metadata has site/title/description; no claim that platform previews work until public deployment. No fabricated social images. |
| Structured data, evidence-safe | PASS locally | 43 valid JSON-LD WebSite/BreadcrumbList blocks. Visible navigation matches schema; malicious closing-script string tested and safely escaped. No invented aggregate ratings/offers. |
| Page weight and progressive loading | PASS/PARTIAL | Changed home global search to fetch the official local catalog on demand instead of serializing all records. No remote fonts or analytics. Static CDN-ready export; Core Web Vitals and real network latency still require deployed measurement. |
| HTTPS, HTTP 200, canonical redirect, indexability | BLOCKED | Private; no public Pages deployment or Search Console verification. Verify final origin and fetch responses upon launch. |
| robots.txt and crawler directives | PARTIAL | Export Next pages emit index/follow. Project sites are at a subpath; root-origin robots.txt is controlled by account site, and a subpath file cannot replace it. Check actual host robots policy after publish. |
| Sitemap submission / Google Search Console | BLOCKED | Submit only real deployed sitemap to verified site property. No current indexing claim. |

## Answer / generative engine checklist

| Rule | State | Evidence / action |
|---|---|---|
| Clear what/who/how and categories | PASS | Home explains directory purpose, rankings and submissions in human-readable Q&A. About/editorial pages clarify independence and verification. |
| Machine-readable entries with official evidence | PASS | catalog.json contains every listing, canonical source, factual summary, tags and source-check date; separate metadata JSON has actual known/stale/unavailable counts. |
| Answerable task-oriented search | PASS locally | Source matching by name, tags, use case, category and interface; pages for all categories; pagination preserves entire result set in unit tests. |
| Transparent scoring | PASS | Home top-three by stars then forks; stale/unknown count status visible, not conflated with quality or ratings; category sort/name option. |
| Agent discovery index | PASS locally | llms.txt links structured catalog, ranking metadata, categories and trust docs. Not an official search indexing protocol or promise of inclusion. |
| Original vs third-party content | PASS/PARTIAL | Static original summaries provide factual discovery info. README preview dynamically fetches public source only, clearly attributed, bounded and sanitized; not indexed as our own copied text. Maintainers still review source quality and license. |
| Trust, attribution and privacy | PASS locally | Real sources/date, editorial standards, legal and security notices and license scope, no fake reviews, no hidden rank signals. |
| Accessibility to crawling/agents | PARTIAL | Semantic links and headings, no required login after public release. Confirm live robots and content discovery after public release. |
| AI citations and answer coverage | BLOCKED | Site is private; no observed AI citation/visibility data. After launch, record reproducible tests of 20 high-intent questions, engine, date, actual cited URL and outcome. Never claim a generated ranking as a measured signal. |
| Ongoing accuracy | READY, NOT ACTIVE | Deployment template refreshes GitHub counts on main merge and daily; contributions trigger rebuild. No auto-deploy runs until workflow permission and public approval. |

## Execution
```sh
python3 scripts/build.py --check
cd web && npm run build && cd ..
python3 scripts/verify_web_export.py
python3 scripts/audit_web_seo.py
```
Actual export audit: **55 canonical pages / 55 distinct titles / 55 distinct descriptions / 43 valid structured-data blocks**, 32 tool details, all local URLs and asset targets present. Any violation of these automated rules fails the CI/pre-deployment gate. Website remains private; indexability, search performance, rich results, AI citation frequency and public crawl tests are not run.
