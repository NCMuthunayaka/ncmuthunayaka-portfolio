# Audit follow-up — 13 December 2026

This follow-up supplements the historical 4 December audit and the 7 December launch notes. It does not rescore the full launch checklist or claim production readiness.

## Implemented

- Assistant requests now clear both timers and invalidate their response handlers when the component unmounts or its loaded CMS content changes. An active-request reference also prevents duplicate submissions before React rerenders.
- Browser checks exercise the five-second wake message, fifteen-second abort/fallback, late responses, navigation cancellation, retry, removal of published evidence, cancellation during a CMS update, and CMS outage/recovery. CMS changes use fixtures; no live documents are modified.
- Citation validation rejects executable URLs, protocol-relative URLs, and slash/backslash paths that browsers could reinterpret as external destinations. Valid HTTP(S) citations and local project paths remain supported. Browser checks verify hostile article text remains text, unsafe article links are not clickable, and unsafe assistant citations are removed.
- The browser runner supports Chromium, Firefox and WebKit through `TEST_BROWSER`. Fixture tests block unmocked external network requests, including Google Fonts, to avoid network-dependent results.
- GitHub Actions now defines separate jobs for each browser engine and a Studio clean install, compatibility tests and build. The frontend CI build explicitly uses the offline smoke build, followed by generated-route metadata checks. CI does not publish content or deploy services.

## Verification in this session

| Check | Result |
|---|---|
| Frontend lint, all-source type checking, unit tests | Passed; 9 unit tests |
| Chromium 153.0.8010.12 fixture suites | Passed; assistant lifecycle checks, 30 route/viewport cases, 20 axe scans, hostile-content/citation checks |
| WebKit 27.2 fixture suites | Passed; same coverage as Chromium |
| Firefox | Not verified: installed Firefox 155 failed Playwright protocol negotiation before tests; matching-browser download stalled and was stopped |
| Studio compatibility tests | 2 passed |
| Studio production compilation | Passed with placeholder project configuration |
| Offline frontend build and metadata | Passed for 9 generated routes; noindex smoke artifact |
| CI workflow YAML | Parsed locally; browser matrix and Studio job checked |

Browser runs used explicitly selected installed binaries. CI installs browsers matching the locked Playwright version. These local results do not establish a successful GitHub-hosted run, clean-machine installs, downloaded-font layout, real Safari/iOS behavior, or complete manual accessibility acceptance. No backend code changed; its suite and live provider integration were not rerun in this session.

## Still open

Live browser-to-Flask-to-Sanity-to-Groq acceptance; real editor workflows and role restrictions; WhisperHive/WadaLink contribution approval and publication; approved FAQ/activity content; manual assistive-technology and device checks; matching Firefox verification; GitHub-hosted CI execution; final origin/share image; production durable rate limiting; deployment, webhooks and rollback verification. Deployment, screenshots, blog publication and public résumé remain deferred under the existing owner decisions.
