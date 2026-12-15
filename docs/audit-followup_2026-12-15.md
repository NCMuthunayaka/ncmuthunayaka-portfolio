# Audit follow-up — 15 December 2026

## Completed

- Backend assistant citations now use one validator for FAQ and retrieved content. Local links are restricted to known page paths and valid project/article slugs; whitespace, backslashes and traversal paths are rejected.
- Sanity response reads are capped at 2 MiB. Interrupted HTTP responses and oversized responses discard expired evidence and use the existing fallback behavior.
- Malformed CMS collections, profile records, tags, titles and article spans are rejected before retrieval instead of causing an unexpected API error.
- Added `scripts/check-assistant-live.py`, which loads ignored local backend settings and checks live published project retrieval, Flask-to-Groq generation, evidence citations and private-data refusal. It uses a temporary rate-limit database and does not publish or edit content.

Run from the repository root on Windows:

```powershell
backend/.venv/Scripts/python.exe -m unittest discover -s backend
backend/.venv/Scripts/python.exe scripts/check-assistant-live.py
```

## Verification

- All 35 backend tests passed, including new unsafe citation, malformed CMS, oversized response and interrupted-read regression coverage.
- `git diff --check` passed before the integration-check commit.
- The live integration check failed at Sanity retrieval: the loader reported the public CMS corpus unavailable, and no published project evidence was returned. This does not establish that the dataset is empty; configuration, connectivity, service response and schema validation remain possible causes. Groq generation was not reached.

## Remaining priorities

1. Diagnose live Sanity retrieval and rerun the integration check. Then verify browser-to-Flask CORS and the actual browser assistant flow. The script uses Flask's in-process client and does not prove browser acceptance or answer accuracy.
2. Verify live editor create/edit/unpublish/reorder workflows and role restrictions; test evidence removal through the live CMS cache lifecycle.
3. Review WhisperHive/WadaLink contributions and FAQ/activity wording before publication.
4. Verify matching Firefox, GitHub-hosted CI, manual screen-reader use and real devices.
5. Confirm production origin/share image and durable shared rate limiting before deployment, webhook and rollback acceptance.

Deployment, screenshots, blog publication and public résumé remain deferred. No full checklist rescore, production-readiness claim, remote push or content publication is made by this follow-up.
