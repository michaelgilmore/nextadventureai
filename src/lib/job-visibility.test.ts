import { describe, expect, it } from "vitest";

import { filterRejectedJobs } from "./job-visibility";

const jobs = [
  { id: "saved", status: "saved" },
  { id: "rejected", status: "rejected" },
  { id: "not-a-fit", status: "not a fit" },
];

describe("filterRejectedJobs", () => {
  it("hides rejected jobs while preserving every other status", () => {
    expect(filterRejectedJobs(jobs, false).map((job) => job.id)).toEqual(["saved", "not-a-fit"]);
  });

  it("includes rejected jobs when the user chooses to show them", () => {
    expect(filterRejectedJobs(jobs, true).map((job) => job.id)).toEqual([
      "saved",
      "rejected",
      "not-a-fit",
    ]);
  });
});
