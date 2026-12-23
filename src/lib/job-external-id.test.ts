import { describe, expect, it } from "vitest";

import { JOB_EXTERNAL_ID_MAX_LENGTH, normalizeExternalJobId } from "./job-external-id";

describe("normalizeExternalJobId", () => {
  it("trims an employer job ID without changing its contents", () => {
    expect(normalizeExternalJobId("  REQ-2026-0142  ")).toBe("REQ-2026-0142");
  });

  it("stores a missing or blank job ID as null", () => {
    expect(normalizeExternalJobId(undefined)).toBeNull();
    expect(normalizeExternalJobId(null)).toBeNull();
    expect(normalizeExternalJobId("   ")).toBeNull();
  });

  it("accepts the maximum length and rejects longer values", () => {
    expect(normalizeExternalJobId("A".repeat(JOB_EXTERNAL_ID_MAX_LENGTH))).toHaveLength(
      JOB_EXTERNAL_ID_MAX_LENGTH,
    );
    expect(() => normalizeExternalJobId("A".repeat(JOB_EXTERNAL_ID_MAX_LENGTH + 1))).toThrow(
      "Job ID must be 120 characters or fewer.",
    );
  });
});
