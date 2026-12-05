# Launch decisions — updated 5 December 2026

The owner reports the Profile is published in Sanity project `3ki1lb0f`, dataset `production`. Render access is pending. Portfolio repository: https://github.com/NCMuthunayaka/ncmuthunayaka-portfolio.git.

Launch selection: GoviSense (complete), GNSS Gaussian SLD99 Processor (complete), WhisperHive (confirmed new display name for Learnify; complete), WadaLink (in progress). Project screenshots are deferred. Launch without a blog article and retain Request résumé. New selections supersede the earlier two-project launch selection. Contribution details for GNSS, WhisperHive and WadaLink remain incomplete.

## Easy editing

Restart the local Studio if the new menu does not appear. Choose **Project cards — add or edit**, then the list's Create button. Fill the Project card tab, and click Generate for its slug. Add your case study and optional links/images in the other tabs. Review and Publish to make it visible. Use **Project cards — drag to reorder** to arrange the listing. Featured puts a project on Home.

Choose **Blog articles — add or edit**, then the list's Create button. Fill its title, slug and excerpt, then write in the Write article tab. Cover, tags and related projects are optional. Review and Publish when ready. Leave articles as drafts for the initial launch. No React edits are needed for either workflow. Published content refreshes within roughly a minute; search/share metadata requires a build (Render webhook setup is pending).

`node scripts/prepare-launch-projects.mjs` prepares four local project drafts. These are review material, not published records. Import only after CLI login using `npx sanity dataset import launch-project-drafts.ndjson --dataset production --missing` from studio. Existing documents are not replaced; update existing records in Studio. Do not rerun an import to overwrite manual edits.

## Assistant and the five-day plan

The proposal targets quick recruiter discovery and deeper engineering evidence. Four deterministic quick answers now use the currently loaded published profile/projects: internship goal and availability, projects with in-progress labels, listed skills, and contact/résumé directions. They are withheld when CMS loading fails. Approved FAQs remain editable in Assistant answers, with source links and an explicit enable switch. No generative provider is enabled.

The owner subsequently selected Groq. Backend retrieval now covers allowlisted published profile, projects, posts and approved FAQs, with ranked chunks and optional grounded Groq generation. Enable it privately using `ENABLE_GENERATION=true`, `GROQ_MODEL` and `GROQ_API_KEY`. Local tests cover retrieval and provider fallbacks; real generation still needs account configuration and a live smoke test. See `docs/audit-fixes_2026-12-05.md` for verified results.

Pending: private Groq configuration, local Sanity CORS/owner access, remaining project contribution review, FAQ wording, and live editor acceptance tests. Render deployment and its origin/webhook checks are deferred by the owner. No deployment or remote content publication was performed in this update.
