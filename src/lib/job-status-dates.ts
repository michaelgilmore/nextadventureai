import { format } from "date-fns";

export function jobStatusDateUpdate(status: string, changedOn = new Date()) {
  const date = format(changedOn, "yyyy-MM-dd");

  if (status === "applied") {
    return { applied_on: date, status_changed_on: date };
  }

  // Omit applied_on so changing to another status preserves the application date.
  return { status_changed_on: date };
}
