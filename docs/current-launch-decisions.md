# Launch decisions — 4 December 2026

The owner reports the Profile is published in Sanity project `3ki1lb0f`, dataset `production`. Render access is pending. Portfolio repository: https://github.com/NCMuthunayaka/ncmuthunayaka-portfolio.git.

Launch selection: GoviSense (complete), GNSS Gaussian SLD99 Processor (complete), WhisperHive (confirmed new display name for Learnify; complete), WadaLink (in progress). Project screenshots are deferred. Launch without a blog article and retain Request résumé. New selections supersede the earlier two-project launch selection. Contribution details for GNSS, WhisperHive and WadaLink remain incomplete.

## Easy editing

Restart the local Studio if the new menu does not appear. Choose **Add a project card**, fill the Project card tab, and click Generate for its slug. Add your case study and optional links/images in the other tabs. Review and Publish to make it visible. Use **Project cards — drag to reorder** to arrange the listing. Featured puts a project on Home.

Choose **Write a blog article**, fill its title, slug and excerpt, then write in the Write article tab. Cover, tags and related projects are optional. Review and Publish when ready. Leave articles as drafts for the initial launch. No React edits are needed for either workflow. Published content refreshes within roughly a minute; search/share metadata requires a build (Render webhook setup is pending).

`node scripts/prepare-launch-projects.mjs` prepares four local project drafts. These are review material, not published records. Import only after CLI login using `npx sanity dataset import launch-project-drafts.ndjson --dataset production --missing` from studio. Existing documents are not replaced; update existing records in Studio. Do not rerun an import to overwrite manual edits.

## Assistant and the five-day plan

The proposal targets quick recruiter discovery and deeper engineering evidence. Four deterministic quick answers now use the currently loaded published profile/projects: internship goal and availability, projects with in-progress labels, listed skills, and contact/résumé directions. They are withheld when CMS loading fails. Approved FAQs remain editable in Assistant answers, with source links and an explicit enable switch. No generative provider is enabled.

The original Day 4 proposal additionally calls for backend retrieval over profile, projects and posts plus grounded Gemini generation. That fuller feature remains unimplemented under the owner's earlier no-Gemini preference. It would need a changed preference, private provider configuration, source retrieval and generation tests; do not describe the current FAQ/quick-answer mode as full RAG.

Pending: Render account, deployed origins, production CORS/webhook checks, remaining project contribution review, FAQ wording, and live editor acceptance tests. No deployment or remote content publication was performed in this update.
