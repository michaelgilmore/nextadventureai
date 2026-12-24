import { describe, expect, it } from "vitest";

import { filterJobActivity, getDefaultActivityRange, jobActivityDate } from "./job-activity";

const range = { from: "2026-12-13", to: "2026-12-19" };

const jobs = [
  {
    id: "applied",
    title: "Applied role",
    status: "applied",
    applied_on: "2026-12-15",
    status_changed_on: "2026-12-18",
  },
  {
    id: "interviewing",
    title: "Interview role",
    status: "interviewing",
    applied_on: "2026-11-01",
    status_changed_on: "2026-12-19",
  },
  {
    id: "offer",
    title: "Offer role",
    status: "offer",
    applied_on: "2026-12-15",
    status_changed_on: "2026-12-16",
  },
  {
    id: "outside",
    title: "Earlier role",
    status: "applied",
    applied_on: "2026-12-12",
    status_changed_on: "2026-12-12",
  },
  {
    id: "no-date",
    title: "Undated role",
    status: "interviewing",
    applied_on: "2026-12-15",
    status_changed_on: null,
  },
];

describe("getDefaultActivityRange", () => {
  it("defaults to the Sunday–Saturday week ending the previous Saturday", () => {
    expect(getDefaultActivityRange(new Date(2026, 11, 24, 12))).toEqual({
      from: "2026-12-13",
      to: "2026-12-19",
    });
  });

  it("uses the prior week when today is Saturday", () => {
    expect(getDefaultActivityRange(new Date(2026, 11, 19, 12))).toEqual({
      from: "2026-12-06",
      to: "2026-12-12",
    });
  });
});

describe("jobActivityDate", () => {
  it("uses Date applied for Applied and Last status change for Interviewing", () => {
    expect(jobActivityDate(jobs[0]!)).toBe("2026-12-15");
    expect(jobActivityDate(jobs[1]!)).toBe("2026-12-19");
    expect(jobActivityDate(jobs[2]!)).toBeNull();
  });
});

describe("filterJobActivity", () => {
  it("includes only Applied and Interviewing jobs inside the inclusive range", () => {
    expect(filterJobActivity(jobs, range).map((job) => job.id)).toEqual([
      "interviewing",
      "applied",
    ]);
  });

  it("falls back to Last status change for an Applied job without Date applied", () => {
    const legacyApplied = {
      id: "legacy",
      title: "Legacy applied role",
      status: "applied",
      applied_on: null,
      status_changed_on: "2026-12-13",
    };

    expect(filterJobActivity([legacyApplied], range).map((job) => job.id)).toEqual(["legacy"]);
  });

  it("rejects an invalid range instead of showing misleading activity", () => {
    expect(filterJobActivity(jobs, { from: "2026-12-20", to: "2026-12-19" })).toEqual([]);
  });
});
