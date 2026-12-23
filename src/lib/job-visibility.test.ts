import { describe, expect, it } from "vitest";

import { countFlaggedJobs, filterRejectedJobs } from "./job-visibility";

const jobs = [
  { id: "saved", status: "saved" },
  { id: "applied", status: "applied" },
  { id: "inactive", status: "inactive" },
  { id: "rejected", status: "rejected" },
  { id: "application-rejected", status: "application rejected" },
  { id: "interview-rejected", status: "interview rejected" },
  { id: "not-a-fit", status: "not a fit" },
  { id: "position-filled", status: "position filled" },
];

describe("filterRejectedJobs", () => {
  it("hides every closed status and excludes them from the count", () => {
    const visibleJobs = filterRejectedJobs(jobs, false);

    expect(visibleJobs.map((job) => job.id)).toEqual(["saved", "applied", "inactive"]);
    expect(visibleJobs).toHaveLength(3);
  });

  it("includes every status and counts all jobs when the user chooses to show closed jobs", () => {
    const visibleJobs = filterRejectedJobs(jobs, true);

    expect(visibleJobs.map((job) => job.id)).toEqual(jobs.map((job) => job.id));
    expect(visibleJobs).toHaveLength(jobs.length);
  });

  it("counts flagged jobs among the jobs shown by the closed-jobs setting", () => {
    const flaggedJobs = [
      { status: "saved", is_flagged: true },
      { status: "applied", is_flagged: false },
      { status: "rejected", is_flagged: true },
    ];

    expect(countFlaggedJobs(filterRejectedJobs(flaggedJobs, false))).toBe(1);
    expect(countFlaggedJobs(filterRejectedJobs(flaggedJobs, true))).toBe(2);
  });
});
