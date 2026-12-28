# Editorial UI, UX and trust research

28 December 2026 — design iteration 2.

## References and design decisions
- [The Gentlewoman Library](https://thegentlewoman.co.uk/library): an editorial archive presents a clear masthead, differentiated entry hierarchy and deliberate whitespace rather than a visually monotonous card wall. Use an independent paper/ink design, refined serif headlines, numbered sections and restrained brass details. No name, brand, typography asset, photograph or layout copied.
- [Design Systems Surf](https://designsystems.surf/design-systems): real directories benefit from global search and consistent taxonomy. Offer category quick-jump, task text search, interface filtering, grid/list switch and standalone category pages. Keep navigation available even while filtering.
- [UK Ministry of Justice filter guidance](https://design-patterns.service.justice.gov.uk/components/filter/): make filters obvious and allow reset; announce counts. Search, submit and external-provider links have distinguishable purposes.
- [Home Office layout and typography guidance](https://design.homeoffice.gov.uk/accessibility/page-structure/layout-typography): use semantic heading structure, readable body text, responsive layout and avoid content that disappears at larger text sizes.
- [W3C keyboard criterion](https://www.w3.org/WAI/WCAG21/Understanding/keyboard), [focus appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance) and [animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions): use standard interactive elements, visible focus and reduced-motion support. Do not rely on reveal animation to display essential content. No WCAG compliance claim without comprehensive real browser/assistive technology verification.

## Visual system
Paper, deep forest and muted brass with high-contrast foregrounds. Serif display hierarchy with system sans for descriptions, labels and controls; no remote font loading or tracking. Responsive editorial grids, persistent category navigation, a useful read-progress indicator, deliberate button states, subtle motion and no heavy libraries. All tool data remains present in static HTML even when JavaScript is disabled.

## Submission and update loop
Visitors can browse immediately and prepare a suggestion through a local-only form. The form does not submit or create accounts. It produces an editable draft and a GitHub issue link; the visitor reviews and submits there. Maintainer checks affiliation, official evidence and entry shape. A PR adds one catalog JSON record; generation creates all derived views. CI must reject malformed or stale output. After merge, the Pages workflow builds and deploys the same catalog. No direct public main writes or paid placement. Workflow templates and private preview are not a deployed service.

## Privacy and policies
[GitHub Pages data collection](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) documents IP logging by the hosting provider. We intentionally implement no application telemetry, persistent browsing storage or cookies, and no remote fonts. The policy pages disclose third-party and GitHub contributions. MIT code license is separated from original CC0 catalog metadata; [MIT](https://opensource.org/license/mit) and [CC0](https://creativecommons.org/publicdomain/zero/1.0/legalcode) sources apply only to project materials, not linked products. Terms are project-specific drafts for owner review, not legal certification or legal advice.

## QA gates
Check every generated link, all existing listings, all category routes, all legal routes, dynamic listing additions, zero duplicate anchors, invalid input, and deterministic output. Test search/filter/reset, view toggle, submission draft/COPY flow, keyboard navigation, motion preference, and real responsive rendering before public release. Record test limitations rather than claiming unexecuted checks passed.

## Next.js directory revision
The owner requested compact top-three category previews by observed GitHub stars with fork/name tie-breaks, dedicated static category and detail routes, pagination and a public README preview. User-facing ranking is popularity only; unknown counts are unranked. See [web architecture](web-app.md).
