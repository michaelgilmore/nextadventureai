import { describe, expect, it } from "vitest";

import { sortJobs } from "./JobSort";

function job(id: string, createdAt: string, appliedOn: string | null) {
  return {
    id,
    created_at: createdAt,
    applied_on: appliedOn,
    match_score: null,
    location: null,
    title: null,
    company: null,
  };
}

describe("sortJobs by date", () => {
  it("puts the most recently entered jobs first", () => {
    const jobs = [
      job("older", "2026-01-01T00:00:00Z", null),
      job("newer", "2026-02-01T00:00:00Z", null),
    ];

    expect(sortJobs(jobs, "newest").map((item) => item.id)).toEqual(["newer", "older"]);
  });

  it("puts the most recently applied jobs first and undated jobs last", () => {
    const jobs = [
      job("undated", "2026-01-01T00:00:00Z", null),
      job("earlier", "2026-01-02T00:00:00Z", "2026-01-10"),
      job("later", "2026-01-03T00:00:00Z", "2026-02-10"),
    ];

    expect(sortJobs(jobs, "applied").map((item) => item.id)).toEqual([
      "later",
      "earlier",
      "undated",
    ]);
  });
});
