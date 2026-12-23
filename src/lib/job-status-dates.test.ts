import { describe, expect, it } from "vitest";

import { jobStatusDateUpdate } from "./job-status-dates";

const changedOn = new Date(2026, 11, 23, 10, 30);

describe("jobStatusDateUpdate", () => {
  it("records both dates when a job status becomes applied", () => {
    expect(jobStatusDateUpdate("applied", changedOn)).toEqual({
      applied_on: "2026-12-23",
      status_changed_on: "2026-12-23",
    });
  });

  it.each(["saved", "interviewing", "offer", "rejected", "position filled"])(
    "records only the status-change date when the status becomes %s",
    (status) => {
      expect(jobStatusDateUpdate(status, changedOn)).toEqual({
        status_changed_on: "2026-12-23",
      });
    },
  );
});
