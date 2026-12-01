export function validateResumeText(value: unknown): string {
  if (typeof value !== "string" || value.trim().length < 200) {
    throw new Error(
      "Couldn't read enough resume text. Try a fresh PDF or DOCX, or paste the text instead.",
    );
  }
  if (/<\/?(?:w:|html\b|body\b)/i.test(value) || /\u0000/.test(value)) {
    throw new Error(
      "The import contains unreadable document data. Save a fresh copy or paste the resume text instead.",
    );
  }
  return value.trim();
}

export function resumeImportWarnings(text: string): string[] {
  const warnings: string[] = [];
  const firstLines = text.split("\n").slice(0, 12).join("\n");
  if (!/@|\+?\d[\d ().-]{7,}\d/.test(firstLines))
    warnings.push(
      "No email address or phone number was found near the top. Check your name and contact details.",
    );
  if (/\b(?:PAGE|NUMPAGES|SECTIONPAGES)\b|^\s*page\s+\d+\s*(?:of\s+\d+)?\s*$/im.test(text))
    warnings.push("Possible page-number or footer information remains. Check the imported text.");
  const emails = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) ?? [];
  if (new Set(emails.map((email) => email.toLowerCase())).size < emails.length)
    warnings.push(
      "Contact information appears more than once. Check for repeated headers or footers.",
    );
  return warnings;
}
