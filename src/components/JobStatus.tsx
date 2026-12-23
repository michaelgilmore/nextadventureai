import { useQueryClient } from "@tanstack/react-query";
import { useId, type CSSProperties } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { jobStatusDateUpdate } from "@/lib/job-status-dates";

export const JOB_STATUSES = [
  "saved",
  "applied",
  "interviewing",
  "offer",
  "inactive",
  "position filled",
  "rejected",
  "application rejected",
  "interview rejected",
  "not a fit",
] as const;

const STATUS_LABELS: Record<string, string> = {
  "position filled": "Position Filled",
  "application rejected": "Application Rejected",
  "interview rejected": "Interview Rejected",
  "not a fit": "Not a Fit",
};

export function statusLabel(status: string) {
  return STATUS_LABELS[status] ?? status.charAt(0).toUpperCase() + status.slice(1);
}

type JobStatus = (typeof JOB_STATUSES)[number];

const STATUS_COLORS: Record<JobStatus, string> = {
  saved: "var(--status-saved)",
  applied: "var(--status-applied)",
  interviewing: "var(--status-interviewing)",
  offer: "var(--status-offer)",
  inactive: "var(--status-inactive)",
  "position filled": "var(--status-position-filled)",
  rejected: "var(--status-rejected)",
  "application rejected": "var(--status-application-rejected)",
  "interview rejected": "var(--status-interview-rejected)",
  "not a fit": "var(--status-not-fit)",
};

export function jobStatusColor(status: string) {
  return STATUS_COLORS[status as JobStatus] ?? STATUS_COLORS.saved;
}

export function jobStatusTileStyle(status: string): CSSProperties {
  return { "--job-status-color": jobStatusColor(status) } as CSSProperties;
}

export function ShowRejectedToggle({
  showRejected,
  onChange,
}: {
  showRejected: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();

  return (
    <div className="flex items-center gap-2 whitespace-nowrap">
      <Checkbox
        id={id}
        checked={showRejected}
        onCheckedChange={(checked) => onChange(checked === true)}
      />
      <Label htmlFor={id} className="cursor-pointer text-sm text-muted-foreground">
        Show closed jobs
      </Label>
    </div>
  );
}

export function JobStatusSelect({
  jobId,
  value,
  invalidateKeys,
}: {
  jobId: string;
  value: string;
  /** Query keys to invalidate after the update, e.g. [["jobs"]] or [["job", id], ["jobs"]]. */
  invalidateKeys: string[][];
}) {
  const queryClient = useQueryClient();

  const color = jobStatusColor(value);

  return (
    <div className="relative inline-flex items-center">
      <span
        aria-hidden
        className="pointer-events-none absolute left-2.5 size-2 rounded-full"
        style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
      />
      <select
        aria-label="Job status"
        className="rounded-md border bg-secondary py-1 pl-7 pr-2 text-sm font-medium transition-colors"
        style={{
          borderColor: `color-mix(in oklch, ${color} 70%, var(--color-input))`,
          color,
        }}
        value={value}
        onChange={async (event) => {
          const status = event.target.value;
          await supabase
            .from("jobs")
            .update({ status, ...jobStatusDateUpdate(status) })
            .eq("id", jobId);
          for (const key of invalidateKeys) queryClient.invalidateQueries({ queryKey: key });
        }}
      >
        {JOB_STATUSES.map((status) => (
          <option
            key={status}
            value={status}
            style={{ backgroundColor: "var(--color-secondary)", color: jobStatusColor(status) }}
          >
            {statusLabel(status)}
          </option>
        ))}
      </select>
    </div>
  );
}
