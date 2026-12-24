import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { format, isAfter, isBefore, parseISO } from "date-fns";
import { CalendarIcon, ExternalLink, RotateCcw } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/AppShell";
import { jobStatusColor, statusLabel } from "@/components/JobStatus";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  filterJobActivity,
  getDefaultActivityRange,
  isValidActivityRange,
  jobActivityDate,
  type ActivityRange,
} from "@/lib/job-activity";

export const Route = createFileRoute("/activity")({
  validateSearch: (search: Record<string, unknown>): { from?: string; to?: string } => {
    const from = search["from"];
    const to = search["to"];
    return {
      ...(typeof from === "string" ? { from } : {}),
      ...(typeof to === "string" ? { to } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Job search activity — NextAdventureAI" },
      {
        name: "description",
        content:
          "Review your job search activity for any date range, including applications and interviews.",
      },
      { property: "og:title", content: "Job search activity — NextAdventureAI" },
      {
        property: "og:description",
        content: "A date-ranged view of jobs marked Applied or Interviewing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ActivityPage,
});

function ActivityDatePicker({
  label,
  value,
  onChange,
  isDateDisabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isDateDisabled: (date: Date) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseISO(value);

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={label}
            className="w-44 justify-start bg-secondary text-left font-normal"
          >
            <CalendarIcon className="size-3.5" />
            {format(selectedDate, "PPP")}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            defaultMonth={selectedDate}
            captionLayout="dropdown"
            initialFocus
            className="pointer-events-auto p-3"
            disabled={isDateDisabled}
            onSelect={(date) => {
              if (!date) return;
              onChange(format(date, "yyyy-MM-dd"));
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

function ActivityPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [defaultRange] = useState(() => getDefaultActivityRange());
  const requestedRange = {
    from: search.from ?? defaultRange.from,
    to: search.to ?? defaultRange.to,
  };
  const range = isValidActivityRange(requestedRange) ? requestedRange : defaultRange;

  const jobs = useQuery({
    queryKey: ["job-activity", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("jobs")
        .select("id,title,company,status,applied_on,status_changed_on,match_score,url");
      if (error) throw error;
      return data;
    },
  });

  if (loading) return <AppShell>Loading…</AppShell>;

  if (!user) {
    return (
      <AppShell>
        <div className="panel p-8 text-center text-muted-foreground">
          Sign in to see your job search activity.
          <div className="mt-4">
            <Button asChild>
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  if (jobs.isLoading) return <AppShell>Loading activity…</AppShell>;

  const activities = filterJobActivity(jobs.data ?? [], range);
  const applications = activities.filter((job) => job.status === "applied").length;
  const interviews = activities.filter((job) => job.status === "interviewing").length;
  const rangeLabel = `${format(parseISO(range.from), "MMM d, yyyy")} – ${format(
    parseISO(range.to),
    "MMM d, yyyy",
  )}`;

  const updateRange = (nextRange: ActivityRange) => {
    void navigate({ to: "/activity", search: nextRange, replace: true });
  };

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Job search activity</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Jobs marked Applied or Interviewing, by the date they entered that status.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => updateRange(defaultRange)}>
          <RotateCcw className="size-3.5" /> Last week
        </Button>
      </div>

      <section className="panel mt-6 p-5" aria-label="Activity date range">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <ActivityDatePicker
            label="Start date"
            value={range.from}
            isDateDisabled={(date) => isAfter(date, parseISO(range.to))}
            onChange={(from) => updateRange({ from, to: from > range.to ? from : range.to })}
          />
          <ActivityDatePicker
            label="End date"
            value={range.to}
            isDateDisabled={(date) => isBefore(date, parseISO(range.from))}
            onChange={(to) => updateRange({ from: to < range.from ? to : range.from, to })}
          />
          <span className="text-sm text-muted-foreground">{rangeLabel}</span>
        </div>
      </section>

      {jobs.isError ? (
        <div className="panel mt-6 p-8 text-center">
          <p className="text-sm text-muted-foreground">Couldn't load your job search activity.</p>
          <Button className="mt-4" variant="secondary" onClick={() => void jobs.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="panel p-5">
              <p className="text-sm text-muted-foreground">Total activity</p>
              <p className="font-display text-3xl font-semibold">{activities.length}</p>
            </div>
            <div className="panel p-5">
              <p className="text-sm text-muted-foreground">Applications</p>
              <p className="font-display text-3xl font-semibold">{applications}</p>
            </div>
            <div className="panel p-5">
              <p className="text-sm text-muted-foreground">Interviews</p>
              <p className="font-display text-3xl font-semibold">{interviews}</p>
            </div>
          </div>

          <section className="panel mt-6 overflow-hidden">
            <div className="border-b border-border p-5">
              <h2 className="text-lg font-semibold">Activity in this range</h2>
              <p className="mt-1 text-sm text-muted-foreground">{rangeLabel}</p>
            </div>
            {activities.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">
                No jobs marked Applied or Interviewing fall in this date range. Try a wider range.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {activities.map((job) => {
                  const activityDate = jobActivityDate(job);
                  if (!activityDate) return null;

                  return (
                    <li key={job.id} className="flex flex-wrap items-center gap-4 p-5">
                      <div className="min-w-0 flex-1">
                        <Link
                          to="/jobs/$jobId"
                          params={{ jobId: job.id }}
                          className="font-display text-lg font-semibold hover:text-primary"
                        >
                          {job.title ?? "Untitled role"}
                        </Link>
                        <p className="truncate text-sm text-muted-foreground">
                          {job.company ?? "Unknown company"}
                        </p>
                      </div>
                      <Badge variant="secondary" className="gap-2">
                        <span
                          aria-hidden
                          className="size-2 rounded-full"
                          style={{ backgroundColor: jobStatusColor(job.status) }}
                        />
                        {statusLabel(job.status)}
                      </Badge>
                      <time
                        dateTime={activityDate}
                        className="whitespace-nowrap text-sm text-muted-foreground"
                      >
                        {format(parseISO(activityDate), "MMM d, yyyy")}
                      </time>
                      {job.match_score !== null && (
                        <span className="whitespace-nowrap text-sm text-muted-foreground">
                          Match {job.match_score}
                        </span>
                      )}
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open posting for ${job.title ?? "Untitled role"}`}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </AppShell>
  );
}
