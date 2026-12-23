type ScoredJob = {
  match_score: number | null;
};

export function filterJobsAboveScore<T extends ScoredJob>(jobs: T[], score: number): T[] {
  return jobs.filter((job) => job.match_score !== null && job.match_score > score);
}
