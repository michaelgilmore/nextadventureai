import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { JOB_SOURCE_MAX_LENGTH, jobSourceLabel, normalizeJobSource } from "@/lib/job-source";

const JOB_SOURCE_SUGGESTIONS = ["LinkedIn", "Wellfound", "Indeed", "Company website"];

export function EditableJobSource({ jobId, value }: { jobId: string; value: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const queryClient = useQueryClient();

  const updateSource = useMutation({
    mutationFn: async (input: string) => {
      const source = normalizeJobSource(input);
      if (!source) throw new Error("Enter a job source.");

      const { error } = await supabase.from("jobs").update({ source }).eq("id", jobId);
      if (error) throw error;
      return source;
    },
    onSuccess: () => {
      setEditing(false);
      setDraft("");
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Job source updated.");
    },
    onError: (error: Error) => toast.error(`Couldn't save job source: ${error.message}`),
  });

  if (editing) {
    return (
      <form
        className="mt-2 flex flex-wrap items-center gap-2"
        aria-label="Edit job source"
        onSubmit={(event) => {
          event.preventDefault();
          updateSource.mutate(draft);
        }}
      >
        <label htmlFor="detail-job-source" className="text-sm font-medium">
          Job source:
        </label>
        <Input
          id="detail-job-source"
          autoFocus
          className="h-8 w-56 text-sm"
          list="detail-job-source-suggestions"
          maxLength={JOB_SOURCE_MAX_LENGTH}
          placeholder="LinkedIn, Wellfound, company website…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <datalist id="detail-job-source-suggestions">
          {JOB_SOURCE_SUGGESTIONS.map((source) => (
            <option key={source} value={source} />
          ))}
        </datalist>
        <Button type="submit" size="sm" disabled={updateSource.isPending}>
          {updateSource.isPending ? "Saving…" : "Save"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={updateSource.isPending}
          onClick={() => {
            setEditing(false);
            setDraft("");
          }}
        >
          Cancel
        </Button>
      </form>
    );
  }

  return (
    <p
      data-testid="job-source"
      className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"
    >
      <span>
        <span className="font-medium text-foreground">Job source:</span> {jobSourceLabel(value)}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-6 text-muted-foreground"
        aria-label="Edit job source"
        title="Edit job source"
        onClick={() => {
          setDraft(jobSourceLabel(value));
          setEditing(true);
        }}
      >
        <Pencil className="size-3" />
      </Button>
    </p>
  );
}
