export function filterRejectedJobs<T extends { status: string }>(
  jobs: T[],
  showRejected: boolean,
): T[] {
  return showRejected ? jobs : jobs.filter((job) => job.status !== "rejected");
}
