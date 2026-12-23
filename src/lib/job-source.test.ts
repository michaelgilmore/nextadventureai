import { describe, expect, it } from "vitest";

import { JOB_SOURCE_MAX_LENGTH, jobSourceLabel, normalizeJobSource } from "./job-source";

describe("normalizeJobSource", () => {
  it("trims a source without changing its name", () => {
    expect(normalizeJobSource("  Wellfound  ")).toBe("Wellfound");
  });

  it("stores a missing or blank source as null", () => {
    expect(normalizeJobSource(undefined)).toBeNull();
    expect(normalizeJobSource(null)).toBeNull();
    expect(normalizeJobSource("   ")).toBeNull();
  });

  it("accepts the maximum length and rejects longer values", () => {
    expect(normalizeJobSource("A".repeat(JOB_SOURCE_MAX_LENGTH))).toHaveLength(
      JOB_SOURCE_MAX_LENGTH,
    );
    expect(() => normalizeJobSource("A".repeat(JOB_SOURCE_MAX_LENGTH + 1))).toThrow(
      "Job source must be 80 characters or fewer.",
    );
  });
});

describe("jobSourceLabel", () => {
  it("formats existing automatic sources and preserves entered names", () => {
    expect(jobSourceLabel("linkedin")).toBe("LinkedIn");
    expect(jobSourceLabel("web")).toBe("Web");
    expect(jobSourceLabel("pasted")).toBe("Pasted posting");
    expect(jobSourceLabel("Wellfound")).toBe("Wellfound");
  });
});
