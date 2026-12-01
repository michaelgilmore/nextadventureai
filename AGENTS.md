<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep application-document header instructions in the authenticated document generator and pass job-specific filename bases from job details to the shared download control, so both document types follow the same source resume and naming context.
- Keep DOCX layout in a shared browser-safe application-document formatter with explicit page geometry, semantic paragraphs, conservative overflow checks, and no silent truncation, so both downloads remain editable and consistently paginated.
- Prepare application documents in an authenticated server-side pipeline that validates the shared layout, performs bounded content revisions on overflow, and returns a packed DOCX alongside the final text, so displayed generations are already downloadable.
- Install bounded stale-module recovery before client scripts in the root shell and reload on chunk-error retries, so outdated deployment assets do not strand users on a blank screen or create reload loops.
- Store employment details in owner-scoped work-experience records separate from company reviews, with authenticated mutations and inclusion in the full data export, so career history stays private and independent of job-search ratings.
- Pass the originating job through validated Tailor search parameters and derive untouched form defaults from its loaded record, so asynchronous loading preselects the job without overwriting edits.
- Compose tailoring context in a browser-safe, tested helper and keep optional candidate information separate from the source resume, so additional facts and preferences reach generation without replacing its contact header.
- Parse DOCX resume XML with a browser-safe XML reader, follow section relationships, deduplicate marginal text against the body, and preserve non-pagination footer content; this prevents contact loss and field-code contamination across resume imports.
- Validate imported and edited resume text through the same browser-safe checks and save edits through owner-scoped authenticated mutations; this keeps the reviewed text authoritative for scoring and tailoring.
