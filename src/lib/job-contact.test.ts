import { describe, expect, it } from "vitest";

import { jobContactFieldsSchema } from "@/lib/job-contact";

describe("job contact fields", () => {
  it("trims the person's name and role label", () => {
    expect(
      jobContactFieldsSchema.parse({ name: "  Jordan Lee  ", roleLabel: "  Recruiter  " }),
    ).toEqual({ name: "Jordan Lee", roleLabel: "Recruiter" });
  });

  it("requires a non-blank name", () => {
    expect(jobContactFieldsSchema.safeParse({ name: "   ", roleLabel: "Recruiter" }).success).toBe(
      false,
    );
  });

  it("requires a non-blank role label", () => {
    expect(jobContactFieldsSchema.safeParse({ name: "Jordan Lee", roleLabel: "  " }).success).toBe(
      false,
    );
  });

  it("enforces the stored field limits", () => {
    expect(
      jobContactFieldsSchema.safeParse({ name: "a".repeat(121), roleLabel: "Recruiter" }).success,
    ).toBe(false);
    expect(
      jobContactFieldsSchema.safeParse({ name: "Jordan Lee", roleLabel: "a".repeat(81) }).success,
    ).toBe(false);
  });
});
