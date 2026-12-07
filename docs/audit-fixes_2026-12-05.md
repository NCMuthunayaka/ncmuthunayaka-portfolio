# Audit remediation — 5 December 2026

Historical snapshot: the account blockers and check counts below describe 5 December. See [current launch decisions](current-launch-decisions.md) for the subsequent verified Groq smoke test, owner access, two-project publication, browser CORS results and current verification. Those results supersede the corresponding blocked entries here; deployment remains deferred.

The previous report counted 31 DONE checks out of 86 in-scope checks: **36.0%**, not the printed 0.0%. This ratio measures verified audit checks, not code volume. The historical report is retained; it is not updated to claim unexecuted acceptance tests pass.

The owner now requests remediation and selected **Groq** for the source-grounded assistant. Render setup/deployment is explicitly deferred. Earlier résumé/blog/screenshot publication constraints remain in force.

## Implementation changes

- Backend allowlists published profile/project/post/FAQ fields, chunks them, ranks up to four results, and optionally calls Groq. Sources are attached by the server; model URLs are discarded. Missing credentials, timeouts, provider errors and truncated generation fall back to matching public evidence. Unrelated questions do not trigger a provider call. Existing request/IP/daily caps remain in front of generation.
- Config: `ENABLE_GENERATION=true`, `GROQ_MODEL` (an available model in your account), `GROQ_API_KEY` privately in the backend environment. Never put the key in a VITE variable or source file. Without configuration the API runs in retrieval-only mode. A real provider call still needs private configuration and verification.
- Request endpoint and token-limit parameter were checked against the official [Groq API reference](https://console.groq.com/docs/api-reference). This documentation check does not replace a live account test.
- CMS arrays/links normalized, request cancellation and retry added, outage separated from missing-page state, error boundary added. Identity/intro render from CMS in header/footer; home explains empty featured work. Request résumé retained.
- Assistant accepts common recruiter question aliases and invalidates stale displayed results when loaded source content changes. Current published sources remain the authority; draft content is not used as public evidence.
- Rich-text list rendering moved to Portable Text, supporting numbered/nested lists. Metrics now render on cards when supplied. Mobile guide becomes a compact button. Navigation uses aria-current and larger touch targets.
- Studio add/edit shortcuts now use document lists and the standard Create action, avoiding reuse of a fixed document ID. Project reordering remains a separate menu item.
- Lint, checked JSDoc guide contracts, CI, current-route SEO validation, and populated-content browser regression fixtures added. Fixture tests verify rendering, not live CMS membership or publication.

## Local setup and account-dependent work

1. Sanity: authenticate CLI with the owner account (`cd studio; npx sanity login`). Add `http://localhost:5173` and `http://127.0.0.1:5173` to the project's CORS origins, without credentials for public reads. Studio login origins are separate. CLI authentication/network checks in this session did not establish owner access.
2. Review/import local project drafts without replacement; approve contribution text before publishing. A zero-project published dataset cannot be fixed by inventing authorship or treating draft files as live content.
3. Run the backend with `SANITY_PROJECT_ID=3ki1lb0f`, `SANITY_DATASET=production` and the private Groq settings. Set frontend `VITE_API_URL=http://localhost:5000` for local API use, and rebuild/restart frontend.
4. Render remains deferred. Later configure exact production origin, API URL, CORS, webhook and durable limiter storage before enabling paid/public generation. SQLite on ephemeral storage is not a distributed durable limit.

## Rollback procedure

Before release, commit reviewed changes and record the deployed commit. Roll back frontend and backend together to that commit using the hosting service's deploy history; restore matching environment configuration. Sanity content is independent: restore/review the relevant document revision and republish, or unpublish it; then rebuild metadata. Never restore a private résumé or unapproved content from a blanket dataset import. No production rollback has been exercised because deployment is deferred.

## Remaining verification

Real Groq generation, live editor create/publish/unpublish/reorder/role checks, verified project evidence, production deployment/webhooks, real-device Safari/Firefox, complete screen-reader review and disk/multi-instance durability cannot be claimed complete from unit/fixture tests. Type checking currently covers explicit guide/data contracts, not every legacy JSX component. Dependency advisory results and successful checks are reported in the final handoff; no percentage is increased by assumption.

## Verified checks on 5 December

- Frontend lint, guide-contract type checking and 8 unit tests passed.
- Backend: 24 unit tests passed, including provider fallback, retrieval bounds, safe unexpected-error responses and limiter persistence across separate processes on the same disk.
- Updated Flask to 3.1.3 and Flask-CORS to 6.0.2 following the Python audit; all 24 tests passed again and the requirements audit reported no known vulnerabilities.
- Offline frontend compile and metadata/indexing checks passed for 9 generated routes. This output is explicitly not a release artifact.
- Sanity Studio production build passed again with the final dependency set and corrected add/edit menus.
- Chrome fixture regression passed 30 route/viewport combinations, project filters, metrics, nested ordered lists, availability questions, CMS outage/retry and Escape behavior. One earlier attempt lost its local server connection; the isolated-port rerun passed.
- Expanded browser regression also passed successful assistant API answers, quota fallback and malformed-response fallback. These exercise mocked HTTP responses, not the Groq account.
- Frontend online npm audit reported zero vulnerabilities after patching cross-spawn. Studio's compatible updates and ws 8.23.1 override reduced its final audit to 16 advisories (4 high, 12 moderate); it is not security-cleared. The remaining tar/minimatch/CLI chains require broader compatibility work; see `audit-reports/studio-dependencies_2026-12-05.json`. No forced Sanity major-version replacement was applied.

## Completion status

| State | Work |
|---|---|
| Implemented and locally checked | Groq request/fallback code; public corpus/chunk ranking; metrics; CMS normalization/retry; nested lists; API error handling; lint/type-check commands; browser runner; dynamic SEO checker; CI definition |
| Partial | Full JSX typing; complete accessibility/device coverage; live-content SEO; Studio dependency remediation; production-grade durable rate limiting; CI execution on GitHub |
| Blocked on configuration or content | Private Groq key/model and real provider smoke test; Sanity owner/CORS access and editor acceptance; approved project evidence and publication; final public origin/share image |
| Deferred by owner | Render deployment, production webhook/rollback verification, screenshots, launch article and public résumé file |

No new completion percentage is asserted: the original checklist included Gemini exclusions, and the owner has now selected Groq. Re-score the checklist after the account and release gates are verified rather than counting mocked tests as live acceptance.
