import { describe, expect, it } from "vitest";

import { buildTailoringInput } from "./tailoring-context";

describe("tailoring context", () => {
  const source = { jobDescription: "Engineering manager role", resumeText: "Michael Gilmore\nEngineering experience" };

  it("includes additional candidate information alongside the selected resume and job", () => {
    const context = buildTailoringInput({ ...source, extraInfo: "  Emphasize my team mentoring experience.  " });
    expect(context).toContain(source.jobDescription);
    expect(context).toContain(source.resumeText);
    expect(context).toContain("\nEmphasize my team mentoring experience.");
  });

  it("allows tailoring without additional information", () => {
    const expected = `JOB POSTING\n${source.jobDescription}\n\nCANDIDATE RESUME\n${source.resumeText}`;
    expect(buildTailoringInput(source)).toBe(expected);
    expect(buildTailoringInput({ ...source, extraInfo: " \n " })).toBe(expected);
  });
});