# Release and repository controls

## Private review stage
The repository is private. The landing page is generated from `entries/*.json` into `docs/index.html`; it is not deployed. View it locally with:
```sh
python3 scripts/build.py
python3 -m http.server 8000 --directory docs
```
Open http://localhost:8000. Tests: `python3 scripts/build.py --check`, `python3 -m unittest discover -s tests -v`, `node --check docs/editorial.js`.

## CI/CD and main protection after public approval
Actual workflow templates are in `automation/`. They are **not active workflows yet**. A GitHub token with workflow write permission, or a user-authorized web workflow editor, is needed to install them into `.github/workflows/`. Do not obtain extra credentials without owner permission. All action versions are pinned to verified upstream SHAs. Build jobs are read-only; the deploy job gets Pages-specific write/OIDC only. Workflows never use pull_request_target, third-party secrets or untrusted shell interpolation. Private builds are intentionally local to avoid paid Actions minutes. No network access in catalog validation.

1. After explicit owner approval, make repository public. Install CI and Pages workflow files. Confirm CI status from a real PR.
2. Configure GitHub Pages to use GitHub Actions. A separate platform-supported fallback is branch publishing from main /docs: the committed generated site redeploys on main pushes, although this does not install the validation workflow or regenerate stale files. Set repository variable `PAGES_ENABLED=true` only after owner approves public launch. Run workflow once. Check public page and all listings and policy routes; subsequent main pushes deploy automatically. On every main push the workflow regenerates and deploys all static listing, category and policy pages from entries/*.json. In CI, stale committed generated files cause failure rather than being silently omitted. Contributors run the generator before merging; maintainers can do it for issue submissions. The build publishes only the site allowlist, not repository strategy or operational files.
3. Apply `automation/main-protection.json` to main once the required catalog-validation check actually exists. This requires an independent maintainer reviewer; do not fabricate approvals. Require PR, strict up-to-date checks, resolved conversations and squash-only/linear history, no force push or deletion, and enforce on admins. A sole owner must arrange a real second reviewer or explicitly choose a different approval count. Verify settings readback.
4. Enable repository auto-merge only alongside enforced required checks and human review. This is not GitHub's native merge queue. Native merge queue is available on public organization-owned repositories and private organizations on Enterprise Cloud, not this personal repository. The CI listens to merge_group for future migration if needed. No organization transfer, paid plan or public release without authorization.

## Sources
- [Public/private feature availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Native merge queue eligibility](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue)
- [Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Next.js successor
The active candidate web application is `web/`, not the earlier plain-HTML homepage. Run the reproducible local commands in [web-app.md](web-app.md). The updated Pages workflow template builds and uploads `web/out`, refreshes public GitHub statistics on main changes and daily, and remains inactive while private. Branch-publishing `docs/` would serve the old HTML, not this Next.js application; use the updated Actions flow for the full candidate.
