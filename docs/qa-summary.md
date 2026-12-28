# Engineering QA and release gate — 28 December 2026

| Gate | Result | Evidence |
|---|---|---|
| Catalog, build and integration | PASS locally | 32 listings; 29 actual public GitHub metadata snapshots; 55 static routes; all local links/assets resolved. |
| UI/UX and responsive | PASS for sampled Chromium checks; PARTIAL overall | 242 reflow assertions (22 viewport widths on six key routes, all 55 at narrow and desktop), 67 automated axe scans with zero final violations; keyboard/filter/pagination/readme and text-spacing checks. 11 contrast pairs. [Rulebook](qa-ui-ux.md). |
| SEO, AEO, GEO | PASS locally; BLOCKED live | 55 unique titles/descriptions/canonicals; 43 valid JSON-LD blocks; sitemap, source links, JSON catalog and llms.txt; no claim of public indexing or AI citations. [Checklist](qa-seo-aeo-geo.md). |
| Security | PASS for local controls; PARTIAL overall | Malformed host/URL, unsafe Markdown, stream bounds, sanitized metadata and submission safety regression tests; 0 npm-reported production/development vulnerabilities. [Checklist](qa-security.md). |
| Functional testing | PASS local | 14 Python, 16 Node, submission JS, TypeScript and Next build; eight browser tests passed together in the final 50.7-second run. Real unauthenticated README fetch verified. |
| Production readiness | NOT READY TO PUBLISH AUTOMATICALLY | Private by owner instruction, active GitHub workflows await permission, Pages origin/cert/headers/cache/CSP and actual CI not verified. Separate Firefox/WebKit, screen-reader and real-device QA remain open. |

## Concrete defects found and fixed
- Baseline mobile heading punctuation mismatched accessible name; made decorative punctuation aria-hidden.
- Axe flagged logo accessible-name mismatch; removed conflicting label and preserved visible name, retested full browser suite.
- Baseline missing arrow glyphs in headless browser; replaced with supported simple directional arrows.
- Source resilience: narrow layout wrapping/min-width and touch targets, contrast and keyboard/live status/heading semantics.
- Home was serializing all catalog data for a client search; moved to bounded on-demand same-origin JSON request. Measured zero catalog requests before typing and exactly one after search began.
- Browser-normalized numeric/private URL ambiguity, disabled-assert validation, symlinks and oversized entry files, stale metadata on confirmed privacy/archive/identity changes, unvalidated snapshot fields, unbounded search response, and oversized submission URL fixed. No README scripts/images/unsafe links execute; actual renderer regression passed.
- Added crawlable full-name index for categories above first-page capacity, descriptive FAQ content, canonical per-route structured metadata, truthful source breadcrumbs, static export verification and dedicated SEO audit.
