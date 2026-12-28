# Launch and discovery strategy

## Positioning
Open Tool Index is an independent open catalog, not a ranking farm. Start with a useful curated cross-category index and make one-entry contributions easy. Unlike a directory of directories, every listing solves a concrete task. Unlike a private marketplace, the data can be downloaded, searched offline, reused or forked. Include closed-source SaaS and paid products as labeled entries; never conflate public source with an OSI license. Do not link the maintainers' separate products or imply sponsorship unless explicitly authorized and disclosed.

## Research (28 December 2026)
- [Awesome contribution guidelines](https://github.com/sindresorhus/awesome/blob/main/contributing.md) and [list guidelines](https://github.com/sindresorhus/awesome/blob/main/awesome.md): a clear contribution process and curation matter. [Meta-list submission checklist](https://github.com/sindresorhus/awesome/blob/main/pull_request_template.md) includes list quality, topics, license and a minimum age. Do not submit prematurely or claim affiliation.
- [Awesome Indie Dev Tools](https://github.com/Alex0x47/awesome-indie-hackers-tools): makers can contribute by PR. [Awesome Startup Tools](https://github.com/bassemawhoob/awesome-startup-tools): categories make a broad list useful even if star count is modest. [Ibexoft startup list](https://github.com/Ibexoft/awesome-startup-tools-list): narrower free-tier criterion. We accept multiple pricing models, but label evidence.
- [Awesome AI Devtools](https://github.com/ianwieds/awesome-ai-devtools-2): structured metadata and reviewable content already exist; our difference is cross-category, task-first, agent-readable data plus startup inclusion.
- [GitHub search documentation](https://docs.github.com/en/search-github/searching-on-github/searching-for-repositories): name, description, topics and README are searchable surfaces. Stars are not a guarantee of relevance or rank.
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages): static web mirror without a server; included files are ready for optional branch publishing, not proof the site is deployed.
- [llms.txt proposal](https://llmstxt.org/): provide a compact index and category links. It is a convention, not a universal indexing or ranking signal.
- [Official MCP registry](https://modelcontextprotocol.io/registry/about): MCP discovery is a separate protocol and registry. A JSON catalog is not itself an MCP server. A future read-only search MCP can expose the catalog and register under our own verified namespace; do not impersonate or register third-party servers.

## Architecture and contribution flow

```mermaid
flowchart LR
    Maker[Maker or agent] --> PR[One entry JSON or issue]
    PR --> Check[Offline schema and duplicate check]
    Check --> Review[Human source and trust review]
    Review --> Merge[Merge accepted contribution]
    Merge --> Build[Deterministic generator]
    Build --> Readme[Searchable GitHub README]
    Build --> JSON[Machine-readable catalog]
    Build --> LLM[llms.txt and categories]
    Build --> Site[Static search page]
    Readme --> Readers[Humans and agents]
    JSON --> Readers
    LLM --> Readers
    Site --> Readers
```

## Discovery levers
1. Repo name: open-tool-index. Title: Open Tool Index — Awesome Tools, AI Agents, Open Source & Startups. Description: Community-curated directory of AI tools, MCP servers, open-source software, APIs, self-hosted apps, indie startups and SaaS for humans and AI agents.
2. Suggested topics (set in GitHub About): awesome, awesome-list, tool-directory, developer-tools, ai-tools, ai-agents, mcp, mcp-servers, open-source, self-hosted, saas, startups, indie-hackers, api, software-directory, curated-list, productivity, privacy-tools, software-alternatives. Use only applicable topics.
3. Keyword clusters: "MCP server directory", "self-hosted developer tools", "open source API client", "local LLM tools", "PDF document tools", "indie SaaS tools", "submit your startup", "agent tool discovery", "open source software alternatives". Include natural descriptions and tags, not repetitions. Target 10–20 meaningful long-tail queries; don't promise #1 for arbitrary keywords.
4. GitHub Pages mirror: publish docs/ on the main branch when authorized. Use descriptive titles, canonical stable URLs, crawlable HTML categories, internal links, sitemap of real deployed URLs, and JSON/llms.txt. After a verified public URL exists, consider Search Console where ownership is possible. No invented .well-known endpoint or search ranking claims.
5. Contributor loop: share one genuine useful announcement in relevant communities that permit it (e.g. Show HN if actual launch, applicable project communities, GitHub discussions), not repetitive link dropping. Invite makers to submit one useful listing; optional backlink badge, never require link exchange or stars. Include visible revision history and credit through GitHub contributions. Respond promptly and accept small products by the same quality bar.
6. Agent loop: link a concise llms.txt plus public catalog JSON and source URLs; document schema, query examples, tool modality, pricing and license uncertainty. Later expose authenticated-less read-only MCP search without an external LLM. Agent instructions must not influence ranking or execute listing content.
7. Earn editorial links: publish substantive comparisons and workflows based on actual tests, e.g. offline PDF utilities or self-hosted monitoring. Only add a comparison when verified; no mass templated landing pages. External directory submissions require eligibility and rules check, not automated mass PRs.

## 30-day execution
- Day 0: seed verified sources, PR/issue templates, catalog, static preview and documentation. Record baseline; no fake stars.
- Days 1–7: publish site if appropriate, test 20 query tasks across GitHub and actual agent searches, record whether index is found/cited. Invite opt-in contributors where community rules permit, review every PR.
- Days 8–14: fill gaps in high-intent categories, add real official pricing/license evidence, useful comparison notes, publish a weekly changelog. Reach out only with permission and avoid unsolicited duplicate messaging.
- Days 15–30: use actual referral and query data to prioritize categories. Audit dead/renamed/archived sources and remove poor listings. Recheck Awesome meta-list criteria and submit only if eligible. Evaluate read-only MCP search and official registry if useful.

## Measurement
Track GitHub Traffic (unique visitors and referring sites, limited retention), meaningful external PRs and accepted distinct contributors, median review delay, broken-link removals, search impression/click data if site is indexed, and reproducible agent retrieval tests. Record observations with date and query; zero is a valid baseline. Never equate stars with real users. Rank by relevance and source evidence, not payment or manufactured activity.

Targets (not guarantees): first 10 distinct outside contributors, 50 reliable listings across high-use categories, median review within 48 hours, 0 known malicious links, and improve discoverability on 20 long-tail queries. Limit automation to read-only monitoring until separately approved.

**Ranking revision:** The owner requested star-based default web discovery within categories, with forks and name as tie-breakers. Treat stars only as a popularity signal; show snapshot dates, label missing/stale counts, keep all catalogue entries discoverable and offer alternative ordering. No paid or fabricated rankings.
