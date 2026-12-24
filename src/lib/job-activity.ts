import { format, isValid, parseISO, subDays } from "date-fns";

export const ACTIVITY_STATUSES = ["applied", "interviewing"] as const;

export type ActivityRange = {
  from: string;
  to: string;
};

export type ActivityJob = {
  id: string;
  title: string | null;
  status: string;
  applied_on: string | null;
  status_changed_on: string | null;
};

/** Return the Sunday–Saturday week ending on the Saturday before today. */
export function getDefaultActivityRange(now = new Date()): ActivityRange {
  // Saturday must mean the previous Saturday, not today.
  const daysSinceSaturday = (now.getDay() + 1) % 7 || 7;
  const end = subDays(now, daysSinceSaturday);

  return {
    from: format(subDays(end, 6), "yyyy-MM-dd"),
    to: format(end, "yyyy-MM-dd"),
  };
}

/** Use the date the current status was reached, with a legacy fallback for Applied. */
export function jobActivityDate(
  job: Pick<ActivityJob, "status" | "applied_on" | "status_changed_on">,
): string | null {
  if (job.status === "applied") return job.applied_on ?? job.status_changed_on;
  if (job.status === "interviewing") return job.status_changed_on;
  return null;
}

function isDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = parseISO(value);
  return isValid(parsed) && format(parsed, "yyyy-MM-dd") === value;
}

export function isValidActivityRange(range: ActivityRange): boolean {
  return isDateOnly(range.from) && isDateOnly(range.to) && range.from <= range.to;
}

export function filterJobActivity<T extends ActivityJob>(
  jobs: readonly T[],
  range: ActivityRange,
): T[] {
  if (!isValidActivityRange(range)) return [];

  return jobs
    .filter((job) => {
      const date = jobActivityDate(job);
      return date !== null && date >= range.from && date <= range.to;
    })
    .sort((a, b) => {
      const dateA = jobActivityDate(a) ?? "";
      const dateB = jobActivityDate(b) ?? "";
      return dateB.localeCompare(dateA) || (a.title ?? "").localeCompare(b.title ?? "");
    });
}
