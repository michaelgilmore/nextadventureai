# Job search activity

- [x] Add an Activity screen with an inclusive custom date range and a default week ending the previous Saturday.
- [x] Include only Applied and Interviewing jobs, using their relevant status dates, with totals and job-detail links.
- [x] Verify default and custom ranges, calendar changes, reload persistence, and signed-out behavior.

# Unified Jobs screen

- [x] Move job processing into an expandable section at the top of Jobs.
- [x] Make Jobs the signed-in home and remove the separate Add Job navigation entry.
- [x] Verify collapsing, processing, list behavior, details navigation, cleanup, and the signed-in home redirect.

# Job source

- [x] Add an optional job source field to the Add Job form.
- [x] Save the entered source and show it only on job details.
- [x] Verify source entry, details display, list omission, and reload persistence while signed in.
- [x] Make job source editable on job details and verify saving, canceling, and reload persistence.

# Job IDs

- [x] Extract the employer's job ID from newly processed postings.
- [x] Show available job IDs beside titles on both job lists.
- [x] Add, edit, and clear the job ID on job details; signed-in verification confirms extraction, display, editing, clearing, and reload persistence.

# Job contacts

- [x] Add private named contacts with role labels to each job.
- [x] Add, edit, and delete contacts on job details.
- [x] Verify contact changes and reload persistence while signed in.

# Job-based tailoring

- [x] Add optional tailoring information; tests and signed-in generation confirm it is considered in the displayed resume and DOCX download.
- [x] Move Tailor from the top menu to job details; signed-in verification confirms the originating job and description, reload, switching jobs, and preserved edits.

# Resume uploads

- [x] Reproduce and verify import using the supplied Michael Gilmore resume; contact details appear once, page fields are removed, and substantive footer text is preserved.
- [x] Strengthen header/footer import checks and verify realistic DOCX fixtures; all 18 regression tests pass.
- [x] Add saved-resume editing; signed-in checks verify saving, reloading, canceling, unsaved-close protection, edited downloads, and desktop/mobile dialogs.

- [x] Accept DOCX resumes and extract their complete text for job scoring.
- [x] Verify DOCX parsing and a signed-in upload, including header contact details and bullet lists.

# Work experience

- [x] Add private company-by-company work experience storage and a Resume section with add, edit, and delete controls.
- [x] Include work experience in the full data export.
- [x] Verify saving, editing, reloading, exporting, and deleting work experience while signed in.

# Document formatting

- [x] Check and automatically adjust generated document length before presenting results.
- [x] Prepare downloadable DOCX files before showing generated text.
- [x] Verify length adjustment and download readiness with a live AI revision, LibreOffice page counts, and DOCX validation.
- [x] Add professional DOCX typography, headers, sections, and bullet lists.
- [x] Apply one-page cover-letter and two-page resume layouts with overflow protection.
- [x] Verify sample files in LibreOffice: one-page letter, two-page resume, valid DOCX, overflow blocked.
- [x] Verify generation and download while signed in — cover letter (1 page) and resume (2 pages) generated, downloaded as .docx, and confirmed in LibreOffice.

# Company reviews

- [x] Fill office location and company size on every seeded company entry (location from its postings, size looked up online).
- [x] Sort and filter the company list by ranking (favorites/neutral/avoid), name, job count, or date added.
- [x] Add an editable company website field and a website link icon on each company entry; verified adding, editing, clearing, and deleting while signed in.
- [ ] User to review the auto-filled locations and sizes, and delete duplicate company names (e.g. "Analog Devices" vs "Analog Devices, Inc.").
