const REJECTED_JOB_STATUSES = new Set([
  "rejected",
  "application rejected",
  "interview rejected",
  "not a fit",
  "position filled",
]);

export function filterRejectedJobs<T extends { status: string }>(
  jobs: T[],
  showRejected: boolean,
): T[] {
  return showRejected ? jobs : jobs.filter((job) => !REJECTED_JOB_STATUSES.has(job.status));
}
