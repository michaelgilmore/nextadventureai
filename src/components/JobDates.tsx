import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export function JobDates({
  jobId,
  jobTitle,
  enteredAt,
  appliedOn,
}: {
  jobId: string;
  jobTitle: string;
  enteredAt: string;
  appliedOn: string | null;
}) {
  const queryClient = useQueryClient();
  const updateAppliedOn = useMutation({
    mutationFn: async (value: string | null) => {
      const { error } = await supabase.from("jobs").update({ applied_on: value }).eq("id", jobId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
    onError: (error: Error) => toast.error(`Couldn't save the application date: ${error.message}`),
  });

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      <span>
        Entered{" "}
        <time dateTime={enteredAt}>
          {new Date(enteredAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
        </time>
      </span>
      <label className="flex items-center gap-2">
        Applied
        <Input
          type="date"
          aria-label={`Date applied for ${jobTitle}`}
          className="h-8 w-36 bg-secondary px-2 text-xs [color-scheme:dark]"
          value={appliedOn ?? ""}
          disabled={updateAppliedOn.isPending}
          onChange={(event) => updateAppliedOn.mutate(event.target.value || null)}
        />
      </label>
    </div>
  );
}
