import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { JOB_EXTERNAL_ID_MAX_LENGTH, normalizeExternalJobId } from "@/lib/job-external-id";

export function JobExternalId({ value }: { value: string | null }) {
  if (!value) return null;

  return (
    <span className="shrink-0 text-xs font-normal text-muted-foreground">Job ID: {value}</span>
  );
}

export function EditableJobExternalId({ jobId, value }: { jobId: string; value: string | null }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const queryClient = useQueryClient();

  const updateJobId = useMutation({
    mutationFn: async (input: string) => {
      const externalJobId = normalizeExternalJobId(input);
      const { error } = await supabase
        .from("jobs")
        .update({ external_job_id: externalJobId })
        .eq("id", jobId);
      if (error) throw error;
      return externalJobId;
    },
    onSuccess: (externalJobId) => {
      setEditing(false);
      setDraft("");
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success(externalJobId ? "Job ID updated." : "Job ID cleared.");
    },
    onError: (error: Error) => toast.error(`Couldn't save job ID: ${error.message}`),
  });

  if (editing) {
    return (
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          updateJobId.mutate(draft);
        }}
      >
        <Input
          aria-label="Job ID"
          autoFocus
          className="h-8 w-44 text-xs"
          maxLength={JOB_EXTERNAL_ID_MAX_LENGTH}
          placeholder="Employer job ID"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button type="submit" size="sm" disabled={updateJobId.isPending}>
          {updateJobId.isPending ? "Saving…" : "Save"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={updateJobId.isPending}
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
    <span className="flex shrink-0 items-center gap-1">
      {value ? (
        <>
          <JobExternalId value={value} />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-6 text-muted-foreground"
            aria-label="Edit job ID"
            title="Edit job ID"
            onClick={() => {
              setDraft(value);
              setEditing(true);
            }}
          >
            <Pencil className="size-3" />
          </Button>
        </>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs font-normal text-muted-foreground"
          onClick={() => {
            setDraft("");
            setEditing(true);
          }}
        >
          <Plus className="size-3" /> Add job ID
        </Button>
      )}
    </span>
  );
}
