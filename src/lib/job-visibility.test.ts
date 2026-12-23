import { describe, expect, it } from "vitest";

import { filterRejectedJobs } from "./job-visibility";

const jobs = [
  { id: "saved", status: "saved" },
  { id: "applied", status: "applied" },
  { id: "rejected", status: "rejected" },
  { id: "application-rejected", status: "application rejected" },
  { id: "interview-rejected", status: "interview rejected" },
  { id: "not-a-fit", status: "not a fit" },
  { id: "position-filled", status: "position filled" },
];

describe("filterRejectedJobs", () => {
  it("hides every closed status while preserving active statuses", () => {
    expect(filterRejectedJobs(jobs, false).map((job) => job.id)).toEqual(["saved", "applied"]);
  });

  it("includes every status when the user chooses to show closed jobs", () => {
    expect(filterRejectedJobs(jobs, true).map((job) => job.id)).toEqual(jobs.map((job) => job.id));
  });
});
