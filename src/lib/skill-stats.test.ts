import { describe, expect, it } from "vitest";

import { filterJobsAboveScore } from "./skill-stats";

describe("filterJobsAboveScore", () => {
  it("includes only scored jobs strictly above the selected score", () => {
    const jobs = [
      { id: "below", match_score: 69 },
      { id: "equal", match_score: 70 },
      { id: "above", match_score: 71 },
      { id: "unscored", match_score: null },
    ];

    expect(filterJobsAboveScore(jobs, 70).map((job) => job.id)).toEqual(["above"]);
  });

  it("excludes zero and unscored jobs when the selected score is zero", () => {
    const jobs = [
      { id: "zero", match_score: 0 },
      { id: "scored", match_score: 1 },
      { id: "unscored", match_score: null },
    ];

    expect(filterJobsAboveScore(jobs, 0).map((job) => job.id)).toEqual(["scored"]);
  });
});
