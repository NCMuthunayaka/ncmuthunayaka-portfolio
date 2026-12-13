# AI Engineering Portfolio

Updated 7 December 2026. See [current verification and launch decisions](docs/current-launch-decisions.md), [historical audit remediation](docs/audit-fixes_2026-12-05.md) and [CMS and release guide](docs/cms-release-guide.md). Render deployment is deferred by the owner.

The project has three independently deployable applications:

- `frontend/` — React + Vite frontend
- `backend/` — Flask backend
- `studio/` — authenticated Sanity editor

## Run locally

Frontend:

```bash
npm run install:frontend
npm run dev
```

Backend, in another terminal:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Build frontend

```bash
npm run build
```

The production files are generated in `frontend/dist`.

## Deploy to Render

Use the root `render.yaml` as a Blueprint. It creates:

1. `portfolio-web` as a static site
2. `portfolio-api` as a Python web service

After the API URL is created, set `FRONTEND_ORIGIN` on `portfolio-api` to the deployed frontend URL. The API exposes `/health` and `/api/ask`. It retrieves allowlisted published profile, project, article and approved FAQ fields. Optional Groq generation is enabled only when the three provider settings below are configured. Without them, source-linked retrieval and browser quick answers still work.

Backend environment variables:

- `PORT` — Render supplies the service port.
- `FRONTEND_ORIGIN` — the exact frontend origin allowed by CORS.
- `SANITY_PROJECT_ID`, `SANITY_DATASET` — public CMS source; no read token.
- `PER_IP_LIMIT`, `DAILY_REQUEST_CAP` — default 10/minute per address and 200/day globally.
- `RATE_LIMIT_DB` — optional SQLite location; default `backend/.rate-limits.sqlite3` regardless of working directory.
- `TRUST_PROXY` — leave false unless the hosting proxy is verified to overwrite the forwarded address. Limits then use the rightmost forwarded address. Otherwise clients share the proxy address limit.
- `ENABLE_GENERATION` — `true` to enable configured Groq generation; defaults to `false`.
- `GROQ_API_KEY` — private backend-only key; never a `VITE_` setting.
- `GROQ_MODEL` — an available model ID from your Groq account; no model or free-quota availability is assumed.

Frontend variables: `VITE_SANITY_PROJECT_ID`, `VITE_SANITY_DATASET`, `VITE_API_URL`, `SITE_URL`, optional `OG_IMAGE_URL`. Copy `frontend/.env.example` to `frontend/.env.local` for local configuration. `SITE_URL` must be the production origin. Without it builds intentionally discourage indexing and emit an empty sitemap. An explicitly configured but unavailable CMS fails the SEO build instead of publishing stale fallback pages.

Studio variables: `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET`. Copy `studio/.env.example` to `studio/.env`, then run `npm --prefix studio install` and `npm --prefix studio run dev`. These IDs are not credentials. Studio editing uses Sanity login and project membership.

Studio dependency checks: use Node 24, run `npm --prefix studio test` for the scoped CLI dependency compatibility checks, `npm --prefix studio run build` for compilation, and `npm --prefix studio audit` for current advisories. The minimatch/tar overrides address CLI dependency advisories; retain the compatibility tests when updating them. See the dated verification record for results and remaining live-editor checks.

Backend variables must be exported in the shell or configured by the hosting service; Flask does not automatically load the example file. On Windows, save local settings as plain `NAME=value` lines in the Git-ignored `backend/.env`, then run `powershell -NoProfile -File scripts/start-backend.ps1`. Existing process environment settings take precedence. Alternatively, export settings and run `backend/.venv/Scripts/python.exe backend/app.py`; use Gunicorn on Render/Linux.

Run `backend/.venv/Scripts/python.exe scripts/check-groq.py` to check local Groq authentication and make one small generation request using public sample facts. It never prints the key or provider error body. If no model is configured, it tries an available chat model from its explicit candidate list and saves that model ID to the existing local environment file only after successful generation. This check can incur provider usage and does not verify live Sanity retrieval or certify answer accuracy. Keep credentials out of chat, frontend variables, tracked files and reports.

Content refresh: browser refreshes published data every minute; the API caches its public corpus for 10 minutes. Expired cache is discarded on CMS failure. Displayed browser answers are invalidated when loaded content changes. FAQ/quick answers also work when the API sleeps. SQLite counters survive process restarts on the same disk, but ephemeral disk replacement/redeploy resets them; multiple instances need a shared durable limiter before enabling paid public generation. Five-second provider timeout, failures and truncated responses fall back to retrieved evidence; citations always come from the server's source records.

The build generates per-route metadata, `sitemap.xml`, and `robots.txt`. It does not server-render article bodies. Existing SPA rewrites support direct links.

Generation response safeguards: the backend reads at most 64 KiB plus one byte to detect oversized provider responses. Oversized responses, broken HTTP responses, malformed JSON, and incomplete completions use retrieved public evidence instead. Completed answers must fit both 150 whitespace-separated words and 1,800 characters before URL replacement. Longer answers are rejected rather than sliced, preserving caveats and team attribution in accepted answers. These checks limit response size and preserve fallback behavior; they do not verify the factual accuracy of generated text. Backend regression tests use mocked provider responses and make no paid generation requests.

Checks: `npm run check`, `npm run build`, `node scripts/seo-check.mjs`, and the backend command below. Type checking covers every source JS/JSX module, with shared CMS and assistant-result contracts and strict null checks. Legacy parameters still permit implicit types; this is not complete runtime validation of CMS/provider JSON. Install browser tooling with `npm ci` and `npx playwright install chromium firefox webkit`, then run `npm run test:browser`; it starts and stops its own fixture server. Set `TEST_BROWSER` to `chromium` (default), `firefox`, or `webkit` to select the engine. In PowerShell, for example, run `$env:TEST_BROWSER = 'firefox'` before the test command. `BROWSER_EXECUTABLE` optionally selects a compatible binary for that engine; older binaries can fail Playwright protocol checks. Fixture runs block external network requests except the mocked CMS/API and local assets, so they do not verify downloaded web fonts. WebKit checks do not replace real Safari/iOS acceptance. Browser regression fixtures cover 30 route/viewport combinations, 20 axe accessibility scans, mobile Escape focus restoration, populated project/article, assistant API errors and outage flows without modifying the real dataset; they do not prove live CMS permissions. The separate `node scripts/accessibility-check.cjs` command expects the frontend running on port 5173. `npm run build:check` creates an offline, noindex smoke build; use the normal build with live CMS and site configuration for release.

For network-isolated verification, `npm run build:check` generates a noindex **offline smoke build** using local fallback content. This is not a production release artifact. Run the real build against Sanity before release. Metadata tests read the generated route manifest and do not assume a fixed set of projects.

In Studio, open **Project cards — add or edit** or **Blog articles — add or edit**, then use the list's Create button to make a new document. Generate the slug, complete the grouped tabs, then review before publishing. Images are optional. A draft is not publicly visible. Keep the résumé unpublished and blog empty under the current launch instructions. See the remediation guide for rollback steps and remaining account checks.

Local integration checks: `node scripts/check-sanity-local.cjs` verifies anonymous production-dataset reads from both local port-5173 origins in Chrome (override `BROWSER_EXECUTABLE` if needed). It starts a temporary local server only if the port is free. `node scripts/publish-approved-projects.mjs` performs a read-only comparison for the two approved GoviSense/GNSS records; `--publish` is an explicit remote write and requires owner approval. It rejects conflicting Studio content and leaves other projects untouched. Use the GitHub Sanity identity with access to project `3ki1lb0f`; the Google identity used during setup had no project membership.

Run backend checks with:

```bash
cd backend
python -m unittest discover -p "test_*.py"
```
