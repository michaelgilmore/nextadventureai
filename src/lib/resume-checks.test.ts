import { describe, expect, it } from "vitest";
import { resumeImportWarnings, validateResumeText } from "./resume-checks";

const resume =
  "Alex Candidate\nalex@example.com | 555-123-4567\n\nEXPERIENCE\n" +
  "Built production systems and led engineering teams. ".repeat(8);
describe("resume checks for imports and edits", () => {
  it("accepts complete resume edits without losing content", () => {
    expect(validateResumeText(`  ${resume}  `)).toBe(resume.trim());
  });
  it("rejects insufficient text", () => {
    expect(() => validateResumeText("A short incomplete import")).toThrow("enough resume text");
  });
  it("rejects raw Word markup", () => {
    expect(() => validateResumeText(`<w:document>${resume}</w:document>`)).toThrow(
      "unreadable document data",
    );
  });
  it("flags missing contacts", () => {
    expect(
      resumeImportWarnings("Alex Candidate\nEXPERIENCE\n" + "Built software. ".repeat(20)),
    ).toHaveLength(1);
  });
  it("flags repeated contact headers", () => {
    expect(resumeImportWarnings(resume + "\nalex@example.com")).toHaveLength(1);
  });
  it("flags remaining page fields", () => {
    expect(resumeImportWarnings(resume + "\nPage 2 of 2")).toHaveLength(1);
  });
  it("does not flag a complete clean resume", () => {
    expect(resumeImportWarnings(resume)).toEqual([]);
  });
});
